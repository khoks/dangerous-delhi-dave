// A look at any spot of any level: node test2/look5.js <level> <tile x> <tile y> <name> [w h]
const H = require('./harness');
(async () => {
  const [lv, tx, ty, name, w, hh] = [+process.argv[2], +process.argv[3], +process.argv[4], process.argv[5] || 'spot', +(process.argv[6] || 960), +(process.argv[7] || 540)];
  const h = await H.open('dist/dangerous-delhi-dave.html', { context: { viewport: { width: w, height: hh }, deviceScaleFactor: 1 } });
  await h.page.evaluate(([lv, tx, ty]) => { const T = window.T, E = T.E; T.seed(2); const G = T.play(lv - 1, 1); G.banner = 0; const d = G.dave; d.x = tx * 32 + 16; d.y = (ty + 1) * 32; d.vx = 0; d.vy = 0; d.onGround = true; d.inv = 9999; G.calm = 99999; E.snapCam(G); for (let i = 0; i < 3; i++) { d.x = tx * 32 + 16; d.y = (ty + 1) * 32; d.vy = 0; T.step(1, {}); } E.snapCam(G); T.dbg.draw(); }, [lv, tx, ty]);
  await h.page.locator('#stage').screenshot({ path: 'shots/' + name + '.png' });
  console.log('errors', JSON.stringify(h.errors)); await h.close();
})();
