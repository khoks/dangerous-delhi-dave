// Every level loads, runs and draws without an error, idle and under mashed input.
module.exports = {
  name: 'smoke',
  run: async (page) => page.evaluate(() => {
    const T = window.T; T.results = [];
    for (let i = 0; i < DDD.LEVELS2.length; i++) {
      T.seed(100 + i); let err = '';
      try {
        const G = T.play(i, 1); T.step(240, {}); T.dbg.draw();
        for (let k = 0; k < 40; k++) T.step(15, { right: k % 3 !== 2, left: k % 7 === 6, jump: k % 2 === 0, fire: k % 4 < 2, up: k % 5 === 0, down: k % 9 === 0 }, { jump: true, fire: true });
        T.dbg.draw();
        T.ok('level ' + (i + 1) + ' runs', !!T.G().dave && T.dbg.state().mode !== 'title', DDD.LEVELS2[i].name);
      } catch (e) { err = String(e && e.stack || e).slice(0, 300); T.ok('level ' + (i + 1) + ' runs', false, err); }
    }
    return T.results;
  })
};
