// A scripted player for the Machhar Maharaj fight. It plays through the real game loop with held buttons only, decides
// six times a second, and sees the boss as he was a fifth of a second ago. It keeps moving, runs from a dive, soaks the
// boss when he is stuck, and looks for water when the tank is low. It shows what the rules do to one kind of player;
// it does not show how a person will find the fight.
//   node test2/bossbot.js [page] [runs] [skill as JSON]     prints one line per toughness setting
// The two players whose fights are on the plan page (30 runs each):
//   plays like the recording   '{"every":16,"lag":26,"blind":0.7,"miss":0.4,"aggr":0.2,"panic":420}'
//   careful                    '{"every":14,"lag":22,"blind":0.45,"miss":0.3,"aggr":1,"panic":0}'
const H = require('./harness');

const INSTALL = () => {
  const T = window.T, E = T.E, IN = T.IN;
  // skill: every = ticks between decisions, lag = how old his view of the boss is, blind = share of spits he does not
  // see coming, miss = share of squirts sent off with the wrong aim, aggr = share of openings he takes, panic = ticks he
  // runs about with an empty tank before he thinks of water
  T.bossFight = (mode, seed, maxSec, skill) => {
    const SK = Object.assign({ every: 10, lag: 12, blind: 0, miss: 0, aggr: 1, panic: 0 }, skill || {});
    T.seed(seed);
    let G = T.play(3, mode); T.place(16, 12);
    if (SK.tune && E.MACHHAR) Object.assign(E.MACHHAR, SK.tune);
    if (SK.bossHp) { G.boss.hp = G.boss.maxHp = SK.bossHp; }
    const st = { mode, seed, ticks: 0, deaths: 0, low: 0, dry: 0, shots: 0, fight: 0, won: false, over: false, bossHp: 24, secondWind: 0 };
    const seen = []; let held = {}, lastAmmo = G.dave.ammo, lives0 = G.lives, dir = 1, stuckT = 0, lastX = 0, dryFor = 0;
    const waterPoints = () => (G.L.props || []).filter(p => E.WATER && E.WATER[p.name] && !(p.cool > 0));
    const decide = () => {
      const d = G.dave, B = G.boss, h = {};
      if (d.state !== 'play' || !B) return h;
      const A = G.L.def.arena, ax0 = A[0] * 32 + 24, ax1 = (A[1] + 1) * 32 - 24;
      if (!B.seen) { h.right = true; if (Math.abs(d.x - lastX) < 1) h.jump = true; lastX = d.x; return h; }
      const old = seen.length > SK.lag ? seen[seen.length - 1 - SK.lag] : seen[0] || { state: B.state, x: B.x, y: B.y };
      // what threatens him right now
      let away = 0;
      if (old.state === 'aim' || old.state === 'dive') away = d.x < old.x ? -1 : 1;
      G.shots.forEach(s => { if (s.k !== 'dengue') return; if (s.botSees == null) s.botSees = Math.random() >= SK.blind; if (!s.botSees) return; const g = s.g == null ? 0.06 : s.g; let x = s.x, y = s.y, vy = s.vy, n = 0; while (y < d.y && n++ < 200) { vy += g; x += s.vx; y += vy; } if (Math.abs(x - d.x) < 46 && n < 70) away = away || (d.x < x ? -1 : 1); });
      const minis = G.enemies.filter(e => e.type === 'mini' && !e.dead);
      dryFor = d.ammo === 0 ? dryFor + SK.every : 0;
      const wantWater = (d.ammo === 0 && dryFor > SK.panic) || (d.ammo > 0 && d.ammo <= 2 && old.state !== 'stuck' && SK.panic === 0);
      const wp = waterPoints().sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0];
      const tryAim = (target) => {
        const f0 = d.face, a0 = d.aim; let got = null;
        for (const f of [d.x < target.x ? 1 : -1]) for (const a of [0, -1, 1]) { d.face = f; d.aim = a; const r = E.aimJet(G); if (r.hit === target) { got = { f, a }; break; } }
        d.face = f0; d.aim = a0; return got;
      };
      // squirt whatever can be hit: the boss first, then a mosquito that is close, then a tub of stagnant water
      let shot = null;
      if (d.ammo > 0) {
        if (B.vuln && !B.dying) shot = tryAim(B);
        if (!shot) { const m = minis.filter(e => Math.abs(e.x - d.x) < 110).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x))[0]; if (m) shot = tryAim(m); }
        if (!shot && d.ammo >= 3) { const tub = G.enemies.filter(e => e.type === 'tub' && !e.dead && !e.flushed && Math.abs(e.x - d.x) < 120)[0]; if (tub) shot = tryAim(tub); }
      }
      if (shot && old.state !== 'stuck' && Math.random() > SK.aggr) shot = null;
      if (shot && Math.random() < SK.miss) shot = { f: shot.f, a: shot.a === 0 ? -1 : 0 };
      if (away) { h[away < 0 ? 'left' : 'right'] = true; if (shot && shot.f === away) { h.fire = true; if (shot.a < 0) h.up = true; if (shot.a > 0) h.down = true; } }
      else if (wantWater && wp) { h[wp.x < d.x ? 'left' : 'right'] = Math.abs(wp.x - d.x) > 6; }
      else if (wantWater && !E.WATER) { /* the old rule: stand still and pump */ }
      else if (shot) { h.fire = true; if (shot.a < 0) h.up = true; if (shot.a > 0) h.down = true; if (shot.f !== d.face) h[shot.f < 0 ? 'left' : 'right'] = true; }
      else {
        // keep a working distance, inside the arena
        const dx = old.x - d.x, want = old.state === 'stuck' ? 70 : 150;
        if (Math.abs(dx) > want + 40) h[dx > 0 ? 'right' : 'left'] = true;
        else if (Math.abs(dx) < want - 40) h[dx > 0 ? 'left' : 'right'] = true;
        else h[dir > 0 ? 'right' : 'left'] = true;
        if (d.x < ax0 + 40) dir = 1; if (d.x > ax1 - 40) dir = -1;
      }
      if (h.left && d.x < ax0 - 60 && B.seen) { delete h.left; }
      // do not walk into walls for ever
      if ((h.left || h.right) && Math.abs(d.x - lastX) < 0.5) { if (++stuckT > 12) { h.jump = true; } } else stuckT = 0;
      lastX = d.x;
      return h;
    };
    const limit = (maxSec || 240) * 60; let jumpEdge = false;
    for (let t = 0; t < limit; t++) {
      G = T.G(); const mode2 = T.dbg.state().mode;
      if (mode2 === 'gameover') { st.over = true; break; }
      if (mode2 !== 'play') break;
      const B = G.boss;
      if (!B || B.dead || G.bossDone) { st.won = true; break; }
      seen.push({ state: B.state, x: B.x, y: B.y }); if (seen.length > 60) seen.shift();
      if (t % SK.every === 0) { held = decide(); jumpEdge = !!held.jump; }
      IN.held = Object.assign({}, held); IN.edges = jumpEdge ? { jump: true } : {}; jumpEdge = false;
      T.dbg.update();
      const d = G.dave; st.ticks++;
      if (B.seen && B.state !== 'intro') { st.fight++; if (d.ammo <= 2) st.low++; if (d.ammo === 0) st.dry++; }
      if (d.ammo < lastAmmo) st.shots += lastAmmo - d.ammo; lastAmmo = d.ammo;
      st.bossHp = B.hp;
    }
    G = T.G(); st.deaths = G.stats ? G.stats.deaths : 0; st.livesLeft = G.lives;
    return st;
  };
};

async function fights(file, runs, skill) {
  const h = await H.open(file); await h.page.evaluate(INSTALL);
  const out = [];
  for (const mode of (skill && skill.modes) || [0, 1, 2]) {
    const rs = await h.page.evaluate(([mode, runs, skill]) => { const a = []; for (let s = 1; s <= runs; s++) a.push(window.T.bossFight(mode, 7000 + s * 13, 240, skill)); return a; }, [mode, runs, skill || null]);
    const won = rs.filter(r => r.won), mean = (f, a) => a.length ? a.reduce((x, r) => x + f(r), 0) / a.length : NaN;
    out.push({ mode: ['AARAAM SE', 'DILLIWALA', '1991'][mode], runs, won: won.length, deaths: +mean(r => r.deaths, rs).toFixed(2), secToWin: +(mean(r => r.fight, won) / 60).toFixed(1), secAll: +(mean(r => r.fight, rs) / 60).toFixed(1),
      lowShare: +(mean(r => r.low / Math.max(1, r.fight), rs) * 100).toFixed(0), dryShare: +(mean(r => r.dry / Math.max(1, r.fight), rs) * 100).toFixed(0), bossLeft: +mean(r => r.bossHp, rs.filter(r => !r.won)).toFixed(1), timeouts: rs.filter(r => !r.won && !r.over).length });
  }
  await h.close(); if (h.errors.length) console.log('page errors:', h.errors.slice(0, 3));
  return out;
}
module.exports = { INSTALL, fights };
if (require.main === module) {
  (async () => {
    const file = process.argv[2] || 'dist/dangerous-delhi-dave.html', runs = +(process.argv[3] || 20), skill = process.argv[4] ? JSON.parse(process.argv[4]) : null;
    const rows = await fights(file, runs, skill);
    console.log(file); rows.forEach(r => console.log('  ' + JSON.stringify(r)));
  })();
}
