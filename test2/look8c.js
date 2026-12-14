// Pass 8: the same scenes on two builds, at the phone's size, for the before-and-after pictures on the plan page.
//   node test2/look8c.js dist/published-v15.html v15      node test2/look8c.js dist/published.html v16
const H = require('./harness');
(async () => {
  const file = process.argv[2] || 'dist/published.html', pre = 'p8c-' + (process.argv[3] || 'v16');
  const h = await H.open(file, { context: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } });
  const p = h.page, shot = async (name) => { await p.evaluate(() => window.T.dbg.draw()); await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-' + name + '.png' }); };
  const base = (lv, tx, ty, mode) => p.evaluate(([lv, tx, ty, mode]) => { const T = window.T; T.seed(4); const G = T.play(lv, mode == null ? 1 : mode); T.dbg.layout(); G.banner = 0; const d = T.place(tx, ty); d.inv = 0; G.calm = 99999; T.step(2, {}); return 1; }, [lv, tx, ty, mode]);
  // the HUD in play: the Level 2 lawn, five drops, a heart lost, the kulhad found
  await base(1, 49, 10);
  await p.evaluate(() => { const G = window.T.G(), d = G.dave; d.ammo = 5; d.hp = 1; G.gotKulhad = true; G.score = 14050; G.shown = 14050; window.T.E.snapCam(G); });
  await shot('hud');
  // the last life, at four moments of one second (Version 15 blinked: on at 15 and 45 ticks, off at 25; Version 16 pulses: brightest at 15, faintest at 45)
  for (const t of [15, 25, 45]) { await p.evaluate((t) => { const G = window.T.G(); G.lives = 0; G.tick = t; }, t); await shot('lastlife' + t); }
  // a reward's toast (Version 16 only: Version 15 put it on the caption line)
  await p.evaluate(() => { const T = window.T, G = T.G(); G.lives = 2; G.events.push({ type: 'extralife' }); T.step(30, {}); });
  await shot('toast');
  // the buttons over Palika's floor, FIRE held and the pad pushed right
  await base(1, 60, 19);
  await p.evaluate(() => { document.querySelector('#tbtns .fire').classList.add('on'); document.getElementById('dpad').classList.add('on-right'); });
  await shot('palika');
  await p.evaluate(() => { document.querySelector('#tbtns .fire').classList.remove('on'); document.getElementById('dpad').classList.remove('on-right'); });
  // the first boss's arena, at its right-hand end with the fight on: Dave beside the EXIT door, the view lifted for the boss
  await base(3, 30, 12);
  await p.evaluate(() => { const T = window.T, G = T.G(), d = G.dave, ex = G.L.doors.filter(o => o.exit)[0], B = G.boss; d.x = ex.x - 30; d.y = ex.y; d.vx = 0; d.vy = 0; d.onGround = true; d.face = 1; d.inv = 99999;
    B.seen = true; B.state = 'float'; B.st = 0; B.x = d.x - 230; G.calm = 99999; T.E.snapCam(G); for (let i = 0; i < 200; i++) { B.x = d.x - 230; B.state = 'float'; T.step(1, {}); } });
  await shot('arena');
  // the left-hand end of Level 1: Dave walked to the edge
  await base(0, 2, 17);
  await p.evaluate(() => { const T = window.T; T.G().dave.face = -1; for (let i = 0; i < 120; i++) T.step(1, { left: true }); T.step(20, {}); });
  await shot('start');
  // a door under a thumb. Level 2, Dave on the podium facing right: door 2 on the lawn is under JUMP (the recording's frame g084)
  await base(1, 64, 7); await p.evaluate(() => { const T = window.T, G = T.G(); G.enemies.forEach(e => { if (e.type === 'smogcloud') e.dead = true; }); G.dave.face = 1; T.step(2, {}); T.E.snapCam(G); });
  await shot('door2');
  // Level 1, by the two doors numbered 1: both are under the pad
  await base(0, 25, 12); await p.evaluate(() => { const T = window.T, G = T.G(); G.dave.face = 1; T.step(2, {}); T.E.snapCam(G); });
  await shot('doorpad');
  // the first boss's arena from the far ledge: the EXIT door is under FIRE
  await base(3, 48, 8); await p.evaluate(() => { const T = window.T, G = T.G(); G.dave.face = -1; G.dave.inv = 99999; if (G.boss) { G.boss.x = G.dave.x - 400; } T.step(2, {}); T.E.snapCam(G); });
  await shot('exitfire');
  // a level's name plate
  await p.evaluate(() => { const T = window.T; T.seed(4); T.dbg.play(2, 1); const G = T.G(); G.banner = 140; G.calm = 99999; T.step(1, {}); });
  await shot('banner');
  // the frame meter, after a few seconds of the real loop (Version 16 only)
  if (await p.evaluate(() => !!window.T.dbg.setMeter)) {
    await base(1, 49, 10); await p.evaluate(() => window.T.dbg.setMeter(true)); await p.waitForTimeout(3000);
    await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-meter.png' }); await p.evaluate(() => window.T.dbg.setMeter(false));
  }
  console.log(pre, 'errors', JSON.stringify(h.errors));
  await h.close();
})();
