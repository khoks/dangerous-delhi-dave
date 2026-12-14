// Desktop-size looks at every new prop where it stands in its level, and close-ups of the new art.
const H = require('./harness');
(async () => {
  const h = await H.open('dist/dangerous-delhi-dave.html', { context: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } });
  const p = h.page;
  const spots = [[1, 76, 10, 'l2-tap2'], [3, 30, 12, 'l4-tap1'], [3, 47, 12, 'l4-tap2'], [7, 30, 12, 'l8-tap1'], [7, 58, 12, 'l8-tap2'], [3, 18, 12, 'l4-piao']];
  for (const [lv, tx, ty, name] of spots) {
    await p.evaluate(([lv, tx, ty]) => { const T = window.T, E = T.E; T.seed(2); const G = T.play(lv, 1); G.enemies.forEach(e => { if (!e.boss && e.type !== 'tub') e.dead = true; }); T.place(tx - 2, ty); G.dave.ammo = 3; G.dave.inv = 0; T.step(1, {}); G.L.props.forEach(q => { q.cool = 0; }); E.snapCam(G); T.dbg.draw(); }, [lv, tx, ty]);
    await p.locator('#stage').screenshot({ path: 'shots/p6-' + name + '.png' });
  }
  console.log('errors', JSON.stringify(h.errors)); await h.close();
})();
