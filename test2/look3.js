// Close-ups of the new art: tap (ready and refilling), tub (full, hatching, tipped), piao as a water point, spit with ring.
const H = require('./harness');
(async () => {
  const h = await H.open('dist/dangerous-delhi-dave.html', { context: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 } });
  const p = h.page;
  const info = await p.evaluate(() => {
    const T = window.T, E = T.E; T.seed(2); const G = T.play(3, 1); G.enemies = G.enemies.filter(e => e.type === 'tub' || e.boss);
    const d = G.dave, B = G.boss; d.x = 900; d.y = 416; T.step(1, {}); for (let i = 0; i < 260 && B.state !== 'hover'; i++) { d.inv = 5; T.step(1, {}); }
    B.x = 1500; B.y = B.h0; B.spit = 999; B.summon = 9999; B.timer = 0; B.rest = 0; B.hp = 20;
    const taps = G.L.props.filter(q => q.name === 'nal'), tubs = G.enemies.filter(e => e.type === 'tub');
    taps[0].cool = 200; taps[1].cool = 0; tubs[0].flushed = true; tubs[0].tipT = 12; tubs[1].flash = 6;
    G.shots = [{ k: 'dengue', x: 1010, y: 330, vx: -1.2, vy: 1.6, g: 0.13, r: 6, t: 20, lx: 985, ly: 416, life: 30 }];
    d.x = 1040; d.y = 416; d.ammo = 1; d.inv = 0; d.face = 1; G.banner = 0; E.snapCam(G); T.dbg.draw();
    const v = T.dbg.view().now; return { k: v.k, left: v.left, top: v.top, cam: [G.camX, G.camY, G.cam && G.cam.x, G.cam && G.cam.y], tubs: tubs.map(t => [t.x, t.y]), taps: taps.map(t => [t.x, t.y]) };
  });
  console.log(JSON.stringify(info));
  await p.locator('#stage').screenshot({ path: 'shots/p6-close-a.png' });
  await p.evaluate(() => {
    const T = window.T, E = T.E; T.seed(2); const G = T.play(3, 1); G.enemies = G.enemies.filter(e => e.type === 'tub' || e.boss);
    const piao = G.L.props.filter(q => q.name === 'piao')[0]; const d = G.dave; d.x = piao.x; d.y = piao.y; T.step(3, {}); piao.cool = 0; d.x = piao.x - 70; d.ammo = 0; d.emptyT = 60; d.inv = 0; G.banner = 0;
    E.snapCam(G); T.dbg.draw();
  });
  await p.locator('#stage').screenshot({ path: 'shots/p6-close-b.png' });
  console.log('errors', JSON.stringify(h.errors)); await h.close();
})();
