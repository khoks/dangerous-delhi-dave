// Smog (pass 7): water settles it. Each squirt shrinks the cloud and pushes it back; the third drops it to the floor
// for eight seconds. It keeps to open air and to its own patch, and a new life finds it whole and at home.
module.exports = {
  name: 'smog',
  run: async (page) => page.evaluate(() => {
    const T = window.T, E = T.E, D = DDD, K = E.K, S = E.SMOG; T.results = [];
    // a long floor with a wall at column 40; the cloud's home is at column cx, two tiles above the floor
    const flat = (cx, extra) => {
      const W = 60, H = 12, rows = []; for (let y = 0; y < H; y++) rows.push('.'.repeat(W).split(''));
      for (let x = 0; x < W; x++) { rows[H - 1][x] = '#'; rows[H - 2][x] = '#'; }
      for (let y = 0; y < H - 2; y++) rows[y][40] = '#';
      rows[H - 3][2] = 'P'; rows[H - 4][cx] = 'X'; if (extra) extra(rows, H);
      const def = { id: 97, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[1].backdrop, tip: '', legend: { '#': 'cpfloor' }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(() => '.'.repeat(W)), props: [] };
      const G = E.newGame(1); E.startLevel(G, def); G.vw = 640; G.vh = 336; return G;
    };
    const count = (evs, t) => evs.filter(e => e.type === t).length;
    const run = (G, n, I, first) => { let all = []; for (let i = 0; i < n; i++) all = all.concat(T.tick(G, Object.assign({}, I, i === 0 ? first : null))); return all; };
    const cloud = (G) => G.enemies.filter(e => e.type === 'smogcloud')[0];
    // put the cloud in the line of a straight squirt, 90 px ahead of Dave
    const face = (G) => { const d = G.dave, c = cloud(G); c.x = d.x + 90; c.y = d.y - 22; d.face = 1; d.fireCd = 0; return c; };
    const squirt = (G) => run(G, 2, { fire: true }, { firePress: true });

    // 1 three squirts
    let G = flat(12), d = G.dave, c = face(G); d.ammo = 8; const w0 = c.w, x0 = c.x; let ev = squirt(G);
    T.ok('the first squirt costs a drop and shrinks the cloud', d.ammo === 7 && c.soak === 1 && c.w < w0 && count(ev, 'absorb') === 1 && ev.filter(e => e.type === 'absorb')[0].left === 2, 'ammo ' + d.ammo + ', width ' + w0 + ' to ' + c.w);
    run(G, S.STUN + 2, {}); T.ok('and pushes it back about a tile', c.x - x0 > 24 && c.x - x0 < 40, Math.round(c.x - x0) + ' px');
    c = face(G); ev = squirt(G); T.ok('the second shrinks it again', c.soak === 2 && ev.filter(e => e.type === 'absorb')[0].left === 1 && c.w < w0 * 0.7, 'width ' + c.w);
    run(G, 30, {}); c = face(G); const sc0 = G.score; ev = squirt(G);
    T.ok('the third settles it', count(ev, 'settle') === 1 && c.settled > S.SETTLE - 5 && c.harmless === true && G.score - sc0 === S.PTS * G.mult, 'settled ' + c.settled + ', score +' + (G.score - sc0) + ' (' + S.PTS + ' x' + G.mult + ')');
    run(G, 30, {}); T.ok('it drops to the floor', Math.abs(c.y - d.y) < 2, 'cloud y ' + Math.round(c.y) + ', floor ' + d.y);
    // 2 settled: harmless, and not a target
    d.x = c.x; d.inv = 0; d.hp = 2; run(G, 20, {}); T.ok('walking through the puddle does not hurt', d.hp === 2 && d.state === 'play');
    d.x = c.x - 80; d.face = 1; let hit = false; [0, 1, -1].forEach(a => { d.aim = a; if (E.aimJet(G).hit === c) hit = true; }); T.ok('a settled cloud is not a target', !hit);
    ev = run(G, S.SETTLE, {}); T.ok('after eight seconds it starts to rise', count(ev, 'smogup') === 1 && c.settled === 0, 'rise ' + c.rise);
    d.x = c.x - 300; run(G, S.RISE + 2, {}); T.ok('and can hurt again a second later', c.harmless === false && c.rise === 0);
    // 3 it keeps to its own patch
    G = flat(12); d = G.dave; c = cloud(G); const hx = c.home.x, hy = c.home.y; d.x = hx + 600; let far = 0, seen = 0;
    for (let i = 0; i < 1800; i++) { d.x = Math.min(39 * 32, c.x + 500); d.inv = 5; T.tick(G, {}); far = Math.max(far, Math.hypot(c.x - hx, c.y - hy)); }
    T.ok('it never goes further than its leash from home', far <= S.LEASH + 1 && far > S.LEASH - 40, 'furthest ' + Math.round(far) + ' px of ' + S.LEASH);
    // 4 walls stop it
    G = flat(37); d = G.dave; c = cloud(G); d.x = 44 * 32; d.y = 320; d.inv = 0; let maxX = 0; for (let i = 0; i < 900; i++) { d.inv = 5; T.tick(G, {}); maxX = Math.max(maxX, c.x); }
    T.ok('a wall stops it', maxX < 40 * 32 + 2, 'got to x ' + Math.round(maxX) + ', wall at ' + 40 * 32);
    // 5 left alone, it grows back
    G = flat(12); d = G.dave; c = face(G); squirt(G); d.x = c.x - 2000; d.inv = 9999; const w1 = c.w; run(G, S.DRY + S.STUN + 5, {});
    T.ok('left alone for five seconds it is whole again', c.soak === 0 && c.w === w0 && w1 < w0, 'width ' + w1 + ' back to ' + c.w);
    // 6 a new life: whole, and at home
    G = flat(12); d = G.dave; c = face(G); squirt(G); G.respawn = { x: d.x, y: d.y }; E.respawn(G);
    T.ok('a new life finds it whole and at home', c.soak === 0 && c.w === w0 && c.x === c.home.x && c.y === c.home.y);
    const xr = c.x; run(G, E.FRESH.CALM - 5, {}); T.ok('and it leaves a new life alone for a moment', Math.abs(c.x - xr) < 1, 'moved ' + (c.x - xr).toFixed(1));
    // 7 aiming: smog overhead is a target for UP; a zombie beside it goes first
    G = flat(12); d = G.dave; c = cloud(G); c.x = d.x + 100; c.y = d.y - 90; d.face = 1; d.aim = -1; G.calm = 0;
    T.ok('aiming up finds a cloud overhead', E.aimJet(G).hit === c);
    G = flat(12, (rows, H) => { rows[H - 3][8] = 'Z'; }); d = G.dave; c = cloud(G); const z = G.enemies.filter(e => e.type === 'zombie')[0]; z.x = d.x + 150; z.y = d.y; c.x = d.x + 90; c.y = d.y - 70; d.face = 1; d.aim = 0;
    T.ok('with a zombie and a cloud in reach, a straight squirt takes the zombie', E.aimJet(G).hit === z);
    // 8 Level 2: the cloud over the lawn never comes down into Palika
    G = E.newGame(1); E.startLevel(G, D.LEVELS2[1]); G.vw = 640; G.vh = 336; d = G.dave; c = cloud(G);
    const lawn = 11 * 32; d.x = 60 * 32 + 16; d.y = 20 * 32; d.onGround = true; let low = 0; G.enemies = G.enemies.filter(e => e.type === 'smogcloud');
    for (let i = 0; i < 3600; i++) { d.x = 60 * 32 + 16; d.y = 20 * 32; d.vy = 0; d.inv = 5; T.tick(G, {}); low = Math.max(low, c.y); }
    T.ok('Level 2: with Dave in Palika for a minute, the cloud stays above the lawn', !!c && low <= lawn + 1, c ? 'lowest ' + Math.round(low) + ', lawn at ' + lawn : 'no cloud in Level 2');
    // 9 the pieces draw
    let drew = true; try { const G2 = T.play(1, 1), c2 = G2.enemies.filter(e => e.type === 'smogcloud')[0]; T.place(58, 10); c2.x = G2.dave.x + 60; c2.y = G2.dave.y - 30; G2.dave.inv = 999; c2.soak = 2; T.dbg.draw(); c2.settled = 60; c2.restY = G2.dave.y; T.dbg.draw(); c2.settled = 0; c2.rise = 30; T.dbg.draw(); } catch (e) { drew = String(e); }
    T.ok('shrunken, settled and rising clouds draw without error', drew === true, drew);
    return T.results;
  })
};
