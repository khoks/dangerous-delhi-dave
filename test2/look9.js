// Pass 9: the pause menu's SOUND page and the title screen, at the phone's size, for the plan page.
//   node test2/look9.js [page] [prefix]
const H = require('./harness');
(async () => {
  const file = process.argv[2] || 'dist/dangerous-delhi-dave.html', pre = 'p9-' + (process.argv[3] || 'v17');
  const h = await H.open(file, { context: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } });
  const p = h.page, shot = async (name) => { await p.evaluate(() => window.T.dbg.draw()); await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-' + name + '.png' }); };
  // the title screen: the version in its corner
  await p.evaluate(() => { window.T.dbg.title(); window.T.dbg.layout(); window.T.step(40, {}); });
  await shot('title');
  // Level 1, paused: the menu's first page
  await p.evaluate(() => { const T = window.T; T.seed(4); const G = T.play(0, 1); T.dbg.layout(); G.banner = 0; G.calm = 99999; T.place(14, 17); T.step(2, {}); T.step(1, {}, { pause: true }); T.step(1, {}, { menuDown: true }); });
  await shot('pause');
  // its SOUND page, with the music turned down a step and the place sound up one, the bar on EFFECTS
  await p.evaluate(() => { const T = window.T; T.step(1, {}, { confirm: true }); T.step(1, {}, { left: true }); T.step(1, {}, { menuDown: true }); T.step(1, {}, { menuDown: true }); T.step(1, {}, { right: true }); T.step(1, {}, { menuUp: true }); });      // (the bar starts on MUSIC)
  await shot('sound');
  const menu = await p.evaluate(() => window.T.dbg.pauseMenu().map(m => m.label));
  // put the saved levels back as they were
  await p.evaluate(() => { const AU = window.DDD.AUDIO; AU.setVol('mus', 3); AU.setVol('amb', 3); try { const s = window.DDD.MAIN.debug.state().store; if (s && s.vol) { s.vol.mus = 3; s.vol.amb = 3; } } catch (e) { } });
  console.log(pre, JSON.stringify(menu), 'errors', JSON.stringify(h.errors));
  await h.close();
})();
