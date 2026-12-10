"""Simulateur de combat d'un monstre (IA apprise, partie 2) : mêmes règles que src/game/monsterAi.ts.

Un pas = une action du monstre (intervalle de l'IA) puis celles des joueurs. L'observation a la MÊME forme que `Obs`
(TS) : le monstre connaît ses caractéristiques, d'un ennemi seulement rang, état public, position, « m'a attaqué », « à portée ».
`encode` (57 nombres) et `ACTIONS` (13) doivent rester identiques à src/game/monsterRl.ts (fixtures : test/fixtures/monsterRl.json).
"""
import math, random

DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]   # ordre de freeMoves (dx puis dy)
K = 4                                                                             # ennemis vus par le modèle
N_OBS, N_ACT = 13 + 9 * K + 8, 1 + 8 + K                                          # 0 rien, 1-8 pas, 9-12 attaque
HEALTH = ['Souffrant', 'Blessé', 'Bon état', 'En pleine forme']                 # HEALTH_ORDER


def cheb(a, b): return max(abs(a['x'] - b['x']), abs(a['y'] - b['y']))
def health(hp, mx):   # getPublicHealthState
    r = hp / mx * 100 if mx > 0 else 100
    return 'En pleine forme' if r >= 75 else 'Bon état' if r >= 50 else 'Blessé' if r >= 25 else 'Souffrant'
def hit_chance(a, d):  # computeHitChance (Math.round de JS : arrondi à l'entier supérieur à ,5)
    return max(10, min(95, math.floor(100 * (a + 5) / (a + d + 10) + 0.5)))


# ---------- règles actuelles (port exact de decide) : référence et comparaison ----------
def legit_foes(o):
    s = o['self']; combat = max(s['zones']['combat'], s['zones']['aggro']); hits = s['energy'] >= s['attackCost']
    out = []
    for e in o['enemies']:
        e = e if hits else {**e, 'canHit': False}
        if cheb(e, s['home']) <= s['zones']['aggro'] or (e['attackedMe'] and cheb(e, s['home']) <= combat): out.append(e)
    return out

def pick_target(foes, me):
    return sorted(foes, key=lambda e: (e['rank'], HEALTH.index(e['health']), cheb(e, me), e['id']))[0] if foes else None

def toward(moves, me, to):
    c = [m for m in moves if cheb(m, to) < cheb(me, to)]
    c.sort(key=lambda m: (cheb(m, to), (m['x'] - to['x']) ** 2 + (m['y'] - to['y']) ** 2))
    return c[0] if c else None

def rules_decide(o):
    s = o['self']; me = {'x': s['x'], 'y': s['y']}; combat = max(s['zones']['combat'], s['zones']['aggro'])
    foes = legit_foes(o)
    if not foes:
        to = toward(o['moves'], me, s['home']); return {'kind': 'move', 'to': to, 'why': 'return'} if to else {'kind': 'idle'}
    if s['fleeHp'] > 0 and s['hp'] * 100 <= s['fleeHp'] * s['hpMax']:
        gap = lambda c: min(cheb(c, f) for f in foes)
        out = [c for c in o['moves'] if cheb(c, s['home']) <= s['zones']['flee'] and gap(c) > gap(me)]
        out.sort(key=lambda c: (-gap(c), cheb(c, s['home'])))
        if out: return {'kind': 'move', 'to': out[0], 'why': 'flee'}
        near = pick_target([f for f in foes if f['canHit']], me)
        return {'kind': 'attack', 'target': near['id']} if near else {'kind': 'idle'}
    t = pick_target(foes, me)
    if t['canHit']: return {'kind': 'attack', 'target': t['id']}
    to = toward([c for c in o['moves'] if cheb(c, s['home']) <= combat], me, t)
    if to: return {'kind': 'move', 'to': to, 'why': 'chase'}
    a = pick_target([f for f in foes if f['canHit']], me)
    return {'kind': 'attack', 'target': a['id']} if a else {'kind': 'idle'}


# ---------- encodage partagé avec le serveur ----------
def clip(v, lo, hi): return lo if v < lo else hi if v > hi else v

def slots(o):
    """K ennemis vus : légitimes d'abord, puis les plus proches, puis l'id."""
    s = o['self']; me = {'x': s['x'], 'y': s['y']}; ok = {e['id'] for e in legit_foes(o)}
    return sorted(o['enemies'], key=lambda e: (e['id'] not in ok, cheb(e, me), e['id']))[:K], ok

def encode(o):
    s = o['self']; z = s['zones']; combat = max(z['combat'], z['aggro']); r = max(combat, 1)
    can = s['energy'] >= s['attackCost']
    v = [s['hp'] / max(s['hpMax'], 1), s['energy'] / max(s['energyMax'], 1), float(can), min(1.0, s['attackCost'] / max(s['energyMax'], 1)),
         s['damage'] / (s['damage'] + 10), s['agility'] / (s['agility'] + 10), s['armor'] / (s['armor'] + 10), min(s['range'], 5) / 5,
         clip((s['home']['x'] - s['x']) / r, -2, 2), clip((s['home']['y'] - s['y']) / r, -2, 2),
         z['aggro'] / 10, combat / 10, float(s['fleeHp'] > 0 and s['hp'] * 100 <= s['fleeHp'] * s['hpMax'])]
    sl, ok = slots(o); me = {'x': s['x'], 'y': s['y']}
    for i in range(K):
        if i >= len(sl): v += [0.0] * 9; continue
        e = sl[i]
        v += [1.0, clip((e['x'] - s['x']) / 5, -2, 2), clip((e['y'] - s['y']) / 5, -2, 2), min(cheb(e, me), 10) / 5,
              clip((e['rank'] - s['rank']) / 3, -2, 2), HEALTH.index(e['health']) / 3, float(e['attackedMe']), float(e['canHit'] and can), float(e['id'] in ok)]
    mv = {(m['x'] - s['x'], m['y'] - s['y']) for m in legal_moves(o)}
    v += [float(d in mv) for d in DIRS]
    return v

def legal_moves(o):
    """Pas permis au modèle : ceux des règles (cases libres et payables), sans quitter la plus grande de ses zones ; au-dessus du seuil de fuite, sans s'éloigner de ses ennemis."""
    s = o['self']; lim = max(s['zones']['combat'], s['zones']['aggro'], s['zones']['flee']); foes = legit_foes(o)
    fleeing = s['fleeHp'] > 0 and s['hp'] * 100 <= s['fleeHp'] * s['hpMax']
    gap = lambda c: min((cheb(c, f) for f in foes), default=0)
    me = {'x': s['x'], 'y': s['y']}   # crédible : il ne s'éloigne de ses ennemis que sous son seuil de fuite
    return [m for m in o['moves'] if cheb(m, s['home']) <= lim and (fleeing or gap(m) <= gap(me))]

def mask(o):
    s = o['self']; m = [True] + [False] * (N_ACT - 1)
    mv = {(c['x'] - s['x'], c['y'] - s['y']) for c in legal_moves(o)}
    for i, d in enumerate(DIRS): m[1 + i] = d in mv
    sl, ok = slots(o)
    for i, e in enumerate(sl): m[9 + i] = e['id'] in ok and e['canHit'] and s['energy'] >= s['attackCost']
    return m

def to_action(o, a):
    s = o['self']
    if a == 0: return {'kind': 'idle'}
    if a <= 8:
        dx, dy = DIRS[a - 1]; to = next(m for m in o['moves'] if m['x'] == s['x'] + dx and m['y'] == s['y'] + dy)
        return {'kind': 'move', 'to': to, 'why': 'chase'}
    return {'kind': 'attack', 'target': slots(o)[0][a - 9]['id']}


# ---------- monde simulé ----------
STYLES = ['brawler', 'brawler', 'kiter', 'coward', 'passer']

class Fight:
    """Un monstre ancré au centre, 1 à 4 joueurs scriptés. step() n'expose que les pas où le modèle décide (ennemis légitimes) ;
    les autres pas sont joués par les règles (retour au point d'attache)."""
    MAX_STEPS = 60

    def __init__(self, rnd: random.Random):
        R = rnd; self.R = R
        ag = R.randint(1, 5); cb = ag + R.randint(0, 5); fl = cb + R.randint(0, 4)
        self.size = fl + 5; c = self.size                                   # grille (2c+1)², point d'attache au centre
        em = R.randint(20, 120)
        self.m = dict(id=0, x=c, y=c, hp=0, hpMax=R.randint(60, 400), energy=em, energyMax=em, damage=R.randint(4, 30), agility=R.randint(0, 40),
                      armor=R.randint(0, 10), magicArmor=0, strength=0, range=1 if R.random() < .8 else R.randint(2, 4), rank=R.randint(1, 5),
                      attackCost=R.randint(3, 8), zones=dict(aggro=ag, combat=cb, flee=fl), fleeHp=R.choice([0, 10, 20, 30, 50]), home=dict(x=c, y=c))
        self.m['hp'] = self.m['hpMax']
        self.cost = {(x, y): (math.inf if R.random() < .06 else R.choice([1, 1, 1, 2, 3])) for x in range(2 * c + 1) for y in range(2 * c + 1)}
        self.cost[(c, c)] = 1
        self.p = []
        for i in range(R.choice([1, 1, 2, 2, 3, 4])):
            while True:
                d = R.randint(2, cb + 3); a = R.random() * 2 * math.pi
                x, y = c + round(d * math.cos(a)), c + round(d * math.sin(a))
                if 0 <= x <= 2 * c and 0 <= y <= 2 * c and (x, y) != (c, c) and all((q['x'], q['y']) != (x, y) for q in self.p): break
            hm = R.randint(40, 300); st = R.choice(STYLES)
            self.p.append(dict(id=i + 1, x=x, y=y, hp=hm, hpMax=hm, rank=R.randint(1, 6), damage=R.randint(2, 20), agility=R.randint(0, 40),
                               armor=R.randint(0, 10), range=3 if st == 'kiter' else 1, style=st, speed=R.choice([1, 1, 2]),
                               pct=R.choice([50, 100, 100, 100, 150]), attacked=False, gone=False, rate=R.choice([.5, 1, 1, 1.5])))
        self.t = 0; self.done = False

    # -- observation (comme perceive) --
    def obs(self):
        m = self.m; c = self.size; occ = {(q['x'], q['y']) for q in self.alive()}
        far = max(m['zones']['combat'], m['zones']['aggro'], m['zones']['flee']) + 1
        en = []
        for q in self.alive():
            if cheb(q, m['home']) > far: continue
            en.append(dict(id=q['id'], x=q['x'], y=q['y'], rank=q['rank'], health=health(q['hp'], q['hpMax']), attackedMe=q['attacked'],
                           canHit=cheb(q, m) <= m['range']))
        mv = []
        for dx, dy in DIRS:
            x, y = m['x'] + dx, m['y'] + dy
            if not (0 <= x <= 2 * c and 0 <= y <= 2 * c) or (x, y) in occ: continue
            k = self.cost[(x, y)]
            if k <= m['energy']: mv.append(dict(x=x, y=y, cost=k))
        return dict(self={k: v for k, v in m.items()}, enemies=en, moves=mv)

    def alive(self): return [q for q in self.p if q['hp'] > 0 and not q['gone']]

    # -- un pas : le monstre agit, puis les joueurs --
    def _monster(self, a):
        m = self.m; r = 0.0
        if a['kind'] == 'move':
            m['energy'] -= a['to']['cost']; m['x'], m['y'] = a['to']['x'], a['to']['y']
        elif a['kind'] == 'attack':
            m['energy'] -= m['attackCost']; q = next(q for q in self.p if q['id'] == a['target'])
            if self.R.random() * 100 < hit_chance(m['agility'], q['agility']):
                d = math.ceil(max(1, m['damage'] - q['armor']) * q['pct'] / 100); d = min(d, q['hp']); q['hp'] -= d
                r += d / q['hpMax'] + (1.0 if q['hp'] <= 0 else 0.0)
        return r

    def _players(self):
        m = self.m; home = m['home']; taken = 0
        for q in self.alive():
            d = cheb(q, m); low = q['hp'] < .4 * q['hpMax']
            if q['style'] == 'passer':
                self._walk(q, rnd_dir=True); continue
            if q['style'] == 'coward' and low:
                self._walk(q, away=True)
                if cheb(q, home) > max(m['zones']['combat'], m['zones']['flee']) + 2: q['gone'] = True
                continue
            if q['style'] == 'kiter' and d < 2: self._walk(q, away=True); continue
            if d <= q['range']:
                n = int(q['rate']) + (1 if self.R.random() < q['rate'] % 1 else 0)
                for _ in range(n):
                    if m['hp'] <= 0: break
                    q['attacked'] = True
                    if self.R.random() * 100 < hit_chance(q['agility'], m['agility']):
                        dm = min(max(1, q['damage'] - m['armor']), m['hp']); m['hp'] -= dm; taken += dm
            else: self._walk(q)
        for q in self.alive():   # menace effacée hors de la zone de combat (perceive)
            if cheb(q, home) > max(m['zones']['combat'], m['zones']['aggro']): q['attacked'] = False
        return taken

    def _walk(self, q, away=False, rnd_dir=False):
        m = self.m; c = self.size
        for _ in range(q['speed']):
            occ = {(o['x'], o['y']) for o in self.alive() if o is not q} | {(m['x'], m['y'])}
            opts = [(q['x'] + dx, q['y'] + dy) for dx, dy in DIRS if 0 <= q['x'] + dx <= 2 * c and 0 <= q['y'] + dy <= 2 * c and (q['x'] + dx, q['y'] + dy) not in occ]
            if not opts: return
            if rnd_dir: x, y = self.R.choice(opts)
            else:
                f = (lambda p: -max(abs(p[0] - m['x']), abs(p[1] - m['y']))) if away else (lambda p: max(abs(p[0] - m['x']), abs(p[1] - m['y'])))
                x, y = min(opts, key=lambda p: (f(p), (p[0] - m['x']) ** 2 + (p[1] - m['y']) ** 2))
            q['x'], q['y'] = x, y

    def _tick(self, action):
        """Un pas complet ; récompense : dégâts infligés (fraction des PV de la cible) + 1 par joueur vaincu − dégâts subis (fraction) − 2 à la mort."""
        r = self._monster(action); taken = self._players(); m = self.m
        r -= taken / m['hpMax']; self.t += 1
        if m['hp'] <= 0: r -= 2.0; self.done = True
        elif not self.alive() or self.t >= self.MAX_STEPS: self.done = True
        return r

    def advance(self):
        """Joue les pas sans ennemi légitime avec les règles ; renvoie la récompense accumulée. Après : self.done ou décision à prendre."""
        r = 0.0
        while not self.done and not legit_foes(self.obs()): r += self._tick(rules_decide(self.obs()))
        return r

    def step(self, a_index=None, policy='model'):
        o = self.obs(); act = rules_decide(o) if policy == 'rules' else to_action(o, a_index)
        return self._tick(act) + (0.0 if self.done else self.advance())
