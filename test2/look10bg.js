// Pass 10: every level's backdrop (far and middle layers) at the size of the picture, on one sheet.
//   node test2/look10bg.js [page] [suffix]
const H = require('./harness');
(async () => {
  const h = await H.open(process.argv[2] || 'dist/dangerous-delhi-dave.html', { context: { viewport: { width: 1300, height: 1420 }, deviceScaleFactor: 1 } });
  const p = h.page;
  await p.evaluate(() => {
    const D = window.DDD, T = D.T2, keys = ['oldDelhi', 'cp', 'baoli', 'lodhi', 'dwarka', T.bg.ridge ? 'ridge' : 'mehrauli', 'yamuna', 'indiagate'];      // (Level 6's was called mehrauli until Version 18)
    const c = document.createElement('canvas'); c.width = 1290; c.height = 4 * 346; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#222';
    const g = c.getContext('2d');
    keys.forEach((k, i) => { const x = (i % 2) * 646, y = Math.floor(i / 2) * 346; g.drawImage(T.bg[k](640, 336), x, y); if (T.mid[k]) g.drawImage(T.mid[k](640, 336), x, y); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(k, x + 4, y + 12); });
    document.body.appendChild(c);
  });
  await p.screenshot({ path: H.ROOT + '/shots/p10-backdrops' + (process.argv[3] ? '-' + process.argv[3] : '') + '.png' });
  console.log('errors', JSON.stringify(h.errors));
  await h.close();
})();
