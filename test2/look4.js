// The title screen at the recording's phone size and on a desktop: is the version tag there and out of the way?
const H = require('./harness');
(async () => {
  for (const [name, ctx] of [['phone', { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }], ['desk', { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }]]) {
    const h = await H.open('dist/published.html', { context: ctx });
    await h.page.evaluate(() => { const T = window.T; T.dbg.title(); T.dbg.layout(); T.step(30, {}); T.dbg.draw(); });
    await h.page.screenshot({ path: 'shots/p6-title-' + name + '.png' });
    console.log(name, 'errors', JSON.stringify(h.errors)); await h.close();
  }
})();
