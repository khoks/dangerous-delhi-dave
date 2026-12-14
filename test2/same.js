// Not a check on its own: the scripted player over every level, with the same seeds, on each build named. Its times
// and lives lost are printed, and for two builds whether they are the same. A pass that changes nothing about how a
// level plays should leave them identical (pass 10 did: Version 18 against Version 17, 32 runs).
//   node test2/same.js dist/v17.html dist/dangerous-delhi-dave.html        (MODE=0 or MODE=2 for the other two settings)
const H = require('./harness'), RUN = require('./runner');
const MODE = +(process.env.MODE || 1);
(async () => {
  const outs = [];
  for (const f of process.argv.slice(2)) {
    const h = await H.open(f, {});
    await h.page.evaluate(require('./reach').INSTALL); await h.page.evaluate(RUN.INSTALL);
    const rows = [];
    for (let lv = 0; lv < 8; lv++) rows.push(await h.page.evaluate(([lv, mode]) => { const T = window.T, a = []; for (let s = 1; s <= 4; s++) { const x = T.runLevel(lv, mode, 300 + s * 7 + lv * 31); a.push(x.sec.toFixed(1) + (x.finished ? '' : '!') + '/' + x.deaths); } return a.join(' '); }, [lv, MODE]));
    outs.push(rows); console.log(f); rows.forEach((r, i) => console.log('  level', i + 1, r));
    await h.close();
  }
  if (outs.length === 2) console.log(JSON.stringify(outs[0]) === JSON.stringify(outs[1]) ? 'IDENTICAL on both builds: 32 runs' : 'THE BUILDS DIFFER');
})();
