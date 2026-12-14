/* ===== Dangerous Delhi Dave — core: constants, palette, canvas helpers, RNG, bitmap font ===== */
var DDD = (typeof window !== 'undefined' ? window : globalThis).DDD = {};
(function (D) {
  'use strict';
  D.W = 320; D.H = 200;          // DOS screen
  D.TILE = 16;
  D.ROWS = 10; D.VIEW_COLS = 20;
  D.PF_Y = 20;                    // playfield top (y px on screen)
  D.TPS = 30;                     // logic ticks per second (original)

  // ---------- palette (EGA-inspired + a few extra tones for Delhi) ----------
  D.C = {
    black: '#000000', ink: '#0b0a12', white: '#ffffff', off: '#f4f5f7',
    egaBlue: '#0000aa', egaGreen: '#00aa00', egaCyan: '#00aaaa', egaRed: '#aa0000',
    egaMag: '#aa00aa', egaBrown: '#aa5500', lgray: '#aaaaaa', dgray: '#555555',
    lblue: '#5555ff', lgreen: '#55ff55', lcyan: '#55ffff', lred: '#ff5555',
    lmag: '#ff55ff', yellow: '#ffff55',
    saffron: '#ff9933', indiaGreen: '#138808', gold: '#ffd23f', goldD: '#c58a00',
    marigold: '#ffb000', hudLine: '#d9d2c3'
  };

  // ---------- canvas helpers ----------
  D.makeCanvas = function (w, h) {
    if (D._canvasFactory) return D._canvasFactory(w, h);
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  };
  D.ctx = function (c) { var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; };

  // paint a sprite from string rows using a palette map; '.' and ' ' are transparent
  D.paint = function (g, rows, pal, ox, oy, flip) {
    ox = ox || 0; oy = oy || 0;
    for (var y = 0; y < rows.length; y++) {
      var r = rows[y], w = r.length;
      for (var x = 0; x < w; x++) {
        var ch = r[x];
        if (ch === '.' || ch === ' ') continue;
        var col = pal[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(ox + (flip ? (w - 1 - x) : x), oy + y, 1, 1);
      }
    }
  };
  D.sprite = function (rows, pal, flip) {
    var w = 0; for (var i = 0; i < rows.length; i++) w = Math.max(w, rows[i].length);
    var c = D.makeCanvas(w, rows.length);
    D.paint(D.ctx(c), rows, pal, 0, 0, flip);
    return c;
  };
  D.flipH = function (src) {
    var c = D.makeCanvas(src.width, src.height), g = D.ctx(c);
    g.translate(src.width, 0); g.scale(-1, 1); g.drawImage(src, 0, 0);
    return c;
  };
  D.rect = function (g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); };
  D.px = function (g, x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); };

  // deterministic RNG (mulberry32)
  D.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  D.hash2 = function (x, y, s) {
    var h = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  D.mix = function (a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = ((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * t;
    var gg = ((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t;
    var bb = (pa & 255) + ((pb & 255) - (pa & 255)) * t;
    return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(gg) << 8) | Math.round(bb)).toString(16).slice(1);
  };

  // ---------- 5x7 bitmap font ----------
  var F = {
    'A': [14, 17, 17, 31, 17, 17, 17], 'B': [30, 17, 17, 30, 17, 17, 30], 'C': [14, 17, 16, 16, 16, 17, 14],
    'D': [28, 18, 17, 17, 17, 18, 28], 'E': [31, 16, 16, 30, 16, 16, 31], 'F': [31, 16, 16, 30, 16, 16, 16],
    'G': [14, 17, 16, 23, 17, 17, 15], 'H': [17, 17, 17, 31, 17, 17, 17], 'I': [14, 4, 4, 4, 4, 4, 14],
    'J': [7, 2, 2, 2, 2, 18, 12], 'K': [17, 18, 20, 24, 20, 18, 17], 'L': [16, 16, 16, 16, 16, 16, 31],
    'M': [17, 27, 21, 21, 17, 17, 17], 'N': [17, 17, 25, 21, 19, 17, 17], 'O': [14, 17, 17, 17, 17, 17, 14],
    'P': [30, 17, 17, 30, 16, 16, 16], 'Q': [14, 17, 17, 17, 21, 18, 13], 'R': [30, 17, 17, 30, 20, 18, 17],
    'S': [15, 16, 16, 14, 1, 1, 30], 'T': [31, 4, 4, 4, 4, 4, 4], 'U': [17, 17, 17, 17, 17, 17, 14],
    'V': [17, 17, 17, 17, 17, 10, 4], 'W': [17, 17, 17, 21, 21, 21, 10], 'X': [17, 17, 10, 4, 10, 17, 17],
    'Y': [17, 17, 17, 10, 4, 4, 4], 'Z': [31, 1, 2, 4, 8, 16, 31],
    '0': [14, 17, 19, 21, 25, 17, 14], '1': [4, 12, 4, 4, 4, 4, 14], '2': [14, 17, 1, 2, 4, 8, 31],
    '3': [31, 2, 4, 2, 1, 17, 14], '4': [2, 6, 10, 18, 31, 2, 2], '5': [31, 16, 30, 1, 1, 17, 14],
    '6': [6, 8, 16, 30, 17, 17, 14], '7': [31, 1, 2, 4, 8, 8, 8], '8': [14, 17, 17, 14, 17, 17, 14],
    '9': [14, 17, 17, 15, 1, 2, 12],
    ' ': [0, 0, 0, 0, 0, 0, 0], '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4],
    '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0],
    ';': [0, 12, 12, 0, 12, 4, 8], '-': [0, 0, 0, 14, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0],
    '/': [1, 1, 2, 4, 8, 16, 16], "'": [4, 4, 8, 0, 0, 0, 0], '"': [10, 10, 0, 0, 0, 0, 0],
    '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], '&': [12, 18, 20, 8, 21, 18, 13],
    '%': [24, 25, 2, 4, 8, 19, 3], '=': [0, 0, 31, 0, 31, 0, 0], '*': [0, 4, 21, 14, 21, 4, 0],
    '#': [10, 10, 31, 10, 31, 10, 10], '_': [0, 0, 0, 0, 0, 0, 31],
    // arrows: { left, } right, ^ up, | down
    '{': [0, 4, 8, 31, 8, 4, 0], '}': [0, 4, 2, 31, 2, 4, 0], '^': [4, 14, 21, 4, 4, 4, 4], '|': [4, 4, 4, 4, 21, 14, 4],
    '~': [0, 0, 8, 21, 2, 0, 0], '<': [2, 4, 8, 16, 8, 4, 2], '>': [8, 4, 2, 1, 2, 4, 8],
    '@': [14, 17, 23, 21, 23, 16, 14], // used as a heart-ish bullet
    '$': [31, 31, 31, 31, 31, 31, 31], '`': [31, 17, 17, 17, 17, 17, 31] // a full box and an empty one: the bars of a level control
  };
  D.FONT = F;
  // text width in px (advance 6 normal, 7 bold) * scale
  D.textW = function (s, o) {
    o = o || {}; var sc = o.scale || 1, adv = (o.bold ? 7 : 6);
    return (s.length * adv - 1) * sc;
  };
  // draw text; color can be a string or an array of 7 row colors (gradient)
  D.text = function (g, s, x, y, color, o) {
    o = o || {};
    var sc = o.scale || 1, bold = !!o.bold, adv = (bold ? 7 : 6) * sc;
    // Bold widens every dot. At double size it widens them by half a dot, not a whole one, so the gaps inside 0, 8, A
    // and the like stay open (at full width the slashed zero filled in to a blob).
    var dw = bold ? (sc === 2 ? 3 : sc * 2) : sc;
    if (o.align === 'center') x = Math.round(x - D.textW(s, o) / 2);
    else if (o.align === 'right') x = Math.round(x - D.textW(s, o));
    if (o.shadow) {
      var so = Object.assign({}, o, { shadow: null, align: null });
      D.text(g, s, x + sc, y + sc, o.shadow, so);
    }
    if (o.outline) {
      var oo = Object.assign({}, o, { shadow: null, outline: null, align: null });
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (dx || dy) D.text(g, s, x + dx * sc, y + dy * sc, o.outline, oo);
    }
    s = String(s).toUpperCase();
    for (var i = 0; i < s.length; i++) {
      var gl = F[s[i]] || F['?'];
      for (var r = 0; r < 7; r++) {
        var bits = gl[r]; if (!bits) continue;
        g.fillStyle = Array.isArray(color) ? color[r] : color;
        for (var c = 0; c < 5; c++) {
          if (bits & (16 >> c)) {
            g.fillRect(x + c * sc, y + r * sc, dw, sc);
          }
        }
      }
      x += adv;
    }
  };
  // gradient presets (7 rows)
  D.GRAD = {
    gold: ['#fff7b0', '#ffe066', '#ffd23f', '#ffb000', '#ff9a00', '#e07800', '#b85c00'],
    saffron: ['#ffe0b0', '#ffc070', '#ff9933', '#ff8a1a', '#f07000', '#d05a00', '#a84400'],
    tricolor: ['#ffb366', '#ff9933', '#ffffff', '#f2f2f2', '#ffffff', '#1fa012', '#138808'],
    steel: ['#ffffff', '#e8eef5', '#cdd8e4', '#b2c2d4', '#98acc4', '#7f96b3', '#6680a3'],
    pink: ['#ffd0e8', '#ffa8d4', '#ff7ab8', '#ff4f9e', '#e83488', '#c22470', '#981858'],
    green: ['#d8ffb0', '#b8f580', '#8fe050', '#66c830', '#46a820', '#2c8814', '#1c680c'],
    cyan: ['#e0ffff', '#b0f6ff', '#80e8ff', '#50d4f8', '#30b8e8', '#209ad0', '#1478b0']
  };
})(DDD);
