/* ===== Dangerous Delhi Dave v2 — the save record (pass 10, ENG-4) ===== */
// Everything the game remembers is one record, kept in the browser under one key, with a version number in it.
// Until pass 10 it was a loose object under 'ddd2.v1' (scores, the furthest level, the sound settings). That is read
// once and carried over, and left where it was. A record from a later version of the game is used as far as this
// version understands it, and whatever else it holds at its top level is kept and written back untouched. A record
// that cannot be read is set aside under 'ddd.save.damaged', not thrown away.
//   v        2
//   mode     the toughness last chosen (0 to 2); muted, scan, meter, vol: the settings, as before
//   tokens   the wallet
//   at       the level whose station Dave is standing at
//   up       what the stalls have sold him: belt, nozzle, jet
//   levels   by level id: done, cured, kulhad (the three stars), tez (the medal), best (points), tok (ids of the tokens banked)
//   cards    the postcards in the album, by name (c1 to c8, and 'token')
//   scores   a table of ten for each toughness
(function (D) {
  'use strict';
  var S = D.SAVE = {}, E = D.E2;
  S.KEY = 'ddd.save'; S.OLD_KEY = 'ddd2.v1'; S.VERSION = 2;
  // The house names: name, score at x1, stations cleared. The scores are set from the scripted player (test2/runner.js),
  // which rides the whole game through the map taking only what lies on its way: at x1 it has about 15,750 after one
  // station, 31,000 after two, 46,000, 58,000, 71,000, 85,000, 104,000 and 123,000 after all eight (pass 10, two runs).
  // A name credited with n stations has about that; PAN, LAL and KCP are untidier runs. Measure again when a stage is added.
  var DEFAULTS = [['DMR', 120000, 8], ['CHA', 100000, 7], ['DTC', 85000, 6], ['CNG', 70000, 5], ['NCR', 55000, 4], ['AQI', 45000, 3], ['PAN', 38000, 3], ['JAM', 28000, 2], ['LAL', 15000, 1], ['KCP', 8000, 1]];
  // Version 17's house scores: how a record carried over from it tells the house's rows from the player's
  var OLD_HOUSE = { DMR: 40000, CHA: 32000, DTC: 26000, CNG: 20000, NCR: 15000, AQI: 11000, PAN: 8000, JAM: 5000, LAL: 3000, KCP: 1500 };
  function ids() { return (D.LEVELS2 || []).map(function (d) { return d.id; }); }
  function num(v, lo, hi, dflt) { v = Math.floor(Number(v)); return v >= lo && v <= hi ? v : dflt; }
  // The table a mode starts with: the ten house names, their scores multiplied as that mode's are.
  S.defaultScores = function (mode) {
    var m = E.MODES[mode].mult;
    return DEFAULTS.map(function (a) { return { name: a[0], score: Math.round(a[1] * m / 500) * 500, level: a[2], mode: mode, house: 1 }; });
  };
  function table(list, mode) {
    // The house's rows are not kept from a record: they are put in afresh, at today's scores, so a change to them
    // reaches a table that was saved before it. The player's rows come first where a score is the same.
    var out = (Array.isArray(list) ? list : []).filter(function (s) { return s && typeof s.name === 'string' && s.score > 0 && !s.house; })
      .map(function (s) { return { name: s.name.slice(0, 3).toUpperCase(), score: Math.min(999999, Math.floor(s.score)), level: num(s.level, 1, 99, 1), mode: mode }; });
    S.defaultScores(mode).forEach(function (d) { out.push(d); });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 10);
  }
  function levelRec(r) {
    r = r && typeof r === 'object' ? r : {};
    var tok = {}; if (r.tok && typeof r.tok === 'object') Object.keys(r.tok).forEach(function (k) { if (r.tok[k]) tok[k] = 1; });
    return { done: r.done ? 1 : 0, cured: r.cured ? 1 : 0, kulhad: r.kulhad ? 1 : 0, tez: r.tez ? 1 : 0, best: num(r.best, 0, 999999, 0), tok: tok };
  }
  S.fresh = function () {
    var r = { v: S.VERSION, mode: 1, muted: false, tokens: 0, at: ids()[0] || 1, up: { belt: 0, nozzle: 0, jet: 0 }, levels: {}, cards: {}, scores: [] };
    for (var m = 0; m < E.MODES.length; m++) r.scores.push(S.defaultScores(m));
    return r;
  };
  // Make any object into a well-formed record: every field of the right kind, nothing this version knows left out.
  // Fields it does not know are kept as they are.
  S.tidy = function (r) {
    var f = S.fresh(), o = Object.assign({}, r && typeof r === 'object' ? r : {}), all = ids();
    o.v = Math.max(S.VERSION, num(o.v, 1, 9999, S.VERSION));
    o.mode = num(o.mode, 0, E.MODES.length - 1, 1); o.muted = !!o.muted;
    o.tokens = num(o.tokens, 0, 9999, 0);
    o.at = all.indexOf(o.at) >= 0 ? o.at : f.at;
    var up = o.up && typeof o.up === 'object' ? o.up : {}; o.up = { belt: up.belt ? 1 : 0, nozzle: up.nozzle ? 1 : 0, jet: up.jet ? 1 : 0 };
    var lv = o.levels && typeof o.levels === 'object' ? o.levels : {}; o.levels = {};
    Object.keys(lv).forEach(function (k) { o.levels[k] = levelRec(lv[k]); });
    var cards = o.cards && typeof o.cards === 'object' ? o.cards : {}; o.cards = {};
    Object.keys(cards).forEach(function (k) { if (cards[k]) o.cards[k] = 1; });
    var sc = Array.isArray(o.scores) ? o.scores : []; o.scores = [];
    for (var m = 0; m < E.MODES.length; m++) o.scores.push(table(sc[m], m));
    return o;
  };
  // The record of before pass 10, carried over. Its scores go to the table of the mode they were made in (the middle
  // one where none was written down); the house names it was seeded with are dropped, since each table has its own.
  // Every level before the furthest one reached counts as cleared, and Dave stands at the furthest.
  S.migrate = function (old) {
    var r = S.fresh(), all = ids();
    if (!old || typeof old !== 'object') return r;
    ['muted', 'scan', 'meter', 'vol'].forEach(function (k) { if (old[k] != null) r[k] = old[k]; });
    if (old.mode === 0 || old.mode === 1 || old.mode === 2) r.mode = old.mode;
    var lists = [[], [], []];
    (Array.isArray(old.scores) ? old.scores : []).forEach(function (s) {
      if (!s || typeof s.name !== 'string' || !(s.score > 0) || OLD_HOUSE[s.name] === s.score) return;
      lists[s.mode === 0 || s.mode === 2 ? s.mode : 1].push(s);
    });
    r.scores = lists;
    var far = num(old.maxLevel, 0, all.length - 1, 0);
    for (var i = 0; i < far; i++) r.levels[all[i]] = levelRec({ done: 1 });
    r.at = all[far] || r.at; r.from = 1;                     // (from: the version this record was carried over from)
    return S.tidy(r);
  };
  function store() { try { return window.localStorage; } catch (e) { return null; } }
  // Read the record: this version's, or the old one carried over, or a new one. Never throws.
  S.load = function () {
    var st = store(), raw = null, rec = null;
    S.how = 'new';
    try { raw = st && st.getItem(S.KEY); } catch (e) { raw = null; }
    if (raw) { try { rec = JSON.parse(raw); } catch (e) { rec = null; } if (rec && typeof rec === 'object' && rec.v >= 2) { S.how = 'read'; S.data = S.tidy(rec); return S.data; }
      S.how = 'damaged'; try { st.setItem(S.KEY + '.damaged', raw); } catch (e) { }      // unreadable: set aside, and start again
    }
    // (a damaged record falls back on the old one too, if it is still there: its settings and scores are better than none)
    var old = null; try { old = JSON.parse((st && st.getItem(S.OLD_KEY)) || 'null'); } catch (e) { old = null; }
    if (old && typeof old === 'object') { S.how = S.how === 'damaged' ? 'damaged, carried over' : 'carried over'; S.data = S.migrate(old); S.write(); return S.data; }
    S.data = S.fresh(); return S.data;
  };
  S.write = function () { var st = store(); try { if (st) st.setItem(S.KEY, JSON.stringify(S.data)); return true; } catch (e) { return false; } };
  S.rec = function (id) { var L = S.data.levels; if (!L[id]) L[id] = levelRec(null); return L[id]; };
  // ---- reading the record ----
  S.count = function () {
    var all = ids(), c = { stars: 0, max: all.length * 3, done: 0, kulhads: 0, tez: 0, cards: 0, levels: all.length };
    all.forEach(function (id) { var r = S.data.levels[id]; if (!r) return; c.stars += r.done + r.cured + r.kulhad; c.done += r.done; c.kulhads += r.kulhad; c.tez += r.tez; });
    c.cards = Object.keys(S.data.cards).length;
    return c;
  };
  // Which stations can be played: every cleared one, the first that is not, and (once the first level is cleared) the
  // one after that as well, so there is always a choice. The last level opens when all the others are cleared.
  S.isOpen = function (idx) {
    var all = ids(), done = function (i) { var r = S.data.levels[all[i]]; return !!(r && r.done); };
    if (idx < 0 || idx >= all.length) return false;
    if (done(idx)) return true;
    if (idx === all.length - 1) { for (var i = 0; i < idx; i++) if (!done(i)) return false; return true; }
    var before = 0; for (var k = 0; k < idx; k++) if (!done(k)) before++;
    return before === 0 || (before === 1 && done(0));
  };
  // The station to suggest: the first open one that is not cleared, or the last one.
  S.nextUp = function () { var all = ids(); for (var i = 0; i < all.length; i++) { var r = S.data.levels[all[i]]; if (!(r && r.done)) return i; } return all.length - 1; };
  S.qualifies = function (score, mode) { var t = S.data.scores[mode]; return score > 0 && (t.length < 10 || score > t[t.length - 1].score); };
  S.addScore = function (entry, mode) {
    var t = S.data.scores[mode]; entry.mode = mode; t.push(entry); t.sort(function (a, b) { return b.score - a.score; });
    S.data.scores[mode] = t.slice(0, 10); S.write();
    return S.data.scores[mode].indexOf(entry);
  };
  S.data = null;
})(DDD);
