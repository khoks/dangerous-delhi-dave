// Pass 7 pieces, set up by hand and photographed: smog in its four states, mosquitoes on the lawn, a bat's warning,
// the Palika spider on its thread, an opened trunk, and the foam wave at the baoli landing.
const H = require('./harness');
(async () => {
  const h = await H.open('dist/dangerous-delhi-dave.html', { context: { viewport: { width: 960, height: 560 }, deviceScaleFactor: 1 } });
  const p = h.page, shot = (n) => p.locator('#stage').screenshot({ path: 'shots/p7-' + n + '.png' });
  const base = (lv, tx, ty) => p.evaluate(([lv, tx, ty]) => { const T = window.T, E = T.E; T.seed(4); const G = T.play(lv, 1); G.banner = 0; const d = T.place(tx, ty); d.inv = 9999; G.calm = 99999; T.step(2, {}); return 1; }, [lv, tx, ty]);
  // smog: whole, squirted once, squirted twice, settled (and a second cloud rising)
  await base(1, 47, 10);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.enemies = G.enemies.filter(e => e.type === 'smogcloud' || e.type === 'mini');
    const c = G.enemies.filter(e => e.type === 'smogcloud')[0], mk = (dx, dy, o) => { const q = Object.assign({}, c, { home: c.home }, o); q.x = d.x + dx; q.y = d.y + dy; G.enemies.push(q); return q; };
    c.x = d.x + 60; c.y = d.y - 60; mk(140, -60, { soak: 1, w: 24, h: 19 }); mk(210, -60, { soak: 2, w: 19, h: 15 }); mk(280, 0, { settled: 300, harmless: true, restY: d.y }); mk(350, 0, { settled: 50, harmless: true, restY: d.y }); mk(420, -14, { rise: 25, harmless: true });
    G.enemies.filter(e => e.type === 'mini').forEach((m, i) => { m.x = d.x - 60 - i * 40; m.y = d.y - 70 - i * 14; });
    E.snapCam(G); T.dbg.draw(); });
  await shot('smog');
  // a bat giving its warning, in the baoli
  await base(2, 26, 7);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; const b = G.enemies.filter(e => e.type === 'chamgadad')[0]; b.x = d.x + 110; b.y = d.y - 110; b.state = 'tell'; b.st = 5;
    const b2 = Object.assign({}, b, { home: b.home }); b2.state = 'fly'; b2.x = d.x - 90; b2.y = d.y - 120; G.enemies.push(b2); E.snapCam(G); T.dbg.draw(); });
  await shot('bat');
  // the spider over Palika's floor, and its shadow
  await base(1, 50, 19);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(); E.snapCam(G); T.dbg.draw(); });
  await shot('spider');
  // a trunk sprung open on the first floor of the haveli
  await base(0, 44, 12);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.enemies = G.enemies.filter(e => e.type !== 'zombie'); d.face = 1; d.ammo = 8; d.inv = 9999;
    for (let k = 0; k < 2; k++) { d.fireCd = 0; T.step(1, { fire: true }, { fire: true }); T.step(30, {}); } E.snapCam(G); T.dbg.draw(); return T.dbg.said(); });
  await shot('trunk');
  // the wave at the baoli landing: bubbles, then foam
  await base(2, 45, 20);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.calm = 0; d.inv = 9999; T.step(150, {}); E.snapCam(G); T.dbg.draw(); });
  await shot('wave');
  console.log('errors', JSON.stringify(h.errors)); await h.close();
})();
