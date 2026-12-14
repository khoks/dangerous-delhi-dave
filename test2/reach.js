// Where can Dave get to, and can he always get out again? (Rebuilt in pass 7: the reachability and dead-end check.)
//
// The check plays the real engine. From the level's start it tries a fixed set of moves from every standing place it
// has found: short and long walks, hops and full jumps from a standstill and from a run, jumps off the very edge of a
// ledge, jumps steered back or sideways in the air, dropping through a one-way floor, going down through a hatch, and
// using a door. Each move is run through DDD.E2.tick with no enemies in the level and one heart, so black water, foam
// and fire end the move. Where Dave comes to rest becomes a new standing place (one for each 16 px of floor).
// From that map of places and moves it reports:
//   - whether the exit can be reached, and every pickup, checkpoint and door
//   - dead ends: places Dave can reach from which no sequence of these moves leads to the exit
// Every move it finds is one a player can make, so "can be reached" is certain. "Cannot" only means that none of these
// moves does it, and needs a look by eye.
// A move is also tried from a pixel to either side of its starting place. One that then ends somewhere else is marked
// "tight". The check asks that the exit can be reached from the start, and from every place easy moves lead to, without
// a tight move; and the scripted player's routes avoid tight moves wherever there is another way.
const H = require('./harness');

const INSTALL = () => {
  const T = window.T, E = T.E, D = window.DDD, K = E.K;
  T.graphs = T.graphs || {};
  // the moves. kind, direction, and the numbers each kind needs
  const MOVES = [];
  for (const dir of [-1, 1]) {
    MOVES.push({ k: 'walk', dir, n: 5 }, { k: 'walk', dir, n: 14 }, { k: 'walk', dir, n: 40 });
    for (const hold of [1, 99]) {
      for (const run of [0, 12]) MOVES.push({ k: 'jump', dir, hold, run });
      MOVES.push({ k: 'edge', dir, hold });
    }
    for (const t1 of [6, 12, 20]) MOVES.push({ k: 'jump', dir, hold: 99, run: 0, back: t1 });       // out, then back the other way
    for (const t1 of [8, 16, 24]) MOVES.push({ k: 'jump', dir, hold: 99, run: 0, late: t1 });       // straight up, then sideways
  }
  MOVES.push({ k: 'jump', dir: 0, hold: 99, run: 0 }, { k: 'drop' }, { k: 'hatch' }, { k: 'door' });
  T.MOVES = MOVES;
  T.TIGHT_COST = 900;      // a route takes a tight move only where there is no other way (15 seconds' worth)
  const inp = (dir, o) => Object.assign({ left: dir < 0, right: dir > 0, up: false, down: false, jump: false, fire: false, jumpPress: false, firePress: false, upPress: false }, o || {});

  // Run one move from where Dave stands. step(I) advances a tick and says whether he is still in play.
  // Returns the number of ticks, or -1 if the move ended a life or never came to rest.
  T.doMove = (G, m, step) => {
    const d = G.dave; let t = 0, g;
    const go = (I) => { t++; return step(I); };
    const land = (I) => { g = 0; while (!d.onGround && g++ < 260) if (!go(I)) return false; return d.onGround; };
    const rest = () => { g = 0; while ((!d.onGround || Math.abs(d.vx) > 0.05) && g++ < 300) if (!go(inp(0))) return false; return d.onGround && Math.abs(d.vx) <= 0.05; };
    if (m.k === 'walk') { for (let i = 0; i < m.n; i++) if (!go(inp(m.dir))) return -1; return rest() ? t : -1; }
    if (m.k === 'jump') {
      for (let i = 0; i < m.run; i++) if (!go(inp(m.dir))) return -1;
      if (!d.onGround && d.coyote <= 0) return -1;
      let j = 0; const first = m.late ? 0 : m.dir;
      if (!go(inp(first, { jump: true, jumpPress: true }))) return -1;
      if (d.onGround) return -1;                                         // the jump did not happen (a ceiling, or a squirt lock)
      g = 0;
      while (!d.onGround && g++ < 260) {
        j++; const dir = m.back ? (j < m.back ? m.dir : -m.dir) : m.late ? (j < m.late ? 0 : m.dir) : m.dir;
        if (!go(inp(dir, { jump: j < m.hold }))) return -1;
      }
      return rest() ? t : -1;
    }
    if (m.k === 'edge') {                                                // run to the end of the floor and jump at the last moment
      g = 0; let still = 0;
      while (d.onGround && g++ < 200) { if (!go(inp(m.dir))) return -1; still = Math.abs(d.vx) < 0.05 ? still + 1 : 0; if (still > 6) return -1; }
      if (d.onGround) return -1;
      if (!go(inp(m.dir, { jump: true, jumpPress: true }))) return -1;
      if (d.vy >= 0) return -1;                                          // too late: he just fell
      let j = 0; g = 0; while (!d.onGround && g++ < 260) { j++; if (!go(inp(m.dir, { jump: j < m.hold }))) return -1; }
      return rest() ? t : -1;
    }
    if (m.k === 'drop') {
      const y0 = d.y; if (!go(inp(0, { down: true, jump: true, jumpPress: true }))) return -1;
      for (let i = 0; i < 6; i++) if (!go(inp(0, { down: true }))) return -1;
      if (!rest()) return -1; return d.y > y0 + 4 ? t : -1;
    }
    if (m.k === 'hatch') {
      if (!E.onHatch(G.L, d)) return -1; const y0 = d.y;
      for (let i = 0; i < K.HATCH_HOLD + 10; i++) if (!go(inp(0, { down: true }))) return -1;
      if (!rest()) return -1; return d.y > y0 + 2 ? t : -1;
    }
    if (m.k === 'door') {
      const o = E.usableDoor(G); if (!o || o.exit) return -1;
      go(inp(0, { up: true, upPress: true })); g = 0; while (d.state === 'door' && g++ < 80) { t++; step(inp(0)); }
      return d.state === 'play' && rest() ? t : -1;
    }
    return -1;
  };

  T.reach = (idx, opt) => {
    opt = opt || {};
    const def = typeof idx === 'object' ? idx : D.LEVELS2[idx], G = E.newGame(0); E.startLevel(G, def); G.vw = 640; G.vh = 336;
    G.enemies = []; G.boss = null; G.L.waves = []; G.L.doors.forEach(o => { if (o.exit) o.locked = false; });      // nobody home: no enemies, no boss, no waves
    const L = G.L, d = G.dave;
    const tick = (I) => { G.stop = 0; E.tick(G, I); G.events.length = 0; return d.state === 'play' || d.state === 'door'; };
    for (let i = 0; i < 12; i++) tick(inp(0));
    const clean = JSON.stringify(d);
    const place = (x, y) => { Object.assign(d, JSON.parse(clean)); d.x = x; d.y = y; d.hp = 1; d.inv = 0; d.state = 'play'; G.shots.length = 0; };
    const keyOf = (x, y) => Math.round(x / 16) + ',' + Math.round(y);
    const inWall = () => { const x0 = Math.floor(d.x - d.w / 2), x1 = Math.floor(d.x + d.w / 2 - 1), ya = Math.floor(d.y - 2), yb = Math.floor(d.y - d.h + 2), ym = Math.floor(d.y - d.h / 2); return [x0, x1].some(x => [ya, ym, yb].some(y => E.solidPx(L, x, y))); };
    const nodes = new Map(), queue = [];
    const put = (x, y) => { const k = keyOf(x, y); let n = nodes.get(k); if (!n) { n = { k, x, y, out: [], exit: false, door: false }; nodes.set(k, n); queue.push(n); } return n; };
    const start = put(d.x, d.y);
    const shut0 = L.doors.filter(o => o.shut).length;
    let moves = 0, ticks = 0;
    const expand = (n, only) => {
      for (let mi = 0; mi < MOVES.length; mi++) {
        const m = MOVES[mi]; if (only && m.k !== only) continue;
        if (m.k === 'drop' || m.k === 'hatch' || m.k === 'door') {
          place(n.x, n.y);
          if (m.k === 'door' && !n.door) continue;
          if (m.k === 'hatch' && !E.onHatch(L, d)) continue;
        }
        place(n.x, n.y); const t = T.doMove(G, m, tick); moves++; ticks += Math.max(0, t);
        if (t < 0 || d.state !== 'play') continue;
        const ex = d.x, ey = d.y, to = put(ex, ey); if (to === n) continue;
        // Does the move still end in the same place when it starts a pixel to either side? One that does not is
        // "tight": a player can make it, but only from exactly the right spot.
        let tight = false;
        for (const off of [-1, 1]) {
          place(n.x + off, n.y); if (inWall()) continue;                // he could not be standing there in the first place
          const t2 = T.doMove(G, m, tick); moves++;
          if (t2 < 0 || d.state !== 'play' || Math.abs(d.x - ex) > 4 || Math.abs(d.y - ey) > 4) { tight = true; break; }       // (4 px either way: on stairs a pixel across is a pixel up)
        }
        const old = n.out.filter(e => e.to === to.k && !e.tight === !tight)[0];
        if (!old) n.out.push({ to: to.k, m: mi, t, tight }); else if (t < old.t) { old.m = mi; old.t = t; }
      }
    };
    const mark = (n) => { place(n.x, n.y); const o = E.usableDoor(G), any = L.doors.some(q => Math.abs(q.x - n.x) < 14 && Math.abs(q.y - n.y) < 6); n.door = any; n.exit = !!(o && o.exit); };
    let guard = 0;
    while (guard++ < 6) {
      while (queue.length) { const n = queue.shift(); mark(n); expand(n); if (nodes.size > 6000) break; }
      // doors that opened while exploring: try them again from the places that stand at a door
      let more = false; for (const n of nodes.values()) { mark(n); if (n.door) { const before = n.out.length; expand(n, 'door'); if (n.out.length > before) more = true; } }
      if (!queue.length && !more) break;
    }
    // what can be reached
    // (a potli is not one of the level's pickups: it is the bundle a lost life drops, and the moves tried here lose plenty)
    const items = L.items.filter(it => it.key !== 'potli').map((it, i) => ({ i, key: it.key, tx: Math.round(it.x / 32), ty: Math.round(it.y / 32), got: it.taken }));
    const cps = L.props.filter(p => p.cp).map(p => ({ name: p.name, tx: Math.floor(p.x / 32), ty: Math.round(p.y / 32) - 1, got: !!p.active }));
    const doors = L.doors.map(o => ({ id: o.id, tx: Math.floor(o.x / 32), ty: Math.round(o.y / 32) - 1, got: [...nodes.values()].some(n => Math.abs(o.x - n.x) < 14 && Math.abs(o.y - n.y) < 6), shut: !!o.shut }));
    // dead ends: reached places that cannot get to an exit place
    const back = new Map(); for (const n of nodes.values()) for (const e of n.out) { if (!back.has(e.to)) back.set(e.to, []); back.get(e.to).push(n.k); }
    const ok = new Set(), st = [...nodes.values()].filter(n => n.exit).map(n => n.k); st.forEach(k => ok.add(k));
    while (st.length) { const k = st.pop(); for (const p of back.get(k) || []) if (!ok.has(p)) { ok.add(p); st.push(p); } }
    const dead = [...nodes.values()].filter(n => !ok.has(n.k)).map(n => ({ tx: Math.floor(n.x / 32), ty: Math.round(n.y / 32) - 1, x: Math.round(n.x), y: Math.round(n.y) }));
    // the same two questions with forgiving moves only: which places can be reached from the start, and which of those can get out
    const fwd = new Set([start.k]), fs = [start.k]; while (fs.length) { const k = fs.pop(); for (const e of nodes.get(k).out) if (!e.tight && !fwd.has(e.to)) { fwd.add(e.to); fs.push(e.to); } }
    const backE = new Map(); for (const n of nodes.values()) for (const e of n.out) if (!e.tight) { if (!backE.has(e.to)) backE.set(e.to, []); backE.get(e.to).push(n.k); }
    const okE = new Set(), se = [...nodes.values()].filter(n => n.exit).map(n => n.k); se.forEach(k => okE.add(k));
    while (se.length) { const k = se.pop(); for (const p of backE.get(k) || []) if (!okE.has(p)) { okE.add(p); se.push(p); } }
    const where = (n) => ({ tx: Math.floor(n.x / 32), ty: Math.round(n.y / 32) - 1, x: Math.round(n.x), y: Math.round(n.y) });
    const needTight = [...nodes.values()].filter(n => !fwd.has(n.k)).map(where);                 // reached only through a tight move
    const tightOut = [...nodes.values()].filter(n => fwd.has(n.k) && !okE.has(n.k)).map(where);  // easy to get to, but the only ways on are tight
    let edges = 0, tights = 0; for (const n of nodes.values()) for (const e of n.out) { edges++; if (e.tight) tights++; }
    // cheapest way to the exit from every place (ticks), for the scripted player
    const dist = new Map(), next = new Map(); const pq = [...nodes.values()].filter(n => n.exit).map(n => [0, n.k]); pq.forEach(p => dist.set(p[1], 0));
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]); const [dk, k] = pq.shift(); if (dk > dist.get(k)) continue;
      for (const p of back.get(k) || []) { const pn = nodes.get(p); for (const e of pn.out) if (e.to === k) { const nd = dk + e.t + 6 + (e.tight ? T.TIGHT_COST : 0); if (!dist.has(p) || nd < dist.get(p)) { dist.set(p, nd); next.set(p, e); pq.push([nd, p]); } } }
    }
    T.graphs[def.id] = { nodes, dist, next, start: start.k, clean, def };
    return { level: def.id, name: def.name, places: nodes.size, moves, ticks, exit: [...nodes.values()].some(n => n.exit), fastest: dist.has(start.k) ? Math.round(dist.get(start.k) / 6) / 10 : null,
      items: items.length, itemsMissed: items.filter(i => !i.got), cps: cps.length, cpsMissed: cps.filter(c => !c.got), doors: doors.length, doorsMissed: doors.filter(o => !o.got),
      shutAtStart: shut0, shutNow: L.doors.filter(o => o.shut).length, dead: dead.slice(0, 60), deadCount: dead.length,
      edges, tights, needTight: needTight.slice(0, 40), needTightCount: needTight.length, tightOut: tightOut.slice(0, 40), tightOutCount: tightOut.length, exitEasy: fwd.size > 0 && [...nodes.values()].some(n => n.exit && fwd.has(n.k)) };
  };
};

// Known exceptions, each looked at by eye and explained. Format: 'level:tx,ty' for a pickup the moves cannot take.
const ACCEPT = {};

module.exports = {
  name: 'every level: reachable, and no dead ends',
  INSTALL,
  async run(page) {
    await page.evaluate(INSTALL);
    const res = [], n = await page.evaluate(() => DDD.LEVELS2.length);
    // First the check itself: a made-up level with a shaft too deep to jump out of and a token walled in. It has to
    // find both, and has to pass the same level without them.
    const self = await page.evaluate(() => {
      const D = window.DDD, T = window.T, make = (bad) => {
        const W = 40, Hh = 16, rows = []; for (let y = 0; y < Hh; y++) rows.push((y >= 8 ? '#' : '.').repeat(W).split(''));
        rows[7][2] = 'P'; rows[7][36] = 'E'; rows[7][8] = 't';
        if (bad) { for (let y = 8; y <= 14; y++) for (let x = 14; x <= 16; x++) rows[y][x] = '.';
          for (let y = 1; y <= 3; y++) for (let x = 24; x <= 26; x++) rows[y][x] = '#'; rows[2][25] = 't'; }
        return { id: bad ? 91 : 90, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[1].backdrop, tip: '', legend: { '#': 'cpfloor' }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(() => '.'.repeat(W)), props: [] };
      };
      // And the "tight" mark: two ledges with a two-tile gap between them, over a floor. Every jump and hop the check
      // found there is played again from the place itself and from a pixel to each side, in a fresh game, and the mark
      // has to agree with what happens. There must be some of each kind, or the per-level check would pass on nothing.
      const gap = (() => {
        const W = 40, Hh = 16, rows = []; for (let y = 0; y < Hh; y++) rows.push((y >= 12 ? '#' : '.').repeat(W).split(''));
        rows[11][2] = 'P'; rows[11][36] = 'E'; for (const x of [10, 11, 14, 15, 18, 19, 23, 24, 29, 30]) rows[10][x] = '-';      // ledges two tiles up, with gaps of two, two, three and four tiles
        const def = { id: 92, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[1].backdrop, tip: '', legend: { '#': 'cpfloor', '-': D.LEVELS2[2].legend['-'] }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(() => '.'.repeat(W)), props: [] };
        const rep = T.reach(def), GR = T.graphs[92], E = T.E, inp = (dir, o) => Object.assign({ left: dir < 0, right: dir > 0, up: false, down: false, jump: false, fire: false, jumpPress: false, firePress: false, upPress: false }, o || {});
        const play = (x, y, m) => { const G = E.newGame(0); E.startLevel(G, def); G.vw = 640; G.vh = 336; G.enemies = []; const d = G.dave; const tick = (I) => { G.stop = 0; E.tick(G, I); G.events.length = 0; return d.state === 'play'; };
          for (let i = 0; i < 12; i++) tick(inp(0)); d.x = x; d.y = y; d.hp = 1; d.inv = 0; const t = T.doMove(G, m, tick); return t < 0 ? null : [d.x, d.y]; };
        let tight = 0, easy = 0, wrong = 0, eg = '';
        for (const n of GR.nodes.values()) { if (n.x < 64 || n.x > W * 32 - 64) continue; for (const e of n.out) {
          const m = T.MOVES[e.m]; if (m.k !== 'jump' && m.k !== 'edge') continue;
          const at = play(n.x, n.y, m), ends = [play(n.x - 1, n.y, m), play(n.x + 1, n.y, m)];
          const same = !!at && ends.every(q => q && Math.abs(q[0] - at[0]) <= 4 && Math.abs(q[1] - at[1]) <= 4);
          if (e.tight) tight++; else easy++;
          if (!!e.tight === same) { wrong++; if (!eg) eg = n.k + ' ' + JSON.stringify(m) + ' marked ' + (e.tight ? 'tight' : 'easy') + ', ends ' + JSON.stringify([at, ends]); }
        } }
        return { tight, easy, wrong, eg, exit: rep.exit, dead: rep.deadCount };
      })();
      return { good: T.reach(make(false)), bad: T.reach(make(true)), gap };
    });
    res.push({ name: 'the check passes a plain level', ok: self.good.exit && self.good.itemsMissed.length === 0 && self.good.deadCount === 0, info: self.good.places + ' places' });
    res.push({ name: 'the check finds a shaft with no way out', ok: self.bad.exit && self.bad.deadCount > 0 && self.bad.dead.every(o => o.tx >= 14 && o.tx <= 16 && o.ty === 14), info: self.bad.deadCount + ' dead-end places, all at the bottom of the shaft: ' + [...new Set(self.bad.dead.map(o => o.tx + ',' + o.ty))].join(' ') });
    res.push({ name: 'the check finds a walled-in pickup', ok: self.bad.itemsMissed.length === 1 && self.bad.itemsMissed[0].tx === 25 && self.bad.itemsMissed[0].ty === 2, info: JSON.stringify(self.bad.itemsMissed) });
    res.push({ name: 'the tight mark agrees with playing each jump from a pixel to either side', ok: self.gap.wrong === 0 && self.gap.tight > 0 && self.gap.easy > 0 && self.gap.exit, info: self.gap.tight + ' tight and ' + self.gap.easy + ' easy jumps and hops replayed' + (self.gap.wrong ? '; ' + self.gap.wrong + ' disagree, e.g. ' + self.gap.eg : '') });
    for (let i = 0; i < n; i++) {
      const t0 = Date.now(), r = await page.evaluate((i) => window.T.reach(i), i), L = 'Level ' + r.level + ': ';
      const acc = (kind, o) => ACCEPT[r.level + ':' + kind + ':' + o.tx + ',' + o.ty];
      const items = r.itemsMissed.filter(o => !acc('item', o)), dead = r.dead.filter(o => !acc('dead', o));
      res.push({ name: L + 'the exit can be reached', ok: r.exit, info: r.places + ' standing places, ' + r.moves + ' moves tried, quickest way through ' + r.fastest + ' s (' + Math.round((Date.now() - t0) / 1000) + ' s to check)' });
      res.push({ name: L + 'every pickup can be taken', ok: items.length === 0, info: items.length ? items.length + ' of ' + r.items + ' out of reach: ' + items.slice(0, 12).map(o => o.key + ' at ' + o.tx + ',' + o.ty).join('; ') : r.items + ' of ' + r.items });
      res.push({ name: L + 'every checkpoint and door can be reached', ok: r.cpsMissed.length === 0 && r.doorsMissed.length === 0 && r.shutNow === 0, info: r.cpsMissed.map(o => o.name + ' at ' + o.tx + ',' + o.ty).concat(r.doorsMissed.map(o => 'door ' + o.id + ' at ' + o.tx + ',' + o.ty)).join('; ') + (r.shutNow ? ' ' + r.shutNow + ' short-cut door(s) never opened' : '') || r.cps + ' checkpoints, ' + r.doors + ' doors' });
      res.push({ name: L + 'no dead ends', ok: dead.length === 0, info: dead.length ? r.deadCount + ' places with no way to the exit, e.g. tiles ' + [...new Set(dead.map(o => o.tx + ',' + o.ty))].slice(0, 14).join(' ') : '' });
      res.push({ name: L + 'the way out never depends on a pixel-tight move', ok: r.exitEasy && r.tightOutCount === 0, info: r.tightOutCount ? r.tightOutCount + ' places whose only ways on are tight, e.g. tiles ' + [...new Set(r.tightOut.map(o => o.tx + ',' + o.ty))].slice(0, 14).join(' ') : r.tights + ' of the ' + r.edges + ' moves found are tight (they fail from a pixel to one side) and none is needed' });
    }
    return res;
  }
};
if (require.main === module) {
  // node test2/reach.js [page] [level]: print the full report for one level or all
  (async () => {
    const h = await H.open(process.argv[2] || 'dist/dangerous-delhi-dave.html'); await h.page.evaluate(INSTALL);
    const n = await h.page.evaluate(() => DDD.LEVELS2.length), only = process.argv[3] ? +process.argv[3] - 1 : null;
    for (let i = 0; i < n; i++) { if (only != null && i !== only) continue; const t0 = Date.now(); const r = await h.page.evaluate((i) => window.T.reach(i), i); r.sec = Math.round((Date.now() - t0) / 100) / 10; console.log(JSON.stringify(r)); }
    await h.close();
  })();
}
