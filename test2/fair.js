// Fairness (pass 6): a hit in the air, and a hazard reached while a hit still protects Dave.
// And (pass 7) a checkpoint counts when he jumps over it, though never through a floor.
module.exports = {
  name: 'fair',
  run: async (page) => page.evaluate(() => {
    const T = window.T, E = T.E, D = DDD; T.results = [];
    const pit = () => {
      const W = 30, H = 12, rows = []; for (let y = 0; y < H; y++) rows.push('.'.repeat(W).split(''));
      for (let x = 0; x < W; x++) { rows[H - 1][x] = '#'; rows[H - 2][x] = (x >= 12 && x <= 16) ? '~' : '#'; }
      rows[H - 3][2] = 'P';
      const def = { id: 98, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[2].backdrop, tip: '', legend: { '#': 'cpfloor', '~': 'water' }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(r => '.'.repeat(W)), props: [] };
      const G = E.newGame(1); E.startLevel(G, def); G.vw = 640; G.vh = 336; return G;
    };
    const run = (G, n, I, first) => { let all = []; for (let i = 0; i < n; i++) all = all.concat(T.tick(G, Object.assign({}, I, i === 0 ? first : null))); return all; };
    const has = (evs, t) => evs.some(e => e.type === t);
    // on the ground: the old knock-back
    let G = pit(), d = G.dave; run(G, 70, {}); E.killDave(G, 'chamgadad', d.x + 20);
    T.ok('a hit on the ground still knocks him back', d.hp === 1 && Math.abs(d.vx) > 3 && d.vy < 0, 'vx ' + d.vx);
    // in the air: straight down
    G = pit(); d = G.dave; run(G, 70, {}); run(G, 8, { right: true, jump: true }, { jumpPress: true });
    T.ok('test set-up: Dave is in the air', !d.onGround && d.vy < 0);
    E.killDave(G, 'chamgadad', d.x + 20);
    T.ok('a hit in the air drops him straight down', d.hp === 1 && d.vx === 0 && d.vy >= 0, 'vx ' + d.vx + ' vy ' + d.vy);
    // into the water while that hit still protects him: back on the ledge, no further cost
    G = pit(); d = G.dave; run(G, 70, {}); d.x = 11 * 32; run(G, 4, {}); const safe = { x: d.safe.x, y: d.safe.y };
    E.killDave(G, 'chamgadad', d.x - 20); T.tick(G, {});
    d.x = 14 * 32 + 16; d.y = 10 * 32 + 26; d.vx = 0; d.vy = 0; let ev = run(G, 3, {});
    T.ok('knocked into the water while protected: back on the ledge', has(ev, 'saved') && d.state === 'play' && d.hp === 1 && Math.abs(d.x - safe.x) < 40 && d.y === safe.y, 'x ' + d.x + ' state ' + d.state + ' hp ' + d.hp);
    // once the protection has run out the water is as deadly as ever
    run(G, 120, {}); d.x = 14 * 32 + 16; d.y = 10 * 32 + 26; ev = run(G, 3, {});
    T.ok('with no protection and one heart the water still kills', d.state === 'dead' || has(ev, 'die'));
    // and with two hearts it costs one and returns him, as before
    G = pit(); d = G.dave; run(G, 70, {}); d.x = 11 * 32; run(G, 4, {}); d.x = 14 * 32 + 16; d.y = 10 * 32 + 26; ev = run(G, 3, {});
    T.ok('with two hearts the water costs one and returns him', d.hp === 1 && d.state === 'play' && has(ev, 'hurt') && d.x < 12 * 32, 'hp ' + d.hp + ' x ' + d.x);
    // ---- checkpoints (pass 7): walking through one lights it, and so does jumping over it
    const yard = (shelf) => {
      const W = 30, H = 12, rows = []; for (let y = 0; y < H; y++) rows.push('.'.repeat(W).split(''));
      for (let x = 0; x < W; x++) { rows[H - 1][x] = '#'; rows[H - 2][x] = '#'; }
      if (shelf) for (let x = 18; x <= 22; x++) rows[7][x] = '#';                 // a floor three tiles above the checkpoint's floor
      rows[H - 3][2] = 'P';
      const def = { id: 97, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[2].backdrop, tip: '', legend: { '#': 'cpfloor' }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(r => '.'.repeat(W)), props: [['diya', 20, 9]] };
      const G = E.newGame(1); E.startLevel(G, def); G.vw = 640; G.vh = 336; return G;
    };
    const cpOf = (G) => G.L.props.filter(p => p.cp)[0];
    G = yard(false); d = G.dave; run(G, 70, {}); let cp = cpOf(G);
    d.x = cp.x - 120; ev = run(G, 60, { right: true });
    T.ok('walking through a checkpoint lights it, as before', cp.active && has(ev, 'checkpoint') && G.respawn.x === cp.x && G.respawn.y === cp.y, 'active ' + cp.active);
    G = yard(false); d = G.dave; run(G, 70, {}); cp = cpOf(G); d.x = cp.x - 110; run(G, 14, { right: true });
    let low = 1e9, grounded = 0; ev = [];
    for (let i = 0; i < 70; i++) { ev = ev.concat(T.tick(G, { right: true, jump: true, jumpPress: i === 0 })); if (Math.abs(d.x - cp.x) < 28) { low = Math.min(low, cp.y - d.y); if (d.onGround) grounded++; } }
    T.ok('test set-up: he is in the air all the way across it', grounded === 0 && low >= 12, 'lowest ' + low.toFixed(0) + ' px above its floor, ' + grounded + ' ticks on the ground');
    T.ok('jumping over a checkpoint lights it too', cp.active && has(ev, 'checkpoint') && G.respawn.x === cp.x && G.respawn.y === cp.y, 'active ' + cp.active + ', lowest ' + low.toFixed(0) + ' px above its floor');
    // on a floor above it, standing or jumping: that is another storey, and it stays unlit
    G = yard(true); d = G.dave; run(G, 70, {}); cp = cpOf(G); d.x = cp.x - 6; d.y = 7 * 32; d.vx = 0; d.vy = 0; run(G, 30, {});
    const onShelf = d.onGround && d.y === 7 * 32; ev = run(G, 50, { jump: true }, { jumpPress: true });
    T.ok('a checkpoint does not light through a floor', onShelf && !cp.active && !has(ev, 'checkpoint'), 'on the shelf ' + onShelf + ', ' + (cp.y - 7 * 32) + ' px above it, lit ' + !!cp.active);
    // the real one that showed it up: the kulfi cart before the last boss
    G = T.play(7, 1); G.enemies.forEach(e => { if (!e.boss) e.dead = true; }); cp = G.L.props.filter(p => p.cp)[0]; d = T.place(19, 12); d.x = cp.x - 110;
    T.step(14, { right: true }); grounded = 0;
    for (let i = 0; i < 60; i++) { T.step(1, { right: true, jump: true }, i === 0 ? { jump: true } : {}); if (Math.abs(T.G().dave.x - cp.x) < 28 && T.G().dave.onGround) grounded++; }
    T.ok('the kulfi cart before the last boss lights when he hops over it', cp.name === 'cart' && cp.active && grounded === 0 && Math.abs(T.G().respawn.x - cp.x) < 1, cp.name + ' active ' + cp.active + ', ticks on the ground beside it ' + grounded);
    return T.results;
  })
};
