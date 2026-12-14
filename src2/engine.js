/* ===== Dangerous Delhi Dave v2 — engine (DD2 rules, 60 ticks/s) ===== */
(function (D) {
  'use strict';
  var E = D.E2 = {};
  var TS = 32;
  var K = {                         // tuning
    RUN: 2.7, ACC: 0.32, DEC: 0.42, TURN: 0.62, AIR: 0.26,
    G: 0.44, G_FALL: 0.5, G_APEX: 0.26, G_HOLD: 0.2, HOLD_MAX: 13, JUMP_V: 6.4, CUT_V: 2.6, MAX_FALL: 8.5,
    COYOTE: 7, BUFFER: 7, STEP: 12, HATCH_HOLD: 14,
    AMMO: 8, FIRE_CD: 26, RANGE: 320, REFILL_WAIT: 14, REFILL_EACH: 15,     // full tank from empty in 2 s of standing still
    TRICKLE: 90,                // and on the move the tank still gains a drop every TRICKLE frames: it is never stuck at empty
    WATER_COOL: 300,            // a tap or a piao fills the tank at once, then needs this long before it can again
    CP_OVER: 112,               // a checkpoint also counts when he jumps over it, up to this far above its floor (a full jump is 97)
    FREE_LEN: 32,               // a squirt that ends on bare wall or floor within this distance of the nozzle costs nothing
    BELT: 2, LONG: 80,          // what the stalls sell (pass 10): the banta belt adds BELT drops to the tank, the long jet LONG pixels to its reach
    W: 18, H: 52
  };
  E.K = K;
  // The pichkari. Dave raises it to chest height to fire: the pivot sits PX ahead of his centre and PY above his feet,
  // which clears a one-tile obstacle (32 px). The barrel is LEN long. The jet bends inside a wedge for each aim:
  // straight takes anything at Dave's own height, otherwise up to STRAIGHT degrees off level; up and down take
  // anything from MIN degrees to vertical. The squirt poses (RIG.AIM) are drawn every 15 degrees.
  var GUN = E.GUN = { PX: 6, PY: 35, LEN: 24, STRAIGHT: 30, MIN_UP: 8, MIN_DOWN: 2, PAD: 4, WIDE: 4 }, POSES = D.RIG.AIM;      // (WIDE: what the wide nozzle adds to PAD)
  E.ITEMS = { o: ['golgappa', 50], t: ['token', 100], j: ['jalebi', 150], s: ['samosa', 200], k: ['kulfi', 300], m: ['mithai', 500], K: ['kulhad', 1000], '@': ['card', 0] };      // (@: the level's Dilli Darshan postcard)
  E.ENEMY = {
    Z: { type: 'zombie', hp: 2, w: 20, h: 50, pts: 500 },      // a cure pays 500 (200 until pass 10: less than a box of sweets)
    z: { type: 'zombie', hp: 2, w: 20, h: 50, pts: 500, doze: 190 },     // asleep on its feet until Dave is this close in plain sight, or it is squirted
    C: { type: 'chappal', hp: 2, w: 20, h: 50, pts: 500 },
    M: { type: 'bandar', hp: 3, w: 30, h: 24, pts: 300 },
    G: { type: 'bhootSpawner', hp: 3, w: 26, h: 30, pts: 300 },      // the haunted mirror: three squirts break it
    S: { type: 'makdi', hp: 1, w: 20, h: 14, pts: 100 },
    L: { type: 'jhaag', hp: 1, w: 26, h: 18, pts: 150 },
    X: { type: 'smogcloud', hp: 999, w: 30, h: 24, pts: 0 },
    V: { type: 'chamgadad', hp: 1, w: 24, h: 16, pts: 100 },
    U: { type: 'chuha', hp: 1, w: 24, h: 14, pts: 100 },
    q: { type: 'mini', hp: 1, w: 18, h: 14, pts: 50, wild: true },      // a mosquito that lives in a level (the boss's swarm is the same insect)
    Q: { type: 'machhar', hp: 32, w: 70, h: 52, pts: 5000, boss: 'MACHHAR MAHARAJ' },      // 24 until pass 6; squirts on him now count double while he is stuck
    W: { type: 'rakshas', hp: 30, w: 110, h: 110, pts: 10000, boss: 'SMOG RAKSHAS' },
    Y: { type: 'pot', hp: 1, w: 22, h: 26, pts: 20 },
    N: { type: 'crate', hp: 2, w: 28, h: 28, pts: 20 }
  };
  E.BREAKABLE = { pot: 1, crate: 1 };
  // The ceiling spider (frames at 60/s, distances in px). It starts its warning when Dave comes within NEAR of the spot
  // below it, lowers LOWER on its thread over TELL frames, drops straight down, sits for LAND frames, then hunts for at most
  // HUNT frames and never further than LEASH from its thread before it walks home, climbs back up and rests.
  var SPIDER = E.SPIDER = { NEAR: 88, DEEP: 260, TELL: 42, LOWER: 24, LAND: 24, HUNT: 360, LEASH: 160, SPEED: 0.8, LOST: 90, CLIMB: 1.5, REST: 150 };
  // The monkey. It sees Dave within SEE_X by SEE_Y, stops for ALERT frames, then runs at him while he is on its floor (feet
  // within SAME). Inside POUNCE (and REACH up or down) it crouches for CROUCH frames, leaps, and needs REST + COOL frames
  // before the next one. Out of sight for FORGET frames, it goes back to pacing.
  // The zombie's punch: arm back for WIND frames, the fist is out for HIT frames, back to walking after END.
  var PUNCH = E.PUNCH = { WIND: 18, HIT: 10, END: 40 };
  var MONKEY = E.MONKEY = { SEE_X: 400, SEE_Y: 200, ALERT: 36, RUN: 2.1, WALK: 0.8, SAME: 44, POUNCE: 130, REACH: 70, CROUCH: 36, LEAP_VY: 6.6, LEAP_T: 30, LEAP_VX: 4, REST: 24, COOL: 50, FORGET: 150 };
  E.CHECKPOINT = { chai: 'CHAI BREAK', piao: 'PIAO', cart: 'KULFI BREAK', diya: 'DIYA' };
  E.WATER = { piao: 1, nal: 1 };                                  // props that fill the tank: a piao, a garden tap
  // things placed as props that the pichkari can act on. A tub of standing water breeds mosquitoes until it is squirted out.
  E.EXTRA = { tub: { type: 'tub', hp: 1, w: 28, h: 16, pts: 100 }, chest: { type: 'chest', hp: 2, w: 32, h: 31, pts: 0 } };      // (a shade larger than its tile, so a jet meets the stand-in before the wood; lower than the gun, so a level squirt at something beyond still clears it)
  // How many hits a life takes, by mode. A hit that is not the last one costs a pip, knocks Dave back and leaves him SAFE
  // frames in which nothing can touch him. A hazard (water, foam, fire) puts him back on the last ground he stood on.
  // Each mode also multiplies every point scored (pass 10), and keeps a score table of its own.
  E.MODES = [{ name: 'AARAAM SE', hits: 3, mult: 1 }, { name: 'DILLIWALA', hits: 2, mult: 1.5 }, { name: '1991', hits: 1, mult: 2 }];
  // Josh (pass 10, in place of the combo). Every pickup adds PICK to it and every cure adds CURE; each STEP of it is one
  // more on the multiplier that pickups are paid at, up to five times at MAX. Any hit empties it.
  var JOSH = E.JOSH = { PICK: 1, CURE: 3, STEP: 5, MAX: 20 };
  E.joshX = function (G) { return 1 + Math.min(4, Math.floor((G.josh || 0) / JOSH.STEP)); };
  var HURT = E.HURT = { SAFE: 100, FLINCH: 18, VX: 3.4, VY: 3.6 };
  // The ghost strays no further than LEASH from its mirror. Past that it fades over FADE frames and the mirror can send another.
  var BHOOT = E.BHOOT = { LEASH: 320, FADE: 40 };
  // Bats (pass 7). A bat that has seen Dave stops, spreads its wings and shrieks for TELL frames before it swoops at
  // where he is then. Back at its roost it waits COOL frames, or COOL_HIT if the swoop connected.
  var BAT = E.BAT = { TELL: 24, SPEED: 3.0, COOL: 180, COOL_HIT: 360 };
  // Smog (pass 7). Water does to it what the city's anti-smog guns do: it settles. Each squirt shrinks the cloud and
  // pushes it back a tile; the third drops it to the floor as a grey puddle for SETTLE frames, then it rises again.
  // It keeps to open air (walls and floors stop it) and to within LEASH of where it started. A cloud left alone
  // for DRY frames gets one squirt's worth of its size back.
  var SMOG = E.SMOG = { SPEED: 0.5, SEE: 520, LEASH: 352, PUSH: 32, STUN: 40, SOAK: 3, SETTLE: 480, RISE: 60, DRY: 300, SIZE: [1, 0.8, 0.62], PTS: 50, NEAR: 170 };
  E.UPD = {};          // extra enemy behaviours (bosses) register here

  function kind(name) { var d = D.T2.def[name]; return d ? d.kind : null; }
  E.kind = kind;

  // ---------- level loading ----------
  E.load = function (def) {
    var H = def.map.length, W = 0; def.map.forEach(function (r) { W = Math.max(W, r.length); });
    var L = { def: def, w: W, h: H, fg: [], bgl: [], variant: [], seed: [], items: [], doors: [], spawns: [], start: { x: 64, y: 64 } };
    var leg = def.legend || {}, bleg = def.bgLegend || {};
    for (var y = 0; y < H; y++) {
      L.fg.push(new Array(W).fill(null)); L.bgl.push(new Array(W).fill(null)); L.variant.push(new Array(W).fill(0)); L.seed.push(new Array(W).fill(0));
      var row = def.map[y] || '', brow = def.bgmap ? (def.bgmap[y] || '') : '';
      for (var x = 0; x < W; x++) {
        var ch = row[x] || '.', bch = brow[x] || '.';
        if (bleg[bch]) L.bgl[y][x] = bleg[bch];
        L.seed[y][x] = Math.floor(D.hash2(x, y, def.id) * 997);
        if (ch === '.' || ch === ' ') continue;
        if (ch === 'P') { L.start = { x: x * TS + 16, y: (y + 1) * TS }; continue; }
        if (E.ITEMS[ch]) { var it0 = { x: x * TS, y: y * TS, key: E.ITEMS[ch][0], pts: E.ITEMS[ch][1], taken: false }; if (it0.key === 'token') it0.id = 't' + x + '.' + y; L.items.push(it0); continue; }
        if (E.ENEMY[ch]) { L.spawns.push({ ch: ch, x: x * TS + 16, y: (y + 1) * TS }); continue; }
        if (ch === 'E' || (ch >= '1' && ch <= '9')) { L.doors.push({ x: x * TS + 16, y: (y + 1) * TS, id: ch, exit: ch === 'E' }); continue; }
        if (leg[ch]) L.fg[y][x] = leg[ch];
      }
    }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var t = L.fg[y][x]; if (!t) continue;
      var k = kind(t), above = y > 0 ? L.fg[y - 1][x] : null, ka = kind(above);
      if (k === 'solid') L.variant[y][x] = (ka === 'solid' || ka === 'stairs') ? 0 : 1;
      else if (k === 'hazard') L.variant[y][x] = above === t ? 0 : 1;
      // a tile painted across several cells (a cart, a tank) also needs to know which of its own kind it touches
      if (D.T2.def[t].span) L.variant[y][x] = (above === t ? 0 : 1) | (L.fg[y][x - 1] === t ? 2 : 0) | (L.fg[y][x + 1] === t ? 4 : 0) | (y + 1 < H && L.fg[y + 1][x] === t ? 8 : 0);
    }
    // depth cues: exposed edges of solid tiles, and where solids cast shadow onto the wall behind
    var isSolid = function (x, y) { if (x < 0 || x >= W) return true; if (y < 0 || y >= H) return false; var q = L.fg[y][x]; return !!q && kind(q) === 'solid'; };
    var isBlock = function (x, y) { if (x < 0 || x >= W) return true; if (y < 0 || y >= H) return true; var q = L.fg[y][x]; return !!q && (kind(q) === 'solid' || kind(q) === 'stairs'); };
    L.edge = []; L.shade = []; L.lights = [];
    var LIGHT = { lantern: [255, 190, 90, 60, 1], lamp: [255, 222, 150, 70, 0], fire: [255, 140, 40, 64, 1], jaali: [170, 200, 255, 40, 0] };
    var NEON = [[255, 59, 138], [58, 240, 255], [255, 224, 58], [122, 255, 90]];
    for (y = 0; y < H; y++) {
      L.edge.push(new Array(W).fill(0)); L.shade.push(new Array(W).fill(0));
      for (x = 0; x < W; x++) {
        var ft = L.fg[y][x], fk = ft ? kind(ft) : null;
        if (fk === 'solid' && D.T2.def[ft].noEdge) { /* drawn as an object, not a block: no edge lines */ }
        else if (fk === 'solid') { var m = 0; if (!isBlock(x, y + 1)) m |= 2; if (!isBlock(x - 1, y)) m |= 4; if (!isBlock(x + 1, y)) m |= 8; L.edge[y][x] = m; }
        else if (fk !== 'stairs') {
          var sm = 0;
          if (isSolid(x, y - 1)) sm |= 1; if (isSolid(x - 1, y)) sm |= 2; if (isSolid(x, y + 1)) sm |= 4; if (isSolid(x + 1, y)) sm |= 16;
          if (y > 0 && L.fg[y - 1][x] && kind(L.fg[y - 1][x]) === 'oneway') sm |= 8;
          L.shade[y][x] = sm;
        }
        var lt = LIGHT[L.bgl[y][x]] || LIGHT[ft];
        if (lt) L.lights.push({ x: x * TS + 16, y: y * TS + 16, c: lt.slice(0, 3), r: lt[3], fl: lt[4] });
        if (L.bgl[y][x] === 'neon') { var nc = NEON[L.seed[y][x] % 4]; L.lights.push({ x: x * TS + 16, y: y * TS + 16, c: nc, r: 46, fl: 2 }); }
      }
    }
    L.doors.forEach(function (o) { if (o.exit) L.lights.push({ x: o.x, y: o.y - 70, c: [60, 220, 110], r: 44, fl: 0, exit: true }); });
    // a golden kulhad glows where it stands, so that it can be seen from across a floor (the light goes when it is taken)
    L.items.forEach(function (it) { if (it.key === 'kulhad') L.lights.push({ x: it.x + 16, y: it.y + 16, c: [255, 200, 70], r: 60, fl: 1, item: it }); });
    // overlay decor (lanterns, cobwebs, signs...) sits on the wall tile next to it
    L.bgBase = [];
    for (y = 0; y < H; y++) {
      L.bgBase.push(new Array(W).fill(null));
      for (x = 0; x < W; x++) {
        var bt = L.bgl[y][x]; if (!bt || !D.T2.def[bt] || !D.T2.def[bt].over) continue;
        var nb = [[x - 1, y], [x + 1, y], [x, y + 1], [x, y - 1], [x - 2, y], [x + 2, y]];
        for (var q = 0; q < nb.length; q++) {
          var nx = nb[q][0], ny = nb[q][1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          var nt = L.bgl[ny][nx]; if (nt && D.T2.def[nt] && !D.T2.def[nt].over && nt !== 'bgtop') { L.bgBase[y][x] = nt; break; }
        }
      }
    }
    // scenery: large painted set pieces, [name, x, y of its bottom-left corner in pixels] (render.js draws them)
    L.scenery = def.scenery || [];
    // props: decor, checkpoints, flocks; matkas and crates are shootable
    // a stand-in for every trunk and packing crate (see openChest)
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var ct = L.fg[y][x]; if (ct && D.T2.def[ct].chest) L.spawns.push({ spec: 'chest', x: x * TS + 16, y: (y + 1) * TS, tile: [x, y] }); }
    // waves (see updateWaves): [x0, y0, x1, y1] is the zone in tiles; they come out at tile (fx, fy), facing dir
    L.waves = (def.waves || []).map(function (w) {
      return { x0: w.zone[0] * TS, y0: w.zone[1] * TS, x1: (w.zone[2] + 1) * TS, y1: (w.zone[3] + 1) * TS, kind: w.kind, n: w.n, pair: w.pair || 1, every: w.every || 90, first: w.first == null ? 40 : w.first,
        fx: w.from[0] * TS + 16, fy: (w.from[1] + 1) * TS, dir: w.dir || -1, pts: w.pts == null ? 500 : w.pts, name: w.name || '', state: 'wait', t: 0, sent: 0 };
    });
    L.props = [];
    (def.props || []).forEach(function (pr) {
      var px = pr[1] * TS + 16, py = (pr[2] + 1) * TS;
      if (pr[0] === 'matka' || pr[0] === 'crate') L.spawns.push({ ch: pr[0] === 'matka' ? 'Y' : 'N', x: px, y: py });
      else if (E.EXTRA[pr[0]]) L.spawns.push({ spec: pr[0], x: px + (pr[3] || 0), y: py });
      else L.props.push({ name: pr[0], x: px + (pr[3] || 0), y: py, cp: !!E.CHECKPOINT[pr[0]] });
    });
    // the way into the building, drawn as a gateway rather than a numbered door
    if (def.entrance) L.doors.forEach(function (o) { if (o.x === def.entrance[0] * TS + 16 && o.y === (def.entrance[1] + 1) * TS) o.grand = true; });
    // pair doors
    L.doors.forEach(function (d) { if (!d.exit) d.pair = L.doors.filter(function (o) { return o !== d && o.id === d.id; })[0] || null; });
    // a shortcut pair (def.shortcut lists the ids): the lower door stays shut until Dave has been to the upper one
    (def.shortcut || []).forEach(function (id) {
      var pr = L.doors.filter(function (o) { return o.id === id; }); if (pr.length !== 2) return;
      var lo = pr[0].y > pr[1].y ? pr[0] : pr[1]; lo.shut = true; lo.key = lo === pr[0] ? pr[1] : pr[0];
    });
    return L;
  };

  // ---------- collision ----------
  function tileAt(L, tx, ty) { return (ty < 0 || ty >= L.h || tx < 0 || tx >= L.w) ? null : L.fg[ty][tx]; }
  function solidTile(L, tx, ty) {
    if (tx < 0 || tx >= L.w) return true;
    if (ty < 0 || ty >= L.h) return false;
    var t = L.fg[ty][tx]; return !!t && kind(t) === 'solid';
  }
  E.solidPx = function (L, px, py) {
    var tx = Math.floor(px / TS), ty = Math.floor(py / TS);
    if (tx < 0 || tx >= L.w) return true;
    if (ty < 0 || ty >= L.h) return false;
    var t = L.fg[ty][tx]; if (!t) return false;
    var k = kind(t);
    if (k === 'solid') return true;
    if (k === 'stairs') return (py - ty * TS) >= D.T2.def[t].profile[px - tx * TS];
    return false;
  };
  function boxSolid(L, x0, y0, w, h) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    var x1 = x0 + w - 1, y1 = y0 + h - 1;
    for (var ty = Math.floor(y0 / TS); ty <= Math.floor(y1 / TS); ty++) for (var tx = Math.floor(x0 / TS); tx <= Math.floor(x1 / TS); tx++) {
      if (tx < 0 || tx >= L.w) return true;
      if (ty < 0 || ty >= L.h) continue;
      var t = L.fg[ty][tx]; if (!t) continue;
      var k = kind(t);
      if (k === 'solid') return true;
      if (k === 'stairs') {
        var pr = D.T2.def[t].profile, cx0 = Math.max(0, x0 - tx * TS), cx1 = Math.min(31, x1 - tx * TS), mn = 99;
        for (var c = cx0; c <= cx1; c++) if (pr[c] < mn) mn = pr[c];
        if (Math.min(31, y1 - ty * TS) >= mn) return true;
      }
    }
    return false;
  }
  E.boxSolid = boxSolid;
  // is there a one-way platform top exactly at feet level y (integer) under [x0,x0+w)?
  function onewayAt(L, x0, w, y) {
    if (y % TS !== 0) return false;
    var ty = y / TS; x0 = Math.round(x0);
    for (var tx = Math.floor(x0 / TS); tx <= Math.floor((x0 + w - 1) / TS); tx++) { var t = tileAt(L, tx, ty); if (t && (kind(t) === 'oneway' || D.T2.def[t].lid)) return true; }
    return false;
  }
  // Boards over a stairwell (tiles marked hatch: the planks, and the top stair with a lid). Walking crosses them; a body
  // that drops (Dave holding DOWN) goes through, onto the stairs.
  function onHatch(L, b) {
    var y = Math.round(b.y); if (y % TS !== 0) return false;
    var x0 = Math.round(b.x - b.w / 2);
    for (var tx = Math.floor(x0 / TS); tx <= Math.floor((x0 + b.w - 1) / TS); tx++) { var t = tileAt(L, tx, y / TS); if (t && D.T2.def[t].hatch) return true; }
    return false;
  }
  E.onHatch = onHatch;
  function overlap(ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by; }
  E.overlap = overlap;

  // move a body {x (centre), y (feet), w, h, vx, vy, onGround, drop}; opts {step, grav, maxFall}
  function grounded(L, b) {
    var x0 = Math.round(b.x - b.w / 2), y = Math.round(b.y);
    return boxSolid(L, x0, y, b.w, 1) || (!b.drop && onewayAt(L, x0, b.w, y));
  }
  E.grounded = grounded;
  function moveBody(L, b, opts) {
    opts = opts || {};
    var hw = b.w / 2;
    b.hitWall = 0;
    // horizontal
    if (b.vx) {
      var nx = b.x + b.vx;
      if (!boxSolid(L, nx - hw, b.y - b.h, b.w, b.h)) b.x = nx;
      else {
        var ok = false;
        if (b.onGround && opts.step) {
          for (var lift = 1; lift <= K.STEP; lift++) if (!boxSolid(L, nx - hw, b.y - b.h - lift, b.w, b.h)) { b.x = nx; b.y = Math.round(b.y - lift); ok = true; break; }
        }
        if (!ok) {
          var dir = b.vx > 0 ? 1 : -1, n = 0;
          while (n < 8 && !boxSolid(L, b.x + dir - hw, b.y - b.h, b.w, b.h)) { b.x += dir; n++; }
          b.x = Math.round(b.x);
          b.hitWall = dir; b.vx = 0;
        }
      }
    }
    // stick to stairs going down
    if (b.onGround && b.vy >= 0 && opts.step && !grounded(L, b)) {
      for (var k = 1; k <= K.STEP; k++) {
        if (boxSolid(L, b.x - hw, b.y - b.h + k, b.w, b.h)) break;
        var bb = { x: b.x, y: Math.round(b.y) + k, w: b.w, h: b.h, drop: b.drop };
        if (grounded(L, bb)) { b.y = bb.y; break; }
      }
    }
    // vertical
    b.vy = Math.min(b.vy + (opts.grav == null ? K.G : opts.grav), opts.maxFall || K.MAX_FALL);
    var ny = b.y + b.vy;
    if (b.vy > 0) {
      var y = Math.round(b.y), landed = false;
      while (y < ny) {
        var bb2 = { x: b.x, y: y, w: b.w, h: b.h, drop: b.drop };
        if (grounded(L, bb2)) { landed = true; break; }
        y++;
      }
      if (landed) { b.y = y; b.vy = 0; b.onGround = true; }
      else { b.y = ny; b.onGround = false; }
    } else if (b.vy < 0) {
      if (boxSolid(L, b.x - hw, ny - b.h, b.w, b.h)) {
        var y2 = Math.round(b.y);
        while (y2 > ny && !boxSolid(L, b.x - hw, y2 - 1 - b.h, b.w, b.h)) y2--;
        b.y = y2; b.vy = 0; b.bonk = true;
      } else b.y = ny;
      b.onGround = false;
    } else {
      b.onGround = grounded(L, b);
    }
    if (b.drop > 0) b.drop--;
  }
  E.moveBody = moveBody;

  // ---------- game state ----------
  E.newGame = function (mode) {
    mode = mode == null ? 2 : mode;                 // with no mode asked for: one hit a life, as in 1991
    return { score: 0, merit: 0, lives: 3, levelIdx: 0, tick: 0, events: [], mode: mode, hits: E.MODES[mode].hits, mult: E.MODES[mode].mult, josh: 0, purse: [] };
  };
  function ev(G, type, data) { G.events.push(Object.assign({}, data, { type: type })); }
  // Points. p is the plain worth of the thing; what goes on the score is p times the mode's multiplier (G.mult) and,
  // for a pickup, times josh (k). Extra lives are counted on the plain points (G.merit), one every 20,000, so they come
  // at the pace they always did whatever the multipliers are. Returns what was added.
  E.addScore = function (G, p, k) {
    var add = Math.round(p * (G.mult || 1) * (k || 1)), b = G.merit || 0;
    G.merit = b + p; G.score = Math.min(999999, G.score + add);
    if (Math.floor(b / 20000) !== Math.floor(G.merit / 20000)) { G.lives++; ev(G, 'extralife'); }
    return add;
  };
  // Josh rises (see JOSH). Each step up is shouted over Dave's head.
  function josh(G, n) {
    var b = E.joshX(G); G.josh = Math.min(JOSH.MAX, (G.josh || 0) + n); var a = E.joshX(G);
    if (a > b) { G.shout = { n: a, t: 0, x: G.dave.x, y: G.dave.y - 72, text: 'JOSH X' + a, sub: a >= 5 ? 'FULL JOSH!' : 'PICKUPS PAY X' + a }; ev(G, 'josh', { n: a }); }
  }
  function joshOut(G) { if (G.josh > 0) { G.joshGone = 60; ev(G, 'joshlost', { n: E.joshX(G) }); } G.josh = 0; }
  // What a matka or a crate holds, and a trunk: fixed by where it stands, so it is the same on every visit.
  var POT_LOOT = ['golgappa', 'token', 'jalebi', 'samosa', 'kulfi'], POT_PTS = { golgappa: 50, token: 100, jalebi: 150, samosa: 200, kulfi: 300 };
  var CHEST_LOOT = { token: 100, jalebi: 150, samosa: 200, kulfi: 300, mithai: 500 };
  function potLoot(def, tx, ty) { return POT_LOOT[Math.floor(D.hash2(tx, ty, def.id) * 5)]; }
  function chestLoot(def, tx, ty) { var keys = Object.keys(CHEST_LOOT); return keys[Math.floor(D.hash2(tx, ty, def.id + 40) * keys.length)]; }
  // What a level holds, counted once from its map: every token (each with its id: t for one lying in the open, p for
  // one in a matka or a crate, c for one in a trunk), and how many goods, zombies and tubs. The map screen and the
  // tally read this.
  var censusOf = {};
  E.census = function (def) {
    if (censusOf[def.id]) return censusOf[def.id];
    var L = E.load(def), C = { tokens: [], goods: 0, zombies: 0, tubs: 0, card: false, kulhad: false, w: L.w, h: L.h };
    L.items.forEach(function (it) { if (it.key === 'card') { C.card = true; return; } C.goods++; if (it.id) C.tokens.push(it.id); if (it.key === 'kulhad') C.kulhad = true; });
    L.spawns.forEach(function (sp) {
      if (sp.spec === 'chest') { if (chestLoot(def, sp.tile[0], sp.tile[1]) === 'token') C.tokens.push('c' + sp.tile[0] + '.' + sp.tile[1]); return; }
      if (sp.spec === 'tub') { C.tubs++; return; }
      var t = sp.ch && E.ENEMY[sp.ch] && E.ENEMY[sp.ch].type;
      if (t === 'zombie' || t === 'chappal') C.zombies++;
      if (E.BREAKABLE[t] && potLoot(def, sp.x >> 5, sp.y >> 5) === 'token') C.tokens.push('p' + (sp.x >> 5) + '.' + (sp.y >> 5));
    });
    return (censusOf[def.id] = C);
  };
  E.startLevel = function (G, def) {
    var L = G.L = E.load(def);
    // what the stalls have sold him (pass 10): a bigger tank, a longer jet, a wider nozzle
    var up = G.up || {}, cap = K.AMMO + (up.belt ? K.BELT : 0);
    G.reach = K.RANGE + (up.jet ? K.LONG : 0); G.pad = GUN.PAD + (up.nozzle ? GUN.WIDE : 0);
    G.dave = {
      x: L.start.x, y: L.start.y, vx: 0, vy: 0, w: K.W, h: K.H, face: 1, onGround: true, coyote: 0, buf: 0, hold: 0, jumping: false,
      aim: 0, ammo: cap, cap: cap, fireCd: 0, refillT: 0, anim: 0, state: 'play', deadT: 0, doorT: 0, inv: 60, drop: 0, landT: 0, stepT: 0,
      jumpT: 0, skid: false, calm: 0, refillPop: 0, dry: false, shotA: 0, emptyT: 0, fullT: 0, hp: G.hits || 1, hurtT: 0, safe: null, trickleT: 0
    };
    G.respawn = { x: L.start.x, y: L.start.y };
    G.enemies = []; G.shots = []; G.jets = []; G.fx = []; G.blasts = []; G.hands = []; G.tick = 0; G.boss = null; G.bossDone = false; G.clear = 0; G.calm = 0; G.secondWind = false;
    L.spawns.forEach(function (s) { spawn(G, s); });
    if (G.boss) L.doors.forEach(function (o) { if (o.exit) o.locked = true; });
    G.cam = { x: 0, y: 0 }; G.camLift = 0; E.snapCam(G);
    G.gotKulhad = false; G.gotCard = false; G.josh = 0; G.joshGone = 0; G.purse = [];
    E.FX.reset(G);
    // A token already banked on an earlier visit (G.banked: its id) is a ghost here: it can be picked up for its points,
    // and it does not go in the purse again. A postcard already in the album is not put out a second time.
    var bk = G.banked || {};
    if (G.hasCard) L.items = L.items.filter(function (it) { return it.key !== 'card'; });
    L.items.forEach(function (it) { it.orig = true; if (it.id && bk[it.id]) it.ghost = true; });
    var count = function (t) { return G.enemies.filter(function (e) { return e.type === t; }).length; };
    G.stats = { items: L.items.filter(function (it) { return it.key !== 'card'; }).length, got: 0, zombies: count('zombie') + count('chappal'), cured: 0, kills: 0, deaths: 0, ticks: 0, squirts: 0, wet: 0, tubs: count('tub'), flushed: 0 };
  };
  E.spawn = function (G, s) { return spawn(G, s); };
  function spawn(G, s) {
    var spec = s.spec ? E.EXTRA[s.spec] : E.ENEMY[s.ch], e = { type: spec.type, x: s.x, y: s.y, w: spec.w, h: spec.h, hp: spec.hp, pts: spec.pts, vx: 0, vy: 0, face: -1, onGround: false, t: Math.floor(Math.random() * 60), state: 'walk', flash: 0, home: { x: s.x, y: s.y } };
    if (e.type === 'bhootSpawner') { e.left = 3; e.cool = 0; e.ghost = null; }
    if (spec.doze) { e.state = 'doze'; e.sight = spec.doze; }
    if (e.type === 'makdi') {
      var ty = Math.floor((s.y - 1) / TS);
      while (ty > 0 && !solidTile(G.L, Math.floor(s.x / TS), ty - 1)) ty--;
      e.hangY = ty * TS + 18; e.y = e.hangY; e.state = 'hang'; e.cool = 0; e.st = 0; e.lostT = 0; e.floorY = floorBelow(G.L, s.x, e.hangY);
    }
    if (e.type === 'smogcloud') { e.y = s.y - 20; e.home = { x: s.x, y: s.y - 20 }; e.state = 'drift'; e.soak = 0; e.settled = 0; e.rise = 0; e.dryT = 0; e.w0 = e.w; e.h0 = e.h; }
    if (e.type === 'chamgadad') { e.y = s.y - 8; e.home = { x: s.x, y: s.y - 8 }; e.state = 'fly'; e.cool = 60; }
    if (E.BREAKABLE[e.type]) { e.harmless = true; e.face = 1; e.loot = potLoot(G.L.def, s.x >> 5, s.y >> 5); e.lootId = 'p' + (s.x >> 5) + '.' + (s.y >> 5); }
    if (e.type === 'tub') { e.harmless = true; e.face = 1; e.state = 'still'; e.tipT = 0; }
    if (e.type === 'chest') { e.harmless = true; e.state = 'still'; e.tx = s.tile[0]; e.ty = s.tile[1]; e.t = 0; }
    if (spec.wild) { e.wild = true; e.state = 'fly'; e.y = s.y - 16; e.home = { x: s.x, y: s.y - 16 }; }
    if (spec.boss) { e.boss = spec.boss; e.maxHp = spec.hp; e.state = 'intro'; e.st = 0; e.vuln = false; G.boss = e; if (E.UPD[e.type + 'Init']) E.UPD[e.type + 'Init'](G, e); }
    G.enemies.push(e);
    return e;
  }
  // ---------- the view and the camera ----------
  // The picture shows G.vw by G.vh world pixels. The renderer sets them from the screen; 640 by 336 when nothing has.
  function viewW(G) { return G.vw || 640; }
  function viewH(G) { return G.vh || 336; }
  E.viewW = viewW; E.viewH = viewH;
  // Across, the view leads the way Dave is going by LEAD of its width; when he turns round and runs or fires it swings
  // over at a steady LEAD_RATE pixels a frame. Apart from that swing it moves with him exactly, by whole pixels, so he
  // never shimmers against the background. Up and down, his feet sit FEET of the way down and the view stays level
  // through a jump: it re-centres only when he lands on a different floor, walks up or down stairs, or falls below
  // the floor he left. Holding aim on the spot for PEEK_WAIT frames shifts it PEEK up or down.
  // A boss that hovers above the top of the picture lifts the view by up to BOSS for as long as the fight lasts.
  var CAM = E.CAM = { LEAD: 0.15, LEAD_RATE: 3, FEET: 0.63, PEEK: 56, PEEK_WAIT: 24, EASE_Y: 0.09, BOSS: 64 };
  function leadOf(G) { return Math.round(viewW(G) * CAM.LEAD); }
  // Where the floor Dave stands on is drawn, in pixels down the view. On a phone held sideways the layout raises it
  // (G.camFeet) so that floor stays above the thumbs, and lets the view run a little below the level (G.camPadB) so the
  // lowest floor can sit there too; the renderer draws more ground in that strip.
  function feetLine(G) { return G.camFeet != null ? G.camFeet : Math.round(viewH(G) * CAM.FEET); }
  E.feetLine = feetLine;
  function camTarget(G) {
    // the peek is added to where the view really is, so it still shows more when the level's edge is holding the view
    var d = G.dave, vh = viewH(G), y = clampCamY(G, G.camFloor - feetLine(G)) + G.camPeek - (G.camLift || 0);
    y = Math.max(d.y + 28 - vh, Math.min(d.y - d.h - 20, y));                       // whatever happens, all of Dave stays in the picture
    return { x: clampCamX(G, d.x - Math.floor(viewW(G) / 2) + G.camLead), y: clampCamY(G, y) };
  }
  E.snapCam = function (G) {
    var d = G.dave;
    G.camLead = d.face * leadOf(G); G.camFloor = d.y; G.camPeek = 0; G.peekT = 0;
    var t = camTarget(G); G.cam.x = t.x; G.cam.y = t.y;
  };
  // On a phone held sideways the pad and the buttons lie over the picture's two bottom corners. There the view may run
  // on past each end of the level (G.camPadL, G.camPadR, set by the layout) until the level's edge has cleared them, so
  // that Dave, and a door or a tub at the very end of a level, are never under a thumb. The renderer carries the end
  // column on into that strip. Everywhere else both are 0 and the view stops at the level's ends, as it always did.
  function clampCamX(G, x) { var pl = G.camPadL || 0, mx = G.L.w * TS - viewW(G) + (G.camPadR || 0); return mx <= -pl ? (mx - pl) / 2 : Math.max(-pl, Math.min(mx, x)); }
  function clampCamY(G, y) { var my = G.L.h * TS - viewH(G) + (G.camPadB || 0); return my <= 0 ? my : Math.max(0, Math.min(my, y)); }

  // ---------- Dave ----------
  function daveBox(d) { return [d.x - d.w / 2, d.y - d.h, d.w, d.h]; }
  E.daveBox = daveBox;
  // Something got Dave. cause names it (an enemy type, a shot, a hazard tile, 'fall'); sx is where it came from, if known.
  function killDave(G, cause, sx) {
    var d = G.dave; if (d.state !== 'play' || d.inv > 0) return;
    var F = E.FX, B = G.boss;
    if (B && cause === B.type) B.gotHim = G.tick;                 // the boss's own touch: a dive that connected
    // Near the end of a boss fight the hit that would end a life leaves one heart instead, once a level.
    var wind = d.hp <= 1 && cause !== 'fall' && B && !B.dead && !B.dying && B.seen && B.hp <= B.maxHp / 4 && !G.secondWind;
    if (wind) { G.secondWind = true; d.hp = 2; }
    if (d.hp > 1 && cause !== 'fall') {             // not the last hit of this life
      d.hp--; d.inv = HURT.SAFE + (wind ? 50 : 0); d.hurtT = HURT.FLINCH; if (G.stats) G.stats.hits = (G.stats.hits || 0) + 1;
      joshOut(G);
      if (kind(cause) === 'hazard' && d.safe) { d.x = d.safe.x; d.y = d.safe.y; d.vx = 0; d.vy = 0; d.onGround = true; }
      else if (!d.onGround) { d.vx = 0; d.vy = Math.max(d.vy, 0); d.jumping = false; }        // hit in the air: he drops straight down, not sideways
      else { d.vx = (sx == null ? -d.face : (d.x < sx ? -1 : 1)) * HURT.VX; d.vy = -HURT.VY; d.onGround = false; d.jumping = false; }
      F.stop(G, 8); F.shake(G, 4); G.flash = 2; F.drops(G, d.x, d.y - 30, -d.face, 8);
      ev(G, wind ? 'secondwind' : 'hurt', { cause: cause, left: d.hp });
      return;
    }
    d.hp = 0;
    d.state = 'dead'; d.deadT = 100; d.vy = -5; d.vx = -d.face * 1.5; if (G.stats) G.stats.deaths++;
    joshOut(G);
    // A third of the tokens he has found on this visit drop in a bundle (a potli) on the last safe ground he stood on.
    // The next life can take it back. There is one bundle at a time: a new one takes the place of one left lying.
    if (G.purse && G.purse.length) {
      var pn = Math.max(1, Math.round(G.purse.length / 3)), at = d.safe || G.respawn;
      G.L.items.forEach(function (it) { if (it.key === 'potli' && !it.taken) it.taken = true; });
      G.L.items.push({ x: at.x - 16, y: at.y - 32, key: 'potli', pts: 0, taken: false, pop: 0, ids: G.purse.splice(G.purse.length - pn, pn) });
      ev(G, 'potlidrop', { n: pn });
    }
    F.stop(G, 14); F.shake(G, 6); G.flash = 4;
    F.part(G, { k: 'gun', x: d.x + d.face * 14, y: d.y - 30, vx: d.face * 2.2, vy: -6.5, g: 0.3, rot: 0, vr: 0.32 * d.face, life: 110, face: d.face });
    F.drops(G, d.x + d.face * 10, d.y - 30, d.face, 14);
    ev(G, 'die', { cause: cause });
  }
  E.killDave = killDave;
  var HOMING = { zombie: 1, chappal: 1, bandar: 1, chuha: 1, smogcloud: 1 };      // these go back to where they started when Dave starts a new life
  // A new life: nothing can touch Dave for SAFE frames, and for CALM frames nothing notices him or begins an attack.
  var FRESH = E.FRESH = { SAFE: 150, CALM: 150 };
  E.respawn = function (G) {
    var d = G.dave;
    d.x = G.respawn.x; d.y = G.respawn.y; d.vx = 0; d.vy = 0; d.state = 'play'; d.inv = FRESH.SAFE; d.ammo = d.cap; d.fireCd = 0; d.onGround = true;
    G.calm = FRESH.CALM;
    d.refillT = 0; d.dry = false; d.emptyT = 0; d.fullT = 0; d.hp = G.hits || 1; d.hurtT = 0; d.safe = null; d.trickleT = 0;
    G.shots = []; G.blasts = []; G.hands = []; G.stop = 0; E.snapCam(G);
    if (G.boss && !G.boss.dead && E.UPD[G.boss.type + 'Reset']) E.UPD[G.boss.type + 'Reset'](G, G.boss);
    // A wave under way: whatever of it is still about goes back where it came from, and comes out again, a lot at a
    // time as before, when Dave next stands there. A new life never opens on a crowd.
    (G.L.waves || []).forEach(function (w) {
      if (w.state !== 'on') return;
      G.enemies.forEach(function (q) { if (q.wave === w && !q.dead) { q.dead = true; w.sent--; } });
      w.due = null; w.t = -w.first;
    });
    // Hunters stand down. A ghost goes back into its mirror and a spider walks home. Whatever had come after Dave on
    // foot or on the wind (zombies, chappal throwers, monkeys, rats, smog) is back where it started. Nobody notices him
    // or starts an attack for FRESH.CALM frames.
    G.enemies.forEach(function (e) {
      if (e.dead || e.dying) return;
      if (!e.boss && !E.BREAKABLE[e.type]) e.cool = Math.max(e.cool || 0, FRESH.CALM);
      if (e.type === 'bhoot') { e.dead = true; if (e.mirror && !e.mirror.broken) { e.mirror.left++; e.mirror.cool = 300; } return; }
      if (e.type === 'makdi') { if (e.state === 'land' || e.state === 'crawl') { e.state = 'home'; e.st = 0; } return; }
      if (e.type === 'mini' && e.wild) { e.x = e.home.x; e.y = e.home.y; e.vx = 0; e.vy = 0; return; }
      if (HOMING[e.type] && e.home && e.state !== 'doze') {
        e.x = e.home.x; e.y = e.home.y; e.vx = 0; e.vy = 0; e.st = 0; e.lostT = 0; e.blockT = 0; e.held = false;
        if (e.type === 'smogcloud') { e.soak = 0; e.settled = 0; e.rise = 0; e.dryT = 0; e.harmless = false; e.w = e.w0; e.h = e.h0; }
        e.state = e.type === 'smogcloud' ? 'drift' : 'walk';
      }
      // anything still standing on the respawn point backs off
      if (Math.abs(e.x - d.x) < 120 && Math.abs(e.y - d.y) < 80 && e.type !== 'bhootSpawner' && e.type !== 'chest') { e.x += (e.x < d.x ? -140 : 140); }
    });
  };
  function doorAt(G) {
    var d = G.dave;
    for (var i = 0; i < G.L.doors.length; i++) { var o = G.L.doors[i]; if (Math.abs(o.x - d.x) < 14 && Math.abs(o.y - d.y) < 6) return o; }
    return null;
  }
  E.doorAt = doorAt;
  // The door Dave could go through this instant (for the prompt): he is standing at it, and it is not a sealed exit.
  E.usableDoor = function (G) {
    var d = G.dave; if (d.state !== 'play' || !d.onGround) return null;
    var o = doorAt(G); return o && !o.shut && (o.pair || (o.exit && !o.locked)) ? o : null;
  };

  // ---------- the pichkari ----------
  function targetable(e) {
    return !(e.dead || e.dying || e.flushed || e.settled > 0 || e.rise > 0 || (e.type === 'bhootSpawner' && e.left <= 0) || e.state === 'intro' || (e.type === 'bhoot' && (e.state === 'blink' || e.state === 'fade')));
  }
  // March a jet from (x0,y0) along the unit vector (ux,uy). It ends on the first solid pixel or the first enemy it touches.
  function castJet(G, x0, y0, ux, uy, maxLen) {
    var L = G.L, es = G.enemies, p = G.pad || GUN.PAD, x = x0, y = y0, len = 0, i, e;
    while (len < maxLen) {
      x += ux * 2; y += uy * 2; len += 2;
      if (E.solidPx(L, Math.floor(x), Math.floor(y))) return { x: x, y: y, len: len, wall: true };
      for (i = 0; i < es.length; i++) {
        e = es[i];
        if (x > e.x - e.w / 2 - p && x < e.x + e.w / 2 + p && y > e.y - e.h - p && y < e.y + p && targetable(e)) return { x: x, y: y, len: len, hit: e };
      }
    }
    return { x: x, y: y, len: len };
  }
  // Does this enemy stand at Dave's own height (their bodies overlap top to bottom)?
  function level(d, e) { return e.y > d.y - d.h && e.y - e.h < d.y; }
  // How good a target is for this aim; lower wins, then nearer. First what the aim is for (straight: things at Dave's height;
  // up or down: things above or below it), then whatever else is in reach. Within each, enemies come before matkas and crates.
  // A zombie still asleep counts with the matkas: the nearer of the two gets the squirt. So does smog, now that water settles it.
  function rank(d, e, aim) {
    return ((aim === 0) === level(d, e) ? 0 : 2) + (E.BREAKABLE[e.type] || e.type === 'tub' || e.type === 'chest' || e.type === 'smogcloud' || e.state === 'doze' ? 1 : 0);
  }
  // Where a squirt goes. Returns the cast that wins: {x, y, len, hit, wall, ux, uy, px, py}.
  function aimJet(G) {
    var d = G.dave, f = d.face, aim = d.aim, px = d.x + f * GUN.PX, py = d.y - GUN.PY, reach = (G.reach || K.RANGE) + GUN.LEN, pad = G.pad || GUN.PAD;
    var best = null, DEG = 180 / Math.PI;
    function offer(r) { var rk = rank(d, r.hit, aim); if (!best || rk < best.rk || (rk === best.rk && r.len < best.len)) { r.rk = rk; best = r; } }
    for (var i = 0; i < G.enemies.length; i++) {
      var e = G.enemies[i]; if (!targetable(e)) continue;
      if ((e.x - px) * f + e.w / 2 <= 0) continue;                               // wholly behind the gun
      var adx = Math.max(1, (e.x - px) * f), m = Math.min(3, e.h / 2 - 1), lo = e.y - e.h + m, hi = e.y - m;
      var rk0 = rank(d, e, aim), lvl = level(d, e);
      var ideal = aim < 0 ? py - adx : aim > 0 ? py + adx : py;                  // the spot on its body nearest the plain line of fire
      var tries = [Math.max(lo, Math.min(hi, ideal)), (lo + hi) / 2, lo, hi];
      for (var q = 0; q < tries.length; q++) {
        var dy = tries[q] - py, ang = Math.atan2(dy, adx) * DEG, dist = Math.sqrt(adx * adx + dy * dy);
        if (dist - e.w / 2 - pad > reach) continue;                           // same reach as the plain shot: to its near edge
        if (!(aim === 0 ? (lvl || Math.abs(ang) <= GUN.STRAIGHT) : aim < 0 ? -ang >= GUN.MIN_UP : ang >= GUN.MIN_DOWN)) continue;
        if (best && (rk0 > best.rk || (rk0 === best.rk && dist - e.w / 2 - pad - e.h >= best.len))) break;   // cannot beat what we have
        var r = castJet(G, px, py, f * adx / dist, dy / dist, dist + 4);
        if (r.hit) { r.ux = f * adx / dist; r.uy = dy / dist; offer(r); if (r.hit === e) break; }
      }
    }
    // the plain shot: level, or 45 degrees up or down
    var ux = aim ? f * 0.7071 : f, uy = aim * 0.7071, plain = castJet(G, px, py, ux, uy, reach);
    plain.ux = ux; plain.uy = uy;
    if (plain.hit) offer(plain);
    var out = best || plain;
    out.px = px; out.py = py;
    return out;
  }
  E.aimJet = aimJet;
  function shoot(G) {
    var d = G.dave, F = E.FX, j = aimJet(G), ux = j.ux, uy = j.uy;
    // straight into bare wall or floor at arm's length: nothing it could have done, so it costs nothing
    var free = !j.hit && !!j.wall && j.len <= GUN.LEN + K.FREE_LEN;
    // every squirt that cost a drop, and every one of those that landed on something water works on (a boss who is
    // shrugging it off does not count): seven in ten is PAANI BACHAO on the tally
    if (!free && G.stats) { G.stats.squirts++; if (j.hit && !(j.hit.boss && !j.hit.vuln)) G.stats.wet++; }
    // the pose Dave is drawn in, and the nozzle of that pose
    var pose = Math.round(Math.atan2(uy, Math.abs(ux)) * 180 / Math.PI / POSES.STEP) * POSES.STEP;
    pose = Math.max(-POSES.MAX, Math.min(POSES.MAX, pose)); d.shotA = pose;
    var pr = pose * Math.PI / 180, sx = j.px + d.face * (Math.cos(pr) * GUN.LEN + (POSES.FWD[pose] || 0)), sy = j.py + Math.sin(pr) * GUN.LEN;
    if (j.len < GUN.LEN + 4) { sx = j.px; sy = j.py; }                           // point blank
    G.jets.push({ x0: sx, y0: sy, x1: j.x, y1: j.y, t: 0, wide: (G.pad || GUN.PAD) > GUN.PAD });
    F.drops(G, sx + ux * 6, sy + uy * 6, ux, 4);
    for (var m = 0; m < 4; m++) { var fr = Math.random(); F.part(G, { k: 'drop', x: sx + (j.x - sx) * fr, y: sy + (j.y - sy) * fr, vx: ux * 0.6, vy: Math.random() * 0.8, g: 0.16, life: 26, c: '#bfe6ff', s: 1 }); }
    F.kick(G, -ux * 2.5, -uy * 2.5);
    if (j.hit) hurt(G, j.hit, 1, d.face, j.x, j.y);
    else { G.fx.push({ k: 'splash', x: j.x, y: j.y, t: 0 }); F.drops(G, j.x, j.y, -d.face, 6); }
    if (!free && !d.aim && d.onGround) d.vx -= d.face * 1.6;      // recoil (DD2: straight shots push Dave back)
    ev(G, free ? 'tink' : 'shoot');
    return free;
  }
  // A trunk (sandook) or packing crate (peti) is a solid tile with something in it. Each has a stand-in among the
  // enemies (type 'chest': harmless, never drawn), so that a squirt finds it the way it finds a crate. The first squirt
  // rattles it; the second springs it open and the loot pops out on top, or toward Dave where something is in the way above.
  function openChest(G, e, face) {
    var L = G.L, F = E.FX, tx = e.tx, ty = e.ty, cx = tx * TS + 16, cy = ty * TS;
    e.hp--; F.drops(G, cx - face * 14, cy + 10, -face, 5);
    if (e.hp > 0) { G.fx.push({ k: 'kick', x: cx, y: cy + 2, t: 0, s: 0.8 }); F.shake(G, 1); ev(G, 'chest', { open: false }); return; }
    e.dead = true; L.variant[ty][tx] = 9;
    var loot = chestLoot(L.def, tx, ty), above = tileAt(L, tx, ty - 1);
    var ix = tx * TS, iy = (ty - 1) * TS; if (above) { ix = (tx - face) * TS; iy = ty * TS; }
    L.items.push(lootItem(G, ix, iy, loot, CHEST_LOOT[loot], 'c' + tx + '.' + ty));
    F.dust(G, cx, cy, 0, 5, '#d8c8a8'); F.sparks(G, cx, cy - 4, 8, ['#fff0a0', '#ffd23f', '#ffffff']); F.stop(G, 3);
    ev(G, 'chest', { open: true, loot: loot });
  }
  // Something that pops out of a matka, a crate or a trunk. A token among it has the id of what held it.
  function lootItem(G, x, y, key, pts, id) {
    var it = { x: x, y: y, key: key, pts: pts, taken: false, pop: 0 };
    if (key === 'token') { it.id = id; if (G.banked && G.banked[id]) it.ghost = true; }
    return it;
  }
  // What a matka, a crate or a trunk still holds: {key, id}. null for anything else.
  E.lootOf = function (G, e) {
    if (e.type === 'chest') return { key: chestLoot(G.L.def, e.tx, e.ty), id: 'c' + e.tx + '.' + e.ty };
    return E.BREAKABLE[e.type] ? { key: e.loot, id: e.lootId } : null;
  };
  function hurt(G, e, dmg, dirx, hx, hy) {
    var F = E.FX, gain; if (hx == null) { hx = e.x; hy = e.y - e.h / 2; }
    if (e.type === 'chest') { openChest(G, e, dirx || 1); return; }
    if (e.type === 'smogcloud') {
      e.soak = (e.soak || 0) + 1; e.dryT = SMOG.DRY; e.flash = 6;
      G.fx.push({ k: 'puff', x: e.x, y: e.y - 12, t: 0 }); F.drops(G, hx, hy, -dirx, 6); F.smog(G, e.x, e.y - 12, 5, 10);
      if (e.soak >= SMOG.SOAK) {                    // the third squirt: it drops to the floor and lies there
        var fy = floorBelow(G.L, e.x, e.y); e.restY = fy - e.y < 400 ? fy : e.y;
        e.soak = 0; e.dryT = 0; e.settled = SMOG.SETTLE; e.harmless = true; e.stun = 0; e.vx = 0; e.w = e.w0; e.h = e.h0;
        gain = E.addScore(G, SMOG.PTS); G.fx.push({ k: 'score', x: e.x, y: e.y - 30, t: 0, text: String(gain) }); F.stop(G, 4);
        ev(G, 'settle');
      } else {
        if (!E.solidPx(G.L, Math.floor(e.x + (dirx || 0) * 10), Math.floor(e.y - 12))) e.x += (dirx || 0) * 10;
        e.vx = (dirx || 0) * (SMOG.PUSH - 10) / 5; e.stun = SMOG.STUN;      // (a stunned flyer coasts: vx sums to five times itself)
        e.w = Math.round(e.w0 * SMOG.SIZE[e.soak]); e.h = Math.round(e.h0 * SMOG.SIZE[e.soak]);
        ev(G, 'absorb', { soak: e.soak, left: SMOG.SOAK - e.soak });
      }
      return;
    }
    if (e.boss) {
      if (!e.vuln) { G.fx.push({ k: 'splash', x: e.x - (dirx || 0) * e.w / 3, y: e.y - e.h / 2, t: 0 }); F.drops(G, hx, hy, -dirx, 4); ev(G, 'absorb', { boss: true }); return; }
      var dd = e.state === 'stuck' ? dmg * ((E.MACHHAR && E.MACHHAR.SOAK) || 1) : dmg;      // stuck in the floor: the moment to soak him, and it counts double
      if (dd > dmg) G.fx.push({ k: 'score', x: e.x, y: e.y - e.h - 8, t: 0, text: 'X2' });
      e.hp -= dd; e.flash = 6; F.drops(G, hx, hy, -dirx, 8); F.stop(G, 3); F.shake(G, 1.6);
      if (e.hp <= 0) { e.hp = 0; e.dying = true; e.st = 0; e.vuln = false; E.addScore(G, e.pts); F.stop(G, 30); F.shake(G, 9); G.flash = 6; ev(G, 'bossdown', { name: e.boss }); }
      else ev(G, 'hit');
      return;
    }
    if (e.type === 'bhootSpawner') {                // a haunted mirror cracks, and the third squirt breaks it: no more ghosts, and the one that is out fades
      e.hp -= dmg; e.flash = 8; F.drops(G, hx, hy, -dirx, 6);
      if (e.hp <= 0) {
        e.left = 0; e.broken = true; gain = E.addScore(G, e.pts); F.stop(G, 4); F.shake(G, 2.5);
        F.debris(G, e.x, e.y - e.h / 2, 16, ['#b8c8ff', '#7a8ac8', '#ffffff', '#d8a838']);
        G.fx.push({ k: 'score', x: e.x, y: e.y - e.h, t: 0, text: String(gain) });
        if (e.ghost && !e.ghost.dead && e.ghost.state !== 'fade') { e.ghost.state = 'fade'; e.ghost.st = 0; e.ghost.harmless = true; }
        ev(G, 'mirror', { broken: true });
      } else ev(G, 'mirror', { left: e.hp });
      return;
    }
    if (e.type === 'tub') {                          // standing water squirted out: nothing can hatch in it now
      e.flushed = true; e.flash = 8; e.tipT = 0; gain = E.addScore(G, e.pts); F.drops(G, hx, hy, dirx, 16); F.stop(G, 2); if (G.stats) G.stats.flushed++;
      G.fx.push({ k: 'splash', x: e.x, y: e.y - 6, t: 0 }); G.fx.push({ k: 'score', x: e.x, y: e.y - 26, t: 0, text: String(gain) });
      ev(G, 'flush', { left: G.enemies.filter(function (q) { return q.type === 'tub' && !q.flushed; }).length });
      return;
    }
    e.hp -= dmg; e.flash = 6;
    if (E.BREAKABLE[e.type]) {
      F.drops(G, hx, hy, -dirx, 6); e.wob = 12;
      if (e.hp <= 0) {
        e.dead = true; E.addScore(G, e.pts); F.stop(G, 3); F.shake(G, 2);
        F.debris(G, e.x, e.y - e.h / 2, 14, e.type === 'pot' ? ['#b5562e', '#8a3a1e', '#e08a5a', '#f2e8d8'] : ['#c8a06a', '#a07a48', '#e8d0a0', '#3a3a3a']);
        F.dust(G, e.x, e.y, 0, 5, e.type === 'pot' ? '#c89a7a' : '#d8c8a8');
        G.L.items.push(lootItem(G, e.x - 16, e.y - 32, e.loot, POT_PTS[e.loot], e.lootId));
        ev(G, 'shatter', { what: e.type });
      } else ev(G, 'hit');
      return;
    }
    if (e.hp <= 0) {
      e.dead = true; gain = E.addScore(G, e.pts);
      F.drops(G, hx, hy, dirx, 14); F.corpse(G, e, dirx); F.stop(G, 5); F.shake(G, 3);
      G.fx.push({ k: 'score', x: e.x, y: e.y - e.h, t: 0, text: String(gain) });
      ev(G, 'kill', { what: e.type, mirror: !!(e.mirror && !e.mirror.broken && e.mirror.left > 0) });      // mirror: this ghost's mirror can still send another
      if (e.type === 'mini') { var dv = G.dave; if (dv.ammo < dv.cap) { dv.ammo++; dv.refillPop = 12; } ev(G, 'bead'); }      // a squirted mosquito bursts into a drop for the tank
      var cure = e.type === 'zombie' || e.type === 'chappal';
      if (G.stats) { G.stats.kills++; if (cure) G.stats.cured++; }
      if (cure) josh(G, JOSH.CURE);                 // a cure feeds the josh (the old combo for quick kills is gone)
    } else {
      e.stun = e.type === 'bandar' ? 8 : 12; e.vx = (dirx || 0) * 2.6; e.wet = 150;
      F.drops(G, hx, hy, -dirx, 8); F.stop(G, 2); F.shake(G, 1.2);
      ev(G, 'hit');
    }
  }

  function updateDave(G, I) {
    var d = G.dave, L = G.L;
    if (d.inv > 0) d.inv--;
    if (d.hurtT > 0) d.hurtT--;
    if (d.state === 'dead') {
      d.deadT--; d.vy = Math.min(d.vy + 0.35, 7); d.y += d.vy; d.x += d.vx;
      if (d.deadT <= 0) ev(G, 'dead');
      return;
    }
    if (d.state === 'door') {
      d.doorT--;
      if (d.doorT === 18 && d.doorTo) { d.x = d.doorTo.x; d.y = d.doorTo.y; G.respawn = { x: d.x, y: d.y }; d.inv = Math.max(d.inv, 60); E.snapCam(G); ev(G, 'doorout'); }
      if (d.doorT <= 0) { d.state = 'play'; d.doorTo = null; d.doorFrom = null; }
      return;
    }
    if (d.state === 'exit') {             // victory fountain, confetti, then in through the door
      d.exitT++; d.vx = 0;
      var F = E.FX;
      if (d.exitT < 50 && d.exitT % 2 === 0) F.part(G, { k: 'drop', x: d.x + d.face * 8, y: d.y - 64, vx: (Math.random() - 0.5) * 2.4, vy: -4 - Math.random() * 2.5, g: 0.2, life: 40, c: Math.random() < 0.5 ? '#e8f8ff' : '#5ac8ff', s: 2 });
      if (d.exitT === 8 || d.exitT === 24 || d.exitT === 40) F.confetti(G, d.x, d.y - 70, 22);
      if (d.exitT >= 50) d.x += (d.exitDoor.x - d.x) * 0.15;
      if (d.exitT === 76) ev(G, 'exit');
      return;
    }
    var moveIn = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    var busy = d.fireCd > K.FIRE_CD - 9;          // brief lock right after the shot
    if (busy || d.hurtT > 8) moveIn = 0;          // and for the first moment of a flinch
    if (moveIn) d.face = moveIn;
    // horizontal acceleration
    var target = moveIn * K.RUN, a;
    if (d.onGround) a = moveIn === 0 ? K.DEC : (Math.sign(d.vx) !== moveIn && Math.abs(d.vx) > 0.2 ? K.TURN : K.ACC);
    else a = K.AIR;
    if (d.vx < target) d.vx = Math.min(target, d.vx + a); else if (d.vx > target) d.vx = Math.max(target, d.vx - a);
    // aim
    d.aim = I.up ? -1 : (I.down ? 1 : 0);
    // a shortcut door opens once Dave has been to its upper end
    for (var qi = 0; qi < L.doors.length; qi++) {
      var sd = L.doors[qi];
      if (sd.shut && d.onGround && Math.abs(d.y - sd.key.y) < 6 && Math.abs(d.x - sd.key.x) < 72) { sd.shut = false; ev(G, 'dooropen', { id: sd.id }); }
    }
    // doors: press up at a door
    if (I.upPress && d.onGround) {
      var door = doorAt(G);
      if (door) {
        if (door.shut) ev(G, 'shut', { id: door.id });
        else if (door.exit && door.locked) ev(G, 'locked');
        else if (door.exit) { d.state = 'exit'; d.exitT = 0; d.exitDoor = door; d.vx = 0; d.inv = 999; ev(G, 'exitstart'); return; }
        else if (door.pair) { d.state = 'door'; d.doorT = 36; d.doorTo = door.pair; d.doorFrom = door; d.vx = 0; ev(G, 'doorin'); return; }
      }
    }
    // boards over a stairwell: holding DOWN for HATCH_HOLD frames lets him through them and onto the stairs
    d.downT = I.down && d.onGround ? (d.downT || 0) + 1 : 0;
    if (d.downT >= K.HATCH_HOLD && onHatch(L, d)) d.drop = Math.max(d.drop, 3);
    // jump: buffer + coyote time + variable height
    d.buf = I.jumpPress ? K.BUFFER : Math.max(0, d.buf - 1);
    d.coyote = d.onGround ? K.COYOTE : Math.max(0, d.coyote - 1);
    if (d.buf > 0 && I.down && d.onGround && onewayAt(L, Math.round(d.x - d.w / 2), d.w, Math.round(d.y)) && !boxSolid(L, d.x - d.w / 2, d.y, d.w, 1)) {
      d.drop = 10; d.buf = 0; d.onGround = false; d.coyote = 0;
    } else if (d.buf > 0 && d.coyote > 0 && !busy) {
      d.vy = -K.JUMP_V - Math.min(0.6, Math.abs(d.vx) * 0.15); d.jumping = true; d.hold = 0; d.buf = 0; d.coyote = 0; d.onGround = false; d.jumpT = 0;
      G.fx.push({ k: 'kick', x: d.x, y: d.y, t: 0, s: 0.7 });
      ev(G, 'jump');
    }
    var grav = d.vy > 0 ? K.G_FALL : K.G;
    if (d.jumping && d.vy < 0) {
      if ((I.jump || d.hold < 6) && d.hold < K.HOLD_MAX) { grav = K.G_HOLD; d.hold++; }
      else if (!I.jump && d.vy < -K.CUT_V) d.vy = -K.CUT_V;
    }
    if (!d.onGround && I.jump && Math.abs(d.vy) < 1.1 && d.hold > 0) grav = K.G_APEX;   // a little hang at the top of a held jump
    if (d.vy >= 0) d.jumping = false;
    // fire: hold to keep squirting. Once the tank runs dry, holding FIRE pumps instead; a fresh press squirts again.
    if (!I.fire) d.dry = false;
    if (d.fireCd > 0) d.fireCd--;
    if ((I.firePress || (I.fire && !d.dry)) && d.fireCd === 0) {
      if (d.ammo > 0) {
        d.fireCd = K.FIRE_CD; d.refillT = 0;
        if (!shoot(G)) { d.ammo--; if (d.ammo === 2) ev(G, 'low'); if (d.ammo === 0) { d.dry = true; ev(G, 'dry'); } }
      }
      else { if (I.firePress) { ev(G, 'empty'); d.emptyT = 999; } d.dry = true; }
    }
    // refill (DD2's reload): stand still and Dave pumps. Aiming, holding JUMP or tapping FIRE on an empty tank do not
    // interrupt it; walking, being in the air and squirting do.
    var anyIn = I.left || I.right || I.up || I.down || I.jump || I.fire;
    var planted = d.onGround && moveIn === 0 && Math.abs(d.vx) < 0.6, still = planted && d.fireCd === 0;
    if (still && d.ammo < d.cap) {
      d.refillT++;
      if (d.refillT >= K.REFILL_WAIT && (d.refillT - K.REFILL_WAIT) % K.REFILL_EACH === 0) {
        d.ammo++; d.refillPop = 12; if (d.ammo === d.cap) d.fullT = 40;
        ev(G, 'refill', { n: d.ammo, full: d.ammo === d.cap });
      }
    } else d.refillT = 0;
    if (!still && d.ammo < d.cap) {
      if (++d.trickleT >= K.TRICKLE) { d.trickleT = 0; d.ammo++; d.refillPop = 12; if (d.ammo === d.cap) d.fullT = 40; ev(G, 'refill', { n: d.ammo, full: d.ammo === d.cap, trickle: true }); }
    } else if (d.ammo >= d.cap) d.trickleT = 0;
    if (d.ammo === 0 && !planted) d.emptyT++; else d.emptyT = 0;             // how long he has carried an empty tank about
    if (d.fullT > 0) d.fullT--;
    // animation bookkeeping
    d.skid = d.onGround && moveIn !== 0 && Math.sign(d.vx) === -moveIn && Math.abs(d.vx) > 1.2;
    if (!anyIn && d.onGround && Math.abs(d.vx) < 0.1 && d.fireCd === 0) d.calm++; else d.calm = 0;
    if (d.refillPop > 0) d.refillPop--;
    // physics
    var wasGround = d.onGround, prevVy = d.vy, pa = d.anim;
    moveBody(L, d, { step: true, grav: grav });
    if (!d.onGround) d.jumpT++;
    if (d.onGround && !wasGround && prevVy > 3) { d.landT = 8; G.fx.push({ k: 'kick', x: d.x, y: d.y, t: 0, s: Math.min(1.3, prevVy / 6) }); E.FX.dust(G, d.x, d.y, 0, prevVy > 6 ? 6 : 3); if (prevVy > 7) E.FX.shake(G, 1.5); ev(G, 'land'); }
    if (d.landT > 0) d.landT--;
    d.anim += d.onGround ? Math.abs(d.vx) / 7 : 0;
    if (d.onGround && Math.abs(d.vx) > 2 && Math.floor(d.anim) !== Math.floor(pa) && Math.floor(d.anim) % 4 === 0) E.FX.dust(G, d.x - d.face * 6, d.y, -d.face, 1);
    if (d.skid && G.tick % 3 === 0) E.FX.dust(G, d.x + Math.sign(d.vx) * 8, d.y, Math.sign(d.vx), 1);
    if (d.y > L.h * TS + 80) killDave(G, 'fall');
    // pickups
    var b = daveBox(d);
    L.items.forEach(function (it) {
      if (it.taken) return;
      if (overlap(b[0], b[1], b[2], b[3], it.x + 2, it.y + 2, 28, 28)) {        // 4 px more reach on every side than the drawn pickup
        it.taken = true;
        G.fx.push({ k: 'sparkle', x: it.x + 16, y: it.y + 16, t: 0 });
        // the bundle dropped by the life before: its tokens go back in the purse. The postcard: straight into the album.
        if (it.key === 'potli') { G.purse = G.purse.concat(it.ids); ev(G, 'potli', { n: it.ids.length }); return; }
        if (it.key === 'card') { G.gotCard = true; ev(G, 'card'); return; }
        // a pickup is paid at the josh multiplier it was taken at, and then raises the josh
        var gain = E.addScore(G, it.pts, E.joshX(G)); if (it.orig && G.stats) G.stats.got++;
        G.flyers.push({ key: it.key, sx: it.x + 4 - G.cam.x, sy: it.y + 4 - G.cam.y + 24, t: 0 });
        G.fx.push({ k: 'score', x: it.x + 16, y: it.y, t: 0, text: String(gain) });
        if (it.key === 'kulhad') { G.gotKulhad = true; ev(G, 'kulhad', { pts: gain }); }
        else if (it.key === 'token') { var fresh = !!it.id && !it.ghost; if (fresh) G.purse.push(it.id); ev(G, 'pickup', { what: it.key, fresh: fresh }); }      // a token not banked before goes in the purse
        else ev(G, 'pickup', { what: it.key });
        josh(G, JOSH.PICK);
      }
    });
    // props
    L.props.forEach(function (pr) {
      var dx = Math.abs(pr.x - d.x), dy = Math.abs(pr.y - d.y);
      // A checkpoint counts when he walks through it, and when he jumps over it: in the air above it, within a jump's
      // height, with nothing but air between his feet and the floor it stands on. (Found by the scripted player in
      // pass 7: it hopped clean over the kulfi cart before the last boss and was sent back to the start of the level.)
      var over = pr.cp && !pr.active && dx < 28 && !d.onGround && pr.y - d.y >= 12 && pr.y - d.y < K.CP_OVER && floorBelow(L, d.x, d.y) === pr.y;
      if (pr.cp && !pr.active && dx < 28 && (dy < 12 || over)) {
        pr.active = true; G.respawn = { x: pr.x, y: pr.y }; d.ammo = d.cap; d.hp = G.hits || 1;      // a full tank, and every hit back
        pr.cool = K.WATER_COOL; d.trickleT = 0;
        if (pr.name === 'diya') { L.lights.push({ x: pr.x, y: pr.y - 8, c: [255, 190, 90], r: 46, fl: 1 }); E.FX.sparks(G, pr.x, pr.y - 12, 12, ['#fff0a0', '#ffb030', '#ffffff']); }
        else E.FX.sparks(G, pr.x, pr.y - 40, 16, ['#ffffff', '#9fe0b0', '#ffd23f']);
        ev(G, 'checkpoint', { name: E.CHECKPOINT[pr.name], what: pr.name });
      }
      // water points: a full tank at a touch, then a wait while the bucket fills again
      if (E.WATER[pr.name]) {
        if (pr.cool > 0) pr.cool--;
        else if (dx < 26 && dy < 40 && d.ammo < d.cap && (!pr.cp || pr.active)) {
          d.ammo = d.cap; d.dry = false; d.fullT = 40; d.refillPop = 12; d.trickleT = 0; pr.cool = K.WATER_COOL;
          E.FX.drops(G, pr.x, pr.y - 26, 0, 10); ev(G, 'water', { what: pr.name });
        }
      }
      if (pr.name === 'pigeons' && !pr.gone && dx < 96 && dy < 90) {
        pr.gone = true; var away = d.x < pr.x ? 1 : -1;
        for (var q = 0; q < 4; q++) E.FX.part(G, { k: 'bird', x: pr.x - 10 + q * 7, y: pr.y - 6, vx: away * (1.4 + Math.random() * 1.6), vy: -1.6 - Math.random() * 1.2, g: -0.015, life: 110, ph: Math.random() * 6 });
        ev(G, 'flutter');
      }
      if (pr.name === 'cow' && !pr.mooed && dx < 70 && dy < 40) { pr.mooed = true; ev(G, 'moo'); }
    });
    // hazards
    var x0 = Math.floor(b[0] / TS), x1 = Math.floor((b[0] + b[2] - 1) / TS), y0 = Math.floor(b[1] / TS), y1 = Math.floor((b[1] + b[3] - 1) / TS), inHaz = false;
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
      var t = tileAt(L, tx, ty); if (!t || kind(t) !== 'hazard') continue;
      var hr = D.T2.def[t].hit || [0, 0, 32, 32];
      if (overlap(b[0] + 3, b[1] + 6, b[2] - 6, b[3] - 8, tx * TS + hr[0], ty * TS + hr[1], hr[2], hr[3])) {
        inHaz = true;
        // still protected by a hit he has just taken: back to the last safe ground, at no further cost
        if (d.inv > 0 && d.safe && d.state === 'play') { d.x = d.safe.x; d.y = d.safe.y; d.vx = 0; d.vy = 0; d.onGround = true; ev(G, 'saved'); }
        else killDave(G, t);
      }
    }
    // the last ground he stood on clear of any hazard: where a hazard sends him back to
    if (d.state === 'play' && d.onGround && !inHaz && !d.hurtT) d.safe = { x: d.x, y: d.y };
  }

  // ---------- enemies ----------
  // A clear line between two points. Solid tiles and stairs block it, and so do the boards over a stairwell (nobody
  // sees through a floor); other one-way platforms do not.
  function opaquePx(L, px, py) {
    if (E.solidPx(L, px, py)) return true;
    var ty = Math.floor(py / TS), t = tileAt(L, Math.floor(px / TS), ty);
    return !!t && !!D.T2.def[t].hatch && py - ty * TS < 8;
  }
  function clearLine(L, x0, y0, x1, y1) {
    var dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6);
    for (var i = 1; i < n; i++) if (opaquePx(L, Math.floor(x0 + dx * i / n), Math.floor(y0 + dy * i / n))) return false;
    return true;
  }
  E.clearLine = clearLine;
  // Is this enemy on screen (with a margin)? Nothing starts an attack from where the player cannot see it.
  function inView(G, e, pad) {
    var c = G.cam; pad = pad || 0;
    return e.x > c.x - pad && e.x < c.x + viewW(G) + pad && e.y > c.y - pad && e.y - e.h < c.y + viewH(G) + pad;
  }
  E.inView = inView;
  // Can this enemy see Dave? He is in range, and a clear line runs from its eyes to his chest or his head.
  function seesDave(G, e, range, dyMax) {
    var d = G.dave;
    if (G.calm > 0 || d.state !== 'play' || Math.abs(d.x - e.x) >= range || Math.abs((d.y - 26) - (e.y - e.h / 2)) >= dyMax) return false;
    var ey = e.y - e.h * 0.8;
    return clearLine(G.L, e.x, ey, d.x, d.y - 30) || clearLine(G.L, e.x, ey, d.x, d.y - 48);
  }
  E.seesDave = seesDave;
  // The first thing below (x, y) that a falling body would land on: solid ground, stairs or a one-way platform.
  function floorBelow(L, x, y) {
    var fy = Math.floor(y), px = Math.floor(x), t;
    for (; fy < L.h * TS; fy++) {
      if (E.solidPx(L, px, fy)) break;
      if (fy % TS === 0) { t = tileAt(L, Math.floor(px / TS), fy / TS); if (t && kind(t) === 'oneway') break; }
    }
    return fy;
  }
  // Is there floor one step ahead of it (a ledge otherwise)?
  function groundAhead(L, e) {
    var ax = e.x + e.face * (e.w / 2 + 4);
    return boxSolid(L, ax - 1, e.y, 2, 1) || onewayAt(L, Math.round(ax - 1), 2, Math.round(e.y)) || boxSolid(L, ax - 1, e.y + 1, 2, K.STEP);
  }
  // Would one step ahead take it from level floor onto a staircase or a slope? (Never true for something already on one.)
  function stairsAhead(L, e) {
    var tyF = Math.floor((e.y + 1) / TS), tyB = Math.floor((e.y - 2) / TS), under = tileAt(L, Math.floor(e.x / TS), tyF);
    if (!under || kind(under) !== 'solid') return false;
    var tx = Math.floor((e.x + e.face * (e.w / 2 + 4)) / TS), a = tileAt(L, tx, tyB), b = tileAt(L, tx, tyF);
    return (!!a && kind(a) === 'stairs') || (!!b && kind(b) === 'stairs');
  }
  // Would one step ahead take it onto the boards over a stairwell? (Never true for something already on them.)
  function hatchAhead(L, e) {
    var ty = Math.floor((e.y + 1) / TS), under = tileAt(L, Math.floor(e.x / TS), ty);
    if (under && D.T2.def[under].hatch) return false;
    var t = tileAt(L, Math.floor((e.x + e.face * (e.w / 2 + 4)) / TS), ty);
    return !!t && !!D.T2.def[t].hatch;
  }
  // Walk in the direction it faces, turning round at walls and ledges. With keepFloor it also turns at staircases and at
  // the boards over a stairwell, so it never leaves the stretch of floor it is on. One that is chasing Dave and can see him waits at the obstacle instead (e.held).
  function walker(G, e, speed, chase, keepFloor) {
    var L = G.L, d = G.dave, sees = !!chase && seesDave(G, e, 340, 60);
    if (sees) e.face = d.x < e.x ? -1 : 1;
    var stop = function () { return e.onGround && (!groundAhead(L, e) || (!!keepFloor && (stairsAhead(L, e) || hatchAhead(L, e)))); }, edge = stop();
    if (edge && !sees) { e.face = -e.face; e.vx = 0; edge = stop(); if (edge) e.face = -e.face; }      // turn round; with nowhere to go either way, stand
    e.vx += ((edge ? 0 : e.face * speed) - e.vx) * 0.25;
    moveBody(L, e, { step: true });
    if (e.hitWall) { if (sees) e.blockT = 10; else e.face = -e.face; }
    else if (e.blockT > 0) e.blockT--;
    e.held = edge || e.blockT > 0;
  }
  // Walk in the direction it faces, stopping at walls and ledges instead of turning.
  function creep(G, e, speed) {
    var L = G.L, go = e.onGround && groundAhead(L, e) ? speed : 0;
    e.vx += (e.face * go - e.vx) * 0.25;
    moveBody(L, e, { step: true });
    return go > 0 && !e.hitWall;
  }
  function updateEnemy(G, e) {
    var d = G.dave, L = G.L;
    e.t++; if (e.flash > 0) e.flash--;
    if (e.wet > 0) { e.wet--; if (e.wet % 9 === 0) E.FX.part(G, { k: 'drop', x: e.x + (Math.random() - 0.5) * e.w * 0.7, y: e.y - Math.random() * e.h * 0.8, vx: 0, vy: 0.4, g: 0.2, life: 30, c: '#9ad8ff', s: 1 }); }
    var stunned = false;
    if (e.stun > 0 && !e.boss) {
      e.stun--; stunned = true;
      var flyer = e.type === 'bhoot' || e.type === 'chamgadad' || e.type === 'mini' || e.type === 'smogcloud';
      if (e.type === 'bandar') { e.lostT = 0; if (e.state === 'crouch') e.st = 0; else if (e.state === 'walk' || e.state === 'alert') { e.state = 'chase'; e.st = 0; } }
      if (e.type === 'makdi' && (e.state === 'hang' || e.state === 'tell' || e.state === 'climb')) { }
      else if (flyer) { if (e.type === 'smogcloud' && E.solidPx(L, Math.floor(e.x + e.vx), Math.floor(e.y - 12))) e.vx = 0; e.x += e.vx; e.vx *= 0.8; }      // (a pushed cloud stops at a wall)
      else { e.vx *= 0.82; moveBody(L, e, { step: true }); }
    }
    if (!stunned) switch (e.type) {
      case 'zombie':
        if (e.state === 'doze') {                     // asleep on its feet: it wakes when Dave comes close in plain sight, or when squirted
          e.vx = 0; moveBody(L, e, { step: true });
          if (e.hp < 2 || seesDave(G, e, e.sight, 60)) { e.state = 'walk'; e.cool = 45; e.face = d.x < e.x ? -1 : 1; ev(G, 'wake'); }
        } else if (e.state === 'punch') {
          e.st++; e.vx *= 0.7; moveBody(L, e, { step: true });
          if (e.st >= PUNCH.WIND && e.st < PUNCH.WIND + PUNCH.HIT && d.state === 'play') {
            var hx = e.face > 0 ? e.x + 6 : e.x - 34;
            var db = daveBox(d); if (overlap(hx, e.y - 44, 28, 24, db[0], db[1], db[2], db[3])) killDave(G, 'punch', e.x);
          }
          if (e.st > PUNCH.END) { e.state = 'walk'; e.cool = 40; }
        } else {
          walker(G, e, 0.55, true, true);
          if (e.cool > 0) e.cool--;
          if (!e.cool && d.state === 'play' && Math.abs(d.x - e.x) < 40 && Math.abs(d.y - e.y) < 40 && Math.sign(d.x - e.x) === e.face && clearLine(L, e.x, e.y - 34, d.x, d.y - 30)) { e.state = 'punch'; e.st = 0; e.held = false; G.events.push({ type: 'groan' }); }
        }
        break;
      case 'chappal':
        if (e.state === 'throw') {
          e.st++; e.vx *= 0.7; moveBody(L, e, { step: true });
          if (e.st === 16) { G.shots.push({ k: 'chappal', x: e.x + e.face * 14, y: e.y - 40, vx: e.face * 3.4, vy: -1.6, t: 0 }); G.events.push({ type: 'throw' }); }
          if (e.st > 30) { e.state = 'walk'; e.cool = 100 + Math.floor(Math.random() * 40); }
        } else {
          walker(G, e, 0.45, true, true);
          if (e.cool > 0) e.cool--;
          if (!e.cool && inView(G, e) && seesDave(G, e, 420, 70) && Math.sign(d.x - e.x) === e.face) { e.state = 'throw'; e.st = 0; e.held = false; }
        }
        break;
      case 'bandar':          // monkey: paces its floor; alerts, runs at Dave, crouches, pounces, rests
        var MK = MONKEY, saw = seesDave(G, e, MK.SEE_X, MK.SEE_Y);
        e.lostT = saw ? 0 : (e.lostT || 0) + 1;
        if (e.cool > 0) e.cool--;
        if (e.state === 'alert') {                    // stops and screeches first
          e.st++; e.face = d.x < e.x ? -1 : 1; e.vx *= 0.8; moveBody(L, e, { step: true });
          if (e.st >= MK.ALERT) { e.state = 'chase'; e.st = 0; }
        } else if (e.state === 'crouch') {            // the wind-up: it sits back on its haunches, then leaps at where Dave is
          e.st++; e.face = d.x < e.x ? -1 : 1; e.vx *= 0.6; moveBody(L, e, { step: true });
          if (e.st >= MK.CROUCH && e.onGround) {
            e.state = 'leap'; e.st = 0; e.vy = -MK.LEAP_VY; e.onGround = false;
            e.vx = Math.max(-MK.LEAP_VX, Math.min(MK.LEAP_VX, (d.x - e.x) / MK.LEAP_T));
            E.FX.dust(G, e.x, e.y, -e.face, 3); ev(G, 'leap');
          }
        } else if (e.state === 'leap') {
          e.st++; moveBody(L, e, { step: true });
          if (e.onGround || e.st > 240) { e.state = 'rest'; e.st = 0; E.FX.dust(G, e.x, e.y, 0, 3); }
        } else if (e.state === 'rest') {              // a beat after landing
          e.st++; e.vx *= 0.7; moveBody(L, e, { step: true });
          if (e.st >= MK.REST) { e.state = 'chase'; e.st = 0; e.cool = MK.COOL; }
        } else if (e.state === 'chase') {
          e.st++;
          if (e.lostT > MK.FORGET) { e.state = 'walk'; e.st = 0; walker(G, e, MK.WALK, false, true); break; }
          e.face = d.x < e.x ? -1 : 1;
          var mdx = Math.abs(d.x - e.x), mdy = Math.abs(d.y - e.y);
          if (saw && e.onGround && !e.cool && mdx < MK.POUNCE && mdy < MK.REACH && inView(G, e)) { e.state = 'crouch'; e.st = 0; ev(G, 'chatter'); moveBody(L, e, { step: true }); break; }
          // it runs at him only while he is on its floor, and never off a ledge; otherwise it waits, hopping on the spot
          var run = saw && mdy < MK.SAME && mdx > 12 && e.onGround && groundAhead(L, e);
          e.vx += ((run ? e.face * MK.RUN : 0) - e.vx) * (e.onGround ? 0.12 : 0.02);
          if (e.onGround && !run && saw && e.st % 50 === 25) { e.vy = -3.6; e.onGround = false; }
          moveBody(L, e, { step: true });
          if (e.hitWall && e.onGround && saw && mdy < MK.SAME) { e.vy = -7.2; e.onGround = false; e.vx = e.face * 1.6; }     // hops an obstacle on its own floor
        } else {                                      // pacing
          if (saw && inView(G, e)) { e.state = 'alert'; e.st = 0; ev(G, 'screech'); moveBody(L, e, { step: true }); break; }
          if (e.t % 120 === 0) e.face = -e.face;
          walker(G, e, MK.WALK, false, true);
        }
        break;
      case 'bhootSpawner':
        if (e.cool > 0) e.cool--;
        if ((!e.ghost || e.ghost.dead) && e.left > 0 && !e.cool && Math.abs(d.x - e.x) < 380 && Math.abs(d.y - e.y) < 240 && d.state === 'play' && inView(G, e) && clearLine(L, e.x, e.y - 16, d.x, d.y - 30)) {
          e.ghost = { type: 'bhoot', x: e.x, y: e.y, w: 26, h: 30, hp: 1, pts: 150, vx: 0, vy: 0, face: d.x < e.x ? -1 : 1, t: 0, state: 'blink', flash: 0, home: { x: e.x, y: e.y }, mirror: e };
          G.enemies.push(e.ghost); e.left--; e.cool = 300; ev(G, 'bhoot');
        }
        break;
      case 'bhoot':
        if (e.state === 'blink') { if (e.t > 55) e.state = 'fly'; break; }
        if (e.state === 'fade') {                     // too far from its mirror: it thins out and is gone
          e.st++; e.y -= 0.4;
          if (e.st >= BHOOT.FADE) { e.dead = true; if (e.mirror && !e.mirror.broken) { e.mirror.left++; e.mirror.cool = 240; } }
          break;
        }
        if (e.home && Math.sqrt((e.x - e.home.x) * (e.x - e.home.x) + (e.y - e.home.y) * (e.y - e.home.y)) > BHOOT.LEASH) { e.state = 'fade'; e.st = 0; e.harmless = true; break; }
        var tx = d.x - e.x, ty = (d.y - 30) - (e.y - 15), dl = Math.sqrt(tx * tx + ty * ty) || 1;
        e.vx += (tx / dl * 1.05 - e.vx) * 0.04; e.vy += (ty / dl * 1.05 - e.vy) * 0.04;
        e.x += e.vx; e.y += e.vy + Math.sin(e.t / 9) * 0.3; e.face = e.vx < 0 ? -1 : 1;
        break;
      case 'makdi':           // ceiling spider: warns, lowers, drops straight down, hunts near its thread, climbs back
        var SP = SPIDER;
        if (e.state === 'hang') {
          if (e.cool > 0) e.cool--;
          e.y = e.hangY + Math.sin(e.t / 15) * 2;
          if (!e.cool && d.state === 'play' && Math.abs(d.x - e.x) < SP.NEAR && d.y > e.y + 20 && d.y - e.y < SP.DEEP && clearLine(L, e.x, e.y + 2, d.x, d.y - 46)) { e.state = 'tell'; e.st = 0; ev(G, 'hiss'); }
        } else if (e.state === 'tell') {              // the warning
          e.st++; e.y = e.hangY + Math.min(1, e.st / (SP.TELL * 0.6)) * SP.LOWER;
          if (e.st >= SP.TELL) { e.state = 'drop'; e.vx = 0; e.vy = 0; e.onGround = false; }
        } else if (e.state === 'drop') {
          moveBody(L, e, { grav: 0.6, maxFall: 9 });
          if (e.onGround) { e.state = 'land'; e.st = 0; E.FX.dust(G, e.x, e.y, 0, 3); ev(G, 'land'); }
        } else if (e.state === 'land') {              // a beat on the floor before it moves
          e.st++; e.vx = 0; moveBody(L, e, {});
          if (e.st >= SP.LAND) { e.state = 'crawl'; e.st = 0; e.lostT = 0; e.face = d.x < e.x ? -1 : 1; }
        } else if (e.state === 'crawl') {             // hunts while it can see him, near its thread, and not for long
          e.st++;
          var sees = seesDave(G, e, 260, 60);
          e.lostT = sees ? 0 : e.lostT + 1;
          if (sees) e.face = d.x < e.x ? -1 : 1;
          var out = (e.x - e.home.x) * e.face >= SP.LEASH;                     // at the end of its leash, heading away
          if (e.st > SP.HUNT || e.lostT > SP.LOST) { e.state = 'home'; e.st = 0; }
          creep(G, e, sees && !out ? SP.SPEED : 0);
        } else if (e.state === 'home') {              // walks back under its thread
          e.st++;
          var hx = e.home.x - e.x;
          if (Math.abs(hx) < 2 || e.st > 420) {       // (if something is in the way for 7 s it climbs from where it stands)
            if (Math.abs(hx) >= 2) { var cy = Math.floor(e.y - e.h - 1); while (cy > 0 && !E.solidPx(L, Math.floor(e.x), cy)) cy--; e.home.x = e.x; e.hangY = cy + 19; e.floorY = Math.round(e.y); }
            else e.x = e.home.x;
            e.state = 'climb'; e.vx = 0; e.vy = 0; e.onGround = false;
          } else { e.face = hx < 0 ? -1 : 1; creep(G, e, SP.SPEED); }
        } else {                                      // climb
          e.y -= SP.CLIMB;
          if (e.y <= e.hangY) { e.y = e.hangY; e.state = 'hang'; e.cool = SP.REST; }
        }
        break;
      case 'jhaag':
        walker(G, e, 1.0, !!e.wave);                  // (those that come out of the water in a wave make for Dave)
        if (e.onGround && e.t % 100 === 0) { e.vy = -5; e.onGround = false; }
        break;
      case 'smogcloud':
        if (e.settled > 0) {                          // a puddle on the floor: harmless until it dries out
          if (e.y < e.restY) e.y = Math.min(e.restY, e.y + 5);
          if (--e.settled === 0) { e.rise = SMOG.RISE; ev(G, 'smogup'); }
          break;
        }
        if (e.rise > 0) {                             // it gathers itself and lifts off the floor before it can hurt again
          if (!E.solidPx(L, Math.floor(e.x), Math.floor(e.y - e.h0 - 1))) e.y -= 0.5;
          if (--e.rise === 0) e.harmless = false;
          break;
        }
        if (e.dryT > 0 && --e.dryT === 0 && e.soak > 0) { e.soak--; e.dryT = e.soak > 0 ? SMOG.DRY : 0; e.w = Math.round(e.w0 * SMOG.SIZE[e.soak]); e.h = Math.round(e.h0 * SMOG.SIZE[e.soak]); }
        var sx = d.x - e.x, sy = (d.y - 30) - (e.y - 12), sl = Math.sqrt(sx * sx + sy * sy) || 1, mvx = 0, mvy = 0;
        if (sl < SMOG.SEE && d.state === 'play' && !(G.calm > 0)) { mvx = sx / sl * SMOG.SPEED; mvy = sy / sl * SMOG.SPEED; e.face = sx < 0 ? -1 : 1; }
        else { var bx0 = e.home.x - e.x, by0 = e.home.y - e.y, bl0 = Math.sqrt(bx0 * bx0 + by0 * by0); if (bl0 > 2) { mvx = bx0 / bl0 * SMOG.SPEED * 0.6; mvy = by0 / bl0 * SMOG.SPEED * 0.6; } }
        // a sound for it closing in, once each time it does. Nothing in play depends on this: it sets a flag and raises an event.
        if (sl < SMOG.NEAR) { if (!e.near && d.state === 'play') { e.near = true; ev(G, 'smognear'); } } else if (sl > SMOG.NEAR + 90) e.near = false;
        // open air only, and never further than its leash from home: a move that would break either rule is not made
        var inWall = function (px, py) { px = Math.floor(px); py = Math.floor(py); return E.solidPx(L, px - 11, py - 12) || E.solidPx(L, px + 11, py - 12) || E.solidPx(L, px, py - 21) || E.solidPx(L, px, py - 3); };
        var okAt = function (nx, ny) {
          if (inWall(nx, ny) && !inWall(e.x, e.y)) return false;
          var ox = nx - e.home.x, oy = ny - e.home.y, now = (e.x - e.home.x) * (e.x - e.home.x) + (e.y - e.home.y) * (e.y - e.home.y), then = ox * ox + oy * oy;
          return then <= SMOG.LEASH * SMOG.LEASH || then <= now;
        };
        if (okAt(e.x + mvx, e.y + mvy)) { e.x += mvx; e.y += mvy; }
        else if (mvx && okAt(e.x + mvx, e.y)) e.x += mvx;
        else if (mvy && okAt(e.x, e.y + mvy)) e.y += mvy;
        break;
      case 'chamgadad':   // bat: loops near its roost, swoops at Dave when he passes below
        if (e.cool > 0) e.cool--;
        if (e.state === 'fly') {
          e.x += ((e.home.x + Math.sin(e.t / 45) * 70) - e.x) * 0.06; e.y += ((e.home.y + Math.sin(e.t / 19) * 12) - e.y) * 0.08;
          e.face = Math.cos(e.t / 45) > 0 ? 1 : -1;
          if (!e.cool && d.state === 'play' && Math.abs(d.x - e.x) < 170 && d.y - 30 > e.y && d.y - 30 - e.y < 230 && inView(G, e) && clearLine(L, e.x, e.y, d.x, d.y - 30)) { e.state = 'tell'; e.st = 0; G.events.push({ type: 'squeak' }); }
        } else if (e.state === 'tell') {                // the warning: it hangs where it is, wings spread
          e.st++; e.face = d.x < e.x ? -1 : 1;
          if (e.st >= BAT.TELL) { e.state = 'swoop'; e.st = 0; e.tx = d.x; e.ty = d.y - 26; e.struck = false; }
        } else if (e.state === 'swoop') {
          e.st++; var bx = e.tx - e.x, by = e.ty - e.y, bl = Math.sqrt(bx * bx + by * by) || 1;
          e.x += bx / bl * BAT.SPEED; e.y += by / bl * BAT.SPEED; e.face = bx < 0 ? -1 : 1;
          if (bl < 6 || e.st > 70 || E.solidPx(L, Math.floor(e.x), Math.floor(e.y))) { e.state = 'back'; }
        } else {
          var hx = e.home.x - e.x, hy = e.home.y - e.y, hl = Math.sqrt(hx * hx + hy * hy) || 1;
          e.x += hx / hl * 1.6; e.y += hy / hl * 1.6; e.face = hx < 0 ? -1 : 1;
          if (hl < 4) { e.state = 'fly'; e.cool = e.struck ? BAT.COOL_HIT : BAT.COOL; e.struck = false; }
        }
        break;
      case 'pot': case 'crate':
        if (e.wob > 0) e.wob--;
        break;
      case 'tub':
        if (e.flushed && e.tipT < 12) e.tipT++;
        break;
      case 'chuha':       // rat: scurries fast, turns at walls and ledges, hops small steps
        walker(G, e, 2.1, e.t % 200 < 120);
        if (e.onGround && e.hitWall) { e.vy = -4; e.onGround = false; }
        break;
      default:
        if (E.UPD[e.type]) E.UPD[e.type](G, e);
    }
    // touching Dave
    if (!e.dead && !e.dying && !e.harmless && d.state === 'play' && e.type !== 'bhootSpawner' && !(e.type === 'bhoot' && e.state === 'blink')) {
      var db = daveBox(d);
      if (overlap(db[0] + 3, db[1] + 4, db[2] - 6, db[3] - 6, e.x - e.w / 2 + 3, e.y - e.h + 3, e.w - 6, e.h - 5)) { var hp0 = d.hp; killDave(G, e.type, e.x); if (d.hp < hp0 || d.state !== 'play') e.struck = true; }
    }
    if (e.y > L.h * TS + 200) e.dead = true;
  }

  // ---------- waves ----------
  // A level can mark a place (def.waves: zone in tiles, a kind of enemy, how many, how many at once, how often, and
  // the spot they come out of). The first time Dave stands there the wave starts. It pauses while a new life is being
  // left alone, and it ends, with a few points, once all of them have come and gone.
  var WAVE = E.WAVE = { WARN: 40, KEEP: 72 };
  function updateWaves(G) {
    var d = G.dave, L = G.L; if (!L.waves) return;
    L.waves.forEach(function (w) {
      if (w.state === 'wait') {
        if (d.state === 'play' && d.onGround && d.x >= w.x0 && d.x < w.x1 && d.y > w.y0 && d.y <= w.y1) { w.state = 'on'; w.t = -w.first; ev(G, 'wave', { n: w.n, kind: w.kind, name: w.name }); }
        return;
      }
      if (w.state !== 'on' || G.calm > 0 || d.state !== 'play') return;
      // They come only while Dave is there to meet them (the place, and two tiles to either side and three above).
      // If he leaves, the ones already out stay, and the rest wait for him.
      var here = d.x >= w.x0 - 64 && d.x < w.x1 + 64 && d.y > w.y0 - 96 && d.y <= w.y1;
      if (!here && w.due == null) return;
      w.t++;
      // Each lot is announced: the water bubbles at the spot for WARN frames first. And nothing comes out on top of
      // Dave: while he stands within KEEP of the spot it goes on bubbling and waits for him to move.
      if (w.sent < w.n && w.t >= 0 && w.due == null && w.t % w.every === 0) w.due = WAVE.WARN;
      if (w.due != null) {
        if (w.due % 5 === 0) { E.FX.drops(G, w.fx - w.dir * (6 + Math.random() * 14), w.fy - 2, 0, 2); G.fx.push({ k: 'puff', x: w.fx - w.dir * (4 + Math.random() * 16), y: w.fy - 4, t: 8 }); }
        if (w.due > 0) w.due--;
        else if (Math.abs(d.x - w.fx) > WAVE.KEEP || Math.abs(d.y - w.fy) > 70) {
          for (var k = 0; k < w.pair && w.sent < w.n; k++) {
            var e = spawn(G, { ch: w.kind, x: w.fx - k * 14, y: w.fy });
            e.wave = w; e.face = w.dir; e.vy = -4.6 - k * 1.2; e.vx = w.dir * (0.6 + k * 0.5); e.onGround = false; e.t = 1 + k * 37; e.cool = 30; w.sent++;
          }
          E.FX.drops(G, w.fx - w.dir * 14, w.fy - 6, w.dir, 12); G.fx.push({ k: 'splash', x: w.fx - w.dir * 14, y: w.fy - 4, t: 0 }); ev(G, 'splat'); w.due = null;
        }
      }
      if (w.sent >= w.n && !G.enemies.some(function (q) { return q.wave === w && !q.dead; })) { w.state = 'done'; ev(G, 'wavedone', { pts: E.addScore(G, w.pts), name: w.name }); }
    });
  }
  // ---------- projectiles, fx, camera ----------
  function updateShots(G) {
    var d = G.dave, L = G.L;
    G.shots = G.shots.filter(function (s) {
      s.t++; s.vy += (s.g == null ? 0.06 : s.g); s.x += s.vx; s.y += s.vy;
      if (E.solidPx(L, Math.floor(s.x), Math.floor(s.y)) || s.t > 220 || s.y > L.h * TS + 40) {
        if (s.k === 'patakha') { G.blasts.push({ x: s.x, y: s.y - 4, t: 0 }); G.events.push({ type: 'boom' }); }
        else G.fx.push({ k: s.k === 'dengue' ? 'goo' : 'dust', x: s.x, y: s.y, t: 0 });
        return false;
      }
      if (d.state === 'play') { var r = s.r || 5, db = daveBox(d); if (overlap(s.x - r, s.y - r, r * 2, r * 2, db[0] + 3, db[1] + 4, db[2] - 6, db[3] - 6)) { if (s.k === 'patakha') { G.blasts.push({ x: s.x, y: s.y, t: 0 }); G.events.push({ type: 'boom' }); } killDave(G, s.k || 'chappal', s.x - (s.vx > 0 ? 24 : -24)); return false; } }
      return true;
    });
    G.blasts = G.blasts.filter(function (b) {
      b.t++;
      if (b.t < 14 && d.state === 'play') { var db = daveBox(d), r = 18 + b.t * 1.4; if (overlap(b.x - r, b.y - r, r * 2, r * 2, db[0] + 4, db[1] + 6, db[2] - 8, db[3] - 8)) killDave(G, 'blast', b.x); }
      return b.t < 30;
    });
    G.hands = G.hands.filter(function (h) {
      h.t++;
      if (h.t > h.warn && h.t < h.warn + 50 && d.state === 'play') {
        var up = Math.min(1, (h.t - h.warn) / 8) * (h.t > h.warn + 40 ? (h.warn + 50 - h.t) / 10 : 1), hh = 70 * up, db = daveBox(d);
        if (hh > 10 && overlap(h.x - 16, h.y - hh, 32, hh, db[0] + 3, db[1] + 4, db[2] - 6, db[3] - 6)) killDave(G, 'hand', h.x);
      }
      return h.t < h.warn + 50;
    });
    G.jets = G.jets.filter(function (j) { j.t++; return j.t < 10; });
    G.fx = G.fx.filter(function (f) { f.t++; return f.t < (f.k === 'score' ? 40 : f.k === 'kick' ? 16 : f.k === 'big' ? 40 : 18); });
  }
  function updateCam(G) {
    var d = G.dave, c = G.cam;
    if (G.camLead == null) E.snapCam(G);
    if (d.state === 'dead') return;                                                 // the view holds where he fell
    // the lead follows the way he is actually going, or the way he is squirting, not every flick of the pad
    var way = Math.abs(d.vx) > 1 ? (d.vx > 0 ? 1 : -1) : (d.fireCd > 0 ? d.face : 0);
    if (way) G.camLead += Math.max(-CAM.LEAD_RATE, Math.min(CAM.LEAD_RATE, way * leadOf(G) - G.camLead));      // a steady swing, never a whip
    // the floor is where he last stood; in the air it only changes if he drops below it
    if (d.onGround || d.y > G.camFloor) G.camFloor = d.y;
    // a peek up or down while he stands and holds aim
    var still = d.state === 'play' && d.onGround && Math.abs(d.vx) < 0.3 && d.aim !== 0;
    G.peekT = still ? G.peekT + 1 : 0;
    G.camPeek += ((G.peekT > CAM.PEEK_WAIT ? d.aim * CAM.PEEK : 0) - G.camPeek) * 0.08;
    // room for a boss: measured from where it hovers, not where it is this instant, so the view does not bob with it
    var b = G.boss, lift = 0;
    if (b && b.seen && !b.dead && b.h0 != null && Math.abs(b.x - d.x) < viewW(G))
      lift = Math.max(0, Math.min(CAM.BOSS, clampCamY(G, G.camFloor - feetLine(G)) - (b.h0 - (b.tall || b.h) - 6)));
    G.camLift = (G.camLift || 0) + (lift - (G.camLift || 0)) * 0.04;
    var t = camTarget(G);
    var ex = t.x - c.x;
    c.x = Math.abs(ex) > 24 ? c.x + ex * 0.25 : t.x;      // (a jump of more than 24 px is not Dave walking: the view was resized, so glide over)
    c.y += (t.y - c.y) * CAM.EASE_Y;
  }

  E.tick = function (G, I) {
    var F = E.FX;
    F.decay(G);
    if (G.stop > 0) {
      G.stop--; G.frozen = true;
      G.pend = G.pend || {}; ['jumpPress', 'firePress', 'upPress'].forEach(function (k) { if (I[k]) G.pend[k] = true; });
      return;
    }
    G.frozen = false;
    if (G.stats && G.dave.state === 'play') G.stats.ticks++;
    if (G.pend) { I = Object.assign({}, I); for (var pk in G.pend) I[pk] = true; G.pend = null; }
    G.tick++; if (G.calm > 0) G.calm--;
    updateDave(G, I);
    for (var i = 0; i < G.enemies.length; i++) if (!G.enemies[i].dead) updateEnemy(G, G.enemies[i]);
    G.enemies = G.enemies.filter(function (e) { return !e.dead || e.type === 'bhootSpawner'; });
    if (G.boss && G.boss.dead && !G.bossDone) { G.bossDone = true; G.L.doors.forEach(function (o) { if (o.exit) o.locked = false; }); ev(G, 'unlock'); }
    updateWaves(G);
    updateShots(G);
    F.update(G);
    updateCam(G);
  };
})(DDD);
