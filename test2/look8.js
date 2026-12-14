// Screenshots for pass 8, at the phone's size (883 by 360, touch): the larger HUD, the last life, a reward's toast, the
// level banner, the boss's bar, the frame meter, and the buttons over Palika's floor.
//   node test2/look8.js [built page] [prefix]
const H = require('./harness');
(async () => {
  const file = process.argv[2] || 'dist/published.html', pre = process.argv[3] || 'p8-phone';
  const h = await H.open(file, { context: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } });
  const p = h.page, shot = async (name) => { await p.evaluate(() => window.T.dbg.draw()); await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-' + name + '.png' }); };
  const base = (lv, tx, ty, mode) => p.evaluate(([lv, tx, ty, mode]) => { const T = window.T; T.seed(4); const G = T.play(lv, mode == null ? 1 : mode); T.dbg.layout(); G.banner = 0; const d = T.place(tx, ty); d.inv = 0; G.calm = 99999; T.step(2, {}); return 1; }, [lv, tx, ty, mode]);
  // 1. the HUD in play: Level 2 lawn, five drops left, a heart lost, the kulhad found
  await base(1, 49, 10);
  await p.evaluate(() => { const G = window.T.G(), d = G.dave; d.ammo = 5; d.hp = 1; G.gotKulhad = true; G.score = 14050; G.shown = 14050; window.T.E.snapCam(G); });
  await shot('hud');
  // 2. the last life: one steady head with a red pulse
  await p.evaluate(() => { const G = window.T.G(); G.lives = 0; G.tick = 15; });
  await shot('lastlife');
  // 3. a reward's toast: an extra life
  await p.evaluate(() => { const T = window.T, G = T.G(); G.lives = 2; G.events.push({ type: 'extralife' }); T.step(30, {}); });
  await shot('toast');
  // 4. the level banner, as a level starts
  await p.evaluate(() => { const T = window.T; T.seed(4); T.dbg.play(2, 1); const G = T.G(); G.banner = 140; T.step(1, {}); });
  await shot('banner');
  // 5. the boss's bar, with the fight on
  await base(3, 30, 12);
  await p.evaluate(() => { const T = window.T, G = T.G(), B = G.boss; B.seen = true; B.state = 'float'; B.st = 0; B.hp = Math.floor(B.maxHp * 0.45); G.calm = 0; T.step(40, {}); T.E.snapCam(G); });
  await shot('boss');
  // 6. the frame meter
  await base(1, 49, 10);
  await p.evaluate(() => { const T = window.T; T.dbg.setMeter(true); });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { const T = window.T; T.G().calm = 99999; });
  await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-meter.png' });
  await p.evaluate(() => window.T.dbg.setMeter(false));
  // 7. the buttons over Palika's checkerboard, FIRE held
  await base(1, 60, 19);
  await p.evaluate(() => { document.querySelector('#tbtns .fire').classList.add('on'); document.getElementById('dpad').classList.add('on-right'); });
  await shot('buttons');
  await p.evaluate(() => { document.querySelector('#tbtns .fire').classList.remove('on'); document.getElementById('dpad').classList.remove('on-right'); });
  console.log('errors', JSON.stringify(h.errors));
  await h.close();
})();
