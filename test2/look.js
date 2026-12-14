// Screenshots of the new pieces at the size the recording showed (883 x 360 CSS px, touch), for a look by eye.
const H = require('./harness');
(async () => {
  const h = await H.open('dist/published.html', { context: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } });
  const p = h.page;
  await p.evaluate(() => { DDD.MAIN.debug.layout(); });
  const info = await p.evaluate(() => { const v = DDD.MAIN.debug.view(); return { kind: v.kind, w: v.game.w, h: v.game.h, k: v.game.k }; });
  console.log('layout', JSON.stringify(info));
  // A: the boss stuck, angry, three left; a spit on its way; tubs, taps; Dave low on water
  await p.evaluate(() => {
    const T = window.T, E = T.E; T.seed(3); const G = T.play(3, 1); G.enemies = G.enemies.filter(e => e.type !== 'chuha');
    const d = G.dave, B = G.boss; d.x = 1150; d.y = 416; T.step(1, {}); for (let i = 0; i < 260 && B.state !== 'hover'; i++) { d.inv = 5; T.step(1, {}); }
    B.hp = 3; B.state = 'stuck'; B.st = 20; B.harmless = true; B.x = 1290; B.y = 410; B.face = -1; B.spit = 999; B.summon = 999;
    G.enemies.filter(e => e.type === 'tub')[1].flushed = true; G.enemies.filter(e => e.type === 'tub')[1].tipT = 12;
    G.L.props.filter(q => q.name === 'nal')[0].cool = 250;
    G.shots.push({ k: 'dengue', x: 1010, y: 300, vx: -1.6, vy: 1.2, g: 0.13, r: 6, t: 18, lx: 960, ly: 416, life: 40 });
    d.ammo = 2; d.face = 1; d.inv = 0; G.banner = 0; E.snapCam(G); T.dbg.draw();
  });
  await p.screenshot({ path: 'shots/p6-boss.png' });
  // B: empty tank on the run: the prompt points at water; a mosquito hatching from a tub
  await p.evaluate(() => {
    const T = window.T, E = T.E; const G = T.G(), d = G.dave, B = G.boss; B.state = 'hover'; B.harmless = false; B.x = 1500; B.y = B.h0; B.hp = 14; B.rest = 0;
    G.shots = []; d.ammo = 0; d.emptyT = 60; d.x = 900; d.vx = 2; G.L.props.filter(q => q.name === 'nal').forEach(q => { q.cool = 0; });
    G.enemies.push({ type: 'mini', x: 810, y: 380, w: 18, h: 14, hp: 1, pts: 50, vx: 0, vy: 0, face: 1, t: 0, state: 'fly', flash: 0, home: { x: 810, y: 380 } });
    E.snapCam(G); T.dbg.draw();
  });
  await p.screenshot({ path: 'shots/p6-dry.png' });
  // C: the tap on the Central Park lawn
  await p.evaluate(() => { const T = window.T, E = T.E; const G = T.play(1, 1); T.place(49, 10); G.banner = 0; G.dave.ammo = 5; T.step(2, {}); E.snapCam(T.G()); T.dbg.draw(); });
  await p.screenshot({ path: 'shots/p6-lawn.png' });
  console.log('errors', JSON.stringify(h.errors));
  await h.close();
})();
