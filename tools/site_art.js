// Draws the GitHub Pages site's pictures from the game itself: screenshots of the title, the Metro map, every level
// and both bosses, the logo, the hero card, the banner and the social card, then the flyer (a page of site/ shot to PNG).
// Nothing here is painted by hand: every pixel comes from the game's own drawing code in the built page.
//
//   python3 build2.py && node tools/site_art.js            (writes site/assets/art/*.png)
//
// Needs Playwright with Chromium, like the checks in test2/. Re-run it when the game's look changes and commit the PNGs:
// the Pages workflow does not run a browser, it only copies them.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const GAME = path.join(ROOT, 'dist', 'dangerous-delhi-dave.html');
const OUT = path.join(ROOT, 'site', 'assets', 'art');

// what to show of each level: [level index, file name, ticks to run, how]
// 'walk' runs right with a squirt now and then; 'boss' puts Dave near the boss and lets the fight start.
const SCENES = [
  [0, 'level-1', 140, 'walk'], [1, 'level-2', 140, 'walk'], [2, 'level-3', 140, 'walk'], [3, 'level-4', 140, 'walk'],
  [4, 'level-5', 140, 'walk'], [5, 'level-6', 140, 'walk'], [6, 'level-7', 140, 'walk'], [7, 'level-8', 140, 'walk'],
  [3, 'boss-machhar-maharaj', 260, 'boss'], [7, 'boss-smog-rakshas', 260, 'boss'],
];

async function main() {
  if (!fs.existsSync(GAME)) { console.error('build the game first: python3 build2.py'); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('file://' + GAME);
  await page.waitForFunction(() => window.DDD && DDD.MAIN && DDD.MAIN.debug && DDD.MAIN.debug.state().mode);
  await page.evaluate(() => {
    // in-page helpers: the 640x360 picture the game shows, cut from its canvas, and a canvas to PNG data
    window.SA = {
      grab: () => { const c = document.getElementById('screen'), R = DDD.R2, o = document.createElement('canvas');
        o.width = 640; o.height = 360; o.getContext('2d').drawImage(c, R.ox, R.oy, 640, 360, 0, 0, 640, 360); return o; },
      up: (c, k) => { const o = document.createElement('canvas'); o.width = c.width * k; o.height = c.height * k;
        const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o; },
      png: (c) => c.toDataURL('image/png'),
      draw: () => DDD.MAIN.debug.draw(),
    };
  });
  const save = (name, dataUrl) => {
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log('wrote site/assets/art/' + name + '.png');
  };

  // the title screen (with the hero's portrait card) and the Metro map
  await page.waitForTimeout(600);
  save('title', await page.evaluate(() => { SA.draw(); return SA.png(SA.grab()); }));
  save('metro-map', await page.evaluate(() => { DDD.MAIN.debug.map(); SA.draw(); return SA.png(SA.grab()); }));

  for (const [idx, name, n, how] of SCENES) {
    save(name, await page.evaluate(([idx, n, how]) => {
      const D = DDD.MAIN.debug, IN = DDD.INPUT;
      let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };   // the same picture every run
      D.play(idx, 0); D.setMode('play');
      const G = D.state().G, d = G.dave;
      if (how === 'boss') { d.x = Math.max(100, G.boss.x - 300); if (DDD.E2.snapCam) DDD.E2.snapCam(G); }
      for (let k = 0; k < n; k++) {
        if (how === 'boss') { d.inv = 999; IN.held = { fire: k % 20 < 2, up: true }; IN.edges = {}; }
        else { IN.held = { right: k % 50 < 40, fire: k % 9 === 0 }; IN.edges = k % 30 === 0 ? { jump: true } : {}; }
        D.update();
      }
      IN.held = {}; IN.edges = {};
      SA.draw(); return SA.png(SA.grab());
    }, [idx, n, how]));
  }

  // pieces drawn straight with the game's own functions
  const pieces = await page.evaluate(async (art) => {
    // the portrait the title screen shows (the game loads it the same way)
    const A = { portrait: new Image() }; A.portrait.src = DDD.PORTRAIT_URI; await A.portrait.decode(); A.portraitReady = true;
    const load = async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); return im; };
    const boss1 = await load(art.b1), boss2 = await load(art.b2);
    const D = DDD, R = D.R2, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
    const out = {};
    // the logo, cut tight
    let [lc, lg] = mk(640, 92); R.drawLogo(lg, 4); out.logo = SA.png(SA.up(lc, 2));
    // the hero card from the title screen (the portrait is made from Rahul's photo; he agreed to show it)
    let [hc, hg] = mk(144, 200); R.drawHeroCard(hg, 4, 4, 40, A); out.hero = SA.png(SA.up(hc, 3));
    // the banner (3:1) and the social card (1.9:1), at half size, then doubled so the pixels stay square
    const scene = (w, h, opt) => {
      const [c, g] = mk(w, h), bg = R.titleBackdrop(), k = Math.max(w / 640, h / 360);
      g.drawImage(bg, 0, 0, 640, 360, Math.round((w - 640 * k) / 2), h - Math.round(360 * k), Math.round(640 * k), Math.round(360 * k));
      g.fillStyle = 'rgba(6,5,26,0.35)'; g.fillRect(0, 0, w, h);
      const [lc2, lg2] = mk(640, 92); R.drawLogo(lg2, 4);
      const lw = opt.logoW, lh = Math.round(92 * lw / 640); g.drawImage(lc2, opt.logoX, opt.logoY, lw, lh);
      const lx = opt.logoX + lw / 2; let y = opt.logoY + lh + 8;
      opt.lines.forEach(([t, col, sc]) => { D.text(g, t, lx, y, col, { align: 'center', bold: true, scale: sc, shadow: '#000000' }); y += 9 * sc + 4; });
      // tricolour rule along the bottom
      g.fillStyle = '#ff9933'; g.fillRect(0, h - 6, w, 2); g.fillStyle = '#ffffff'; g.fillRect(0, h - 4, w, 2); g.fillStyle = '#138808'; g.fillRect(0, h - 2, w, 2);
      return [c, g];
    };
    let [bc, bg2] = scene(750, 250, { logoX: 14, logoY: 30, logoW: 400, lines: [['IN  KULHAD KI KHOJ', '#ffe9c0', 2], ['8 LEVELS  -  2 BOSSES  -  1 PICHKARI', D.GRAD.gold, 1], ['PLAY FREE IN YOUR BROWSER', '#bfe6ff', 1]] });
    const [hc2] = mk(144, 200); R.drawHeroCard(hc2.getContext('2d'), 4, 4, 40, A);
    bg2.drawImage(hc2, 436, 22, 144, 200);
    // the two bosses, framed like the hero card, with their names in the game's font
    [[boss1, 'MACHHAR MAHARAJ', 28], [boss2, 'SMOG RAKSHAS', 128]].forEach(([im, name, y0]) => {
      bg2.fillStyle = '#05030a'; bg2.fillRect(592, y0 - 2, 148, 88);
      bg2.imageSmoothingEnabled = true; bg2.drawImage(im, 0, 24, 640, 336, 594, y0, 144, 76); bg2.imageSmoothingEnabled = false;
      D.text(bg2, name, 666, y0 + 78, '#ffffff', { align: 'center', bold: true, scale: 1, shadow: '#000000' });
    });
    out.banner = SA.png(SA.up(bc, 2));
    let [oc, og] = scene(600, 315, { logoX: 20, logoY: 60, logoW: 360, lines: [['IN  KULHAD KI KHOJ', '#ffe9c0', 2], ['A DELHI PLATFORMER', D.GRAD.gold, 2], ['PLAY FREE IN YOUR BROWSER', '#bfe6ff', 1]] });
    og.drawImage(hc2, 410, 40, 172, 239);
    out.social = SA.png(SA.up(oc, 2));
    return out;
  }, { b1: fs.readFileSync(path.join(OUT, 'boss-machhar-maharaj.png')).toString('base64'), b2: fs.readFileSync(path.join(OUT, 'boss-smog-rakshas.png')).toString('base64') });
  save('logo', pieces.logo); save('hero-card', pieces.hero); save('banner', pieces.banner); save('social-card', pieces.social);

  // the flyer: an A4 page of the site, shot once the art above is in place
  const flyer = path.join(ROOT, 'site', 'flyer.html');
  if (fs.existsSync(flyer)) {
    const fp = await (await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 })).newPage();
    await fp.goto('file://' + flyer); await fp.waitForLoadState('load'); await fp.waitForTimeout(300);
    await fp.screenshot({ path: path.join(OUT, 'flyer.png'), fullPage: false });
    console.log('wrote site/assets/art/flyer.png');
  }
  if (errors.length) { console.error('page errors:', errors.slice(0, 3)); process.exit(1); }
  await browser.close();
}
main();
