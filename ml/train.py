"""PPO (actions masquées) sur le simulateur ; comparaison avec les règles ; export des poids vers le serveur.

  python ml/train.py --steps 4000000 --workers 12        # entraîne, évalue, écrit src/game/monsterPolicy.weights.ts et test/fixtures/monsterRl.json
  python ml/train.py --eval-only                         # évalue les poids déjà exportés contre les règles
Dépendances : numpy, torch (processeur suffit ; voir ml/README.md).
"""
import argparse, json, math, os, random, time, multiprocessing as mp
import numpy as np, torch, torch.nn as nn
import sim

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEIGHTS_TS, FIXTURES = os.path.join(ROOT, 'src/game/monsterPolicy.weights.ts'), os.path.join(ROOT, 'test/fixtures/monsterRl.json')
H = 128


class Net(nn.Module):
    """Tronc commun 57 → 128 → 128 (tanh) ; tête politique (13 logits) et tête valeur. Le serveur n'utilise que la politique."""
    def __init__(self):
        super().__init__()
        self.l1, self.l2, self.pi, self.v = nn.Linear(sim.N_OBS, H), nn.Linear(H, H), nn.Linear(H, sim.N_ACT), nn.Linear(H, 1)
        nn.init.orthogonal_(self.pi.weight, 0.01); nn.init.zeros_(self.pi.bias)
    def forward(self, x):
        h = torch.tanh(self.l2(torch.tanh(self.l1(x)))); return self.pi(h), self.v(h).squeeze(-1)


def masked(logits, m): return logits.masked_fill(~m, -1e9)


# ---------- travailleurs : chacun fait tourner `n` combats ----------
def worker(conn, seed, n):
    R = random.Random(seed); envs = []
    def fresh():
        while True:
            f = sim.Fight(R); r = f.advance()
            if not f.done: return f
    envs = [fresh() for _ in range(n)]; ep_ret = [0.0] * n
    while True:
        cmd, data = conn.recv()
        if cmd == 'obs':
            conn.send(([sim.encode(e.obs()) for e in envs], [sim.mask(e.obs()) for e in envs]))
        elif cmd == 'step':
            rew, done, fin = [], [], []
            for i, (e, a) in enumerate(zip(envs, data)):
                r = e.step(int(a)); ep_ret[i] += r; rew.append(r); done.append(e.done)
                if e.done: fin.append(ep_ret[i]); ep_ret[i] = 0.0; envs[i] = fresh()
            conn.send((rew, done, fin, [sim.encode(e.obs()) for e in envs], [sim.mask(e.obs()) for e in envs]))
        else: return


def train(a):
    torch.manual_seed(a.seed); net = Net(); opt = torch.optim.Adam(net.parameters(), lr=a.lr)
    per = a.envs // a.workers; pipes, procs = [], []
    for w in range(a.workers):
        p, c = mp.Pipe(); pr = mp.Process(target=worker, args=(c, a.seed * 1000 + w, per), daemon=True); pr.start(); pipes.append(p); procs.append(pr)
    for p in pipes: p.send(('obs', None))
    got = [p.recv() for p in pipes]; obs = torch.tensor([o for g in got for o in g[0]]); msk = torch.tensor([m for g in got for m in g[1]])
    N, T = obs.shape[0], a.horizon; done_eps, t0, step = [], time.time(), 0
    while step < a.steps:
        B = dict(o=[], m=[], a=[], lp=[], v=[], r=[], d=[])
        for _ in range(T):
            with torch.no_grad():
                lg, v = net(obs); dist = torch.distributions.Categorical(logits=masked(lg, msk)); act = dist.sample()
            B['o'].append(obs); B['m'].append(msk); B['a'].append(act); B['lp'].append(dist.log_prob(act)); B['v'].append(v)
            acts = act.tolist()
            for i, p in enumerate(pipes): p.send(('step', acts[i * per:(i + 1) * per]))
            rew, dn, no, nm = [], [], [], []
            for p in pipes:
                r, d, fin, o, m = p.recv(); rew += r; dn += d; done_eps += fin; no += o; nm += m
            B['r'].append(torch.tensor(rew, dtype=torch.float32)); B['d'].append(torch.tensor(dn, dtype=torch.float32))
            obs, msk = torch.tensor(no), torch.tensor(nm); step += N
        with torch.no_grad(): _, nv = net(obs)
        adv = torch.zeros(T, N); last = torch.zeros(N)                       # GAE
        for t in reversed(range(T)):
            nxt = nv if t == T - 1 else B['v'][t + 1]
            delta = B['r'][t] + a.gamma * nxt * (1 - B['d'][t]) - B['v'][t]
            last = delta + a.gamma * a.lam * (1 - B['d'][t]) * last; adv[t] = last
        ret = adv + torch.stack(B['v'])
        O, M, A, LP = torch.cat(B['o']), torch.cat(B['m']), torch.cat(B['a']), torch.cat(B['lp']); ADV, RET = adv.reshape(-1), ret.reshape(-1)
        ADV = (ADV - ADV.mean()) / (ADV.std() + 1e-8)
        for _ in range(a.epochs):
            for idx in torch.randperm(len(A)).split(a.batch):
                lg, v = net(O[idx]); d = torch.distributions.Categorical(logits=masked(lg, M[idx])); ratio = (d.log_prob(A[idx]) - LP[idx]).exp()
                pl = -torch.min(ratio * ADV[idx], ratio.clamp(1 - a.clip, 1 + a.clip) * ADV[idx]).mean()
                loss = pl + 0.5 * ((v - RET[idx]) ** 2).mean() - a.ent * d.entropy().mean()
                opt.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(), 0.5); opt.step()
        if done_eps:
            print(f'{step:>9} pas  retour moyen {np.mean(done_eps[-2000:]):+.3f}  ({len(done_eps)} combats, {time.time() - t0:.0f} s)', flush=True)
    for p in pipes: p.send(('stop', None))
    return net


# ---------- évaluation : mêmes combats (graines), modèle contre règles ----------
def greedy(net):
    def pick(o):
        with torch.no_grad(): lg, _ = net(torch.tensor([sim.encode(o)]))
        return int(masked(lg, torch.tensor([sim.mask(o)])).argmax())
    return pick

def run(seed, pick):
    """Un combat : pick = None (règles), 'nospell' (règles sans sorts : l'IA d'avant), ou une fonction obs → action du modèle."""
    f = sim.Fight(random.Random(seed)); ret = f.advance(); hp0 = sum(q['hpMax'] for q in f.p); st = dict(zone=0, zone_hits=0, boost=0, boost_hp=[])
    while not f.done:
        o = f.obs()
        if pick == 'nospell': o['self']['spells'] = {}; a = sim.rules_decide(o)
        elif pick is None: a = sim.rules_decide(o)
        else: a = sim.to_action(o, pick(o))
        if a['kind'] == 'cast' and a['spell'] == 901:
            st['zone'] += 1; st['zone_hits'] += sum(1 for q in f.alive() if sim.cheb(q, a['at']) <= o['self']['spells']['zone']['radius'])
        if a['kind'] == 'cast' and a['spell'] == 902: st['boost'] += 1; st['boost_hp'].append(o['self']['hp'] / o['self']['hpMax'])
        ret += f._tick(a) + (0.0 if f.done else f.advance())
    dealt = hp0 - sum(max(q['hp'], 0) for q in f.p)
    return dict(ret=ret, alive=f.m['hp'] > 0, kills=sum(q['hp'] <= 0 for q in f.p), dealt=dealt / hp0, **st)

def evaluate(net, n=3000):
    pick = greedy(net) if net else None; out = {}
    for name, p in (('règles sans sorts', 'nospell'), ('règles', None)) + ((('modèle', pick),) if net else ()):
        rs = [run(10_000_000 + s, p) for s in range(n)]; z = sum(r['zone'] for r in rs); bh = [h for r in rs for h in r['boost_hp']]
        out[name] = dict(retour=np.mean([r['ret'] for r in rs]), survie=np.mean([r['alive'] for r in rs]),
                         joueurs_vaincus=np.mean([r['kills'] for r in rs]), degats_infliges=np.mean([r['dealt'] for r in rs]),
                         zones_par_combat=z / n, joueurs_par_zone=(sum(r['zone_hits'] for r in rs) / z) if z else 0.0,
                         regains_par_combat=len(bh) / n, vie_au_regain=float(np.mean(bh)) if bh else 0.0)
    for k, v in out.items(): print(f'{k:>18} : ' + '  '.join(f'{a} {b:.3f}' for a, b in v.items()))
    return out


# ---------- export : poids (TS) + fixtures de parité pour vitest ----------
def export(net, evaluation):
    L = [net.l1, net.l2, net.pi]
    layers = [dict(w=[[round(x, 6) for x in row] for row in l.weight.detach().tolist()], b=[round(x, 6) for x in l.bias.detach().tolist()]) for l in L]
    with open(WEIGHTS_TS, 'w') as f:
        f.write('// Généré par ml/train.py (ne pas modifier à la main) : politique des monstres apprise par renforcement.\n')
        f.write(f'// Évaluation sur 3000 combats simulés : {json.dumps(evaluation, ensure_ascii=False)}\n')
        f.write(f'export const POLICY = {json.dumps(dict(obs=sim.N_OBS, act=sim.N_ACT, layers=layers))};\n')
    R = random.Random(7); cases = []
    while len(cases) < 60:   # observations variées (début, milieu de combat), avec ou sans ennemi légitime
        f = sim.Fight(R); f.advance(); k = R.randint(0, 6)
        while not f.done and k: f.step(policy='rules'); k -= 1
        if f.done: continue
        o = f.obs(); o['self']['home'] = dict(o['self']['home'])
        with torch.no_grad():
            # logits recalculés avec les poids ARRONDIS exportés (comme le serveur)
            x = torch.tensor([sim.encode(o)], dtype=torch.float64)
            for i, l in enumerate(layers):
                x = x @ torch.tensor(l['w'], dtype=torch.float64).T + torch.tensor(l['b'], dtype=torch.float64)
                if i < 2: x = torch.tanh(x)
        cases.append(dict(obs=o, features=sim.encode(o), mask=sim.mask(o), logits=x[0].tolist(), rules=sim.rules_decide(o)))
    os.makedirs(os.path.dirname(FIXTURES), exist_ok=True)
    with open(FIXTURES, 'w') as f: json.dump(cases, f, ensure_ascii=False)
    print('écrit', WEIGHTS_TS, FIXTURES)


def load_exported():
    txt = open(WEIGHTS_TS).read(); P = json.loads(txt[txt.index('POLICY = ') + 9:txt.rindex('}') + 1]); net = Net()
    for l, d in zip([net.l1, net.l2, net.pi], P['layers']):
        l.weight.data = torch.tensor(d['w']); l.bias.data = torch.tensor(d['b'])
    return net


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    for k, v in dict(steps=4_000_000, workers=12, envs=192, horizon=64, epochs=4, batch=2048, lr=3e-4, gamma=0.97, lam=0.95, clip=0.2, ent=0.01, seed=1).items():
        ap.add_argument('--' + k, type=type(v), default=v)
    ap.add_argument('--eval-only', action='store_true'); a = ap.parse_args()
    torch.set_num_threads(2)
    if a.eval_only: evaluate(load_exported())
    elif a.steps == 0: evaluate(None)
    else:
        net = train(a); export(net, evaluate(net))
