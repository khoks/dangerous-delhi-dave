// Pass 10: the new screens, at the desktop's size and the phone's, for looking at and for the plan page.
//   node test2/look10.js [page] [desk|phone|tall] [prefix]
const H = require('./harness');
const SIZES = { desk: { viewport: { width: 1000, height: 620 }, deviceScaleFactor: 1 }, phone: { viewport: { width: 883, height: 360 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, tall: { viewport: { width: 400, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } };
(async () => {
  const file = process.argv[2] || 'dist/dangerous-delhi-dave.html', size = process.argv[3] || 'desk', pre = 'p10-' + (process.argv[4] || size);
  const h = await H.open(file, { context: SIZES[size] });
  const p = h.page, shot = async (name) => { await p.evaluate(() => window.T.dbg.draw()); await p.screenshot({ path: H.ROOT + '/shots/' + pre + '-' + name + '.png' }); };
  const ev = (f, a) => p.evaluate(f, a);
  await ev(() => { const T = window.T; T.dbg.layout(); T.dbg.title(); T.step(30, {}); });
  await shot('title');
  // a new game: the map as it first appears
  await ev(() => { const T = window.T; T.dbg.run(1); T.step(20, {}); });
  await shot('map-new');
  // some way in: four stations cleared, some stars, a wallet, Dave at Jor Bagh, looking at Dwarka
  await ev(() => {
    const T = window.T, s = T.dbg.state().store, L = s.levels;
    L[1] = { done: 1, cured: 1, kulhad: 1, tez: 1, best: 24350, tok: {} }; L[2] = { done: 1, cured: 1, kulhad: 0, tez: 0, best: 19800, tok: {} }; L[3] = { done: 1, cured: 0, kulhad: 1, tez: 1, best: 15120, tok: {} }; L[4] = { done: 1, cured: 1, kulhad: 0, tez: 0, best: 21900, tok: {} };
    DDD.E2.census(DDD.LEVELS2[0]).tokens.forEach(id => { L[1].tok[id] = 1; }); DDD.E2.census(DDD.LEVELS2[1]).tokens.slice(0, 7).forEach(id => { L[2].tok[id] = 1; });
    s.tokens = 17; s.at = 4; s.cards = { c1: 1, c3: 1, token: 1 }; s.up.jet = 1;
    T.dbg.state().G.score = 81270; T.dbg.state().G.lives = 4;
    T.dbg.map(4); T.step(31, {});
  });
  await shot('map-mid');
  await ev(() => { const T = window.T; T.step(1, {}, { right: true }); T.step(1, {}, { right: true }); T.step(12, {}); });
  await shot('map-far');
  await ev(() => { const T = window.T; T.step(1, {}, { right: true }); T.step(1, {}, { confirm: true }); T.step(12, {}); });
  await shot('map-shut');
  // the ride to Dwarka
  await ev(() => { const T = window.T; T.dbg.map(4); T.step(2, {}); T.step(1, {}, { confirm: true }); T.step(70, {}); });
  await shot('ride');
  await ev(() => { const T = window.T; T.step(74, {}); });          // (just after the change of trains)
  await shot('ride2');
  // in play: tokens in the strip, josh, the TEZ clock
  await ev(() => {
    const T = window.T; T.seed(5); T.play(0, 1); T.G().score = 81270; T.G().lives = 4; T.step(3, {});
    const G = T.G(); G.banner = 0; G.calm = 99999; T.place(9, 17); G.josh = 13; G.purse = ['t1.1', 't2.2', 't3.3']; G.stats.ticks = (G.L.def.par - 13) * 60; T.step(3, {});
  });
  await shot('hud');
  // the tally
  // (a visit that found most things: the kulhad, 9 of the 14 tokens, 4 of the 6 zombies, and missed the postcard)
  await ev(() => {
    const T = window.T, E = T.E, G = T.G(), d = G.dave; G.calm = 99999; G.josh = 0; G.purse = [];
    const take = (it) => { d.inv = 99999; d.x = it.x + 16; d.y = it.y + 32; d.vx = d.vy = 0; d.onGround = true; T.tick(G, {}); };
    const its = G.L.items.filter(i => !i.taken && i.key !== 'card'); let tok = 0;
    its.forEach((it, i) => { if (it.key === 'token') { if (tok++ < 9) take(it); } else if (it.key === 'kulhad' || i % 5 !== 2) take(it); });
    let z = 0; G.enemies.forEach(e => { if ((e.type === 'zombie' || e.type === 'chappal') && z++ < 4) { e.dead = true; G.stats.cured++; } });
    G.stats.squirts = 22; G.stats.wet = 17; G.stats.ticks = 87 * 60; T.dbg.exit(); T.step(200, {});
  });
  await shot('tally');
  // the bazaar
  await ev(() => { const T = window.T; T.step(1, {}, { confirm: true }); T.step(3, {}); T.step(1, {}, { menuDown: true }); T.step(1, {}, { confirm: true }); T.step(4, {}); T.step(1, {}, { menuDown: true }); T.step(1, {}, { menuDown: true }); T.step(1, {}, { confirm: true }); T.step(6, {}); });
  await shot('bazaar');
  // the album, and a card
  await ev(() => { const T = window.T; T.step(1, {}, { back: true }); T.step(2, {}); T.step(1, {}, { menuDown: true }); T.step(1, {}, { confirm: true }); T.step(8, {}); T.step(1, {}, { right: true }); T.step(1, {}, { right: true }); T.step(3, {}); });
  await shot('album');
  await ev(() => { const T = window.T; T.step(1, {}, { confirm: true }); T.step(14, {}); });
  await shot('card');
  await ev(() => { const T = window.T, s = T.dbg.state().store; s.cards.c6 = 1; T.step(1, {}, { confirm: true }); T.step(1, {}, { menuDown: true }); T.step(1, {}, { confirm: true }); T.step(14, {}); });
  await shot('card6');
  // Game Over at the boss
  await ev(() => { const T = window.T; T.step(1, {}, { confirm: true }); T.seed(9); T.play(3, 2); const G = T.G(); G.banner = 0; G.boss.seen = true; G.boss.hp = 12; G.lives = 0; G.dave.inv = 0; DDD.E2.killDave(G, 'machhar'); T.step(170, {}); T.step(1, {}, { menuDown: true }); T.step(3, {}); });
  await shot('gameover');
  // the score tables
  await ev(() => { const T = window.T; T.dbg.title(); T.step(1, {}); const Tt = T.dbg.state().T; Tt.page = 3; Tt.tab = 2; T.step(2, {}); });
  await shot('scores');
  // the end, with every kulhad
  await ev(() => { const T = window.T, s = T.dbg.state().store; DDD.LEVELS2.forEach(d => { const r = DDD.SAVE.rec(d.id); r.done = 1; r.kulhad = 1; }); T.play(7, 1); T.G().score = 204500; T.dbg.exit(); T.step(200, {}); });
  await shot('tally8');
  await ev(() => { const T = window.T; T.step(1, {}, { confirm: true }); T.step(200, {}); });
  await shot('victory');
  await ev(() => { const T = window.T; T.step(140, {}); T.step(1, {}, { confirm: true }); T.step(230, {}); });
  await shot('chai');
  // the end with a kulhad missing; the title with something in the record; How to Play
  await ev(() => { const T = window.T, s = T.dbg.state().store; s.levels[3].kulhad = 0; T.play(7, 1); T.G().score = 204500; T.dbg.exit(); T.step(200, {}); T.step(1, {}, { confirm: true }); T.step(200, {}); });
  await shot('victory7');
  await ev(() => { const T = window.T; T.dbg.title(); T.step(30, {}); });
  await shot('title2');
  await ev(() => { const T = window.T, Tt = T.dbg.state().T; Tt.page = 2; Tt.sub = 0; T.step(2, {}); });
  await shot('help');
  await ev(() => { const T = window.T, Tt = T.dbg.state().T; Tt.page = 2; Tt.sub = 1; T.step(2, {}); });
  await shot('help2');
  console.log(pre, 'errors', JSON.stringify(h.errors));
  await h.close();
})();
