// The map and the money (pass 10): the save record, the Metro map and its routes, which stations are open, fares and
// tokens, the potli, the stars and the TEZ medal, josh, the multipliers, the tally and its plan, AARAAM SE at a boss,
// the bazaar and what it sells, the postcards and the two endings; and that all of it fits on a desktop and a phone.
// Everything is done through the game itself: the engine for what happens in a level, the main loop for the screens.
const H = require('./harness'), REACH = require('./reach'), RUN = require('./runner');
const PHONE = { viewport: { width: 883, height: 360 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };
const SMALL = { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const UPRIGHT = { viewport: { width: 412, height: 915 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true };

// ---- in the page: helpers shared by every part
const KIT = () => {
  const T = window.T, D = window.DDD, E = T.E, dbg = T.dbg;
  const K = window.K = {};
  K.S = () => dbg.state(); K.mode = () => K.S().mode; K.store = () => K.S().store;
  K.wipe = () => { localStorage.clear(); dbg.reload(); return K.store(); };                 // a browser that has never seen the game
  K.press = (edges, after) => { T.step(1, {}, edges); if (after) T.step(after, {}); };
  K.safe = (G) => { G.calm = 99999; G.dave.inv = 99999; G.banner = 0; return G; };
  K.onto = (G, it) => { const d = G.dave; d.x = it.x + 16; d.y = it.y + 32; d.vx = d.vy = 0; d.onGround = true; d.state = 'play'; };
  K.take = (G, it) => { K.onto(G, it); return T.tick(G, {}); };                             // stand on a pickup for one tick
  K.items = (G, key) => G.L.items.filter(it => it.key === key && !it.taken);
  K.tallyOn = (first) => { T.step(18, {}); K.press({ confirm: true }, 2); if (first !== false) K.press({ confirm: true }, 2); };      // show it all, then take its first button
  K.die = (G) => { const d = G.dave; d.inv = 0; d.hp = 1; E.killDave(G, 'zombie', d.x + 10); let n = 0; while (K.mode() === 'play' && G.dave.state !== 'play' && n++ < 400) T.step(1, {}); d.inv = 99999; return n; };
  // squirt one enemy until it is gone: from the side that has a clear line to it
  K.squirt = (G, e, max) => {
    const d = G.dave, evs = []; let n = 0;
    while (!e.dead && !e.flushed && n++ < (max || 200)) {
      let clear = false; for (const side of [-1, 1]) { d.x = e.x + side * 44; d.y = e.y; d.vx = d.vy = 0; d.onGround = true; d.face = -side; d.aim = 0; if (E.aimJet(G).hit === e) { clear = true; break; } }
      d.ammo = d.cap; const fire = clear && d.fireCd === 0; T.tick(G, { fire: fire, firePress: fire }).forEach(v => evs.push(v));      // (only with a clear line: nothing else gets squirted by mistake)
    }
    return evs;
  };
  // the middle one of three packing crates: the ones beside it are in the way, so it is squirted from on top of it, aiming down
  K.crate = (G, e) => { const d = G.dave; let n = 0; while (!e.dead && n++ < 120) { d.x = e.tx * 32 + 16; d.y = e.ty * 32; d.vx = d.vy = 0; d.onGround = true; d.face = 1; d.aim = 1; d.ammo = d.cap; const fire = d.fireCd === 0 && E.aimJet(G).hit === e; T.tick(G, { down: true, fire: fire, firePress: fire }); } return e.dead; };
  K.apart = (a, b) => !a || !b || a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1];
};

module.exports = {
  name: 'the map and the money',
  async run(page, h) {
    const res = [], ok = (name, cond, info) => res.push({ name, ok: !!cond, info: info == null ? '' : String(info) });
    const part = async (fn, arg) => { const r = await page.evaluate(fn, arg); r.forEach(x => res.push(x)); };
    await page.evaluate(KIT);

    // ================= the save record (ENG-4)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, SV = D.SAVE, dbg = T.dbg; T.results = [];
      let st = K.wipe();
      T.ok('save: a browser that has never seen the game gets a new record: version 2, an empty wallet, Dave at Chandni Chowk, three tables of ten', SV.how === 'new' && st.v === 2 && st.tokens === 0 && st.at === 1 && st.scores.length === 3 && st.scores.every(t => t.length === 10) && localStorage.getItem('ddd.save') === null, SV.how + ', v' + st.v);
      T.ok('save: each table starts with the house names, at its own multiplier', st.scores[0][0].score === 120000 && st.scores[1][0].score === 180000 && st.scores[2][0].score === 240000 && st.scores[2][9].score === 16000 && st.scores.every(t => t.every(e => e.house)), st.scores.map(t => t[0].score + ' to ' + t[9].score).join(' / '));
      st.tokens = 23; st.up.belt = 1; st.at = 4; st.cards.c2 = 1; SV.rec(3).kulhad = 1; SV.rec(3).tok['t5.5'] = 1; SV.rec(3).best = 4321; st.mode = 2; SV.write();
      const raw = localStorage.getItem('ddd.save'); dbg.reload(); st = K.store();
      T.ok('save: what is written is read back, whole', SV.how === 'read' && st.tokens === 23 && st.up.belt === 1 && !st.up.jet && st.at === 4 && st.cards.c2 === 1 && st.levels[3].kulhad === 1 && st.levels[3].tok['t5.5'] === 1 && st.levels[3].best === 4321 && st.mode === 2 && JSON.parse(raw).v === 2 && JSON.stringify(st) === raw, SV.how + ', ' + raw.length + ' characters');
      // the record of before pass 10, carried over once
      localStorage.clear();
      const old = { scores: [{ name: 'DMR', score: 40000, level: 8 }, { name: 'RAH', score: 51230, level: 6, mode: 2 }, { name: 'ABC', score: 29000, level: 2 }, { name: 'LOW', score: 9000, level: 2 }, { name: 'KCP', score: 1500, level: 1 }], maxLevel: 4, muted: true, scan: false, mode: 0, meter: true, vol: { mus: 2, fx: 4 } };
      const oldRaw = JSON.stringify(old); localStorage.setItem('ddd2.v1', oldRaw); dbg.reload(); st = K.store();
      const done = [1, 2, 3, 4, 5, 6, 7, 8].map(id => st.levels[id] && st.levels[id].done ? 1 : 0).join('');
      T.ok('save: the old record is carried over: the levels before the furthest are cleared, and Dave stands at the furthest', SV.how === 'carried over' && done === '11110000' && st.at === 5 && st.from === 1, SV.how + ', cleared ' + done + ', at level ' + st.at);
      T.ok('save: its settings come with it', st.muted === true && st.scan === false && st.mode === 0 && st.meter === true && st.vol.mus === 2 && st.vol.fx === 4, JSON.stringify({ muted: st.muted, scan: st.scan, mode: st.mode, vol: st.vol }));
      const has = (m, n, s) => st.scores[m].some(e => e.name === n && e.score === s);
      // (Version 17's own house rows, DMR 40,000 and KCP 1,500, are not the player's and are not carried; a score under a table's tenth place has no place in it)
      const anyOld = st.scores.some(t => t.some(e => (e.name === 'DMR' && e.score === 40000) || (e.name === 'KCP' && e.score === 1500) || e.name === 'LOW'));
      T.ok('save: its scores go to the table of the mode they were made in, among the house names at today\'s scores', has(2, 'RAH', 51230) && has(1, 'ABC', 29000) && !anyOld && has(1, 'DMR', 180000) && has(0, 'DMR', 120000) && st.scores.every(t => t.length === 10 && t.filter(e => e.name === 'DMR').length === 1) && st.scores[2].findIndex(e => e.name === 'RAH') === 8 && st.scores[1].findIndex(e => e.name === 'ABC') === 8,
        'RAH is number ' + (st.scores[2].findIndex(e => e.name === 'RAH') + 1) + ' of the 1991 table, ABC number ' + (st.scores[1].findIndex(e => e.name === 'ABC') + 1) + ' of DILLIWALA\'s');
      // the house's rows are never taken from a record: one saved with other house scores gets today's
      { const r = JSON.parse(localStorage.getItem('ddd.save')); r.scores[1] = [{ name: 'DMR', score: 999, level: 8, mode: 1, house: 1 }, { name: 'ZZZ', score: 64000, level: 3, mode: 1 }, { name: 'KCP', score: 7, level: 1, mode: 1, house: 1 }];
        localStorage.setItem('ddd.save', JSON.stringify(r)); dbg.reload(); const t = K.store().scores[1];
        T.ok('save: the house rows are not kept from a record: a table saved with other house scores has today\'s, and the player\'s row among them', t.length === 10 && t.filter(e => e.house).length === 9 && t[0].name === 'DMR' && t[0].score === 180000 && !t.some(e => e.score === 999 || e.score === 7) && t.findIndex(e => e.name === 'ZZZ') === 6 && !t[6].house,
          t.map(e => e.name + ' ' + e.score).join(', '));
        localStorage.setItem('ddd2.v1', oldRaw); localStorage.removeItem('ddd.save'); dbg.reload(); st = K.store(); }
      T.ok('save: the old record is left where it was, and the new one is written', localStorage.getItem('ddd2.v1') === oldRaw && JSON.parse(localStorage.getItem('ddd.save')).v === 2);
      // a record that cannot be read
      localStorage.clear(); localStorage.setItem('ddd.save', '{"v":2,"tokens":'); dbg.reload(); st = K.store();
      T.ok('save: a damaged record is set aside and the game starts again', SV.how === 'damaged' && st.tokens === 0 && st.v === 2 && localStorage.getItem('ddd.save.damaged') === '{"v":2,"tokens":', SV.how);
      localStorage.clear(); localStorage.setItem('ddd.save', 'nonsense'); localStorage.setItem('ddd2.v1', oldRaw); dbg.reload(); st = K.store();
      T.ok('save: with the old record still there, a damaged one falls back on it', SV.how === 'damaged, carried over' && st.levels[4].done === 1 && st.muted === true, SV.how);
      // a record from a later version of the game
      localStorage.clear(); localStorage.setItem('ddd.save', JSON.stringify({ v: 3, tokens: 5, future: { x: 1 }, levels: { 1: { done: 1, tok: { 't1.1': 1 } } } })); dbg.reload(); st = K.store(); SV.write();
      const back = JSON.parse(localStorage.getItem('ddd.save'));
      T.ok('save: a record from a later version is used as far as it is understood, and what is not understood is kept', st.v === 3 && st.tokens === 5 && st.levels[1].done === 1 && back.v === 3 && back.future && back.future.x === 1, 'v' + back.v + ', future ' + JSON.stringify(back.future));
      const t = SV.tidy({ v: 2, tokens: 'lots', mode: 7, at: 99, up: 'x', levels: { 2: 'done', 3: { done: 'yes', best: -5, tok: { a: 1, b: 0 } } }, cards: 3, scores: 'none' });
      T.ok('save: a record with the wrong things in it is put right', t.tokens === 0 && t.mode === 1 && t.at === 1 && t.up.belt === 0 && t.levels[2].done === 0 && t.levels[3].done === 1 && t.levels[3].best === 0 && t.levels[3].tok.a === 1 && !('b' in t.levels[3].tok) && Object.keys(t.cards).length === 0 && t.scores.length === 3 && t.scores.every(x => x.length === 10));
      // the run in hand, for a page swapped under the player
      K.wipe(); dbg.run(1); const G = K.S().G; G.score = 4200; G.merit = 2800; G.lives = 5; G.bank = { 1: 4200 }; const snap = dbg.snapshot(), g2 = dbg.restore(JSON.parse(JSON.stringify(snap)));
      T.ok('save: the run in hand can be handed over and given back (score, lives, what each station banked)', snap.v === 2 && snap.mode === 'map' && g2 && g2.score === 4200 && g2.merit === 2800 && g2.lives === 5 && g2.bank[1] === 4200 && g2.mode === 1 && dbg.restore({ mode: 'title' }) === null, JSON.stringify(snap));
      return T.results;
    });
    // the same across a real reload of the page (what a republish does to an open game)
    await page.evaluate(() => { const K = window.K, st = K.wipe(), SV = window.DDD.SAVE; st.tokens = 31; st.up.nozzle = 1; SV.rec(2).done = 1; SV.rec(2).cured = 1; st.cards.c5 = 1; st.muted = true; SV.write(); });
    await page.reload(); await page.waitForFunction(() => window.DDD && DDD.MAIN && DDD.MAIN.debug && DDD.MAIN.debug.state().mode);
    await page.evaluate(H.INPAGE); await page.evaluate(KIT);
    const re = await page.evaluate(() => { const st = window.K.store(), SV = window.DDD.SAVE; return { how: SV.how, tokens: st.tokens, nozzle: st.up.nozzle, l2: st.levels[2], card: st.cards.c5, muted: window.DDD.AUDIO.muted }; });
    ok('save: it is all there after the page is loaded again', re.how === 'read' && re.tokens === 31 && re.nozzle === 1 && re.l2 && re.l2.done === 1 && re.l2.cured === 1 && re.card === 1 && re.muted === true, JSON.stringify(re));
    await page.evaluate(() => { window.DDD.AUDIO.muted = false; window.K.wipe(); });

    // ================= the Metro map and its routes (FLOW-1, DEL-2, DEL-1)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, MT = D.METRO, LV = D.LEVELS2, R = D.R2; T.results = [];
      let bad = [];
      MT.PATHS.forEach(P => { for (let i = 1; i < P.pts.length; i++) { const dx = Math.abs(P.pts[i][0] - P.pts[i - 1][0]), dy = Math.abs(P.pts[i][1] - P.pts[i - 1][1]); if (!(dx === 0 || dy === 0 || dx === dy)) bad.push(P.line + ' ' + P.pts[i - 1] + ' to ' + P.pts[i]); } });
      T.ok('map: every stretch of line runs level, upright or at 45 degrees, inside the picture', bad.length === 0 && MT.PATHS.every(P => P.pts.every(p => p[0] >= 16 && p[0] <= 628 && p[1] >= 24 && p[1] <= 238)), bad.join('; '));
      T.ok('map: every level has its station, and the station has the name the level gives', LV.every(d => MT.of(d.id) && MT.of(d.id).name === d.station && MT.of(d.id).level === d.id), LV.map(d => d.id + ' ' + (MT.of(d.id) || {}).name).join(', '));
      // what is drawn is what is there: each station's lines (checked against the Delhi Metro's own, 14 December 2026)
      const WANT = { cc: 'yellow', rc: 'yellow blue', bk: 'blue', jb: 'yellow', dw: 'blue orange', dk: 'orange', av: 'blue pink', cs: 'yellow violet',
        kg: 'yellow violet', nd: 'yellow orange', mh: 'blue violet', rg: 'blue pink', ina: 'yellow pink', lp: 'violet pink', mv: 'blue pink', az: 'yellow pink', yb: 'blue', sc: 'pink' };
      bad = Object.keys(MT.NODES).filter(id => MT.NODES[id].lines.join(' ') !== WANT[id]).map(id => id + ': ' + MT.NODES[id].lines.join(' '));
      T.ok('map: each of the 18 stations drawn is on the lines it is really on', bad.length === 0 && Object.keys(MT.NODES).length === 18 && Object.keys(WANT).length === 18, bad.join('; ') || Object.keys(MT.NODES).length + ' stations');
      const walk = MT.EDGES.filter(e => e.line === 'walk');
      T.ok('map: Dhaula Kuan and South Campus are joined by the skywalk and by no train', walk.length === 1 && ((walk[0].a === 'dk' && walk[0].b === 'sc') || (walk[0].a === 'sc' && walk[0].b === 'dk')) && MT.NODES.dk.lines.join() === 'orange' && MT.NODES.sc.lines.join() === 'pink');
      const sv = (a, b) => (MT.EDGES.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)) || { sv: [] }).sv.join(' ');
      T.ok('map: the Blue Line\'s two eastern ends are different trains, and its trunk carries both', sv('yb', 'mv') === 'blueN' && sv('yb', 'av') === 'blueV' && sv('rc', 'bk') === 'blueN blueV', sv('yb', 'mv') + ' / ' + sv('yb', 'av') + ' / ' + sv('rc', 'bk'));
      // the rides the game is played in order by
      const say = (a, b) => MT.say(MT.route(MT.STOP[a], MT.STOP[b]));
      const RIDES = [[1, 2, 'YELLOW LINE'], [2, 3, 'BLUE LINE'], [3, 4, 'BLUE LINE TO RAJIV CHOWK, THEN YELLOW LINE'], [4, 5, 'YELLOW LINE TO NEW DELHI, THEN AIRPORT EXPRESS'], [5, 6, 'AIRPORT EXPRESS'],
        [6, 7, 'THE SKYWALK TO SOUTH CAMPUS, THEN PINK LINE'], [7, 8, 'BLUE LINE TO MANDI HOUSE, THEN VIOLET LINE']];
      bad = RIDES.filter(r => say(r[0], r[1]) !== r[2]).map(r => r[0] + ' to ' + r[1] + ': ' + say(r[0], r[1]));
      T.ok('map: the seven rides from each level to the next are the real ones (the ride after Level 1 is the Yellow Line, not the Blue)', bad.length === 0, bad.join('; ') || RIDES.map(r => r[2]).join(' | '));
      // every ride there can be: a chain of legs from the one station to the other, no longer on the way back
      let pairs = 0, longest = '', most = 0; bad = [];
      for (let a = 1; a <= 8; a++) for (let b = 1; b <= 8; b++) {
        if (a === b) { if (MT.route(MT.STOP[a], MT.STOP[b]).length) bad.push(a + ' to itself'); continue; }
        const legs = MT.route(MT.STOP[a], MT.STOP[b]), rev = MT.route(MT.STOP[b], MT.STOP[a]), s = MT.say(legs); pairs++;
        const chain = legs.length > 0 && legs[0].from === MT.STOP[a] && legs[legs.length - 1].to === MT.STOP[b] && legs.every((l, i) => i === 0 || legs[i - 1].to === l.from) && legs.every(l => l.edges.length > 0);
        if (!chain || rev.length !== legs.length || legs.length > 3) bad.push(a + ' to ' + b + ': ' + s);
        if (D.textW(s, { scale: 2 }) > 608) bad.push(a + ' to ' + b + ' does not fit in the larger letters: ' + s);
        if (legs.length > most || (legs.length === most && s.length > longest.length)) { most = legs.length; longest = s; }
      }
      T.ok('map: there is a ride between every two of the eight stations, with at most two changes, and its words fit the panel in the larger letters', bad.length === 0 && pairs === 56, bad.slice(0, 4).join('; ') || pairs + ' rides; the longest: ' + longest);
      // Level 6 (DEL-1, brought forward)
      const six = LV[5], words = LV.map(d => d.name + ' ' + d.station + ' ' + (d.tip || '')).join(' ');
      const bg = D.T2.bg.ridge(640, 336).getContext('2d'), px = (x, y) => Array.from(bg.getImageData(x, y, 1, 1).data.slice(0, 3)).join(',');
      T.ok('Level 6 is THE RIDGE: MALCHA MAHAL, at Dhaula Kuan on the Airport Express, and nothing says Mehrauli or Qutab Minar', six.name === 'THE RIDGE: MALCHA MAHAL' && six.station === 'DHAULA KUAN' && MT.STOP[6] === 'dk' && !/MEHRAULI|QUTAB|QUTUB/.test(words) && !D.T2.bg.mehrauli && six.backdrop === 'ridge', six.name + ' / ' + six.station);
      T.ok('Level 6: the minar is gone from its sky (the tower stood 230 pixels tall at a third of the way across)', px(224, 70) !== '28,34,48' && px(224, 100) !== '28,34,48' && px(224, 160) === '28,34,48', 'at 224,70: ' + px(224, 70) + '; the dish\'s pedestal at 224,160: ' + px(224, 160));
      // which stations are open
      const SV = D.SAVE, open = () => LV.map((d, i) => SV.isOpen(i) ? 1 : 0).join(''), clear = (ids) => { K.wipe(); ids.forEach(id => { SV.rec(id).done = 1; }); return open(); };
      const o = [clear([]), clear([1]), clear([1, 2]), clear([1, 3]), clear([2]), clear([1, 2, 3, 4, 5, 6]), clear([1, 2, 3, 4, 5, 6, 7]), clear([1, 2, 3, 4, 5, 6, 7, 8])];
      T.ok('open stations: the first alone to begin with; then every cleared one and the next two; the last only when the other seven are cleared', o.join(' ') === '10000000 11100000 11110000 11110000 11000000 11111110 11111111 11111111', o.join(' '));
      K.wipe();
      return T.results;
    });

    // ================= the map as a screen, fares and tickets (FLOW-1, SCO-1, DEL-3)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, SV = D.SAVE, dbg = T.dbg, R = D.R2; T.results = [];
      let st = K.wipe(); dbg.title(); T.step(2, {});
      const tm = K.S().T.menu.map(m => m.label);
      T.ok('title: PLAY, ALBUM, HOW TO PLAY and SOUND; CONTINUE is gone (the map does that)', tm.join('|') === 'PLAY|ALBUM|HOW TO PLAY|SOUND: ON', tm.join('|'));
      K.press({ confirm: true }, 8); const picked = K.mode(); K.press({ confirm: true }, 2);
      let MP = K.S().MP;
      T.ok('PLAY and a toughness lead to the map, at the first station, with a run of three lives and no score', picked === 'pick' && K.mode() === 'map' && MP.sel === 0 && K.S().G.lives === 3 && K.S().G.score === 0 && MP.menu[0].label === 'PLAY' && MP.menu.map(m => m.act).join() === 'go,bazaar,album,end', K.mode() + ', ' + MP.menu.map(m => m.label).join('|'));
      dbg.draw(); K.press({ right: true }); MP = K.S().MP; const lab = MP.menu[0].label; K.press({ confirm: true }, 2); dbg.draw();
      T.ok('map: a station that is not open can be looked at and not played; the panel says what to clear first', MP.sel === 1 && lab === 'NOT OPEN YET' && K.mode() === 'map' && /CHANDNI CHOWK/.test(K.S().MP.note) && K.S().MP.noteT > 0, lab + ' / ' + K.S().MP.note);
      K.press({ left: true }); K.press({ menuDown: true }); const b1 = K.S().MP.btn; K.press({ menuUp: true }); K.press({ confirm: true }, 2);
      T.ok('map: left and right pick a station, up and down a button; PLAY where Dave stands starts the level with no ride and no fare', b1 === 1 && K.mode() === 'play' && K.S().G.levelIdx === 0 && st.tokens === 0 && st.at === 1, K.mode() + ' level ' + (K.S().G.levelIdx + 1));
      // END RUN has to be meant
      dbg.map(0); K.S().G.score = 1234; K.press({ back: true }); const armed = K.S().MP.arm > 0 && K.mode() === 'map' && /1234/.test(K.S().MP.note); K.press({ menuUp: true }); T.step(250, {}); const lapsed = K.S().MP.arm === 0;
      K.press({ back: true }); K.press({ back: true }, 2);
      T.ok('map: END RUN with a score to lose asks to be pressed again, and forgets after a few seconds', armed && lapsed && /^(title|name)$/.test(K.mode()), 'armed ' + armed + ', lapsed ' + lapsed + ', then ' + K.mode());
      // a ride: one token, a QR ticket, and the first time a postcard
      st = K.wipe(); st.tokens = 3; SV.rec(1).done = 1; dbg.run(1); dbg.map(1); MP = K.S().MP; const fare = MP.menu[0].label; K.press({ confirm: true }, 1);
      let I = K.S().I; const m1 = K.mode(); dbg.draw(); T.step(80, {}); dbg.draw(); let n = 0; while (K.mode() === 'ride' && n++ < 400) T.step(1, {});
      T.ok('ride: to another station costs one token for a QR ticket, and ends in the level', fare === 'RIDE: 1 TOKEN' && m1 === 'ride' && I.paid === true && I.says === 'YELLOW LINE' && I.to === 'RAJIV CHOWK' && st.tokens === 2 && st.at === 2 && st.fares === 1 && K.mode() === 'play' && K.S().G.levelIdx === 1 && n > 100 && n < 260, fare + ', ' + m1 + ', wallet ' + st.tokens + ', ' + n + ' ticks');
      T.ok('ride: the first ticket ever bought comes with the postcard that tells what became of the Metro token', I.card === true && st.cards.token === 1 && JSON.parse(localStorage.getItem('ddd.save')).cards.token === 1);
      dbg.map(0); K.press({ confirm: true }, 1); I = K.S().I; K.press({ confirm: true }); const early = K.mode(); T.step(45, {}); K.press({ confirm: true }, 1);
      T.ok('ride: the next one has no postcard; a press skips it, but not in its first moments', I.card === false && st.tokens === 1 && early === 'ride' && K.mode() === 'play' && K.S().G.levelIdx === 0, 'wallet ' + st.tokens + ', ' + early + ' then ' + K.mode());
      st.tokens = 0; dbg.map(1); const free = K.S().MP.menu[0].label; K.press({ confirm: true }, 1); I = K.S().I; dbg.draw();
      T.ok('ride: with an empty wallet it is free, and never refused', free === 'RIDE: FREE' && K.mode() === 'ride' && I.paid === false && st.tokens === 0 && st.at === 2, free + ', ' + K.mode());
      // the map shows a two-leg ride, and the ride card calls the change
      st = K.wipe(); [1, 2, 3].forEach(id => { SV.rec(id).done = 1; }); st.at = 3; st.tokens = 9; dbg.run(1); dbg.map(3); MP = K.S().MP; dbg.draw();
      const two = MP.legs.length === 2 && MP.legs[0].line === 'blue' && MP.legs[1].line === 'yellow'; K.press({ confirm: true }, 1); I = K.S().I; T.step(Math.ceil(I.len * 0.7), {}); dbg.draw();
      T.ok('ride: Barakhamba Road to Jor Bagh is the Blue Line and then the Yellow, a longer ride than one line', two && I.legs.length === 2 && I.len > 190 && K.mode() === 'ride', I.says + ', ' + I.len + ' ticks');
      // what the coach's display says as the ride goes: the whole ride, then the change as it comes, then the train in hand
      const MT = D.METRO, sayAt = (ride, f) => R.rideSays(Object.assign({}, ride, { t: Math.round(ride.len * f) }));
      const says = [0.1, 0.45, 0.55, 0.7, 0.8, 0.99].map(f => sayAt(I, f));
      const fake = (a, b) => { const legs = MT.route(a, b); return { legs: legs, says: MT.say(legs), len: 190 + 50 * (legs.length - 1) }; };
      const w1 = fake('dk', 'av'), w2 = fake('av', 'dk'), walk = [sayAt(w1, 0.2), sayAt(w1, 0.6), sayAt(w1, 0.9), sayAt(w2, 0.6), sayAt(w2, 0.9)];
      let wide = ''; Object.keys(MT.STOP).forEach(a => Object.keys(MT.STOP).forEach(b => { if (a !== b) { const r = fake(MT.STOP[a], MT.STOP[b]); for (let f = 0.02; f < 1; f += 0.04) { const m = sayAt(r, f); if (D.textW(m, { scale: 2 }) > D.textW(wide, { scale: 2 })) wide = m; } } }));
      T.ok('ride: the display follows the ride: the whole of it on the first train, a change called as it comes, then the train in hand and where it goes',
        says[0] === 'BLUE LINE TO RAJIV CHOWK, THEN YELLOW LINE' && says[1] === says[0] && says[2] === 'CHANGE HERE FOR THE YELLOW LINE: RAJIV CHOWK' && says[3] === says[2] && says[4] === 'YELLOW LINE TO JOR BAGH' && says[5] === says[4]
        && walk.join('|') === 'THE SKYWALK TO SOUTH CAMPUS, THEN PINK LINE|CHANGE HERE FOR THE PINK LINE: SOUTH CAMPUS|PINK LINE TO ANAND VIHAR|TAKE THE SKYWALK AT SOUTH CAMPUS|THE SKYWALK TO DHAULA KUAN'
        && D.textW(wide, { scale: 2 }) <= 620, says[0] + ' | ' + says[2] + ' | ' + says[4] + '; the widest of all 56 rides: ' + wide + ', ' + D.textW(wide, { scale: 2 }) + ' px');
      K.wipe();
      return T.results;
    });

    // ================= tokens, the purse and the potli (SCO-1, SCO-4)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, dbg = T.dbg, R = D.R2, LV = D.LEVELS2; T.results = [];
      let st = K.wipe();
      const cen = LV.map(d => E.census(d).tokens.length), all = cen.reduce((a, b) => a + b, 0), price = D.MAIN.GOODS.filter(g => !g.life).reduce((a, g) => a + g.price, 0);
      T.ok('tokens: 49 in the eight levels, each with its own name, which is more than everything in the bazaar costs', all === 49 && cen.join() === '14,11,4,2,7,4,5,2' && LV.every(d => new Set(E.census(d).tokens).size === E.census(d).tokens.length) && price === 28, cen.join(' ') + ' = ' + all + '; the three fittings cost ' + price);
      T.seed(3); let G = K.safe(T.play(0, 1)); st.tokens = 4; G.wallet = 4;
      const toks = K.items(G, 'token'), sc0 = G.score, ev1 = K.take(G, toks[0]); dbg.draw();
      T.ok('tokens: one picked up goes in the purse, and still pays its 100 points (x1.5 here)', G.purse.length === 1 && G.purse[0] === toks[0].id && /^t\d+\.\d+$/.test(toks[0].id) && G.score - sc0 === 150 && ev1.some(e => e.type === 'pickup' && e.what === 'token' && e.fresh === true), 'purse ' + G.purse.join() + ', +' + (G.score - sc0));
      T.ok('tokens: the strip shows the wallet and the purse together', R.hudLaid.tok === true && R.hudLaid.tokN === 5, 'shows ' + R.hudLaid.tokN);
      K.take(G, toks[1]); K.take(G, toks[2]);
      // a matka with a token in it
      const pot = G.enemies.find(e => E.BREAKABLE[e.type] && E.lootOf(G, e).key === 'token') || null, chest = G.enemies.find(e => e.type === 'chest' && E.lootOf(G, e).key === 'token');
      let lootOk = !!chest, lootId = '';
      if (chest) { K.crate(G, chest); const it = G.L.items.find(i => i.id === 'c' + chest.tx + '.' + chest.ty); lootOk = !!it && chest.dead; if (it) { for (let k = 0; k < 14; k++) T.tick(G, {}); K.take(G, it); lootId = it.id; lootOk = lootOk && it.taken && G.purse.indexOf(it.id) >= 0; } }
      T.ok('tokens: one that springs out of a trunk has the trunk\'s name, and goes in the purse the same way', lootOk && /^c\d+\.\d+$/.test(lootId) && G.purse.length === 4 && E.census(LV[0]).tokens.indexOf(lootId) >= 0, lootId + ', purse ' + G.purse.length);
      // the exit banks the purse; nothing is in the record before that
      const before = Object.keys(SV.rec(1).tok).length; dbg.exit(); const TL = K.S().TL;
      T.ok('tokens: nothing is banked until the level is finished; then the purse goes into the wallet', before === 0 && st.tokens === 8 && Object.keys(st.levels[1].tok).length === 4 && TL.tokens === 4 && TL.wallet === 8 && TL.tokHave === 4 && TL.tokAll === 14 && JSON.parse(localStorage.getItem('ddd.save')).tokens === 8, 'wallet ' + st.tokens + ', banked ' + Object.keys(st.levels[1].tok).join(' '));
      // the same level again: those four are ghosts
      K.tallyOn(false); K.press({ right: true }); K.press({ confirm: true }, 2); G = K.safe(K.S().G);
      const again = K.mode() === 'play' && G.levelIdx === 0, ghosts = G.L.items.filter(i => i.ghost), g0 = ghosts[0], s1 = G.score, evg = K.take(G, g0);
      T.ok('PLAY IT AGAIN on the tally starts the level over, with no ride', again && st.tokens === 8 && st.at === 1, K.mode());
      T.ok('tokens: one banked before is a ghost on the next visit: its points, and nothing for the purse', ghosts.length === 3 && g0.taken && G.purse.length === 0 && G.score - s1 === 150 && evg.some(e => e.type === 'pickup' && e.fresh === false), ghosts.length + ' ghosts lying, purse ' + G.purse.length + ', +' + (G.score - s1));
      const ch2 = G.enemies.find(e => e.type === 'chest' && E.lootOf(G, e).key === 'token'); K.crate(G, ch2); const it2 = G.L.items.find(i => i.id === lootId);
      T.ok('tokens: the trunk\'s token is a ghost too', !!it2 && it2.ghost === true);
      const rest = K.items(G, 'token').filter(i => !i.ghost); rest.forEach(i => K.take(G, i)); dbg.exit();
      T.ok('tokens: a second visit banks only what the first left: 14 in all from Level 1, never more', st.tokens === 8 + rest.length && rest.length === 10 && Object.keys(st.levels[1].tok).length === 14, 'wallet ' + st.tokens);
      K.tallyOn(false); K.press({ right: true }); K.press({ confirm: true }, 2); G = K.safe(K.S().G); K.items(G, 'token').forEach(i => K.take(G, i)); dbg.exit();
      T.ok('tokens: a third visit, every token taken again: the wallet does not move', st.tokens === 18 && K.S().TL.tokens === 0, 'wallet ' + st.tokens);
      // the potli
      st = K.wipe(); T.seed(4); G = K.safe(T.play(0, 1)); const tk = K.items(G, 'token'); for (let i = 0; i < 6; i++) K.take(G, tk[i]);
      T.place(30, 17); T.tick(G, {}); const safe = { x: G.dave.safe.x, y: G.dave.safe.y }; G.lives = 3; G.events = [];
      K.die(G); let pl = K.items(G, 'potli');
      T.ok('potli: a life lost drops a third of the purse in a bundle on the last safe ground', pl.length === 1 && pl[0].ids.length === 2 && G.purse.length === 4 && pl[0].x === safe.x - 16 && pl[0].y === safe.y - 32 && G.lives === 2 && dbg.toasts().some(t => t.text === 'DROPPED 2!'), 'bundle of ' + (pl[0] ? pl[0].ids.length : 0) + ', purse ' + G.purse.length + ', toast ' + dbg.toasts().map(t => t.text).join('|'));
      const sp = G.score, evp = K.take(G, pl[0]);
      T.ok('potli: the next life takes it back, for no points', pl[0].taken && G.purse.length === 6 && G.score === sp && evp.some(e => e.type === 'potli' && e.n === 2), 'purse ' + G.purse.length);
      G.dave.safe = null; K.die(G); const p1 = K.items(G, 'potli')[0]; K.take(G, tk[6]); T.place(37, 17); T.tick(G, {}); K.die(G); pl = K.items(G, 'potli');
      T.ok('potli: there is one at a time: left lying, it is lost when another drops', p1.taken === true && pl.length === 1 && pl[0] !== p1 && pl[0].ids.length === 2 && G.purse.length === 3, 'purse ' + G.purse.length + ', bundle ' + pl[0].ids.length);
      const lone = K.items(G, 'potli')[0]; G.purse = []; K.die(G);
      T.ok('potli: with nothing in the purse nothing drops, and the bundle already lying stays', K.items(G, 'potli').length === 1 && K.items(G, 'potli')[0] === lone);
      // sizes of the third
      const third = [1, 2, 3, 4, 5, 9, 13].map(nn => { const g = K.safe(T.play(0, 1)); g.purse = []; for (let i = 0; i < nn; i++) g.purse.push('x' + i); g.dave.inv = 0; g.dave.hp = 1; E.killDave(g, 'zombie'); return K.items(g, 'potli')[0].ids.length; });
      T.ok('potli: a third, to the nearest token and never none: 1 of 1, 1 of 2 to 4, 2 of 5, 3 of 9, 4 of 13', third.join() === '1,1,1,1,2,3,4', third.join(' '));
      // Game Over, and TRY AGAIN: the purse is gone and the record untouched
      st = K.wipe(); G = K.safe(T.play(0, 1)); K.items(G, 'token').slice(0, 5).forEach(i => K.take(G, i)); G.lives = 0; K.die(G); const over = K.mode(); T.step(60, {}); K.press({ confirm: true }, 2); G = K.S().G;
      T.ok('tokens: TRY AGAIN starts the level with an empty purse and every token back; the record has none of them', over === 'gameover' && K.mode() === 'play' && G.purse.length === 0 && K.items(G, 'token').length === 13 && st.tokens === 0 && !(st.levels[1] && Object.keys(st.levels[1].tok).length));
      K.wipe();
      return T.results;
    });

    // ================= stars, the TEZ medal and its clock (SCO-2, SCO-5, SCO-6)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, dbg = T.dbg, R = D.R2, LV = D.LEVELS2; T.results = [];
      let st = K.wipe(); T.seed(6); let G = K.safe(T.play(0, 1));
      G.stats.ticks = (LV[0].par + 5) * 60; dbg.exit(); let TL = K.S().TL, r = st.levels[1];
      T.ok('stars: finishing is the first; with zombies left, no kulhad and over par there is nothing else', r.done === 1 && !r.cured && !r.kulhad && !r.tez && JSON.stringify(TL.stars) === '{"done":1,"cured":0,"kulhad":0,"tez":0}' && TL.had.done === 0, JSON.stringify(TL.stars));
      // a real cure: 500, josh, the count
      G = K.safe(T.play(0, 1)); G.L.items.forEach(i => { if (i.key !== 'kulhad') i.taken = true; });       // (nothing to pick up by accident while the squirting is done)
      const z = G.enemies.find(e => e.type === 'zombie'), s0 = G.score, ev = K.squirt(G, z);
      T.ok('a cure pays 500 (x1.5 here: 750) and raises josh by three', z.dead && G.score - s0 === 750 && G.josh === 3 && G.stats.cured === 1 && ev.some(e => e.type === 'cure' || e.type === 'kill'), '+' + (G.score - s0) + ', josh ' + G.josh);
      G.enemies.filter(e => (e.type === 'zombie' || e.type === 'chappal') && !e.dead).forEach(e => K.squirt(G, e));
      const kul = K.items(G, 'kulhad')[0]; K.take(G, kul); G.stats.ticks = (LV[0].par - 3) * 60; dbg.exit(); TL = K.S().TL; r = st.levels[1];
      T.ok('stars: everyone cured, the kulhad found, out before par: three stars and the medal', G.stats.cured === G.stats.zombies && G.stats.zombies === 6 && r.done && r.cured === 1 && r.kulhad === 1 && r.tez === 1 && TL.had.cured === 0 && TL.stars.cured === 1 && TL.stars.tez === 1, 'cured ' + G.stats.cured + '/' + G.stats.zombies + ', ' + JSON.stringify(TL.stars));
      G = K.safe(T.play(0, 1)); G.stats.ticks = (LV[0].par + 30) * 60; dbg.exit(); TL = K.S().TL; r = st.levels[1];
      T.ok('stars: a worse visit takes nothing away', r.cured === 1 && r.kulhad === 1 && r.tez === 1 && TL.stars.cured === 0 && TL.had.cured === 1, JSON.stringify(r));
      // Level 4 has nobody to cure: its second star is the tubs
      G = K.safe(T.play(3, 1)); G.boss.x = 1700; const tubs = G.enemies.filter(e => e.type === 'tub'); K.squirt(G, tubs[0], 60);
      const f1 = G.stats.flushed; dbg.exit(); const half = st.levels[4].cured, rowA = K.S().TL.rows.find(x => x.label === 'TUBS');
      G = K.safe(T.play(3, 1)); G.boss.x = 1700; G.enemies.filter(e => e.type === 'tub').forEach(e => K.squirt(G, e, 60)); dbg.exit(); const rowB = K.S().TL.rows.find(x => x.label === 'TUBS');
      T.ok('stars: in Lodhi Garden, where there is nobody to cure, the second star is every tub squirted out', tubs.length === 3 && f1 === 1 && !half && rowA && rowA.val === '1/3' && rowA.bonus === 0 && st.levels[4].cured === 1 && rowB.val === '3/3' && rowB.bonus === 1000 && !K.S().TL.rows.some(x => x.label === 'CURED'), rowA.val + ' then ' + rowB.val);
      // the clock
      G = K.safe(T.play(0, 1)); const par = LV[0].par, at = (sec) => { G.stats.ticks = sec * 60; dbg.draw(); return R.tezRect ? R.tezRect.slice() : null; };
      const c = [at(par - 25), at(par - 20), at(par - 1), at(par), at(par + 9)];
      T.ok('TEZ: the clock shows for the last 20 seconds before par, under the strip at the right, and goes when par has passed', !c[0] && !!c[1] && !!c[2] && !c[3] && !c[4] && c[1][1] >= 24 && c[1][0] + c[1][2] <= R.VW && c[1][0] > R.VW / 2, JSON.stringify(c[1]));
      K.wipe();
      return T.results;
    });

    // ================= josh, the multipliers and extra lives (SCO-3, SCO-6, SCO-7)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, dbg = T.dbg, R = D.R2; T.results = [];
      K.wipe(); T.seed(7); let G = K.safe(T.play(0, 1));
      const gg = K.items(G, 'golgappa'), pays = [], xs = []; let evs = [];
      for (let i = 0; i < 6; i++) { const s = G.score; evs = evs.concat(K.take(G, gg[i])); pays.push(G.score - s); xs.push(E.joshX(G)); }
      T.ok('josh: five pickups are a step: the sixth gol gappa is paid double (75, 75, 75, 75, 75, then 150)', pays.join() === '75,75,75,75,75,150' && xs.join() === '1,1,1,1,2,2' && G.josh === 6 && evs.filter(e => e.type === 'josh').length === 1 && G.shout && G.shout.text === 'JOSH X2', pays.join(' ') + '; josh ' + G.josh);
      dbg.draw(); const jr = R.joshRect ? R.joshRect.slice() : null;
      T.ok('josh: it shows on a plate under the strip at the left', !!jr && jr[1] >= 24 && jr[0] < 120, JSON.stringify(jr));
      G.josh = 500; G.josh = Math.min(E.JOSH.MAX, G.josh); const top = E.joshX(G), s5 = G.score; K.take(G, K.items(G, 'jalebi')[0]);
      T.ok('josh: it tops out at five times: a jalebi worth 150 pays 1,125 here (x1.5 x5)', top === 5 && G.score - s5 === 1125 && E.JOSH.MAX / E.JOSH.STEP === 4, 'x' + top + ', +' + (G.score - s5));
      G.hits = 2; G.dave.hp = 2; G.dave.inv = 0; G.events = []; E.killDave(G, 'zombie', G.dave.x + 10);
      const lost = G.events.some(e => e.type === 'joshlost' && e.n === 5); dbg.draw(); const gone = R.joshRect;
      T.ok('josh: any hit empties it, and the plate says so for a moment', G.josh === 0 && lost && G.dave.hp === 1 && E.joshX(G) === 1 && !!gone && G.joshGone > 0, 'josh ' + G.josh + ', hearts ' + G.dave.hp);
      T.step(70, {}); dbg.draw(); const cleared = !R.joshRect;
      G.josh = 12; G.dave.inv = 0; G.dave.hp = 1; E.killDave(G, 'zombie');
      T.ok('josh: a life lost empties it too, and the plate goes once it has said so', G.josh === 0 && cleared && G.dave.state === 'dead');
      // a new level starts at nothing
      G = K.safe(T.play(1, 1)); T.ok('josh: each level starts without any', G.josh === 0 && E.joshX(G) === 1);
      // quick kills are worth what they are worth: the combo is gone
      G = K.safe(T.play(0, 1)); const d = G.dave, m1 = E.spawn(G, { ch: 'q', x: d.x + 60, y: d.y - 20 }), m2 = E.spawn(G, { ch: 'q', x: d.x + 60, y: d.y - 20 }), sk = G.score;
      K.squirt(G, m1, 40); K.squirt(G, m2, 40);
      T.ok('two quick kills pay for themselves and no more: the combo bonus is gone, and so is its shout', m1.dead && m2.dead && G.score - sk === 150 && !G.combo && (!G.shout || !/COMBO/.test(JSON.stringify(G.shout))) && !E.FX.killed, '+' + (G.score - sk));
      // the multipliers
      const one = [0, 1, 2].map(mode => { const g = K.safe(T.play(0, mode)), s = g.score; K.take(g, K.items(g, 'golgappa')[0]); return g.score - s; });
      T.ok('toughness multiplies the score: a gol gappa pays 50, 75 and 100', one.join() === '50,75,100' && E.MODES.map(m => m.mult).join() === '1,1.5,2', one.join(' '));
      const lives = [0, 1, 2].map(mode => { const g = K.safe(T.play(0, mode)); g.merit = 19960; g.score = 19960 * g.mult; const l0 = g.lives, evx = K.take(g, K.items(g, 'golgappa')[0]); return (g.lives - l0) + ':' + evx.filter(e => e.type === 'extralife').length + ':' + g.merit; });
      T.ok('an extra life comes every 20,000 plain points in every mode, however the score is multiplied', lives.join(' ') === '1:1:20010 1:1:20010 1:1:20010', lives.join(' '));
      const g2 = K.safe(T.play(0, 2)); g2.merit = 9990; g2.score = 19980; const l2 = g2.lives; K.take(g2, K.items(g2, 'golgappa')[0]);
      T.ok('in 1991 a score past 20,000 is not yet a life: the plain points are at 10,040', g2.score === 20080 && g2.lives === l2 && g2.merit === 10040, 'score ' + g2.score + ', plain ' + g2.merit);
      // the picker says so
      K.wipe(); dbg.title(); T.step(2, {}); K.press({ confirm: true }, 8); dbg.draw(); const pk = window.DDD.R2.pickLaid || [];
      T.ok('the toughness picker says what each setting does to the points, clear of the line beside it', K.mode() === 'pick' && pk.map(p => p.says).join() === 'POINTS X1,POINTS X1.5,POINTS X2' && pk.every(p => p.gap >= 16), K.mode() + ' ' + JSON.stringify(pk));
      // a table for each
      const st = K.wipe(); const q = [SV.qualifies(130000, 0), SV.qualifies(130000, 2), SV.qualifies(10000, 0), SV.qualifies(10000, 2), SV.qualifies(0, 0)];
      const idx = SV.addScore({ name: 'RAH', score: 130000, level: 5 }, 2);
      T.ok('scores: a table for each toughness: 130,000 tops the easy one and is fifth in 1991; 10,000 makes only the easy one', q.join() === 'true,true,true,false,false' && idx === 4 && st.scores[2][4].name === 'RAH' && st.scores[2].length === 10 && !st.scores[0].some(e => e.name === 'RAH') && !st.scores[1].some(e => e.name === 'RAH'), q.join(' ') + ', place ' + (idx + 1));
      // the tables on the title: left and right turn to the others
      dbg.title(); T.step(1, {}); const Tt = K.S().T; Tt.page = 3; Tt.tab = 2; dbg.draw(); K.press({ right: true }); const t1 = Tt.tab; K.press({ left: true }); K.press({ left: true }); const t2 = Tt.tab, pg = Tt.page; dbg.draw(); K.press({ confirm: true });
      T.ok('scores: on the title, left and right turn to the other tables without leaving the page', t1 === 0 && t2 === 1 && pg === 3 && Tt.page === 0 && Tt.tabs.length === 3, t1 + ', ' + t2);
      K.wipe();
      return T.results;
    });

    // ================= the tally, and a station played twice in one run (LVL-4, SCO-4, SCO-2)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, dbg = T.dbg, R = D.R2, LV = D.LEVELS2; T.results = [];
      let st = K.wipe(); T.seed(8); let G = K.safe(T.play(0, 1));
      // water well used: squirts that cost a drop, and the ones that landed
      const d = G.dave; T.place(9, 17); d.face = -1; d.aim = 0; d.fireCd = 0; G.enemies.filter(e => Math.abs(e.x - d.x) < 400).forEach(e => { e.dead = true; }); T.tick(G, {});
      d.fireCd = 0; T.tick(G, { fire: true, firePress: true }); const air = G.stats.squirts + ':' + G.stats.wet;
      const pot = E.spawn(G, { ch: 'Y', x: d.x - 80, y: d.y }); d.fireCd = 0; d.face = -1; T.tick(G, { fire: true, firePress: true }); const wet = G.stats.squirts + ':' + G.stats.wet;
      T.place(1, 17); d.face = -1; d.x = 25; d.fireCd = 0; const am = d.ammo; const evf = T.tick(G, { fire: true, firePress: true }); const free = G.stats.squirts + ':' + G.stats.wet + ':' + (d.ammo === am) + ':' + evf.some(e => e.type === 'tink');
      T.ok('water: a squirt into the air counts as one that missed, one on a matka as one that landed, and a free one against a wall is not counted', air === '1:0' && wet === '2:1' && free === '2:1:true:true', air + ' ' + wet + ' ' + free);
      const row = (sq, w) => { const g = K.safe(T.play(0, 1)); g.stats.squirts = sq; g.stats.wet = w; dbg.exit(); const r = K.S().TL.rows.find(x => x.label === 'PAANI'); return r.val + '=' + r.pay; };
      const pa = [row(10, 7), row(10, 6), row(9, 9), row(40, 28), row(0, 0)];
      T.ok('tally: PAANI BACHAO is 500 (750 here) for seven squirts in ten that landed, over at least ten', pa.join(' ') === '7/10=750 6/10=0 9/9=0 28/40=750 0/0=0', pa.join(' '));
      // the rows add up to what the score gained
      G = K.safe(T.play(0, 1)); K.items(G, 'golgappa').slice(0, 3).forEach(i => K.take(G, i)); G.stats.ticks = 61 * 60; const sb = G.score; dbg.exit(); let TL = K.S().TL;
      const sum = TL.rows.reduce((a, r) => a + r.pay, 0), labels = TL.rows.map(r => r.label).join(' ');
      T.ok('tally: CLEAR, GOODS, CURED, KULHAD, TIME, DEATHS and PAANI; what the rows pay is the bonus, and the bonus is what the score gained', labels === 'CLEAR GOODS CURED KULHAD TIME DEATHS PAANI' && sum === TL.bonus && G.score - sb === TL.bonus && TL.rows[0].pay === 3000 && TL.rows[4].pay === (LV[0].par - 61) * 15 && TL.rows[5].pay === 2250, labels + '; ' + TL.rows.map(r => r.pay).join('+') + ' = ' + TL.bonus);
      // what was left behind
      const C = E.census(LV[0]), cnt = {}; TL.miss.forEach(m => { cnt[m.k] = (cnt[m.k] || 0) + 1; });
      T.ok('tally: the plan marks everything left behind: the kulhad, the postcard, every token (the one in the trunk too), every zombie, the other goods', cnt.kulhad === 1 && cnt.card === 1 && cnt.token === 14 && cnt.zombie === 6 && cnt.goods === C.goods - 3 - 13 - 1 && TL.miss.every(m => m.x >= 0 && m.x <= C.w && m.y >= 0 && m.y <= C.h), JSON.stringify(cnt));
      const card = TL.miss.find(m => m.k === 'card'), kul = TL.miss.find(m => m.k === 'kulhad');
      T.ok('tally: each mark is where the thing is (the postcard on the roof next door, the kulhad behind its grille)', Math.floor(card.x) === 12 && Math.floor(card.y) === 7 && Math.floor(kul.x) === 58 && Math.floor(kul.y) === 12, 'postcard ' + card.x + ',' + card.y + '; kulhad ' + kul.x + ',' + kul.y);
      dbg.draw(); T.step(200, {}); dbg.draw(); const laid = R.tallyLaid, menu = TL.menu.map(m => m.label).join('|');
      T.ok('tally: THE MAP and PLAY IT AGAIN, under the plan, once the rows are counted', menu === 'THE MAP|PLAY IT AGAIN' && TL.menu.every(m => m.rect) && laid.plan[1] + laid.plan[3] <= laid.buttons[1] && laid.plan[1] >= laid.rows[1] + laid.rows[3], menu + '; plan ' + laid.plan.join(','));
      // with everything taken, nothing is marked
      G = K.safe(T.play(0, 1)); G.L.items.forEach(i => { i.taken = true; }); G.enemies.forEach(e => { e.dead = true; }); dbg.exit();
      T.ok('tally: with nothing left behind the plan has no marks', K.S().TL.miss.length === 0);
      // a station played twice in one run
      st = K.wipe(); dbg.run(1); K.press({ confirm: true }, 2); G = K.safe(K.S().G); K.items(G, 'golgappa').forEach(i => K.take(G, i)); dbg.exit(); TL = K.S().TL; const first = G.score, b1 = TL.lvl;
      K.tallyOn(false); K.press({ right: true }); K.press({ confirm: true }, 2); G = K.safe(K.S().G); const during = G.score; dbg.exit(); TL = K.S().TL;
      T.ok('a station played again in the same run: its points come off while it is played, and the better visit stands', during === 0 && TL.kept === true && G.score === first && G.bank[1] === b1 && st.levels[1].best === b1, 'first ' + first + ', during ' + during + ', after ' + G.score);
      K.tallyOn(false); K.press({ right: true }); K.press({ confirm: true }, 2); G = K.safe(K.S().G); K.items(G, 'golgappa').forEach(i => K.take(G, i)); K.items(G, 'mithai').forEach(i => K.take(G, i)); dbg.exit(); TL = K.S().TL;
      T.ok('and a better one takes its place: the score is the better visit, never the two added', TL.kept === false && G.score === TL.lvl && TL.lvl > b1 && G.bank[1] === TL.lvl && st.levels[1].best === TL.lvl && TL.best === true, 'now ' + G.score);
      // the map after it: the next station is picked, and the fare is what the wallet says
      K.tallyOn(); const MP = K.S().MP;
      T.ok('THE MAP on the tally opens the map with the next station picked', K.mode() === 'map' && MP.sel === 1 && MP.open === true && MP.here === false);
      // the pause menu's way back
      st = K.wipe(); dbg.run(1); K.press({ confirm: true }, 2); G = K.safe(K.S().G); K.items(G, 'golgappa').slice(0, 4).forEach(i => K.take(G, i)); const mer = G.merit; K.press({ pause: true }); const pm = dbg.pauseMenu().map(m => m.act), ki = pm.indexOf('map');
      for (let i = 0; i < ki; i++) K.press({ menuDown: true }); dbg.draw(); K.press({ confirm: true }, 2);
      T.ok('pause: BACK TO THE MAP gives the visit up: its points go, the run and its lives stay', pm.join() === 'resume,soundpage,scan,meter,map,quit' && K.mode() === 'map' && K.S().G.score === 0 && K.S().G.lives === 3 && K.S().G.merit === mer && K.S().MP.sel === 0, pm.join() + '; ' + K.mode() + ', score ' + K.S().G.score);
      K.wipe();
      return T.results;
    });

    // ================= Game Over at a boss (FLOW-2)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, dbg = T.dbg, R = D.R2; T.results = [];
      K.wipe();
      const over = (level, mode, seen) => { T.seed(11); const G = K.safe(T.play(level, mode)); if (G.boss && seen) { G.boss.seen = true; G.boss.hp = G.boss.maxHp - 10; } G.lives = 0; K.die(G); T.step(60, {}); dbg.draw(); return (dbg.gameOver() || { menu: [] }).menu.map(m => m.act).join(); };
      const a = [over(3, 1, true), over(3, 2, true), over(3, 0, true), over(3, 1, false), over(0, 1, true)];
      T.ok('Game Over: at a boss, in the two harder modes, the level is also offered AARAAM SE; always the way back to the map', a.join(' ') === 'retry,easy,map,quit retry,easy,map,quit retry,map,quit retry,map,quit retry,map,quit', a.join(' '));
      over(3, 2, true); let G = K.S().G; const sc = G.score0; K.press({ menuDown: true }); dbg.draw(); const noted = !!(R.overLaid && R.overLaid.note && R.overLaid.note[0] >= 0 && R.overLaid.note[0] + R.overLaid.note[2] <= 640); K.press({ confirm: true }, 2); G = K.S().G;
      T.ok('AARAAM SE HERE: three hits a life and points at x1 for this level, with half the damage done to the boss kept', noted && K.mode() === 'play' && G.hits === 3 && G.dave.hp === 3 && G.mult === 1 && G.easy === true && G.lives === 3 && G.boss.hp === G.boss.maxHp - 5 && G.mode === 2, 'hits ' + G.hits + ', x' + G.mult + ', boss ' + G.boss.hp + '/' + G.boss.maxHp);
      K.safe(G); const s0 = G.score; K.take(G, K.items(G, 'jalebi')[0] || K.items(G, 'token')[0]); const paid = G.score - s0;
      G.lives = 0; G.boss.seen = true; K.die(G); T.step(60, {}); const again = dbg.gameOver().menu.map(m => m.act).join(); K.press({ confirm: true }, 2); G = K.S().G; const still = G.hits === 3 && G.easy === true;
      G.boss.dead = true; dbg.exit(); G = K.S().G;
      T.ok('it is not offered twice, it holds through TRY AGAIN, and it ends with the level', (paid === 150 || paid === 100) && again === 'retry,map,quit' && still && G.easy === false && K.mode() === 'tally', 'paid ' + paid + '; then ' + again);
      K.tallyOn(); K.S().MP.sel = 3; G = K.S().G; dbg.map(3); K.press({ confirm: true }, 2); G = K.S().G;
      T.ok('the next visit is back at the mode\'s own rules', K.mode() === 'play' && G.hits === 1 && G.mult === 2, 'hits ' + G.hits + ', x' + G.mult);
      // BACK TO THE MAP, and QUIT
      K.wipe(); dbg.run(1); K.press({ confirm: true }, 2); G = K.safe(K.S().G); K.items(G, 'golgappa').slice(0, 2).forEach(i => K.take(G, i)); G.lives = 0; K.die(G); T.step(60, {});
      const mi = dbg.gameOver().menu.findIndex(m => m.act === 'map'); for (let i = 0; i < mi; i++) K.press({ menuDown: true }); K.press({ confirm: true }, 2); G = K.S().G;
      T.ok('Game Over: BACK TO THE MAP goes on with the run: three lives, and the score as it was before the level', K.mode() === 'map' && G.lives === 3 && G.score === 0);
      K.press({ confirm: true }, 2); G = K.safe(K.S().G); K.items(G, 'mithai').forEach(i => K.take(G, i)); const made = G.score; G.lives = 0; K.die(G); T.step(60, {});
      const qi = dbg.gameOver().menu.findIndex(m => m.act === 'quit'); for (let i = 0; i < qi; i++) K.press({ menuDown: true }); K.press({ confirm: true }, 2);
      T.ok('Game Over: QUIT ends the run with what the last visit made still counted', made > 0 && K.S().G.score === made && /^(name|title)$/.test(K.mode()), 'score ' + K.S().G.score + ', ' + K.mode());
      K.wipe();
      return T.results;
    });

    // ================= the bazaar and what it sells (SCO-1, TNK-5)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, dbg = T.dbg, R = D.R2, GOODS = D.MAIN.GOODS; T.results = [];
      let st = K.wipe(); dbg.run(1);
      T.ok('bazaar: a wider nozzle and a longer jet at 8 tokens each, a banta belt at 12, and a cutting chai at 5', GOODS.map(g => g.id + ' ' + g.price).join(', ') === 'nozzle 8, jet 8, belt 12, chai 5' && GOODS.filter(g => g.life).length === 1);
      K.press({ menuDown: true }); K.press({ confirm: true }, 2); const inB = K.mode(); dbg.draw();
      st.tokens = 7; K.press({ confirm: true }); const short = K.S().BZ.note + '|' + st.tokens + '|' + st.up.nozzle; dbg.draw();
      st.tokens = 8; K.press({ confirm: true }); const got = st.tokens + '|' + st.up.nozzle; dbg.draw();
      st.tokens = 20; K.press({ confirm: true }); const twice = K.S().BZ.note + '|' + st.tokens;
      T.ok('bazaar: a thing costs its price, cannot be bought a token short, and cannot be bought twice', inB === 'stall' && short === 'ONE TOKEN SHORT|7|0' && got === '0|1' && twice === 'THAT ONE IS YOURS ALREADY|20', short + ' / ' + got + ' / ' + twice);
      K.press({ menuDown: true }); K.press({ confirm: true }); K.press({ menuDown: true }); K.press({ confirm: true }); const G = K.S().G, l0 = G.lives; K.press({ menuDown: true }); dbg.draw();
      st.tokens = 5; K.press({ confirm: true }); const chai = G.lives - l0, left = st.tokens, rec = JSON.parse(localStorage.getItem('ddd.save'));
      T.ok('bazaar: the jet and the belt are kept in the record; the chai is one more Dave for this run, and nothing in the record', st.up.jet === 1 && st.up.belt === 1 && chai === 1 && left === 0 && rec.up.nozzle === 1 && rec.up.jet === 1 && rec.up.belt === 1 && rec.tokens === 0 && !('lives' in rec), JSON.stringify(rec.up) + ', lives +' + chai);
      G.lives = 8; st.tokens = 5; K.press({ confirm: true }); const plenty = G.lives === 8 && st.tokens === 5;
      K.press({ back: true }, 1);
      T.ok('bazaar: nine Daves are the most, and BACK returns to the map', plenty && K.mode() === 'map');
      // what they do. In Lodhi Garden, on the lawn before the arena: a matka at the edge of the jet's reach.
      const reach = (up, dx) => { const s2 = K.wipe(); Object.assign(s2.up, up); T.seed(2); const g = K.safe(T.play(3, 1)); g.enemies = []; g.boss = null; const d = T.place(28, 12); const pot = E.spawn(g, { ch: 'Y', x: d.x + dx, y: d.y }); d.face = 1; d.aim = 0; d.fireCd = 0; const hit = E.aimJet(g).hit === pot; const ev = T.tick(g, { fire: true, firePress: true }); return { hit, wide: !!(g.jets[0] && g.jets[0].wide), reach: g.reach, pad: g.pad, cap: d.cap, ammo: d.ammo, shot: ev.some(e => e.type === 'shoot') }; };
      const r0 = reach({}, 360), r1 = reach({}, 380), r2 = reach({ jet: 1 }, 380), r3 = reach({ jet: 1 }, 450), r4 = reach({}, 367), r5 = reach({ nozzle: 1 }, 367);
      T.ok('with nothing bought the pichkari is as it always was: 8 drops, 320 pixels, a 4-pixel nozzle', r0.cap === 8 && r0.reach === 320 && r0.pad === 4 && r0.hit && !r1.hit && !r0.wide, JSON.stringify(r0));
      T.ok('LAMBI DHAAR: the jet reaches a quarter further (400 pixels): a matka 380 away is hit, one 450 away is not', r2.reach === 400 && r2.hit && !r3.hit, 'reach ' + r2.reach);
      T.ok('CHAUDI NOZZLE: the jet catches four pixels more to every side, and is drawn wider', r5.pad === 8 && r5.wide && r5.hit && !r4.hit && r4.pad === 4, 'pad ' + r5.pad);
      const st3 = K.wipe(); st3.up.belt = 1; let g3 = K.safe(T.play(0, 1)), d3 = g3.dave; const cap = d3.cap + ':' + d3.ammo; T.place(9, 17); g3.enemies.forEach(e => { e.dead = true; });
      d3.ammo = 8; let full = null; for (let i = 0; i < 80 && !full; i++) full = T.tick(g3, {}).find(e => e.type === 'refill' && e.full); const after = d3.ammo; dbg.draw(); const L = R.hudLaid;
      d3.ammo = 3; g3.dave.inv = 0; g3.dave.hp = 1; E.killDave(g3, 'zombie'); g3.lives = 2; let n = 0; while (g3.dave.state !== 'play' && n++ < 300) T.step(1, {});
      T.ok('BANTA BELT: the tank holds ten: at the start, standing to refill, on a new life, and in the strip', cap === '10:10' && after === 10 && full && full.n === 10 && g3.dave.ammo === 10 && L.tankEnd - L.tx === 9 * 12 + 8 && L.label && L.tok, cap + ', refilled to ' + after + ', strip ' + (L.tankEnd - L.tx) + ' px');
      K.wipe();
      return T.results;
    });

    // ================= postcards, the album and the two endings (SCO-8, DEL-3)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, dbg = T.dbg, R = D.R2, LV = D.LEVELS2; T.results = [];
      let st = K.wipe();
      const WHERE = { 1: [12, 7], 2: [7, 6], 3: [12, 11], 4: [47, 5], 5: [3, 5], 6: [95, 19], 7: [91, 5], 8: [0, 12] };
      const per = LV.map((d, i) => { const g = T.play(i, 1), c = K.items(g, 'card'); return c.length === 1 && c[0].x / 32 === WHERE[d.id][0] && c[0].y / 32 === WHERE[d.id][1] && g.stats.items === E.census(d).goods && E.census(d).card; });
      T.ok('postcards: one in every level, where it was put, and not counted among the goods', per.every(Boolean), per.map(x => x ? 1 : 0).join(''));
      T.seed(9); let G = K.safe(T.play(2, 1)); const c3 = K.items(G, 'card')[0], s0 = G.score, ev = K.take(G, c3); T.step(1, {});
      T.ok('postcards: picking one up puts it in the album there and then, for no points', c3.taken && G.gotCard && ev.some(e => e.type === 'card') && G.score === s0 && G.josh === 0, 'score +' + (G.score - s0));
      G = K.S().G; G.events.push({ type: 'card' }); T.step(1, {}); const rec = JSON.parse(localStorage.getItem('ddd.save') || '{}');
      T.ok('postcards: it is in the record at once, whatever happens to the rest of the visit', st.cards.c3 === 1 && rec.cards && rec.cards.c3 === 1 && dbg.toasts().some(t => t.text === 'POSTCARD!'));
      G = T.play(2, 1); T.ok('postcards: on the next visit it is not there to be found again', K.items(G, 'card').length === 0 && G.hasCard === true && G.stats.items === E.census(LV[2]).goods);
      // the nine cards
      const F = D.FONT, bad = [];
      R.CARDS.forEach(c => { if (!c.title || c.lines.length !== 4) bad.push(c.key + ' shape'); c.lines.concat([c.title]).forEach(l => { if (l.length > 40) bad.push(c.key + ' long: ' + l); for (const ch of l) if (!F[ch]) bad.push(c.key + ' letter ' + ch); }); });
      const pic = R.CARDS.map(c => { const p = R.cardPic(c), g = p.getContext('2d'), a = g.getImageData(40, 40, 1, 1).data, b = g.getImageData(250, 150, 1, 1).data; return p.width === 320 && p.height === 168 && (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) && a[3] === 255; });
      T.ok('album: nine cards (eight levels and the token\'s), each with a title, four lines that fit, and a picture', R.CARDS.length === 9 && bad.length === 0 && pic.every(Boolean) && R.CARDS.map(c => c.key).join() === 'c1,c2,c3,c4,c5,c6,c7,c8,token' && R.CARDS.slice(0, 8).every((c, i) => c.level === i + 1 && c.bg === LV[i].backdrop), bad.join('; ') || pic.map(x => x ? 1 : 0).join(''));
      // the album from the title
      st = K.wipe(); st.cards.c1 = 1; st.cards.token = 1; dbg.title(); T.step(2, {}); K.press({ menuDown: true }); K.press({ confirm: true }, 2); const m0 = K.mode(); dbg.draw();
      K.press({ right: true }); K.press({ confirm: true }, 1); const v1 = K.S().AB.view; K.press({ left: true }); K.press({ confirm: true }, 12); const v2 = K.S().AB.view; dbg.draw(); const laid = R.albumLaid;
      K.press({ confirm: true }, 1); const v3 = K.S().AB.view; K.press({ menuUp: true }); const up = K.S().AB.sel; K.press({ right: true }); K.press({ right: true }); const sel = K.S().AB.sel; K.press({ confirm: true }, 12); const v4 = K.S().AB.view; dbg.draw(); K.press({ back: true }); K.press({ back: true }, 1);
      T.ok('album: from the title; the arrows move over the sheet; ENTER turns over a card that has been found and not one that has not', m0 === 'album' && v1 === false && v2 === true && v3 === false && up === 6 && sel === 8 && v4 === true && K.mode() === 'title' && laid.card[1] >= 0 && laid.card[1] + laid.card[3] <= 360, [m0, v1, v2, v3, up, sel, v4, K.mode()].join(' '));
      dbg.run(1); K.press({ menuDown: true }); K.press({ menuDown: true }); K.press({ confirm: true }, 2); const m1 = K.mode(); K.press({ back: true }, 1);
      T.ok('album: from the map too, and back to it', m1 === 'album' && K.mode() === 'map');
      // the endings
      const end = (kulhads) => { const s2 = K.wipe(); LV.forEach((d, i) => { if (i < 7) SV.rec(d.id).done = 1; if (i < kulhads) SV.rec(d.id).kulhad = 1; }); const g = K.safe(T.play(7, 1)); if (kulhads === 8) { g.gotKulhad = true; } g.boss.dead = true; dbg.exit(); const tm = K.S().TL.menu.map(m => m.label).join(); K.tallyOn(); const out = { tm, mode: K.mode(), k: K.S().V.kulhads }; dbg.draw(); T.step(301, {}); K.press({ confirm: true }, 1); out.page = K.S().V.page; out.mode2 = K.mode(); if (out.page) { dbg.draw(); T.step(120, {}); dbg.draw(); T.step(90, {}); K.press({ confirm: true }, 1); out.mode3 = K.mode(); } return out; };
      const e7 = end(7), e8 = end(8);
      T.ok('the last level\'s tally leads on to India Gate; with seven kulhads the ending is the one scene', e7.tm === 'ON TO INDIA GATE' && e7.mode === 'victory' && e7.k === 7 && !e7.page && /^(name|title)$/.test(e7.mode2), JSON.stringify(e7));
      T.ok('with all eight, a second scene follows: chai on the lawns of India Gate', e8.mode === 'victory' && e8.k === 8 && e8.page === 1 && e8.mode2 === 'victory' && /^(name|title)$/.test(e8.mode3), JSON.stringify(e8));
      K.wipe();
      return T.results;
    });

    // ================= by touch alone: every new screen worked with taps and nothing else
    // A tap is put in at the middle of a place the screen itself says can be tapped, in the canvas's own pixels, which
    // is how the canvas hands a finger on. (Further down, on each phone, one finger goes through the page itself.)
    await part(() => {
      const T = window.T, K = window.K, D = window.DDD, SV = D.SAVE, dbg = T.dbg, IN = T.IN; T.results = [];
      const tap = (r, after) => { IN.taps.push({ x: r[0] + r[2] / 2, y: r[1] + r[3] / 2 }); T.step(1, {}); if (after) T.step(after, {}); dbg.draw(); };
      const toTally = () => { dbg.exit(); let n = 0; while (K.mode() !== 'tally' && n++ < 600) T.step(1, {}); T.step(18, {}); IN.taps.push({ x: 320, y: 100 }); T.step(2, {}); dbg.draw(); return K.S().TL; };
      let st = K.wipe(); st.tokens = 30; SV.rec(1).done = 1; st.cards.c1 = 1; dbg.title(); T.step(2, {}); dbg.draw();
      // the title, the picker, the map
      tap(K.S().T.menu[0].rect, 8); const a1 = K.mode(); tap(K.S().Pk.rects[2], 2); const a2 = K.mode(), gm = K.S().G.mode;
      T.ok('touch: PLAY and then a toughness open the map', a1 === 'pick' && a2 === 'map' && gm === 2 && st.mode === 2, a1 + ', ' + a2 + ', toughness ' + gm);
      // (the map opens with the next station to clear picked: Level 2 here)
      let MP = K.S().MP; const s0 = MP.sel; tap(MP.rects[0]); MP = K.S().MP; const sA = MP.sel, labA = MP.menu[0].label; tap(MP.rects[1]); MP = K.S().MP; const s1 = MP.sel, m3 = K.mode(), lab = MP.menu[0].label; tap(MP.rects[1], 1); const m4 = K.mode(), w4 = st.tokens;
      T.ok('touch: a tap on a station picks it, and a tap on the one picked goes there', s0 === 1 && sA === 0 && labA === 'PLAY' && s1 === 1 && m3 === 'map' && lab === 'RIDE: 1 TOKEN' && m4 === 'ride' && w4 === 29, 'station ' + (sA + 1) + ': ' + labA + '; station ' + (s1 + 1) + ': ' + lab + ', and again: ' + m4 + ', wallet ' + w4);
      // a station's name is the station too: each of the eight names, tapped while another station is the one picked
      const byName = []; for (let i = 0; i < 8; i++) { dbg.map((i + 4) % 8); dbg.draw(); const nm = K.S().MP.names[i][0]; IN.taps.push({ x: nm[0] + nm[2] / 2, y: nm[1] + nm[3] / 2 }); T.step(1, {}); byName.push(K.mode() === 'map' ? K.S().MP.sel : -1); }
      // (JOR BAGH is written just under KUAN: a finger on either word, a pixel from the gap between them, has the right station)
      dbg.map(0); dbg.draw(); const kuan = K.S().MP.names[5][1], jor = K.S().MP.names[3][0], close = [];
      IN.taps.push({ x: kuan[0] + 12, y: kuan[1] + 6 + 6 }); T.step(1, {}); close.push(K.S().MP.sel); dbg.map(0); dbg.draw(); IN.taps.push({ x: jor[0] + 12, y: jor[1] + 6 }); T.step(1, {}); close.push(K.S().MP.sel);
      T.ok('touch: a tap on a station\'s name picks that station, for all eight, and where two names lie close the nearer has it', byName.join('') === '01234567' && close.join() === '5,3', 'picked ' + byName.map(i => i + 1).join(' ') + '; on KUAN: station ' + (close[0] + 1) + ', on JOR BAGH: station ' + (close[1] + 1));
      dbg.map(1); dbg.draw(); tap(K.S().MP.rects[1], 1);
      T.step(45, {}); IN.taps.push({ x: 300, y: 200 }); T.step(2, {}); const m5 = K.mode(), lv5 = K.S().G.levelIdx;
      T.ok('touch: a tap ends the ride early, and the level begins', m5 === 'play' && lv5 === 1, m5 + ', level ' + (lv5 + 1));
      // the bazaar: rows are picked by a tap and nothing is bought that way, however often; BUY buys
      dbg.map(1); dbg.draw(); MP = K.S().MP; tap(MP.menu[1].rect, 2); const m6 = K.mode(), w6 = st.tokens;
      tap(K.S().BZ.rects[2]); tap(K.S().BZ.rects[2]); tap(K.S().BZ.rects[0]); tap(K.S().BZ.rects[0]); tap(K.S().BZ.rects[0]); const sel6 = K.S().BZ.sel, w7 = st.tokens, up7 = st.up.belt + st.up.nozzle + st.up.jet;
      tap(K.S().BZ.rects[2]); tap(K.S().BZ.buy); const w8 = st.tokens, belt = st.up.belt; tap(K.S().BZ.buy); const w9 = st.tokens; tap(K.S().BZ.back, 2); const m9 = K.mode();
      T.ok('touch: BAZAAR opens it; taps on its rows pick and never buy; BUY buys the belt for 12, and once only; MAP goes back', m6 === 'stall' && sel6 === 0 && w7 === w6 && up7 === 0 && w8 === w6 - 12 && belt === 1 && w9 === w8 && m9 === 'map',
        m6 + '; five taps on rows: wallet ' + w6 + ' then ' + w7 + '; BUY: ' + w8 + ', BUY again: ' + w9 + '; ' + m9);
      // the album
      MP = K.S().MP; tap(MP.menu[2].rect, 2); const m10 = K.mode(); tap(K.S().AB.rects[0], 2); const v1 = K.S().AB.view; IN.taps.push({ x: 320, y: 180 }); T.step(2, {}); dbg.draw(); const v2 = K.S().AB.view;
      tap(K.S().AB.rects[4], 2); const v3 = K.S().AB.view, sel3 = K.S().AB.sel; tap(K.S().AB.back, 2); const m11 = K.mode();
      T.ok('touch: ALBUM opens it; a card that has been found opens at a tap and shuts at the next; one not found stays shut; BACK returns to the map', m10 === 'album' && v1 === true && v2 === false && v3 === false && sel3 === 4 && m11 === 'map', [m10, v1, v2, v3, sel3, m11].join(' '));
      // the tally
      K.safe(T.play(0, 1)); let TL = toTally(); const shown = TL.t >= TL.len, labs = TL.menu.map(m => m.label).join('|'); tap(TL.menu[1].rect, 2); const m12 = K.mode(), lv12 = K.S().G.levelIdx;
      K.safe(K.S().G); TL = toTally(); tap(TL.menu[0].rect, 2); const m13 = K.mode();
      T.ok('touch: on the tally a tap shows every row at once; PLAY IT AGAIN starts the level again, and THE MAP goes to the map', shown && labs === 'THE MAP|PLAY IT AGAIN' && m12 === 'play' && lv12 === 0 && m13 === 'map', labs + ': ' + m12 + ', ' + m13);
      // Game Over at a boss
      T.seed(11); const g4 = K.safe(T.play(3, 2)); g4.boss.seen = true; g4.lives = 0; K.die(g4); T.step(60, {}); dbg.draw(); const O1 = dbg.gameOver(), rows1 = O1.menu.map(m => m.label).join('|');
      tap(O1.menu[1].rect, 2); const m14 = K.mode(), g5 = K.S().G, easy = g5.easy, hits = g5.hits;
      K.safe(g5); g5.lives = 0; K.die(g5); T.step(60, {}); dbg.draw(); const O2 = dbg.gameOver(), rows2 = O2.menu.map(m => m.label).join('|'); tap(O2.menu[1].rect, 2); const m15 = K.mode();
      T.ok('touch: Game Over at a boss: a tap on AARAAM SE HERE gives three hits a life; it is not offered twice; a tap on BACK TO THE MAP goes there', rows1 === 'TRY AGAIN|AARAAM SE HERE: 3 HITS|BACK TO THE MAP|QUIT' && m14 === 'play' && easy === true && hits === 3 && rows2 === 'TRY AGAIN|BACK TO THE MAP|QUIT' && m15 === 'map',
        rows1 + ' > ' + m14 + ', ' + hits + ' hits; then ' + rows2 + ' > ' + m15);
      // END RUN, and the score tables
      st = K.wipe(); dbg.run(1); K.S().G.score = 500; dbg.draw(); tap(K.S().MP.menu[3].rect); const armed = K.S().MP.arm > 0 && K.mode() === 'map'; tap(K.S().MP.menu[3].rect, 2); const m16 = K.mode();
      dbg.title(); T.step(1, {}); const Tt = K.S().T; Tt.page = 3; Tt.tab = 1; T.step(2, {}); dbg.draw(); tap(K.S().T.tabs[2]); const tb1 = K.S().T.tab; tap(K.S().T.tabs[0]); const tb2 = K.S().T.tab;
      T.ok('touch: END RUN asks at the first tap and ends the run at the second; on the score tables a tap on a toughness turns to its table', armed && /^(name|title)$/.test(m16) && tb1 === 2 && tb2 === 0, 'armed ' + armed + ', then ' + m16 + '; tables ' + tb1 + ' and ' + tb2);
      K.wipe();
      return T.results;
    });

    // ================= the whole game, played through the map by the scripted player
    // PLAY, the map, each station in turn as the map suggests it, the ride, the level under the real rules, its tally,
    // and back to the map; to the last boss and the ending. The books have to balance at the end of it.
    await page.evaluate(REACH.INSTALL); await page.evaluate(RUN.INSTALL);
    const trip = await page.evaluate(() => {
      const T = window.T, K = window.K, D = window.DDD, SV = D.SAVE, dbg = T.dbg, LV = D.LEVELS2, log = [], out = { rides: 0, paid: 0, free: 0, overs: 0, secs: 0, deaths: 0 };
      const st = K.wipe(); dbg.title(); T.step(2, {}); K.press({ confirm: true }, 8); K.press({ menuUp: true }); K.press({ menuDown: true }); K.press({ confirm: true }, 2);       // PLAY, DILLIWALA
      for (let i = 0; i < LV.length; i++) {
        const MP = K.S().MP; if (K.mode() !== 'map' || MP.sel !== i || !MP.open) { log.push('the map did not offer level ' + (i + 1) + ': ' + K.mode() + ' ' + (MP ? MP.sel : '')); break; }
        const w0 = st.tokens, here = MP.here; K.press({ confirm: true }, 1);
        if (!here) { if (K.mode() !== 'ride') { log.push('no ride to level ' + (i + 1)); break; } out.rides++; if (st.tokens === w0 - 1) out.paid++; else if (st.tokens === w0 && w0 === 0) out.free++; else log.push('fare wrong before level ' + (i + 1)); let n = 0; while (K.mode() === 'ride' && n++ < 400) T.step(1, {}); }
        if (K.mode() !== 'play' || K.S().G.levelIdx !== i) { log.push('level ' + (i + 1) + ' did not start: ' + K.mode()); break; }
        let r = T.runLevel(i, 1, 500 + i * 13, { here: true }), tries = 0;
        while (!r.finished && r.over && tries++ < 4) { out.overs++; T.step(60, {}); K.press({ confirm: true }, 2); r = T.runLevel(i, 1, 600 + i * 13 + tries, { here: true }); }      // Game Over: TRY AGAIN
        out.secs += r.sec; out.deaths += r.deaths;
        if (!r.finished) { log.push('level ' + (i + 1) + ' not finished: ' + r.why); break; }
        if (K.mode() !== 'tally') { log.push('no tally after level ' + (i + 1)); break; }
        K.tallyOn();
      }
      const G = K.S().G, c = SV.count(), banked = LV.reduce((a, d) => a + Object.keys((st.levels[d.id] || { tok: {} }).tok).length, 0), bankSum = Object.keys(G.bank).reduce((a, k) => a + G.bank[k], 0);
      out.mode = K.mode(); out.log = log; out.done = c.done; out.stars = c.stars; out.tez = c.tez; out.tokens = st.tokens; out.banked = banked; out.fares = st.fares || 0; out.score = G.score; out.bankSum = bankSum; out.lives = G.lives; out.at = st.at; out.merit = G.merit; out.card = st.cards.token || 0;
      if (out.mode === 'victory') { T.step(301, {}); K.press({ confirm: true }, 2); out.after = K.mode(); out.tab = K.S().T.tab; }
      K.wipe();
      return out;
    });
    ok('the whole game through the map: the scripted player rides to all eight stations in turn and reaches the ending', trip.log.length === 0 && trip.mode === 'victory' && trip.done === 8 && trip.rides === 7 && trip.at === 8 && /^(name|title)$/.test(trip.after || ''), trip.log.join('; ') || 'eight levels in ' + Math.round(trip.secs) + ' s of play, ' + trip.deaths + ' lives lost, ' + trip.overs + ' Game Overs; then ' + trip.after);
    ok('and the books balance: every token banked is in the wallet or was spent on a fare, and the score is the eight stations added up', trip.paid + trip.free === 7 && trip.fares === trip.paid && trip.tokens === trip.banked - trip.paid && trip.score === trip.bankSum && trip.score > 0 && trip.card === (trip.paid > 0 ? 1 : 0),
      trip.banked + ' tokens found on the way, ' + trip.paid + ' rides paid for and ' + trip.free + ' free, ' + trip.tokens + ' in the wallet; ' + trip.stars + ' stars of 24, ' + trip.tez + ' TEZ medals; score ' + trip.score + ', ' + (trip.lives + 1) + ' Daves at the end');

    // ================= it all fits: the desktop
    const FIT = () => {
      const T = window.T, K = window.K, D = window.DDD, E = T.E, SV = D.SAVE, MT = D.METRO, dbg = T.dbg, R = D.R2, LV = D.LEVELS2, out = {};
      const st = K.wipe(); LV.forEach((d, i) => { if (i < 5) SV.rec(d.id).done = 1; }); st.tokens = 149; st.at = 5; dbg.layout(); dbg.run(1); const G = K.S().G; G.score = 987650; G.lives = 8;
      R.smallText = [];                                       // (whatever is drawn in the small letters for want of room is collected here)
      dbg.draw(); const k = dbg.view().now.k; out.k = k; out.W = R.VW; out.H = R.VH; out.ox = R.ox; out.oy = R.oy; out.touch = R.touch;
      // the map, every station picked in turn
      out.map = []; out.rects = null; out.btn = null;
      for (let i = 0; i < 8; i++) {
        dbg.map(i); dbg.draw(); const MP = K.S().MP, d = LV[i], n = MT.of(d.id), L = R.mapLaid;
        out.map.push({ name: 16 + D.textW((i + 1) + '. ' + d.name, { bold: true, scale: 2 }), stars: L.stars[0], l2: Math.min(D.textW(n.name + '. ' + MT.linesOf(n.id), { scale: 2 }), 9999), l4: L.text4[0] + L.text4[2], by: L.buttons[1], bh: L.buttons[3] });
        if (i === 0) { out.rects = MP.rects.map(r => r.slice()); out.btn = MP.menu.map(m => m.rect.slice()); out.bar = R.runBarLaid; }
        if (!MP.open) { K.press({ confirm: true }); dbg.draw(); }                                    // the note that says why a station is shut
      }
      dbg.map(5); K.press({ back: true }); dbg.draw(); K.press({ menuUp: true }); T.step(250, {});   // END RUN, asked once: its question, with a full score in it
      // names on the map: clear of each other, of every station's disc and pips, and of every line
      const labs = []; LV.forEach(d => { const n = MT.of(d.id), l = MT.LABEL[n.id]; (MT.SPLIT[n.id] || [n.name]).forEach((ln, q) => { const w = D.textW(ln, { scale: 1 }); labs.push({ id: n.id + (q ? '2' : ''), r: [l[2] === 'right' ? l[0] - w : l[0], l[1] + q * 9, w, 7] }); }); });
      const clash = [];
      labs.forEach((a, i) => {
        labs.forEach((b, j) => { if (j > i && !K.apart(a.r, b.r)) clash.push(a.id + ' on ' + b.id); });
        Object.keys(MT.NODES).forEach(id => { const n = MT.NODES[id], disc = n.level ? [n.x - 11, n.y - 11, 23, 28] : [n.x - 5, n.y - 5, 11, 11]; if (!K.apart(a.r, disc)) clash.push(a.id + ' on station ' + id); });
        MT.PATHS.forEach(P => { for (let s = 1; s < P.pts.length; s++) { const p = P.pts[s - 1], q = P.pts[s], len = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); for (let t = 0; t <= len; t++) { const x = p[0] + Math.sign(q[0] - p[0]) * t, y = p[1] + Math.sign(q[1] - p[1]) * t; if (x >= a.r[0] - 2 && x <= a.r[0] + a.r[2] + 2 && y >= a.r[1] - 2 && y <= a.r[1] + a.r[3] + 2) { clash.push(a.id + ' on the ' + P.line + ' line'); return; } } } });
        if (a.r[0] < 4 || a.r[0] + a.r[2] > 636) clash.push(a.id + ' off the picture');
        // and of the ring drawn round a station while it is the one picked (16 pixels at its widest), and of Dave's head,
        // which is drawn up and to the right of the station he stands at (20 by 18, and it bobs by one)
        LV.forEach(d => { const n = MT.of(d.id), cx = n.x + 0.5, cy = n.y + 0.5, dx = Math.max(a.r[0] - cx, 0, cx - (a.r[0] + a.r[2])), dy = Math.max(a.r[1] - cy, 0, cy - (a.r[1] + a.r[3])); if (Math.sqrt(dx * dx + dy * dy) < 17) clash.push(a.id + ' under the ring of ' + n.id);
          if (!K.apart(a.r, [n.x + 5 - 2, n.y - 23 - 2, 20 + 4, 19 + 4])) clash.push(a.id + ' under Dave\'s head at ' + n.id); });
      });
      out.clash = clash;
      // the tally of every level: the plan and what is beside it
      out.tally = LV.map((d, i) => { const g = K.safe(T.play(i, 1)); if (g.boss) g.boss.dead = true; dbg.exit(); T.step(200, {}); dbg.draw(); const L = R.tallyLaid, TL = K.S().TL; return { plan: L.plan.slice(), rowsEnd: L.rows[1] + L.rows[3], by: L.buttons[1], bx: L.buttons[0], bw: L.buttons[2], legend: L.legend.slice(), nameW: 16 + D.textW(TL.name, { scale: 1 }), rects: TL.menu.map(m => m.rect.slice()) }; });
      // the bazaar, the album, Game Over with four rows
      dbg.run(1); dbg.buy(3); dbg.draw(); const B = K.S().BZ; out.bazaar = { laid: R.bazaarLaid, rows: B.rects.map(r => r.slice()), back: B.back.slice(), buy: B.buy.slice(), says: D.MAIN.GOODS.map(g => D.textW(g.says, { scale: 2 })), names: D.MAIN.GOODS.map(g => D.textW(g.name, { bold: true, scale: 2 }) + 12 + D.textW(g.stall, { scale: 1 })) };
      st.cards = { c1: 1, c2: 1 }; dbg.title(); T.step(2, {}); K.press({ menuDown: true }); K.press({ confirm: true }, 2); dbg.draw(); const A = K.S().AB; out.album = { rects: A.rects.map(r => r.slice()), back: A.back.slice() };
      T.seed(11); const g4 = K.safe(T.play(3, 2)); g4.boss.seen = true; g4.lives = 0; K.die(g4); T.step(60, {}); K.press({ menuDown: true }); dbg.draw(); out.over = { rects: dbg.gameOver().menu.map(m => m.rect.slice()), laid: R.overLaid, ox: R.ox, oy: R.oy, k: dbg.view().now.k };
      // in play: the wallet in the strip, josh and a toast under it at the left, the clock at the right, a boss's bar between
      T.seed(12); const g5 = K.safe(T.play(3, 0)); g5.lives = 8; g5.wallet = 149; g5.gotKulhad = true; g5.josh = 20; g5.boss.seen = true; g5.boss.state = 'float'; g5.boss.hp = 5; g5.stats.ticks = (LV[3].par - 7) * 60; dbg.toast('POTLI BACK +16', { kind: 'potli' }); T.step(12, {}); dbg.draw();
      out.hud = { laid: R.hudLaid, josh: R.joshRect, tez: R.tezRect, boss: R.bossRect, toast: R.toastRect, W: R.VW, big: R.hudBig(), padR: dbg.view().pads.padR || 0 };
      const g6 = K.safe(T.play(0, 0)); g6.lives = 8; g6.wallet = 149; g6.gotKulhad = true; g6.dave.ammo = 0; D.AUDIO.muted = true; dbg.draw(); out.dry = R.hudLaid; D.AUDIO.muted = false;
      // the pause menu, which has six rows since BACK TO THE MAP joined it
      K.safe(T.play(0, 1)); K.press({ pause: true }, 3); dbg.draw(); out.pause = Object.assign({ mode: K.mode() }, R.pauseLaid); K.press({ pause: true }, 2);
      // every ride there is, drawn at each stretch of it
      for (let a = 1; a <= 8; a++) for (let b = 1; b <= 8; b++) if (a !== b) { const legs = MT.route(MT.STOP[a], MT.STOP[b]), ride = { t: 0, idx: b - 1, legs: legs, from: MT.of(a).name, to: MT.of(b).name, paid: true, card: false, says: MT.say(legs), len: 190 + 50 * (legs.length - 1) }; for (let f = 0.05; f < 1; f += 0.1) { ride.t = Math.round(ride.len * f); R.drawRide(document.getElementById('screen').getContext('2d'), ride, 1); } }
      out.small = R.smallText.slice(); R.smallText = null;
      K.wipe();
      return out;
    };
    const fits = (f, where, phone) => {
      const inside = (r, pad) => r[0] >= (pad || 0) + f.ox && r[1] >= f.oy && r[0] + r[2] <= f.ox + 640 && r[1] + r[3] <= f.oy + 360, apart = (a, b) => a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1];
      const css = (px) => px * f.k;
      let bad = [];
      f.map.forEach((m, i) => { if (m.name > m.stars - 6) bad.push('level ' + (i + 1) + ' name runs into the stars'); if (m.l2 > 608) bad.push('level ' + (i + 1) + ' station line too long'); if (m.l4 > 632) bad.push('level ' + (i + 1) + ' last line too long'); if (m.by + m.bh > 358 || m.by < 316) bad.push('level ' + (i + 1) + ' buttons at ' + m.by); });
      ok(where + ': the map\'s panel fits for every station (name, lines, ride, best, buttons)', bad.length === 0, bad.join('; ') || 'buttons ' + f.map[0].bh + ' px high at ' + f.map[0].by);
      bad = []; f.rects.forEach((a, i) => { if (!inside(a)) bad.push('station ' + (i + 1) + ' off'); f.rects.forEach((b, j) => { if (j > i && !apart(a, b)) bad.push((i + 1) + ' over ' + (j + 1)); }); });
      f.btn.forEach((a, i) => { if (!inside(a)) bad.push('button ' + i + ' off'); f.btn.forEach((b, j) => { if (j > i && !apart(a, b)) bad.push('buttons ' + i + ' and ' + j); }); f.rects.forEach((r, j) => { if (!apart(a, r)) bad.push('button ' + i + ' over station ' + (j + 1)); }); });
      const smallest = Math.min(...f.rects.map(r => Math.min(r[2], r[3])));
      ok(where + ': the eight stations and the four buttons each have their own place to be tapped' + (phone ? ', a station ' + css(smallest).toFixed(0) + ' px across at the least and a button ' + css(f.btn[0][3]).toFixed(0) + ' px high' : ''), bad.length === 0 && (!phone || (css(smallest) >= 36 && css(f.btn[0][3]) >= 44)), bad.join('; ') || 'stations ' + f.rects[0][2] + ' by ' + f.rects[0][3] + ', buttons ' + f.btn[0][3] + ' high (game pixels)');
      ok(where + ': the names on the map are clear of each other, of every station, its ring and Dave\'s head there, and of every line', f.clash.length === 0, f.clash.join('; '));
      ok(where + ': the strip over the map holds a full score, nine lives and three figures of tokens', f.bar && f.bar.score[0] > 10 + 11 * 14 + 8 && f.bar.right <= 640, f.bar ? 'score from ' + f.bar.score[0] + ', DELHI METRO ends at ' + (10 + 11 * 14) : 'not laid');
      bad = []; f.tally.forEach((t, i) => { if (t.plan[1] < t.rowsEnd + 16) bad.push('level ' + (i + 1) + ' plan under the rows'); if (t.plan[1] + t.plan[3] > t.by - 2) bad.push('level ' + (i + 1) + ' plan over the buttons'); if (t.plan[0] + t.plan[2] > 360) bad.push('level ' + (i + 1) + ' plan ' + t.plan[2] + ' wide'); if (t.legend[0] + 44 * 6 > 640) bad.push('level ' + (i + 1) + ' legend'); if (t.nameW > 440) bad.push('level ' + (i + 1) + ' name'); t.rects.forEach(r => { if (!inside(r)) bad.push('level ' + (i + 1) + ' button off'); }); if (t.rects.length === 2 && !apart(t.rects[0], t.rects[1])) bad.push('level ' + (i + 1) + ' buttons overlap'); });
      ok(where + ': the tally fits for all eight levels: the plan between the rows and the buttons, its key beside it', bad.length === 0, bad.join('; ') || 'plans ' + f.tally.map(t => t.plan[2] + 'x' + t.plan[3]).join(' '));
      bad = []; const bz = f.bazaar; bz.rows.forEach((r, i) => { if (!inside(r)) bad.push('row ' + i); bz.rows.forEach((q, j) => { if (j > i && !apart(r, q)) bad.push('rows ' + i + ' ' + j); }); if (!apart(r, bz.buy) || !apart(r, bz.back)) bad.push('row ' + i + ' on a button'); });
      if (!inside(bz.buy) || !inside(bz.back) || !apart(bz.buy, bz.back)) bad.push('buttons'); if (bz.laid.note[1] + 14 > bz.laid.buttons[1] || bz.laid.note[1] < bz.laid.rows[1] + bz.laid.rows[3]) bad.push('the stallholder\'s line'); if (Math.max(...bz.says) > 420 || Math.max(...bz.names) > 440) bad.push('a row\'s words');
      ok(where + ': the bazaar fits: four rows, what the stallholder says, MAP and BUY', bad.length === 0, bad.join('; '));
      bad = []; f.album.rects.forEach((r, i) => { if (!inside(r)) bad.push('card ' + i); f.album.rects.forEach((q, j) => { if (j > i && !apart(r, q)) bad.push('cards ' + i + ' ' + j); }); if (!apart(r, f.album.back)) bad.push('card ' + i + ' on BACK'); });
      ok(where + ': the album\'s nine cards and BACK each have their own place', bad.length === 0 && f.album.rects.length === 9, bad.join('; '));
      const insideG = (r) => r[0] >= f.over.ox && r[1] >= f.over.oy && r[0] + r[2] <= f.over.ox + 640 && r[1] + r[3] <= f.over.oy + 360;      // (Game Over is drawn on the game's picture, which is not the size the menus are)
      bad = []; f.over.rects.forEach((r, i) => { if (!insideG(r)) bad.push('row ' + i + ' off: ' + r.join(',')); f.over.rects.forEach((q, j) => { if (j > i && !apart(r, q)) bad.push('rows ' + i + ' ' + j); }); });
      if (f.over.laid.bottom > 360 || f.over.laid.top < 0 || !f.over.laid.note || f.over.laid.note[1] + f.over.laid.note[3] > 360 || f.over.laid.note[0] < 0 || f.over.laid.note[0] + f.over.laid.note[2] > 640) bad.push('the note');
      ok(where + ': Game Over with its four choices and the note under them fits' + (phone ? ', each row ' + (f.over.rects[0][3] * f.over.k).toFixed(0) + ' px high' : ''), bad.length === 0 && f.over.rects.length === 4 && (!phone || f.over.rects[0][3] * f.over.k >= 44), bad.join('; '));
      const hd = f.hud, L = hd.laid, angry = hd.boss ? [hd.boss[0], hd.boss[1], hd.boss[2] + (hd.big ? 84 : 48), hd.boss[3]] : null;
      ok(where + ': in play the wallet is in the strip, between the hearts and the tank, at ' + L.tokN + ' tokens with nine lives, three hearts and the kulhad', L.tok && L.tokN === 149 && L.tokX >= L.lx && L.tokEnd <= L.rx && L.lvEnd <= L.rx && L.tankEnd <= hd.W - hd.padR, 'tokens ' + L.tokX + ' to ' + L.tokEnd + ', right group from ' + L.rx + ', LEVEL ' + L.level + ', PICHKARI ' + L.label);
      ok(where + ': josh and a reward under the strip at the left, the TEZ clock at the right, and a boss\'s bar and its ANGRY clear of all three', hd.josh && hd.tez && hd.toast && hd.boss && hd.josh[1] >= 24 && apart(hd.josh, hd.toast) && apart(hd.josh, angry) && apart(hd.toast, angry) && apart(hd.tez, angry) && hd.tez[0] + hd.tez[2] <= hd.W - hd.padR && hd.toast[1] >= hd.josh[1] + hd.josh[3],
        'josh ' + JSON.stringify(hd.josh) + ' toast ' + JSON.stringify(hd.toast) + ' bar ' + JSON.stringify(hd.boss) + ' clock ' + JSON.stringify(hd.tez));
      ok(where + ': the pause menu, six rows with BACK TO THE MAP among them, lies under the HUD\'s strip and inside the picture', f.pause.mode === 'pause' && f.pause.rows === 6 && f.pause.top >= f.pause.strip && f.pause.bottom <= f.pause.floor, 'from ' + f.pause.top + ' to ' + f.pause.bottom + '; the strip ends at ' + f.pause.strip + ' and the picture at ' + f.pause.floor);
      ok(where + ': with the tank dry on the fullest strip, KHAALI! still shows and nothing overlaps', f.dry.label && f.dry.lvEnd <= f.dry.rx, 'tokens ' + f.dry.tok + ', LEVEL ' + f.dry.level + ', MUTE ' + f.dry.mute + '; left ends ' + f.dry.lvEnd + ', right from ' + f.dry.rx);
    };
    // one press through the page itself: where the screen says BAZAAR is, a real pointer goes down on the canvas
    const PRESS = () => { const T = window.T, K = window.K; K.wipe(); T.dbg.layout(); T.dbg.run(1); T.dbg.draw(); const c = document.getElementById('screen'), b = c.getBoundingClientRect(), r = K.S().MP.menu[1].rect, x = b.left + (r[0] + r[2] / 2) / c.width * b.width, y = b.top + (r[1] + r[3] / 2) / c.height * b.height; return { x: x, y: y, onCanvas: document.elementFromPoint(x, y) === c, mode: K.mode() }; };
    const AFTER = () => { const T = window.T, K = window.K; T.step(2, {}); const m = K.mode(); K.wipe(); return m; };
    const fd = await page.evaluate(FIT); fits(fd, 'desktop', false);
    { const pt = await page.evaluate(PRESS); await page.mouse.click(pt.x, pt.y); const m = await page.evaluate(AFTER);
      ok('desktop: a click on BAZAAR, through the page itself, opens the bazaar', pt.mode === 'map' && pt.onCanvas && m === 'stall', 'at ' + Math.round(pt.x) + ', ' + Math.round(pt.y) + (pt.onCanvas ? '' : ' (something lies over the canvas there)') + ': ' + m); }
    ok('nothing on the map, in the bazaar or on any of the 56 rides needs the small letters: every line fits in the larger ones', fd.small.length === 0, [...new Set(fd.small)].slice(0, 4).join(' | '));

    // ================= and the phones
    for (const [name, ctx, wide] of [['the phone of the recording', PHONE, true], ['a smaller phone', SMALL, true], ['a phone held upright', UPRIGHT, false]]) {
      const hh = await H.open(process.env.PHONE_PAGE || 'dist/published.html', { context: ctx });      // (the page as it is published; PHONE_PAGE names another copy)
      await hh.page.evaluate(KIT);
      const f = await hh.page.evaluate(FIT);
      fits(f, name, wide);
      { const pt = await hh.page.evaluate(PRESS); await hh.page.touchscreen.tap(pt.x, pt.y); const m = await hh.page.evaluate(AFTER);
        ok(name + ': a finger on BAZAAR, through the page itself, opens the bazaar', pt.mode === 'map' && pt.onCanvas && m === 'stall', 'at ' + Math.round(pt.x) + ', ' + Math.round(pt.y) + (pt.onCanvas ? '' : ' (something lies over the canvas there)') + ': ' + m); }
      if (!wide) {
        // held upright, a station is small to tap, and the pad and the OK button under the picture work the map: a real
        // finger on the pad's right arm twice, its down arm once, then OK, each held while the game takes a step
        const geo = await hh.page.evaluate(() => { const T = window.T, K = window.K; K.wipe(); T.dbg.layout(); T.dbg.run(1); T.dbg.draw(); const box = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }; const okb = [...document.querySelectorAll('#tbtns > *')].find(e => getComputedStyle(e).display !== 'none' && /OK/.test(e.textContent)); return { pad: box(document.getElementById('dpad')), ok: okb ? box(okb) : null, sel: K.S().MP.sel }; });
        const cdp = await hh.page.context().newCDPSession(hh.page);
        const hold = async (x, y) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); const r = await hh.page.evaluate(() => { const T = window.T, K = window.K; T.dbg.update(); T.dbg.update(); T.dbg.update(); return { mode: K.mode(), sel: K.S().MP ? K.S().MP.sel : -1, btn: K.S().MP ? K.S().MP.btn : -1 }; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await hh.page.evaluate(() => { window.T.dbg.update(); }); return r; };
        const pd = geo.pad, r1 = await hold(pd.x + pd.w * 0.85, pd.y + pd.h * 0.5), r2 = await hold(pd.x + pd.w * 0.85, pd.y + pd.h * 0.5), r3 = await hold(pd.x + pd.w * 0.5, pd.y + pd.h * 0.85), r4 = geo.ok ? await hold(geo.ok.x + geo.ok.w / 2, geo.ok.y + geo.ok.h / 2) : { mode: 'no OK button' };
        ok(name + ': the pad under the picture picks a station and a button, and OK presses it, through the page itself', geo.sel === 0 && r1.sel === 1 && r2.sel === 2 && r3.btn === 1 && r3.sel === 2 && r4.mode === 'stall', 'stations ' + (r1.sel + 1) + ' then ' + (r2.sel + 1) + ', button ' + r3.btn + ', OK: ' + r4.mode);
        await hh.page.evaluate(() => { window.K.wipe(); });
      }
      if (hh.errors.length) ok(name + ': no page errors', false, hh.errors.slice(0, 2).join(' | '));
      await hh.close();
    }
    return res;
  }
};
