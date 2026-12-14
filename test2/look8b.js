// Screenshots for pass 8, SCR-5: the two ends of every level at the phone's size, with Dave standing at them.
//   node test2/look8b.js [built page] [prefix]
const H = require('./harness');
(async () => {
  const file = process.argv[2] || 'dist/published.html', pre = process.argv[3] || 'p8-ends';
  const h = await H.open(file, { context: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true } });
  const p = h.page;
  for (let lv = 0; lv < 8; lv++) for (const end of ['L', 'R']) {
    const info = await p.evaluate(([lv, end]) => {
      const T = window.T, E = T.E; T.seed(4); const G = T.play(lv, 1); T.dbg.layout(); G.banner = 0; G.calm = 99999; const d = G.dave, L = G.L;
      if (end === 'L') { d.face = -1; for (let i = 0; i < 200; i++) T.step(1, { left: true }); }
      else { const ex = L.doors.filter(o => o.exit)[0]; d.x = ex.x; d.y = ex.y; d.vx = 0; d.vy = 0; d.onGround = true; d.face = 1; d.inv = 9999; G.enemies.forEach(e => { if (!e.boss) e.dead = true; }); if (G.boss) { G.boss.dead = true; } E.snapCam(G); for (let i = 0; i < 120; i++) T.step(1, { right: true }); }
      T.step(30, {}); T.dbg.draw();
      return { x: Math.round(d.x), y: d.y, cam: [Math.round(G.cam.x), Math.round(G.cam.y)], w: L.w * 32, pads: [G.camPadL, G.camPadR], sx: Math.round(d.x - G.cam.x) };
    }, [lv, end]);
    console.log('L' + (lv + 1), end, JSON.stringify(info));
    await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-' + (lv + 1) + end + '.png' });
  }
  console.log('errors', JSON.stringify(h.errors));
  await h.close();
})();
