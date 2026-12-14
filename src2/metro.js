/* ===== Dangerous Delhi Dave v2 — the Metro map (pass 10, FLOW-1 and DEL-2) ===== */
// The hub between levels is a diagram of the real Delhi Metro: five of its lines, the eight stations the levels stand
// at, and the interchanges between them. It is a diagram, as the Metro's own map is: the lines run level, upright or
// at 45 degrees, distances are not to scale, and only these stations are drawn. Every station, every line a station
// is on and every interchange shown is real (checked on 14 December 2026; the sources are on the plan page).
//   - Level 6 moved here from Qutab Minar: Malcha Mahal stands on the Ridge near Chanakyapuri, and the Delhi
//     Government's own page gives Dhaula Kuan, on the Airport Express, as its station (DEL-1).
//   - Dhaula Kuan has no platform on the Pink Line. A 1.2 km skywalk joins it to Durgabai Deshmukh South Campus.
//   - The Pink Line has been a full ring since March 2026.
//   - Blue Line trains from Dwarka run through to both of its eastern ends, so the trunk needs no change; going from
//     the Vaishali branch to the Noida one means changing at Yamuna Bank.
(function (D) {
  'use strict';
  var M = D.METRO = {};
  M.LINES = {
    yellow: { name: 'YELLOW LINE', color: '#ffcc00', ink: '#3a2a00' },
    blue: { name: 'BLUE LINE', color: '#3f86f4', ink: '#ffffff' },
    violet: { name: 'VIOLET LINE', color: '#a862f0', ink: '#ffffff' },
    pink: { name: 'PINK LINE', color: '#ff74b4', ink: '#3a0a20' },
    orange: { name: 'AIRPORT EXPRESS', color: '#ff8a1a', ink: '#2a1200', express: true },
    walk: { name: 'SKYWALK', color: '#e8e4f4', ink: '#1a1420', walk: true }
  };
  M.NAMES = {
    az: 'AZADPUR', kg: 'KASHMERE GATE', cc: 'CHANDNI CHOWK', nd: 'NEW DELHI', rc: 'RAJIV CHOWK', cs: 'CENTRAL SECRETARIAT', jb: 'JOR BAGH', ina: 'DILLI HAAT - INA',
    dw: 'DWARKA SECTOR 21', rg: 'RAJOURI GARDEN', bk: 'BARAKHAMBA ROAD', mh: 'MANDI HOUSE', yb: 'YAMUNA BANK', mv: 'MAYUR VIHAR-I', av: 'ANAND VIHAR',
    lp: 'LAJPAT NAGAR', dk: 'DHAULA KUAN', sc: 'SOUTH CAMPUS'
  };
  // The station each level stands at, by level id.
  M.STOP = { 1: 'cc', 2: 'rc', 3: 'bk', 4: 'jb', 5: 'dw', 6: 'dk', 7: 'av', 8: 'cs' };
  // Each line as it is drawn, in menu pixels (640 by 360): a run of points, some of them stations. sv names the train
  // services that use the stretch (see the Blue Line, above). A closed path ends where it began.
  // A station's fourth number is about how many stops it is from the station drawn before it on that line. It is
  // never shown: it only lets the route finder tell a short ride from a long one, as a rider would (Jor Bagh to
  // Dwarka is quicker by the Airport Express from New Delhi than by 28 stops of the Blue Line).
  M.PATHS = [
    { line: 'pink', sv: 'pink', loop: true, pts: [[150, 120, 'rg'], [150, 140], [184, 174, 'sc', 4], [234, 224], [292, 224, 'ina', 4], [358, 224, 'lp', 2], [412, 224], [494, 142, 'mv', 4], [548, 88, 'av', 6], [572, 64], [572, 46], [556, 30], [292, 30, 'az', 17], [166, 30], [150, 46], [150, 120, 'rg', 6]] },
    { line: 'violet', sv: 'violet', pts: [[292, 46, 'kg'], [350, 46], [424, 120, 'mh', 5], [386, 158], [292, 158, 'cs', 2], [358, 224, 'lp', 4], [370, 236]] },
    { line: 'orange', sv: 'orange', pts: [[292, 92, 'nd'], [210, 174, 'dk', 2], [184, 200], [40, 200, 'dw', 3], [18, 200]] },
    { line: 'blue', sv: 'blueN blueV', pts: [[40, 200, 'dw'], [120, 120], [150, 120, 'rg', 18], [292, 120, 'rc', 10], [372, 120, 'bk', 1], [424, 120, 'mh', 1], [472, 120, 'yb', 3]] },
    { line: 'blue', sv: 'blueN', pts: [[472, 120, 'yb'], [494, 142, 'mv', 2], [530, 178], [626, 178]] },
    { line: 'blue', sv: 'blueV', pts: [[472, 120, 'yb'], [504, 88], [548, 88, 'av', 5], [626, 88]] },
    { line: 'yellow', sv: 'yellow', pts: [[292, 24], [292, 30, 'az'], [292, 46, 'kg', 6], [292, 68, 'cc', 1], [292, 92, 'nd', 2], [292, 120, 'rc', 1], [292, 158, 'cs', 2], [292, 194, 'jb', 3], [292, 224, 'ina', 1], [292, 238]] },
    { line: 'walk', sv: 'walk', pts: [[210, 174, 'dk'], [184, 174, 'sc', 3]] }
  ];
  // Where each level station's name is written: [x, y, alignment]. A name in SPLIT is written on two lines.
  M.LABEL = { cc: [273, 65, 'right'], rc: [266, 103, 'right'], bk: [374, 87, 'right'], cs: [320, 164, 'left'], jb: [273, 191, 'right'], dw: [16, 219, 'left'], dk: [229, 172, 'left'], av: [562, 99, 'left'] };
  M.SPLIT = { dk: ['DHAULA', 'KUAN'], bk: ['BARAKHAMBA', 'ROAD'] };
  M.RIVER = [[450, 24], [446, 60], [452, 100], [447, 140], [453, 180], [448, 214], [451, 238]];      // the Yamuna, between Mandi House and Yamuna Bank

  // ---- the graph: stations, and the stretches of line between neighbouring stations ----
  var NODES = M.NODES = {}, EDGES = M.EDGES = [];
  M.PATHS.forEach(function (P, pi) {
    var last = null, run = [];
    P.pts.forEach(function (p, i) {
      run.push([p[0], p[1]]);
      if (!p[2]) return;
      var id = p[2];
      if (!NODES[id]) NODES[id] = { id: id, name: M.NAMES[id], x: p[0], y: p[1], lines: [], out: [] };
      else if (NODES[id].x !== p[0] || NODES[id].y !== p[1]) throw new Error('metro: ' + id + ' is drawn in two places');
      if (NODES[id].lines.indexOf(P.line) < 0 && P.line !== 'walk') NODES[id].lines.push(P.line);
      if (last && last !== id) { var e = { a: last, b: id, line: P.line, sv: P.sv.split(' '), pts: run.slice(), path: pi, n: p[3] || 1 }; EDGES.push(e); NODES[last].out.push(e); NODES[id].out.push(e); }
      last = id; run = [[p[0], p[1]]];
    });
  });
  Object.keys(M.STOP).forEach(function (k) { NODES[M.STOP[k]].level = +k; });
  var ORDER = ['yellow', 'blue', 'violet', 'pink', 'orange'];
  Object.keys(NODES).forEach(function (k) { NODES[k].lines.sort(function (a, b) { return ORDER.indexOf(a) - ORDER.indexOf(b); }); });

  // ---- the way from one station to another ----
  // The quickest ride: the fewest stops, with a change of train counted as CHANGE stops' worth. Returns its legs:
  // [{line, from, to, edges}], or [] when the two are the same station. The skywalk is a leg of its own.
  var CHANGE = 8;
  M.route = function (from, to) {
    if (from === to || !NODES[from] || !NODES[to]) return [];
    var best = {}, open = [{ at: from, sv: null, cost: 0, steps: [] }], done = null;
    while (open.length) {
      open.sort(function (a, b) { return a.cost - b.cost; });
      var s = open.shift(), key = s.at + '|' + s.sv;
      if (best[key] != null && best[key] <= s.cost) continue;
      best[key] = s.cost;
      if (s.at === to) { done = s; break; }
      NODES[s.at].out.forEach(function (e) {
        var nx = e.a === s.at ? e.b : e.a;
        e.sv.forEach(function (sv) {
          var c = s.cost + e.n + (s.sv != null && s.sv !== sv ? CHANGE : 0);
          open.push({ at: nx, sv: sv, cost: c, steps: s.steps.concat([{ e: e, sv: sv, from: s.at, to: nx }]) });
        });
      });
    }
    if (!done) return [];
    var legs = [];
    done.steps.forEach(function (st) {
      var l = legs[legs.length - 1];
      if (l && l.sv === st.sv) { l.to = st.to; l.edges.push(st.e); }
      else legs.push({ line: st.e.line, sv: st.sv, from: st.from, to: st.to, edges: [st.e] });
    });
    return legs;
  };
  // The ride in words: YELLOW LINE; BLUE LINE TO RAJIV CHOWK, THEN YELLOW LINE; THE SKYWALK TO SOUTH CAMPUS, THEN PINK LINE.
  M.say = function (legs) {
    if (!legs.length) return '';
    var nm = function (l) { return M.LINES[l.line].walk ? 'THE SKYWALK' : M.LINES[l.line].name; };
    if (legs.length === 1) return nm(legs[0]);
    // one change: where it is made. More than one: the trains only, so that the words stay large enough to read on a
    // phone (the ride calls each change as it comes)
    var s = '', where = legs.length === 2;
    legs.forEach(function (l, i) { s += i === legs.length - 1 ? 'THEN ' + nm(l) : nm(l) + (where ? ' TO ' + NODES[l.to].name : '') + ', '; });
    return s;
  };
  M.of = function (levelId) { return NODES[M.STOP[levelId]] || null; };
  // The lines a level's station is on, in words: YELLOW LINE; YELLOW AND BLUE LINES; BLUE LINE AND AIRPORT EXPRESS.
  M.linesOf = function (id) {
    var ls = (NODES[id] ? NODES[id].lines : []).map(function (l) { return M.LINES[l].name; });
    if (ls.length < 2) return ls[0] || '';
    if (ls.every(function (n) { return / LINE$/.test(n); })) return ls.map(function (n) { return n.replace(/ LINE$/, ''); }).join(' AND ') + ' LINES';
    return ls.join(' AND ');
  };
})(DDD);
