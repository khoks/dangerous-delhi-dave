// A scripted player that plays whole levels, with every enemy alive and the real rules (rebuilt in pass 7).
//
// It knows the way: the quickest route to the exit from the map of places and moves that test2/reach.js builds. It
// plays through the game's own input (held buttons and presses), one decision a tick:
//   - a boss in the room: keep clear of what is coming, soak him when he can be hurt, fetch water when low
//   - something hostile in reach that a squirt can hit: squirt it (it asks the game's own aiming code whether it can)
//   - a chappal about to arrive: jump it. Something close that cannot be hit: back off for a moment
//   - an empty or nearly empty tank with nothing near: stand and pump
//   - otherwise: step exactly onto the next place on the route and make the move that leads on from it
// After anything that throws it off (a hit, a new life) it finds where it is and carries on from there.
// It does not collect anything off the route, it never hesitates and it reacts within a tick. It shows that a level can
// be finished under the real rules and how long a direct run takes. It does not show how a person will fare.
//   node test2/runner.js [page] [runs] [toughness 0-2] [level]
const H = require('./harness');
const REACH = require('./reach');

const INSTALL = () => {
  const T = window.T, E = T.E, D = window.DDD, IN = T.IN, K = E.K;
  const inp = (dir, o) => Object.assign({ left: dir < 0, right: dir > 0, up: false, down: false, jump: false, fire: false, jumpPress: false, firePress: false, upPress: false }, o || {});
  const travel = (k) => { let v = 0, x = 0; for (let i = 0; i < k; i++) { v = Math.min(K.RUN, v + K.ACC); x += v; } while (v > 0) { v = Math.max(0, v - K.DEC); x += v; } return x; };
  const TR = []; for (let k = 0; k <= 40; k++) TR.push(travel(k));

  T.runLevel = (idx, mode, seed, opt) => {
    opt = opt || {};
    const def = D.LEVELS2[idx]; if (!T.graphs[def.id]) T.reach(idx);
    const GR = T.graphs[def.id];
    // The quickest way on from every place, with the doors as they are now: a short-cut door that has not been opened
    // from its far end yet cannot be used.
    const back = new Map(); for (const n of GR.nodes.values()) for (const e of n.out) { if (!back.has(e.to)) back.set(e.to, []); back.get(e.to).push(n); }
    let next = new Map(), dist = new Map(), shutKey = '';
    const doorOf = (n) => G.L.doors.filter(o => Math.abs(o.x - n.x) < 14 && Math.abs(o.y - n.y) < 6)[0];
    const plan = () => {
      next = new Map(); dist = new Map(); const pq = [];
      for (const n of GR.nodes.values()) if (n.exit) { dist.set(n.k, 0); pq.push([0, n.k]); }
      while (pq.length) {
        pq.sort((a, b) => a[0] - b[0]); const [dk, k] = pq.shift(); if (dk > dist.get(k)) continue;
        for (const pn of back.get(k) || []) for (const e of pn.out) {
          if (e.to !== k) continue;
          if (T.MOVES[e.m].k === 'door') { const o = doorOf(pn); if (!o || o.shut || !o.pair) continue; }
          const nd = dk + e.t + 6 + (e.tight ? T.TIGHT_COST : 0);       // a move that only works from the exact pixel is a last resort
          if (!dist.has(pn.k) || nd < dist.get(pn.k)) { dist.set(pn.k, nd); next.set(pn.k, e); pq.push([nd, pn.k]); }
        }
      }
    };
    T.seed(seed == null ? 1 : seed);
    // (opt.here: the level is already under way, reached through the map: play on from where the game is)
    let G = opt.here ? T.G() : T.play(idx, mode == null ? 1 : mode), frames = 0;
    const LIMIT = (opt.maxSec || 360) * 60;
    const st = { level: idx + 1, mode: ['AARAAM SE', 'DILLIWALA', '1991'][mode == null ? 1 : mode], seed, finished: false, over: false, why: '', sec: 0, deaths: 0, squirts: 0, moves: 0, lost: 0, got: 0, items: 0 };
    const playing = () => T.dbg.state().mode === 'play';
    const step = (I) => {
      let g = 0;
      do {
        IN.held = { left: I.left, right: I.right, up: I.up, down: I.down, jump: I.jump, fire: I.fire }; IN.edges = {};
        if (I.jumpPress) IN.edges.jump = true; if (I.firePress) IN.edges.fire = true; if (I.upPress) IN.edges.up = true;
        T.dbg.update(); frames++; if (!playing()) return false; G = T.G();
      } while (G.frozen && g++ < 90);
      const s = G.dave.state; return s === 'play' || s === 'door';
    };
    // where am I on the map of places?
    const cells = new Map(); for (const n of GR.nodes.values()) { const c = Math.round(n.x / 16); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(n); }
    const locate = (d) => {
      let best = null, bq = 1e9; const c = Math.round(d.x / 16);
      for (let i = c - 2; i <= c + 2; i++) for (const n of cells.get(i) || []) {
        const dx = Math.abs(n.x - d.x), dy = Math.abs(n.y - d.y); if (dx > 28 || dy > 24 || dy > dx + 2) continue;
        // among the places within a step of him, the one furthest along the route (so a short step forward counts)
        const q = (dx <= 20 && dy <= 2 && dist.has(n.k) ? dist.get(n.k) / 1000 : 100 + dx + dy * 2) + (dist.has(n.k) ? 0 : 500); if (q < bq) { bq = q; best = n; }
      }
      return best;
    };
    const alignTo = (x) => {
      let g = 0;
      while (g++ < 200) {
        const d = G.dave; if (d.state !== 'play') return false;
        if (Math.abs(d.vx) > 0.05 || !d.onGround) { if (!step(inp(0))) return false; continue; }
        // right after a squirt, and in the first moment of a flinch, his feet are held: wait, or the stillness reads as a wall
        if (d.fireCd > K.FIRE_CD - 9 || d.hurtT > 8) { if (!step(inp(0))) return false; continue; }
        const dx = x - d.x, ad = Math.abs(dx); if (ad <= 0.6) return true;
        let k = 1; while (k < 40 && TR[k + 1] <= ad + 0.25) k++;
        if (TR[k] > ad + 0.5) return ad < 1.2;
        const x0 = d.x; for (let i = 0; i < k; i++) if (!step(inp(dx > 0 ? 1 : -1))) return false;
        if (Math.abs(G.dave.x - x0) < 0.05 && k > 2) return false;            // a wall in the way
      }
      return false;
    };
    const tryAim = (e) => {
      const d = G.dave, f0 = d.face, a0 = d.aim, f = e.x < d.x ? -1 : 1; let got = null;
      for (const a of [0, -1, 1]) { d.face = f; d.aim = a; if (E.aimJet(G).hit === e) { got = { f, a }; break; } }
      d.face = f0; d.aim = a0; return got;
    };
    const fireAt = (s, dir) => { const d = G.dave; return inp(dir != null ? dir : (s.f !== d.face ? s.f : 0), { fire: true, firePress: d.fireCd === 0, up: s.a < 0, down: s.a > 0 }); };
    const hostile = (e) => !e.dead && !e.dying && !e.harmless && !e.boss && e.state !== 'intro' && e.type !== 'bhootSpawner' && !(e.type === 'bhoot' && (e.state === 'blink' || e.state === 'fade'));
    const water = () => (G.L.props || []).filter(p => E.WATER && E.WATER[p.name] && !(p.cool > 0) && (!p.cp || p.active));
    let evade = 0, calm = 0, ignore = 0, cut = false;
    const threat = () => {
      const d = G.dave; if (ignore > 0) { ignore--; return false; }
      for (const e of G.enemies) {
        if (!hostile(e)) continue;
        const dx = e.x - d.x, dy = (e.y - e.h / 2) - (d.y - 26); if (Math.abs(dx) > 230 || Math.abs(dy) > 120) continue;
        if (e.type === 'smogcloud' && (e.settled > 0 || Math.hypot(dx, dy) > 170)) continue;
        if (e.type === 'zombie' && e.state === 'doze' && Math.abs(dx) > 200) continue;
        if (Math.hypot(dx, dy) < 70 && calm <= 0) return true;
        if (d.ammo > 0 && d.fireCd === 0 && tryAim(e)) return true;
      }
      for (const s of G.shots) { if (s.k && s.k !== 'chappal') continue; const dx = s.x - d.x; if (dx * s.vx < 0 && Math.abs(dx) < 84 && Math.abs(s.y - (d.y - 30)) < 36) return true; }
      return false;
    };
    const combat = () => {
      const d = G.dave; let best = null, bq = 1e9, near = null, nd = 1e9, any = false;
      for (const e of G.enemies) {
        const mirror = e.type === 'bhootSpawner' && e.left > 0 && !e.broken && !e.dead, smog = e.type === 'smogcloud';
        if (!mirror && !hostile(e)) continue;
        const dx = e.x - d.x, dy = (e.y - e.h / 2) - (d.y - 26), dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > 300 || Math.abs(dy) > 150) continue;
        if (e.type === 'zombie' && e.state === 'doze' && Math.abs(dx) > 200) continue;
        if (smog && (e.settled > 0 || dist > 170)) continue;                      // settled smog is no threat; far smog is not worth water
        if (!mirror) { any = true; if (dist < nd) { nd = dist; near = e; } }
        if (d.ammo > 0) { let s = tryAim(e); if (!s && smog) { const f = dx < 0 ? -1 : 1, f0 = d.face, a0 = d.aim; for (const a of [0, -1, 1]) { d.face = f; d.aim = a; if (E.aimJet(G).hit === e) { s = { f, a }; break; } } d.face = f0; d.aim = a0; }
          const q = dist + (mirror ? 250 : 0); if (s && q < bq) { bq = q; best = s; } }
      }
      for (const s of G.shots) {                                                   // a chappal about to arrive: jump it
        if (s.k && s.k !== 'chappal') continue;
        const dx = s.x - d.x; if (dx * s.vx < 0 && Math.abs(dx) < 84 && Math.abs(s.y - (d.y - 30)) < 36 && d.onGround) return inp(0, { jump: true, jumpPress: true });
      }
      if (best) return fireAt(best);
      if (near && nd < 76 && calm <= 0) { if (++evade > 45) { evade = 0; calm = 70; } return inp(near.x < d.x ? 1 : -1); }
      evade = 0; if (calm > 0) calm--;
      if (d.ammo === 0 && (!near || nd > 150)) return inp(0);
      if (d.ammo < 3 && !any) return inp(0);
      return null;
    };
    const bossTick = () => {
      const d = G.dave, B = G.boss, A = def.arena, ax0 = A[0] * 32 + 34, ax1 = (A[1] + 1) * 32 - 34;
      let away = 0, why = 1e9;
      const flee = (x, r) => { const q = Math.abs(x - d.x); if (q < r && q < why) { why = q; away = d.x < x ? -1 : d.x > x ? 1 : (d.x < (ax0 + ax1) / 2 ? 1 : -1); } };
      for (const s of G.shots) if (s.lx != null && (s.life || 60) - s.t < 75) flee(s.lx, s.k === 'patakha' ? 64 : 42);
      for (const h of (G.hands || [])) flee(h.x, 36);
      for (const b of (G.blasts || [])) flee(b.x, 60);
      if (B.type === 'machhar') { if (B.state === 'aim') flee(B.x, 9999); if (B.state === 'dive' && B.tx != null) flee(B.tx, 70); }
      if (!B.harmless && !B.dying && Math.abs(B.x - d.x) < B.w / 2 + 34 && (B.y - B.h) - d.y < 70) flee(B.x, B.w / 2 + 34);
      for (const e of G.enemies) if (hostile(e) && Math.hypot(e.x - d.x, (e.y - e.h / 2) - (d.y - 26)) < 44) flee(e.x, 60);
      if (away < 0 && d.x < ax0 + 8) away = 1; if (away > 0 && d.x > ax1 - 8) away = -1;
      let shot = null;
      if (d.ammo > 0) {
        if (B.vuln && !B.dying) shot = tryAim(B);
        if (!shot) { const m = G.enemies.filter(e => hostile(e) && Math.abs(e.x - d.x) < 150).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0]; if (m) shot = tryAim(m); }
        if (!shot && d.ammo >= 4) { const tub = G.enemies.filter(e => e.type === 'tub' && !e.flushed && Math.abs(e.x - d.x) < 130)[0]; if (tub) shot = tryAim(tub); }
      }
      const soft = B.type === 'machhar' ? B.state === 'stuck' : B.state === 'tired';
      const wantWater = d.ammo === 0 || (d.ammo <= 2 && !soft);
      const wp = water().sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0];
      if (away) return shot && shot.f === away ? fireAt(shot, away) : inp(away);
      if (wantWater && wp) return inp(Math.abs(wp.x - d.x) > 6 ? (wp.x < d.x ? -1 : 1) : 0);
      if (wantWater && !wp) return inp(0);
      if (shot) return fireAt(shot);
      const dx = B.x - d.x, want = B.type === 'machhar' ? (soft ? 66 : 130) : 150; let dir = 0;
      if (Math.abs(dx) > want + 30) dir = dx > 0 ? 1 : -1; else if (Math.abs(dx) < want - 30) dir = dx > 0 ? -1 : 1;
      if (dir < 0 && d.x < ax0 + 8) dir = 1; if (dir > 0 && d.x > ax1 - 8) dir = -1;
      return inp(dir);
    };
    let lastK = null, same = 0, wander = 0, deaths0 = 0; st.log = [];
    while (frames < LIMIT && playing()) {
      G = T.G(); const d = G.dave;
      const sk = G.L.doors.map(o => o.shut ? '1' : '0').join(''); if (sk !== shutKey) { shutKey = sk; plan(); }
      if (G.stats && G.stats.deaths > deaths0) { deaths0 = G.stats.deaths; st.log.push({ at: Math.floor(d.x / 32) + ',' + (Math.round(d.y / 32) - 1), sec: Math.round(G.stats.ticks / 60), why: T.dbg.said() }); }
      if (d.state !== 'play') { step(inp(0)); continue; }
      const B = G.boss;
      if (B && B.seen && !B.dead && d.x > def.arena[0] * 32 - 40) { step(bossTick()); continue; }
      if (!d.onGround) { step(inp(0)); continue; }
      const c = combat(); if (opt.trace) { st.tr = st.tr || []; st.tr.push([frames, Math.round(d.x), Math.round(d.y), d.ammo, c ? (c.fire ? 'fire' + (c.up ? 'U' : c.down ? 'D' : '') : c.left ? 'L' : c.right ? 'R' : c.jump ? 'J' : 'wait') : '-', cut ? 'cut' : ''].join(' ')); if (st.tr.length > 60) st.tr.shift(); }
      if (c) { cut = false; if (c.fire && c.firePress) st.squirts++; step(c); continue; }
      if (cut) { ignore = 45; cut = false; }                 // broke off a move for something there is nothing to do about: carry on regardless for a moment
      const n = locate(d);
      if (!n) { st.lost++; wander++; step(inp(wander % 60 < 30 ? 1 : -1, { jump: wander % 45 === 0, jumpPress: wander % 45 === 0 })); if (st.lost > 900) { st.why = 'lost at ' + Math.round(d.x) + ',' + Math.round(d.y); break; } continue; }
      if (n.exit) { const o = E.usableDoor(G); if (o && o.exit) { step(inp(0, { up: true, upPress: true })); continue; } }
      const e = next.get(n.k);
      if (!e) { if (n.exit) { if (!alignTo(n.x)) step(inp(0)); continue; } st.why = 'no way on from ' + n.k; break; }
      same = n.k === lastK ? same + 1 : 0; lastK = n.k;
      if (same > 0 && same % 4 === 0) { ignore = 100; calm = 100; }      // three false starts from the same place: go anyway, and take what comes
      if (same > 40) { st.why = 'stuck at ' + n.k + ' (' + Math.floor(n.x / 32) + ',' + (Math.round(n.y / 32) - 1) + ') move ' + JSON.stringify(T.MOVES[e.m]); break; }
      if (Math.abs(d.x - n.x) > 0.6 || Math.abs(d.vx) > 0.05) { if (!alignTo(n.x)) { /* could not stand on the spot: make the move from here */ } if (Math.abs(G.dave.y - n.y) > 24) continue; }
      if (G.dave.state !== 'play' || !G.dave.onGround) continue;
      // While he is on the ground he keeps looking: a move is broken off the moment something hostile can be squirted
      // or is about to arrive, and the fight comes first. (In the air there is nothing to be done.)
      T.doMove(G, T.MOVES[e.m], (I) => { if (!step(I)) return false; const dd = G.dave; if (dd.onGround && dd.state === 'play' && threat()) { cut = true; return false; } return true; }); st.moves++;
    }
    G = T.G(); const S = G.stats || {};
    st.finished = !playing() && /^(tally|inter|victory)$/.test(T.dbg.state().mode); st.over = T.dbg.state().mode === 'gameover';      // (tally since pass 10; inter before it)
    st.sec = Math.round((S.ticks || 0) / 6) / 10; st.deaths = S.deaths || 0; st.got = S.got || 0; st.items = S.items || 0; st.frames = frames;
    if (!st.finished && !st.over && !st.why) st.why = 'ran out of time at ' + Math.round(G.dave.x) + ',' + Math.round(G.dave.y) + (G.boss && !G.boss.dead ? ' boss ' + G.boss.hp : '');
    return st;
  };
};

async function runs(file, n, mode, only) {
  const h = await H.open(file); await h.page.evaluate(REACH.INSTALL); await h.page.evaluate(INSTALL);
  const levels = await h.page.evaluate(() => DDD.LEVELS2.length), out = [];
  for (let i = 0; i < levels; i++) {
    if (only != null && i !== only) continue;
    const rs = await h.page.evaluate(([i, n, mode]) => { const a = []; for (let s = 1; s <= n; s++) a.push(window.T.runLevel(i, mode, 300 + s * 7)); return a; }, [i, n, mode]);
    const fin = rs.filter(r => r.finished), mean = (f, a) => a.length ? a.reduce((x, r) => x + f(r), 0) / a.length : NaN, secs = fin.map(r => r.sec).sort((a, b) => a - b);
    out.push({ level: i + 1, runs: n, finished: fin.length, log: rs.filter(r => !r.finished).slice(0, 1).map(r => r.log.map(l => l.sec + 's ' + l.at + ' ' + l.why).join(' | '))[0], deaths: +mean(r => r.deaths, rs).toFixed(2), best: secs[0], median: secs.length ? secs[Math.floor(secs.length / 2)] : null, worst: secs[secs.length - 1], why: [...new Set(rs.filter(r => !r.finished).map(r => (r.over ? 'game over; ' : '') + r.why))].slice(0, 3) });
  }
  await h.close(); if (h.errors.length) console.log('page errors:', h.errors.slice(0, 3));
  return out;
}
module.exports = { INSTALL, runs };
if (require.main === module) {
  (async () => {
    const file = process.argv[2] || 'dist/dangerous-delhi-dave.html', n = +(process.argv[3] || 5), mode = process.argv[4] == null ? 1 : +process.argv[4], only = process.argv[5] ? +process.argv[5] - 1 : null;
    const rows = await runs(file, n, mode, only); console.log(file, 'toughness', mode); rows.forEach(r => console.log('  ' + JSON.stringify(r)));
  })();
}
