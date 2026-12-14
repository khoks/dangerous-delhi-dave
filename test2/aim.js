// Aiming must not have changed in pass 6. The same grid of targets is offered to the aiming code (DDD.E2.aimJet) of the
// new build and of Version 13, in the same room, and every answer has to match: what was hit, how far the jet went, and
// whether it ended on a wall. Three places for the target (Dave's own floor, a ledge above, the floor below a ledge),
// nine distances, three aims (straight, up, down), ten kinds of target, plus a few two-target arrangements.
const H = require('./harness');

const MATRIX = () => {
  const T = window.T, E = T.E;
  T.seed(1); const G = T.play(3, 1);                      // Level 4: the tomb is a long flat room
  G.enemies.length = 0; G.shots.length = 0;
  const d = G.dave, FLOOR = 416, X = 1000;
  const SPEC = { zombie: [20, 50], doze: [20, 50], chappal: [20, 50], bandar: [30, 24], makdi: [20, 14], chuha: [24, 14], jhaag: [26, 18], chamgadad: [24, 16], pot: [22, 26], crate: [28, 28], smogcloud: [30, 24] };
  const make = (kind, x, y) => ({ type: kind === 'doze' ? 'zombie' : kind, state: kind === 'doze' ? 'doze' : 'walk', x, y, w: SPEC[kind][0], h: SPEC[kind][1], hp: 2 });
  const DIST = [30, 60, 100, 140, 190, 240, 300, 350, 380];
  const PLACE = { level: [FLOOR, FLOOR], above: [FLOOR, FLOOR - 96], below: [FLOOR - 96, FLOOR] };     // [Dave's feet, the target's feet]
  const ask = (dy, aim, face) => { d.x = X; d.y = dy; d.face = face; d.aim = aim; const j = E.aimJet(G); return (j.hit ? j.hit.tag : j.wall ? 'wall' : 'air') + ':' + Math.round(j.len); };
  const cells = {};
  for (const kind of Object.keys(SPEC)) if (kind !== 'smogcloud') for (const place of Object.keys(PLACE)) for (const dist of DIST) for (const aim of [0, -1, 1]) for (const face of [1, -1]) {
    const e = make(kind, X + face * dist, PLACE[place][1]); e.tag = 'T'; G.enemies.length = 0; G.enemies.push(e);
    cells[[kind, place, dist, aim, face].join('/')] = ask(PLACE[place][0], aim, face);
  }
  // two things in the line of fire: which one gets the squirt
  const PAIRS = { 'pot then zombie': [['pot', 80, 0], ['zombie', 170, 0]], 'zombie then pot': [['zombie', 80, 0], ['pot', 170, 0]], 'pot then sleeping zombie': [['pot', 80, 0], ['doze', 170, 0]],
    'sleeping zombie then pot': [['doze', 80, 0], ['pot', 170, 0]], 'crate then rat': [['crate', 70, 0], ['chuha', 150, 0]], 'smog then zombie': [['smogcloud', 80, -10], ['zombie', 170, 0]],
    'monkey above, zombie level': [['bandar', 110, -96], ['zombie', 200, 0]], 'bat above, pot level': [['chamgadad', 120, -80], ['pot', 90, 0]], 'two zombies': [['zombie', 120, 0], ['zombie', 150, 0]] };
  for (const name of Object.keys(PAIRS)) for (const aim of [0, -1, 1]) for (const face of [1, -1]) {
    G.enemies.length = 0; PAIRS[name].forEach((p, i) => { const e = make(p[0], X + face * p[1], FLOOR + p[2]); e.tag = 'ABC'[i] + '.' + p[0]; G.enemies.push(e); });
    cells[[name, aim, face].join('/')] = ask(FLOOR, aim, face);
  }
  G.enemies.length = 0;
  return cells;
};

module.exports = {
  name: 'aiming is unchanged from Version 13',
  async run(page) {
    const now = await page.evaluate(MATRIX);
    const old = await H.open('dist/v13.html'); const was = await old.page.evaluate(MATRIX); const oldErr = old.errors.slice(); await old.close();
    const keys = Object.keys(now), res = [];
    const diff = keys.filter(k => now[k] !== was[k]);
    const hits = keys.filter(k => now[k].startsWith('T') || /^[ABC]\./.test(now[k])).length;
    res.push({ name: 'same list of cases in both builds', ok: keys.length === Object.keys(was).length && keys.length > 900, info: keys.length + ' cases' });
    res.push({ name: 'every answer matches Version 13', ok: diff.length === 0, info: diff.length ? diff.length + ' differ, e.g. ' + diff.slice(0, 4).map(k => k + ' ' + was[k] + ' -> ' + now[k]).join('; ') : keys.length + ' of ' + keys.length + ' the same; ' + hits + ' are hits' });
    // the matrix has to be a real test: it must contain hits, misses and walls
    res.push({ name: 'the cases include hits, misses into air and jets that end on a wall', ok: hits > 200 && keys.some(k => now[k].startsWith('air')) && keys.some(k => now[k].startsWith('wall')), info: hits + ' hits, ' + keys.filter(k => now[k].startsWith('air')).length + ' air, ' + keys.filter(k => now[k].startsWith('wall')).length + ' wall' });
    res.push({ name: 'a zombie 100 px ahead on the same floor is hit by a straight squirt', ok: now['zombie/level/100/0/1'].startsWith('T') && now['zombie/level/100/0/-1'].startsWith('T'), info: now['zombie/level/100/0/1'] });
    res.push({ name: 'a zombie 380 px away is out of reach', ok: !now['zombie/level/380/0/1'].startsWith('T'), info: now['zombie/level/380/0/1'] });
    res.push({ name: 'with a matka in front of a zombie, the zombie gets the squirt', ok: now['pot then zombie/0/1'].startsWith('B.zombie'), info: now['pot then zombie/0/1'] });
    res.push({ name: 'with a matka in front of a sleeping zombie, the nearer one gets it', ok: now['pot then sleeping zombie/0/1'].startsWith('A.pot'), info: now['pot then sleeping zombie/0/1'] });
    res.push({ name: 'Version 13 page ran without errors', ok: oldErr.length === 0, info: oldErr.join(' | ').slice(0, 200) });
    return res;
  }
};
