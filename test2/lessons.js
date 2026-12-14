// Pass 7: lessons that leave when they are done, trunks and packing crates that open, and the level changes in
// Levels 1 and 2 (the roof next door, the kulhad behind its grille, Palika's threats spaced out).
module.exports = {
  name: 'lessons, trunks and the changed levels',
  run: async (page) => page.evaluate(() => {
    const T = window.T, E = T.E, D = DDD, K = E.K; T.results = [];
    const said = () => T.dbg.said(), LS = D.LEVELS2[0].lessons;
    const quiet = (G) => { G.enemies.forEach(e => { if (!e.harmless && e.type !== 'pot') e.dead = true; }); };

    // ---- lessons (Level 1, through the whole game loop: lessons live in the main loop)
    T.seed(3); let G = T.play(0, 1); quiet(G); const taught = T.dbg.taught(); Object.keys(taught).forEach(k => delete taught[k]);
    let d = G.dave; const stallX = LS.stall[0] * 32, street = (LS.stall[2] + 1) * 32;
    d.x = stallX - 60; d.y = street; d.onGround = true; d.vx = 0; G.dave.ammo = 8; T.step(3, {});
    T.ok('the stall lesson shows in front of the stall', /JUMP ONTO THE STALL/.test(said()), said());
    let n = 0; while (/JUMP ONTO THE STALL/.test(said()) && n++ < 400) T.step(1, {});
    T.ok('left alone at its spot, a lesson stays four seconds and no longer', n <= 242 && n > 200, n + ' ticks');
    // a lesson about an event (a zombie waking) stays two and a half
    Object.keys(taught).forEach(k => delete taught[k]); T.step(30, {}); T.G().dave.x = 31 * 32; T.G().dave.ammo = 8; T.step(60, {}); T.G().events.push({ type: 'wake' }); T.step(1, {}); n = 0; while (/ZOMBIE/.test(said()) && n++ < 400) { T.G().dave.x = 31 * 32; T.G().dave.ammo = 8; T.step(1, {}); }      // (standing where no other lesson has its spot)
    T.ok('a lesson about something that just happened stays two and a half seconds', n <= 152 && n > 120, n + ' ticks');
    // again, and this time he does what it says
    Object.keys(taught).forEach(k => delete taught[k]); T.step(60, {}); d = T.G().dave; d.x = stallX - 60; d.y = street; d.vx = 0; d.onGround = true; T.step(3, {});
    const shown = /JUMP ONTO THE STALL/.test(said()); T.step(1, { right: true, jump: true }, { jump: true }); n = 0; while (/JUMP ONTO THE STALL/.test(said()) && n++ < 200) T.step(1, { right: true, jump: true });
    T.ok('it leaves within a quarter of a second of his jumping', shown && n <= 14, 'shown ' + shown + ', gone after ' + n + ' ticks');
    // the gate lesson: back every seven seconds until a door has been used, then never
    Object.keys(taught).forEach(k => delete taught[k]); G = T.play(0, 1); quiet(G); d = G.dave;
    const gateX = LS.door[0] * 32 + 16, gateY = (LS.door[1] + 1) * 32; d.x = gateX - 20; d.y = gateY; d.onGround = true; T.step(3, {});
    T.ok('the gate lesson shows at the gate', /DOOR 1/.test(said()), said());
    let seen = 0; for (let i = 0; i < 900; i++) { T.G().dave.x = gateX - 20; T.G().dave.vx = 0; const was = /DOOR 1/.test(said()); T.step(1, {}); if (!was && /DOOR 1/.test(said())) seen++; }
    T.ok('it comes back while he stands there without having used a door', seen >= 1, seen + ' more times in 15 s');
    d = T.G().dave; d.x = gateX; d.y = gateY; d.vx = 0; T.step(2, {}); T.step(1, {}, { up: true }); n = 0; while (T.G().dave.state === 'door' && n++ < 100) T.step(1, {});
    const through = Math.abs(T.G().dave.x - gateX) > 20 || T.dbg.taught().doorUsed === true;
    d = T.G().dave; d.x = gateX - 20; d.y = gateY; d.vx = 0; d.onGround = true; seen = 0; T.step(30, {});      // (a line that was on screen when he went in is cut short; give it its quarter second)
    for (let i = 0; i < 1000; i++) { T.G().dave.x = gateX - 20; T.G().dave.y = gateY; T.G().dave.vx = 0; T.step(1, {}); if (/DOOR 1/.test(said())) seen++; }
    T.ok('once he has been through a door it never shows again', through && T.dbg.taught().doorUsed === true && seen === 0, 'through ' + through + ', shown for ' + seen + ' ticks in 16 s');
    // the short cut: nothing across the screen when it opens
    G = T.play(0, 1); quiet(G); d = G.dave; const sc = G.L.doors.filter(o => o.shut)[0], up = sc.key;
    d.x = up.x - 40; d.y = up.y; d.onGround = true; d.vx = 0; let line = ''; for (let i = 0; i < 30; i++) { T.step(1, {}); if (/SHORT CUT/.test(said())) line = said(); }
    T.ok('the short-cut door opens without a line across the screen', sc.shut === false && line === '', line || 'door ' + sc.id + ' open');
    d.x = up.x; T.step(2, {}); let drew = true; try { T.dbg.draw(); const o = E.usableDoor(T.G()); drew = !!(o && o.pair && o.pair.key); } catch (e) { drew = String(e); }
    T.ok('standing at it, the door prompt (with its SHORT CUT plate) draws', drew === true, String(drew));

    // ---- trunks and packing crates
    const haveli = () => { const G = E.newGame(1); E.startLevel(G, D.LEVELS2[0]); G.vw = 640; G.vh = 336; G.enemies = G.enemies.filter(e => e.harmless); return G; };
    const tick = (G, n, I, first) => { let all = []; for (let i = 0; i < (n || 1); i++) all = all.concat(T.tick(G, Object.assign({}, I, i === 0 ? first : null))); return all; };
    G = haveli(); d = G.dave; const chests = G.enemies.filter(e => e.type === 'chest');
    T.ok('Level 1 has two trunks and three packing crates, each with a stand-in to aim at', chests.length === 5, chests.length + ' found');
    const tr = chests.filter(e => e.tx === 48 && e.ty === 12)[0]; d.x = 44 * 32; d.y = 13 * 32; d.onGround = true; d.face = 1; d.aim = 0; d.ammo = 8; tick(G, 2, {});
    T.ok('a straight squirt from three tiles away is aimed at the trunk', E.aimJet(G).hit === tr);
    d.fireCd = 0; let ev = tick(G, 2, { fire: true }, { firePress: true });
    T.ok('the first squirt rattles it, for a drop', ev.some(e => e.type === 'chest' && e.open === false) && d.ammo === 7 && G.L.variant[12][48] !== 9);
    d.fireCd = 0; const items0 = G.L.items.length; ev = tick(G, 2, { fire: true }, { firePress: true });
    const loot = G.L.items[G.L.items.length - 1];
    T.ok('the second springs it open and something pops out', ev.some(e => e.type === 'chest' && e.open === true) && G.L.variant[12][48] === 9 && G.L.items.length === items0 + 1 && tr.dead === true, loot && loot.key);
    tick(G, 3, {}); d.fireCd = 0; T.ok('an open trunk is no longer a target', E.aimJet(G).hit !== tr);
    const sc0 = G.score, jx = E.joshX(G); d.x = loot.x + 16; d.y = loot.y + 32 > 13 * 32 ? 13 * 32 : loot.y + 32; tick(G, 3, {});
    T.ok('the loot can be picked up', loot.taken === true && G.score - sc0 === loot.pts * G.mult * jx, loot.key + ' +' + (G.score - sc0) + ' (' + loot.pts + ' x' + G.mult + ' x josh ' + jx + ')');
    G = haveli(); d = G.dave; const z = E.spawn(G, { ch: 'Z', x: 50 * 32, y: 13 * 32 }); d.x = 44 * 32; d.y = 13 * 32; d.face = 1; d.aim = 0; tick(G, 1, {});
    T.ok('with a zombie beside the trunk, the zombie gets the squirt', E.aimJet(G).hit === z);
    G = haveli(); d = G.dave; d.x = 62 * 32 + 10; d.y = 18 * 32; d.face = 1; d.aim = 0; d.onGround = true; let opened = 0;
    for (let i = 0; i < 8 && opened < 1; i++) { d.ammo = 8; d.fireCd = 0; if (tick(G, 2, { fire: true }, { firePress: true }).some(e => e.type === 'chest' && e.open)) opened++; }
    T.ok('a packing crate in the back lane opens the same way', opened === 1);
    let d2 = true; try { const Gp = T.play(0, 1); Gp.L.variant[12][48] = 9; Gp.L.variant[17][64] = 9; T.place(46, 12); T.dbg.draw(); T.place(62, 17); T.dbg.draw(); } catch (e) { d2 = String(e); }
    T.ok('an open trunk and an open crate draw', d2 === true, String(d2));

    // ---- Level 1: the roof next door, and the kulhad behind its grille
    G = haveli(); d = G.dave; const stepI = (I) => { G.stop = 0; E.tick(G, Object.assign({ left: false, right: false, up: false, down: false, jump: false, fire: false, jumpPress: false, firePress: false, upPress: false }, I)); G.events.length = 0; return d.state === 'play'; };
    d.x = 21 * 32; d.y = 3 * 32; d.onGround = true; d.vx = 0; d.inv = 0; for (let i = 0; i < 4; i++) stepI({});
    // run at the corner pillar and jump it, as the recording did
    for (let i = 0; i < 14; i++) stepI({ left: true }); stepI({ left: true, jump: true, jumpPress: true }); n = 0; while (!d.onGround && n++ < 300) stepI({ left: true, jump: n < 14 });
    const onPillar = d.y === 32 && Math.floor(d.x / 32) === 18;                 // the jump puts him on the pillar; he keeps going west
    for (let i = 0; i < 30; i++) stepI({ left: true }); n = 0; while (!d.onGround && n++ < 300) stepI({ left: true }); for (let i = 0; i < 20; i++) stepI({});
    T.ok('a running jump off the roof\'s west corner lands on the roof next door', d.state === 'play' && d.y === 8 * 32 && d.x > 12 * 32 && d.x < 18 * 32, 'landed at ' + Math.round(d.x) + ',' + d.y + ' (tile ' + Math.floor(d.x / 32) + ',' + (d.y / 32 - 1) + ')');
    const next = G.L.items.filter(it => it.y === 7 * 32 && it.x >= 12 * 32 && it.x < 18 * 32);
    T.ok('there are sweets and tokens on it, and (since pass 10) the level\'s postcard', next.length === 4 && next.some(it => it.key === 'mithai') && next.filter(it => it.key === 'token').length === 2 && next.some(it => it.key === 'card'), next.map(it => it.key).join(' '));
    const d4 = G.L.doors.filter(o => o.id === '4'); d.x = d4.filter(o => o.y === 8 * 32)[0].x; d.y = 8 * 32; d.vx = 0; d.onGround = true; stepI({}); stepI({ up: true, upPress: true }); n = 0; while (d.state === 'door' && n++ < 100) { G.stop = 0; E.tick(G, { left: false, right: false, up: false, down: false, jump: false, fire: false, jumpPress: false, firePress: false, upPress: false }); }
    T.ok('door 4 leads straight back up to the haveli roof', d4.length === 2 && d.y === 3 * 32 && Math.abs(d.x - (20 * 32 + 16)) < 2, 'at ' + Math.round(d.x) + ',' + d.y);
    const kl = G.L.lights.filter(l => l.item && l.item.key === 'kulhad')[0], kit = G.L.items.filter(it => it.key === 'kulhad')[0];
    T.ok('the kulhad has a light of its own', !!kl && kl.item === kit && kl.r >= 50);
    T.ok('there is a grille in the wall of its room, and it is still a wall', G.L.fg[10][56] === 'grille' && G.L.fg[11][56] === 'grille' && E.solidPx(G.L, 56 * 32 + 10, 10 * 32 + 10) && E.solidPx(G.L, 56 * 32 + 10, 11 * 32 + 10));

    // ---- Level 2: Palika's threats are spaced out
    const L2 = E.load(D.LEVELS2[1]), HOST = { Z: 1, z: 1, C: 1, M: 1, G: 1, S: 1, L: 1, X: 1, V: 1, U: 1, q: 1 };
    const palika = L2.spawns.filter(s => HOST[s.ch] && s.y > 12 * 32 && s.x > 38 * 32 && s.x < 92 * 32).map(s => ({ ch: s.ch, tx: Math.floor(s.x / 32) })).sort((a, b) => a.tx - b.tx);
    let worst = 0; for (let x0 = 38; x0 <= 92 - 27; x0++) worst = Math.max(worst, palika.filter(s => s.tx >= x0 && s.tx < x0 + 27).length);
    T.ok('Palika: no more than three enemies in any stretch one phone screen wide (27 tiles)', worst <= 3 && palika.length === 5, palika.map(s => s.ch + '@' + s.tx).join(' ') + '; most on one screen ' + worst);
    const mir = palika.filter(s => s.ch === 'G')[0];
    T.ok('Palika: the mirror has the east end to itself', !!mir && palika.every(s => s === mir || Math.abs(s.tx - mir.tx) >= 10), mir ? 'nearest other enemy ' + Math.min.apply(null, palika.filter(s => s !== mir).map(s => Math.abs(s.tx - mir.tx))) + ' tiles away' : 'no mirror');
    const sp = L2.spawns.filter(s => s.ch === 'S')[0], fl = sp && E.grounded; let floorY = -1; if (sp) { let y = 13 * 32; while (y < 21 * 32 && !E.solidPx(L2, sp.x, y) && !(y % 32 === 0 && L2.fg[y / 32][Math.floor(sp.x / 32)] && D.T2.def[L2.fg[y / 32][Math.floor(sp.x / 32)]].kind === 'oneway')) y++; floorY = y; }
    T.ok('Palika: the spider hangs over open floor, not over a shelf or a shutter', !!sp && floorY === 20 * 32 && L2.fg[19][Math.floor(sp.x / 32)] == null, sp ? 'tile ' + Math.floor(sp.x / 32) + ', floor below at ' + floorY : 'no spider');
    return T.results;
  })
};
