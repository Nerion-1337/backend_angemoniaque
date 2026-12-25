"""Simulateur de combat d'un monstre (IA apprise) : mêmes règles que src/game/monsterAi.ts et monsterSpells.ts.

Un pas = une action du monstre (intervalle de l'IA) puis celles des joueurs et de leurs invocations. L'observation a la MÊME forme
que `Obs` (TS) : le monstre connaît ses caractéristiques et ses sorts ; d'un ennemi seulement rang, état public, position, hauteur,
« m'a attaqué », « à portée ». `encode`, `mask` et les actions doivent rester identiques à src/game/monsterRl.ts
(fixtures : test/fixtures/monsterRl.json).

Hauteurs : sol 0, monture / créature volante 6 (FLY_LEVEL). Coup : distance 3D (Pythagore sol + écart de hauteur) <= portée.
Sort : portée et zone en cases au sol (la hauteur ne compte pas).
"""
import math, random

DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]   # ordre de freeMoves (dx puis dy)
K = 4                                                                             # ennemis vus par le modèle
N_SELF, N_ENEMY, N_INTEL = 21, 12, 10
N_OBS = N_SELF + N_ENEMY * K + 8                     # modèle « appris »
N_OBS_B = N_SELF + (N_ENEMY + N_INTEL) * K + 8       # modèle « berserker » : + vie, énergie, équipement de chaque ennemi
A_IDLE, A_MOVE, A_ATK, A_ZONE, A_BOOST = 0, 1, 9, 9 + K, 9 + 2 * K                # 0 rien, 1-8 pas, attaque ×K, zone ×K, regain
N_ACT = A_BOOST + 1
HEALTH = ['Souffrant', 'Blessé', 'Bon état', 'En pleine forme']                 # HEALTH_ORDER
BOOST_HP = 30
BOOST_MAX = 50   # le modèle peut lancer le regain sous 50 % de vie (les règles : sous 30 %)
FLY = 6


def cheb(a, b): return max(abs(a['x'] - b['x']), abs(a['y'] - b['y']))
def health(hp, mx):   # getPublicHealthState
    r = hp / mx * 100 if mx > 0 else 100
    return 'En pleine forme' if r >= 75 else 'Bon état' if r >= 50 else 'Blessé' if r >= 25 else 'Souffrant'
def hit_chance(a, d):  # computeHitChance (Math.round de JS)
    return max(10, min(95, math.floor(100 * (a + 5) / (a + d + 10) + 0.5)))
def reach3(ground, dh): return math.hypot(ground, dh)


# ---------- règles actuelles (port exact de decide) ----------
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
    sp = s.get('spells') or {}
    b = sp.get('boost')
    if b and b['ready'] and s['hp'] * 100 <= max(s['fleeHp'], BOOST_HP) * s['hpMax']: return {'kind': 'cast', 'spell': b['id'], 'at': me}
    z = sp.get('zone')
    if z and z['ready']:
        inr = [f for f in foes if cheb(f, me) <= z['range']]
        best = sorted(({'f': f, 'n': sum(1 for g in foes if cheb(g, f) <= z['radius'])} for f in inr), key=lambda c: (-c['n'], c['f']['id']))
        if best and best[0]['n'] >= 2: return {'kind': 'cast', 'spell': z['id'], 'at': {'x': best[0]['f']['x'], 'y': best[0]['f']['y']}}
        far = pick_target([f for f in inr if f['attackedMe'] and not f['canHit']], me)
        if far and not any(f['canHit'] for f in foes): return {'kind': 'cast', 'spell': z['id'], 'at': {'x': far['x'], 'y': far['y']}}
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
def kill_hits(s, n):
    """Coups pour tuer cet ennemi : ses PV / (mes dégâts − son armure, au moins 1)."""
    return max(1, math.ceil(n['hp'] / max(1, s['damage'] - n['armor'])))
def harm(s, n):
    """Ce que cet ennemi me fait par coup : ses dégâts − mon armure (au moins 1)."""
    return max(1, n['damage'] - s['armor'])
def fleeing(s): return s['fleeHp'] > 0 and s['hp'] * 100 <= s['fleeHp'] * s['hpMax']

def slots(o):
    """K ennemis vus : légitimes d'abord, puis les plus proches, puis l'id."""
    s = o['self']; me = {'x': s['x'], 'y': s['y']}; ok = {e['id'] for e in legit_foes(o)}
    return sorted(o['enemies'], key=lambda e: (e['id'] not in ok, cheb(e, me), e['id']))[:K], ok

def legal_moves(o):
    """Pas permis au modèle : ceux des règles, sans quitter la plus grande de ses zones ; au-dessus du seuil de fuite, sans s'éloigner de ses ennemis."""
    s = o['self']; lim = max(s['zones']['combat'], s['zones']['aggro'], s['zones']['flee']); foes = legit_foes(o)
    gap = lambda c: min((cheb(c, f) for f in foes), default=0)
    me = {'x': s['x'], 'y': s['y']}
    return [m for m in o['moves'] if cheb(m, s['home']) <= lim and (fleeing(s) or gap(m) <= gap(me))]

def encode(o, intel=False):
    """intel (berserker) : par ennemi, + vie, énergie, armure, armure magique, dégâts de son arme, portée de son arme, arme à distance,
    puis le calcul de cible : 1 / coups pour le tuer, ce qu'il me fait par coup, rentabilité (ce qu'il me fait / coups pour le tuer)."""
    s = o['self']; z = s['zones']; combat = max(z['combat'], z['aggro']); r = max(combat, 1)
    can = s['energy'] >= s['attackCost']; sp = s.get('spells') or {}; zs, bs = sp.get('zone'), sp.get('boost')
    v = [s['hp'] / max(s['hpMax'], 1), s['energy'] / max(s['energyMax'], 1), float(can), min(1.0, s['attackCost'] / max(s['energyMax'], 1)),
         s['damage'] / (s['damage'] + 10), s['agility'] / (s['agility'] + 10), s['armor'] / (s['armor'] + 10), min(s['range'], 8) / 8,
         clip((s['home']['x'] - s['x']) / r, -2, 2), clip((s['home']['y'] - s['y']) / r, -2, 2),
         z['aggro'] / 10, combat / 10, float(fleeing(s)), min(s['h'], FLY) / FLY,
         float(bool(zs)), float(bool(zs and zs['ready'])), (zs['damage'] / (zs['damage'] + 20)) if zs else 0.0,
         float(bool(bs)), float(bool(bs and bs['ready'])), min(1.0, bs['hp'] / max(s['hpMax'], 1)) if bs else 0.0,
         min(1.0, bs['energy'] / max(s['energyMax'], 1)) if bs else 0.0]
    sl, ok = slots(o); me = {'x': s['x'], 'y': s['y']}; foes = [e for e in o['enemies'] if e['id'] in ok]
    for i in range(K):
        if i >= len(sl): v += [0.0] * (N_ENEMY + (N_INTEL if intel else 0)); continue
        e = sl[i]
        v += [1.0, clip((e['x'] - s['x']) / 5, -2, 2), clip((e['y'] - s['y']) / 5, -2, 2), min(cheb(e, me), 10) / 5,
              clip((e['rank'] - s['rank']) / 3, -2, 2), HEALTH.index(e['health']) / 3, float(e['attackedMe']), float(e['canHit'] and can),
              float(e['id'] in ok), min(e['h'], FLY) / FLY, float(bool(zs and zs['ready'] and cheb(e, me) <= zs['range'])),
              (min(sum(1 for g in foes if cheb(g, e) <= zs['radius']), 4) / 4) if zs else 0.0]
        if intel:
            n = e['intel']
            v += [n['hp'] / max(n['hpMax'], 1), n['energy'] / max(n['energyMax'], 1), n['armor'] / (n['armor'] + 10), n['magicArmor'] / (n['magicArmor'] + 10),
                  n['damage'] / (n['damage'] + 10), min(n['reach'], 10) / 10, float(n['ranged'])]
            k, d = kill_hits(s, n), harm(s, n)
            v += [1 / k, d / (d + 10), (d / k) / (d / k + 5)]
    mv = {(m['x'] - s['x'], m['y'] - s['y']) for m in legal_moves(o)}
    v += [float(d in mv) for d in DIRS]
    return v

def mask(o):
    s = o['self']; m = [True] + [False] * (N_ACT - 1); sp = s.get('spells') or {}; zs, bs = sp.get('zone'), sp.get('boost')
    mv = {(c['x'] - s['x'], c['y'] - s['y']) for c in legal_moves(o)}
    for i, d in enumerate(DIRS): m[A_MOVE + i] = d in mv
    sl, ok = slots(o); me = {'x': s['x'], 'y': s['y']}; foes = [e for e in o['enemies'] if e['id'] in ok]
    for i, e in enumerate(sl):
        m[A_ATK + i] = e['id'] in ok and e['canHit'] and s['energy'] >= s['attackCost']
        # zone (délai 24 h) : sur un groupe d'au moins 2, ou sur un attaquant qu'il ne peut pas toucher
        m[A_ZONE + i] = bool(zs and zs['ready'] and e['id'] in ok and cheb(e, me) <= zs['range']
                             and (sum(1 for g in foes if cheb(g, e) <= zs['radius']) >= 2 or (e['attackedMe'] and not (e['canHit'] and s['energy'] >= s['attackCost']))))
    m[A_BOOST] = bool(bs and bs['ready'] and s['hp'] * 100 <= BOOST_MAX * s['hpMax'])   # regain (délai 96 h) : en seconde moitié de vie
    return m

def to_action(o, a):
    s = o['self']
    if a == A_IDLE: return {'kind': 'idle'}
    if a < A_ATK:
        dx, dy = DIRS[a - A_MOVE]; to = next(m for m in o['moves'] if m['x'] == s['x'] + dx and m['y'] == s['y'] + dy)
        return {'kind': 'move', 'to': to, 'why': 'chase'}
    if a < A_ZONE: return {'kind': 'attack', 'target': slots(o)[0][a - A_ATK]['id']}
    if a < A_BOOST:
        e = slots(o)[0][a - A_ZONE]; return {'kind': 'cast', 'spell': s['spells']['zone']['id'], 'at': {'x': e['x'], 'y': e['y']}}
    return {'kind': 'cast', 'spell': s['spells']['boost']['id'], 'at': {'x': s['x'], 'y': s['y']}}


# ---------- monde simulé ----------
ROLES = ['tank', 'melee', 'melee', 'ranged', 'ranged', 'flyer']

class Fight:
    """Un monstre ancré au centre (au sol ou volant), un groupe de 1 à 5 joueurs (tanks, corps à corps, distance, cavaliers volants ;
    sorts offensifs, soins, invocations qui attaquent). step() n'expose que les pas où le modèle décide (ennemis légitimes)."""
    MAX_STEPS = 60

    def __init__(self, rnd: random.Random):
        R = self.R = rnd
        ag = R.randint(1, 5); cb = ag + R.randint(0, 5); fl = cb + R.randint(0, 4)
        self.size = c = fl + 6
        em = R.randint(20, 120); air = R.random() < .3
        rng_ = R.randint(6, 8) if air else (1 if R.random() < .75 else R.randint(2, 4))
        hm = R.randint(60, 400)
        sp = {}
        if R.random() < .8:
            sp['zone'] = dict(id=901, ready=R.random() < .9, range=3, radius=R.choice([1, 1, 1, 0, 2]), damage=R.randint(15, 60), cost=R.randint(5, 15))
        if R.random() < .8:
            sp['boost'] = dict(id=902, ready=R.random() < .9, hp=round(hm * R.uniform(.2, .6)), energy=R.randint(20, 60), strength=R.randint(2, 8), cost=0)
        self.m = dict(id=0, x=c, y=c, hp=hm, hpMax=hm, energy=em, energyMax=em, damage=R.randint(4, 30), agility=R.randint(0, 40),
                      armor=R.randint(0, 10), magicArmor=R.randint(0, 10), strength=0, range=rng_, rank=R.randint(1, 5), h=FLY if air else 0,
                      attackCost=R.randint(3, 8), zones=dict(aggro=ag, combat=cb, flee=fl), fleeHp=R.choice([0, 10, 20, 30, 50]), home=dict(x=c, y=c), spells=sp)
        self.cost = {(x, y): (1 if air else (math.inf if R.random() < .06 else R.choice([1, 1, 1, 2, 3]))) for x in range(2 * c + 1) for y in range(2 * c + 1)}
        self.cost[(c, c)] = 1
        self.p, self.summons = [], []
        n = R.choice([1, 1, 2, 2, 3, 3, 4, 5])
        ang = R.random() * 2 * math.pi; d0 = R.randint(2, cb + 3)   # le groupe arrive ensemble d'une direction
        for i in range(n):
            role = R.choice(ROLES)
            for _ in range(100):
                a = ang + R.uniform(-.6, .6); d = d0 + R.randint(0, 2)
                x, y = c + round(d * math.cos(a)), c + round(d * math.sin(a))
                if 0 <= x <= 2 * c and 0 <= y <= 2 * c and (x, y) != (c, c) and not self._occ_any(x, y): break
            hp = R.randint(40, 300) * (2 if role == 'tank' else 1)
            melee = role in ('tank', 'melee')
            q = dict(id=i + 1, x=x, y=y, hp=hp, hpMax=hp, rank=R.randint(1, 6), agility=R.randint(0, 40), role=role, speed=R.choice([1, 1, 2]),
                     armor=R.randint(15, 30) if role == 'tank' else R.randint(0, 10), magicArmor=R.randint(0, 15), pct=R.choice([50, 100, 100, 100, 150]),
                     h=FLY if role == 'flyer' else 0,
                     reach=(1 if R.random() < .8 else 2) if melee else R.randint(3, 5) + (FLY if role == 'flyer' else 0),
                     rate=R.choice([.5, 1, 1, 1.5]), attacked=False, gone=False, coward=R.random() < .2, atkCost=R.randint(3, 8),
                     spell=dict(dmg=R.randint(10, 40), range=4, cd=0, every=R.randint(3, 6)) if R.random() < .4 else None,
                     heal=dict(amount=R.randint(20, 60), cd=0, every=3) if R.random() < .2 else None)
            q['energy'] = q['energyMax'] = R.randint(80, 300)
            q['damage'] = max(1, round(R.randint(4, 24) * (1 - q['armor'] / 40)))   # l'armure lourde prend de la force : il frappe moins fort
            self.p.append(q)
            if R.random() < .25 and role != 'flyer':   # invocation qui attaque à ses côtés
                for dx, dy in DIRS:
                    if 0 <= x + dx <= 2 * c and 0 <= y + dy <= 2 * c and (x + dx, y + dy) != (c, c) and not self._occ_any(x + dx, y + dy):
                        hs = R.randint(30, 120)
                        self.summons.append(dict(owner=q['id'], x=x + dx, y=y + dy, hp=hs, hpMax=hs, damage=R.randint(3, 15), agility=R.randint(0, 30),
                                                 magicArmor=R.randint(0, 5), h=0, reach=1, speed=1)); break
        self.t = 0; self.done = False

    def _occ_any(self, x, y):
        return any((q['x'], q['y']) == (x, y) for q in self.p) or any((u['x'], u['y']) == (x, y) for u in self.summons)

    def alive(self): return [q for q in self.p if q['hp'] > 0 and not q['gone']]
    def units(self): return [u for u in self.summons if u['hp'] > 0 and any(q['id'] == u['owner'] for q in self.alive())]

    # -- observation (comme perceive) --
    def obs(self):
        m = self.m; c = self.size; occ = {(q['x'], q['y'], q['h']) for q in self.alive()} | {(u['x'], u['y'], u['h']) for u in self.units()}
        far = max(m['zones']['combat'], m['zones']['aggro'], m['zones']['flee']) + 1
        en = []
        for q in self.alive():
            if cheb(q, m['home']) > far: continue
            en.append(dict(id=q['id'], x=q['x'], y=q['y'], rank=q['rank'], health=health(q['hp'], q['hpMax']), attackedMe=q['attacked'],
                           canHit=reach3(cheb(q, m), abs(m['h'] - q['h'])) <= m['range'], h=q['h'],
                           intel=dict(hp=q['hp'], hpMax=q['hpMax'], energy=q['energy'], energyMax=q['energyMax'], armor=q['armor'], magicArmor=q['magicArmor'],
                                      damage=q['damage'], reach=q['reach'] - (FLY if q['role'] == 'flyer' else 0), ranged=q['role'] in ('ranged', 'flyer'))))
        mv = []
        for dx, dy in DIRS:   # case prise sur la même couche (sol / vol)
            x, y = m['x'] + dx, m['y'] + dy
            if not (0 <= x <= 2 * c and 0 <= y <= 2 * c) or (x, y, m['h']) in occ: continue
            k = self.cost[(x, y)]
            if k <= m['energy']: mv.append(dict(x=x, y=y, cost=k))
        sp = {k: {**v, 'ready': v['ready'] and m['energy'] >= v['cost']} for k, v in m['spells'].items()}
        return dict(self={**{k: v for k, v in m.items() if k != 'spells'}, 'spells': sp}, enemies=en, moves=mv)

    # -- le monstre agit --
    def _hurt(self, q, d):
        d = min(d, q['hp']); q['hp'] -= d; return d / q['hpMax'] + (1.0 if q['hp'] <= 0 else 0.0)

    def _monster(self, a):
        m = self.m; r = 0.0
        if a['kind'] == 'move':
            m['energy'] -= a['to']['cost']; m['x'], m['y'] = a['to']['x'], a['to']['y']
        elif a['kind'] == 'attack':
            m['energy'] -= m['attackCost']; q = next(q for q in self.p if q['id'] == a['target'])
            if self.R.random() * 100 < hit_chance(m['agility'], q['agility']):
                r += self._hurt(q, math.ceil(max(1, m['damage'] - q['armor']) * q['pct'] / 100))
        elif a['kind'] == 'cast' and a['spell'] == 902:   # regain : PV et énergie (bornés au max), force (dégâts) ; une seule fois
            b = m['spells']['boost']; b['ready'] = False; m['energy'] -= b['cost']
            m['hp'] = min(m['hpMax'], m['hp'] + b['hp']); m['energy'] = min(m['energyMax'], m['energy'] + b['energy']); m['damage'] += b['strength']
        elif a['kind'] == 'cast':   # zone : joueurs et invocations à `radius` de la case visée ; esquive, armure magique, sensibilité de race
            z = m['spells']['zone']; z['ready'] = False; m['energy'] -= z['cost']; at = a['at']
            for q in self.alive() + self.units():
                if cheb(q, at) > z['radius'] or self.R.random() * 100 >= hit_chance(m['agility'], q['agility']): continue
                d = math.ceil(max(1, z['damage'] - q['magicArmor']) * q.get('pct', 100) / 100)
                if 'role' in q: r += self._hurt(q, d)
                else: dd = min(d, q['hp']); q['hp'] -= dd; r += 0.3 * dd / q['hpMax']
        return r

    # -- les joueurs et leurs invocations agissent --
    def _hit_monster(self, att, dmg, magic=False):
        m = self.m
        if m['hp'] <= 0 or self.R.random() * 100 >= hit_chance(att['agility'], m['agility']): return 0
        d = min(max(1, dmg - (m['magicArmor'] if magic else m['armor'])), m['hp']); m['hp'] -= d; return d

    def _players(self):
        m = self.m; home = m['home']; taken = 0; R = self.R
        for q in self.alive():
            if m['hp'] <= 0: break
            d = cheb(q, m); low = q['hp'] < .4 * q['hpMax']
            if q['heal'] and q['heal']['cd'] <= 0 and q['energy'] >= 10:   # soigneur : le plus blessé du groupe à 4 cases (10 d'énergie)
                hurt = min((o for o in self.alive() if cheb(o, q) <= 4), key=lambda o: o['hp'] / o['hpMax'])
                if hurt['hp'] < .7 * hurt['hpMax']:
                    hurt['hp'] = min(hurt['hpMax'], hurt['hp'] + q['heal']['amount']); q['heal']['cd'] = q['heal']['every']; q['energy'] -= 10; continue
            if q['coward'] and low:
                self._walk(q, away=True)
                if cheb(q, home) > max(m['zones']['combat'], m['zones']['flee']) + 2: q['gone'] = True
                continue
            if q['spell'] and q['spell']['cd'] <= 0 and d <= q['spell']['range'] and q['energy'] >= 10:   # sort offensif : portée au sol, 10 d'énergie
                q['attacked'] = True; q['spell']['cd'] = q['spell']['every']; q['energy'] -= 10; taken += self._hit_monster(q, q['spell']['dmg'], magic=True); continue
            if reach3(d, abs(q['h'] - m['h'])) <= q['reach']:
                if q['role'] == 'ranged' and d < 2: self._walk(q, away=True); continue
                for _ in range(int(q['rate']) + (1 if R.random() < q['rate'] % 1 else 0)):
                    if q['energy'] < q['atkCost']: break   # épuisé : il ne frappe plus
                    q['energy'] -= q['atkCost']; q['attacked'] = True; taken += self._hit_monster(q, q['damage'])
            else: self._walk(q)
        for u in self.units():   # invocation : au contact, elle frappe ; la menace va à son maître
            if m['hp'] <= 0: break
            if reach3(cheb(u, m), abs(u['h'] - m['h'])) <= 1:
                next(q for q in self.p if q['id'] == u['owner'])['attacked'] = True; taken += self._hit_monster(u, u['damage'])
            else: self._walk(u)
        for q in self.alive():
            for k in ('spell', 'heal'):
                if q[k]: q[k]['cd'] -= 1
            if cheb(q, home) > max(m['zones']['combat'], m['zones']['aggro']): q['attacked'] = False   # menace effacée hors zone de combat
        return taken

    def _walk(self, q, away=False):
        m = self.m; c = self.size; dh = abs(q['h'] - m['h'])
        ideal = max(1, int(math.sqrt(max(0, q['reach'] ** 2 - dh ** 2))))   # distance au sol où il touche encore
        for _ in range(q['speed']):
            occ = {(o['x'], o['y']) for o in self.alive() + self.units() if o is not q and o['h'] == q['h']}
            if q['h'] == m['h']: occ.add((m['x'], m['y']))
            opts = [(q['x'] + dx, q['y'] + dy) for dx, dy in DIRS if 0 <= q['x'] + dx <= 2 * c and 0 <= q['y'] + dy <= 2 * c and (q['x'] + dx, q['y'] + dy) not in occ]
            if not opts: return
            dd = lambda p: max(abs(p[0] - m['x']), abs(p[1] - m['y']))
            if away: x, y = max(opts, key=lambda p: (dd(p), -p[0], -p[1]))
            else:   # approche jusqu'à sa portée (un tireur reste à distance)
                x, y = min(opts, key=lambda p: (abs(dd(p) - ideal), (p[0] - m['x']) ** 2 + (p[1] - m['y']) ** 2))
                if abs(dd((x, y)) - ideal) >= abs(dd((q['x'], q['y'])) - ideal): return
            q['x'], q['y'] = x, y

    def _tick(self, action):
        """Récompense : dégâts infligés (part des PV de la cible) + 1 par joueur vaincu (+ 0,3 × part des PV des invocations
        touchées par la zone) − dégâts subis (part de ses PV) − 2 à sa mort."""
        r = self._monster(action); taken = self._players(); m = self.m
        r -= taken / m['hpMax']; self.t += 1
        if m['hp'] <= 0: r -= 2.0; self.done = True
        elif not self.alive() or self.t >= self.MAX_STEPS: self.done = True
        return r

    def advance(self):
        r = 0.0
        while not self.done and not legit_foes(self.obs()): r += self._tick(rules_decide(self.obs()))
        return r

    def step(self, a_index=None, policy='model'):
        o = self.obs(); act = rules_decide(o) if policy == 'rules' else to_action(o, a_index)
        return self._tick(act) + (0.0 if self.done else self.advance())
