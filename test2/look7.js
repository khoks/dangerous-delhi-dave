// Pass 7 at the size of the recording's phone screen (883 x 360 CSS px, touch): the pictures used on the plan page.
const H = require('./harness');
(async () => {
  const h = await H.open('dist/published.html', { context: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } });
  const p = h.page, shot = (n) => p.screenshot({ path: 'shots/p7-phone-' + n + '.png' });
  await p.evaluate(() => { DDD.MAIN.debug.layout(); });
  const base = (lv, tx, ty, face) => p.evaluate(([lv, tx, ty, face]) => { const T = window.T, E = T.E; T.seed(4); const G = T.play(lv, 1); G.banner = 0; const d = T.place(tx, ty); d.inv = 0; d.face = face || 1; G.calm = 99999; T.step(2, {}); return 1; }, [lv, tx, ty, face]);
  // 1 smog on the Central Park lawn: one squirt in, and the mosquitoes
  await base(1, 54, 10, 1);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.enemies = G.enemies.filter(e => e.type === 'smogcloud' || e.type === 'mini');
    const c = G.enemies.filter(e => e.type === 'smogcloud')[0]; c.x = d.x + 110; c.y = d.y - 34; c.soak = 1; c.w = 24; c.h = 19; c.dryT = 200;
    G.enemies.filter(e => e.type === 'mini').forEach((m, i) => { m.x = d.x - 90 - i * 46; m.y = d.y - 80 - i * 16; });
    d.ammo = 6; d.face = 1; T.dbg.draw(); const said = DDD.MAIN.debug; E.snapCam(G);
    d.fireCd = 0; G.calm = 99999; T.step(1, { fire: true }, { fire: true }); T.step(6, {}); T.dbg.draw(); });
  await shot('smog');
  // 2 the same cloud settled
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave, c = G.enemies.filter(e => e.type === 'smogcloud')[0]; d.fireCd = 0; c.x = d.x + 110; c.y = d.y - 34; c.stun = 0; T.step(1, { fire: true }, { fire: true }); T.step(40, {}); T.dbg.draw(); });
  await shot('settled');
  // 3 a bat about to swoop, in the baoli
  await base(2, 54, 18, 1);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.enemies = G.enemies.filter(e => e.type === 'chamgadad'); const b = G.enemies[1] || G.enemies[0]; b.x = d.x + 96; b.y = d.y - 120; b.state = 'tell'; b.st = 8; G.enemies = [b]; E.snapCam(G); T.dbg.draw(); });
  await shot('bat');
  // 4 the foam at the landing
  await base(2, 45, 20, 1);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.calm = 0; d.inv = 9999; G.enemies = []; T.step(190, {}); E.snapCam(G); T.dbg.draw(); });
  await shot('wave');
  // 5 the trunk on the first floor, open; the kulhad behind its grille
  await base(0, 45, 12, 1);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.enemies = G.enemies.filter(e => e.harmless); d.ammo = 8; d.inv = 9999; for (let k = 0; k < 2; k++) { d.fireCd = 0; T.step(1, { fire: true }, { fire: true }); T.step(24, {}); } E.snapCam(G); T.dbg.draw(); });
  await shot('trunk');
  // 6 the roof next door
  await base(0, 19, 2, -1);
  await p.evaluate(() => { const T = window.T, E = T.E, G = T.G(), d = G.dave; G.enemies = G.enemies.filter(e => e.harmless); d.face = -1; T.step(20, { left: true }); E.snapCam(G); T.dbg.draw(); });
  await shot('roof');
  // 7 the Palika spider on its thread
  await p.evaluate(() => { const T = window.T, E = T.E; T.seed(4); const G = T.play(1, 1); G.banner = 0; G.enemies = G.enemies.filter(e => e.type === 'makdi' || e.harmless); const d = T.place(46, 19); d.face = 1; G.calm = 99999; T.step(2, {}); E.snapCam(G); T.dbg.draw(); });
  await shot('spider');
  console.log('errors', JSON.stringify(h.errors)); await h.close();
})();
