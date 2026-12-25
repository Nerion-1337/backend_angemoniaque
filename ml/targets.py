"""Analyse du choix de cible : quand le monstre frappe et qu'au moins 2 joueurs sont à portée, choisit-il la cible qui rapporte le plus ?
Meilleure cible (« focus ») : menace / coups pour la tuer ; menace = dégâts par coup qu'elle inflige au monstre ; coups = PV / (dégâts du monstre − armure).
  python ml/targets.py            # règles, appris, berserker sur 1500 combats
"""
import math, random, collections, sim, train

def hits_to_kill(m, q): return math.ceil(q['hp'] / max(1, math.ceil(max(1, m['damage'] - q['armor']) * q['pct'] / 100)))
def threat(m, q): return max(1, q['damage'] - m['armor']) * q['rate']

def analyse(name, pick, n=1500):
    c = collections.Counter()
    for s in range(n):
        f = sim.Fight(random.Random(20_000_000 + s)); f.advance()
        while not f.done:
            o = f.obs(); a = sim.rules_decide(o) if pick is None else sim.to_action(o, pick(o))
            hit = [e for e in sim.legit_foes(o) if e['canHit'] and o['self']['energy'] >= o['self']['attackCost']]
            if a['kind'] == 'attack' and len(hit) >= 2:
                q = {p['id']: p for p in f.p}; m = f.m; C = [q[e['id']] for e in hit]; t = q[a['target']]
                c['choix'] += 1
                c['meilleure (menace / coups)'] += t is max(C, key=lambda p: threat(m, p) / hits_to_kill(m, p))
                c['moins de coups pour tuer'] += hits_to_kill(m, t) == min(hits_to_kill(m, p) for p in C)
                c['moins d\'armure'] += t['armor'] == min(p['armor'] for p in C)
                c['moins de PV'] += t['hp'] == min(p['hp'] for p in C)
                c['plus dangereuse'] += threat(m, t) == max(threat(m, p) for p in C)
            f.step(policy='rules') if pick is None else f.step(pick(o))
    k = c.pop('choix'); print(f'{name:>10} ({k} choix) : ' + '  '.join(f'{a} {100 * v / k:.0f} %' for a, v in c.items()))

if __name__ == '__main__':
    import torch; torch.set_num_threads(4)
    analyse('règles', None)
    for v in ('learned', 'berserker'): analyse(v, train.greedy(train.load_exported(v), train.INTEL[v]))
