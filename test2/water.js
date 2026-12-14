// Water rules (pass 6): the walking trickle, the fast refill, water points, squirts that cost nothing, low-water cues.
module.exports = {
  name: 'water',
  run: async (page) => page.evaluate(() => {
    const T = window.T, E = T.E, D = DDD, K = E.K; T.results = [];
    // a bare test level: a long floor, a wall at column 40, optional props
    const flat = (props, extraRow) => {
      const W = 60, H = 12, rows = []; for (let y = 0; y < H; y++) rows.push('.'.repeat(W).split(''));
      for (let x = 0; x < W; x++) { rows[H - 1][x] = '#'; rows[H - 2][x] = '#'; }
      for (let y = 0; y < H - 2; y++) rows[y][40] = '#';
      rows[H - 3][2] = 'P';
      if (extraRow) extraRow(rows, H);
      const def = { id: 99, par: 60, dark: 0, name: 'TEST', station: 'TEST', line: ['YELLOW LINE', '#ffcc00'], backdrop: D.LEVELS2[1].backdrop, tip: '', legend: { '#': 'cpfloor' }, bgLegend: {}, map: rows.map(r => r.join('')), bgmap: rows.map(r => '.'.repeat(W)), props: props || [] };
      const G = E.newGame(1); E.startLevel(G, def); G.vw = 640; G.vh = 336; return G;
    };
    const count = (evs, t) => evs.filter(e => e.type === t).length;
    const run = (G, n, I, first) => { let all = []; for (let i = 0; i < n; i++) all = all.concat(T.tick(G, Object.assign({}, I, i === 0 ? first : null))); return all; };
    const ground = 9;      // Dave stands on row 9 (rows 10 and 11 are floor)

    // 1 the trickle: walking with an empty tank
    let G = flat(); G.dave.ammo = 0; let ev = run(G, 3 * K.TRICKLE, { right: true });
    T.ok('walking 4.5 s with an empty tank gives 3 drops', G.dave.ammo === 3, 'ammo ' + G.dave.ammo);
    T.ok('each trickle drop is announced', count(ev, 'refill') === 3);
    // 2 the fast refill is unchanged
    G = flat(); G.dave.ammo = 0; run(G, 60, {});
    T.ok('standing still: 4 drops after 1 s', G.dave.ammo === 4, 'ammo ' + G.dave.ammo);
    run(G, 76, {}); T.ok('standing still: full after 2.3 s', G.dave.ammo === 8, 'ammo ' + G.dave.ammo);
    G = flat(); G.dave.ammo = 8; run(G, 400, { right: true }); T.ok('a full tank stays at 8', G.dave.ammo === 8);
    // 3 a tap
    G = flat([['nal', 12, ground]]); G.dave.ammo = 2; ev = run(G, 140, { right: true });
    const tap = G.L.props.filter(p => p.name === 'nal')[0];
    T.ok('walking past a tap fills the tank', count(ev, 'water') === 1 && tap.cool > 0, 'water events ' + count(ev, 'water'));
    G.dave.ammo = 0; G.dave.trickleT = 0; G.dave.x = tap.x; ev = run(G, 60, { left: true, right: false }); 
    T.ok('the same tap gives nothing while its bucket refills', count(ev, 'water') === 0);
    G.dave.x = tap.x - 200; run(G, K.WATER_COOL, {}); G.dave.ammo = 1; G.dave.x = tap.x; ev = run(G, 3, { fire: false });
    T.ok('five seconds later it fills the tank again', count(ev, 'water') === 1 && G.dave.ammo === 8, 'ammo ' + G.dave.ammo);
    // 4 squirts that cannot do anything are free
    G = flat(); G.dave.x = 40 * 32 - 22; G.dave.face = 1; G.dave.ammo = 5; run(G, 3, { right: true }); ev = run(G, 2, { right: true, fire: true }, { firePress: true });
    T.ok('a squirt into a wall at arm\'s length costs nothing', G.dave.ammo === 5 && count(ev, 'tink') === 1 && count(ev, 'shoot') === 0, 'ammo ' + G.dave.ammo + ' ' + JSON.stringify(ev.map(e => e.type)));
    G = flat(); G.dave.ammo = 5; ev = run(G, 2, { down: true, fire: true }, { firePress: true });
    T.ok('a squirt down into the floor costs nothing', G.dave.ammo === 5 && count(ev, 'tink') === 1, 'ammo ' + G.dave.ammo);
    G = flat(); G.dave.ammo = 5; ev = run(G, 2, { fire: true }, { firePress: true });
    T.ok('a squirt into open air costs a drop', G.dave.ammo === 4 && count(ev, 'shoot') === 1, 'ammo ' + G.dave.ammo);
    G = flat([['matka', 6, ground]]); G.dave.ammo = 5; G.dave.face = 1; ev = run(G, 2, { fire: true }, { firePress: true });
    T.ok('a squirt at a matka costs a drop and breaks it', G.dave.ammo === 4 && count(ev, 'shatter') === 1, JSON.stringify(ev.map(e => e.type)));
    G = flat(null, (rows, H) => { rows[H - 3][8] = 'X'; }); const sm = G.enemies.filter(e => e.type === 'smogcloud')[0];
    if (sm) { sm.x = G.dave.x + 80; sm.y = G.dave.y - 20; } G.dave.ammo = 5; G.dave.face = 1; ev = run(G, 2, { fire: true }, { firePress: true });
    T.ok('a squirt at smog costs a drop again, now that it does something to it (pass 7)', !!sm && G.dave.ammo === 4 && count(ev, 'absorb') === 1 && count(ev, 'shoot') === 1 && sm.soak === 1, sm ? 'ammo ' + G.dave.ammo + ', ' + JSON.stringify(ev.map(e => e.type)) : 'no smog in the test level');
    // 5 low-water cues
    G = flat(); let low = 0, dry = 0;
    for (let i = 0; i < 8; i++) { G.dave.trickleT = 0; const e2 = run(G, K.FIRE_CD + 1, { fire: true, right: true }, { firePress: true }); low += count(e2, 'low'); dry += count(e2, 'dry'); }
    T.ok('one low-water cue at two drops and one at empty', low === 1 && dry === 1, 'low ' + low + ' dry ' + dry + ' ammo ' + G.dave.ammo);
    // 6 the piao in Level 4: a checkpoint first, then a water point that can be used again
    G = E.newGame(1); E.startLevel(G, D.LEVELS2[3]); G.vw = 640; G.vh = 336;
    G.enemies = G.enemies.filter(e => e.type !== 'chuha');      // the garden rat is not part of this check
    const piao = G.L.props.filter(p => p.name === 'piao')[0]; G.dave.x = piao.x - 40; G.dave.y = piao.y; ev = run(G, 40, { right: true });
    T.ok('the piao is a checkpoint on first touch', count(ev, 'checkpoint') === 1 && piao.active);
    G.dave.x = piao.x - 120; run(G, K.WATER_COOL + 2, {}); G.dave.ammo = 0; G.dave.x = piao.x; ev = run(G, 3, {});
    T.ok('and fills the tank again later', count(ev, 'water') === 1 && G.dave.ammo === 8);
    T.ok('Level 4 has two taps and three tubs inside the tomb', G.L.props.filter(p => p.name === 'nal').length === 2 && G.enemies.filter(e => e.type === 'tub').length === 3);
    return T.results;
  })
};
