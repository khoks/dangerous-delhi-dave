/* ===== Dangerous Delhi Dave — input: keyboard, touch D-pad/buttons, canvas taps, gamepad ===== */
(function (D) {
  'use strict';
  var IN = D.INPUT = { held: {}, edges: {}, taps: [], touch: false, src: {} };
  var KEYMAP = {
    ArrowLeft: ['left'], ArrowRight: ['right'], ArrowUp: ['up', 'menuUp'], ArrowDown: ['down', 'menuDown'],
    KeyA: ['left'], KeyD: ['right'], KeyW: ['up', 'menuUp'], KeyS: ['down', 'menuDown'],
    Space: ['jump', 'confirm'], KeyZ: ['jump'], KeyK: ['jump'], Enter: ['confirm'], NumpadEnter: ['confirm'],
    KeyX: ['fire'], KeyC: ['fire'], KeyJ: ['fire'],
    Escape: ['back'], KeyP: ['pause'], KeyM: ['mute'], Backspace: ['erase']
  };
  // held state is the union of sources (keyboard, each touch pointer, gamepad)
  function setSource(src, actions) {
    var prev = IN.src[src] || {};
    IN.src[src] = actions;
    Object.keys(actions).forEach(function (a) { if (actions[a] && !prev[a]) IN.edges[a] = true; });
    recompute();
  }
  function recompute() {
    var h = {};
    Object.keys(IN.src).forEach(function (s) { var o = IN.src[s]; Object.keys(o).forEach(function (a) { if (o[a]) h[a] = true; }); });
    IN.held = h;
  }
  IN.takeEdges = function () { var e = IN.edges; IN.edges = {}; return e; };
  IN.takeTaps = function () { var t = IN.taps; IN.taps = []; return t; };
  IN.clearAll = function () { IN.src = {}; IN.held = {}; IN.edges = {}; };

  var keys = {};
  function onKey(e, down) {
    var acts = KEYMAP[e.code];
    if (!acts) { if (down && e.key && e.key.length === 1 && /[a-z0-9]/i.test(e.key)) IN.edges['char:' + e.key.toUpperCase()] = true; return; }
    e.preventDefault();
    if (down && e.key && e.key.length === 1 && /[a-z0-9]/i.test(e.key)) IN.edges['char:' + e.key.toUpperCase()] = true;
    keys[e.code] = down;
    var o = {};
    Object.keys(keys).forEach(function (k) { if (keys[k] && KEYMAP[k]) KEYMAP[k].forEach(function (a) { o[a] = true; }); });
    setSource('kb', o);
    if (IN.onActivity) IN.onActivity();
  }

  // ---------- touch layer ----------
  var pointers = {};   // pointerId -> {el: 'dpad'|'btn', actions}
  // The pad. nx, ny: where the thumb is, measured from the pad's centre in pad radii (ny grows downwards).
  // Left and right take the whole width, so a thumb that drifts up or down while running still just runs. Up and down
  // need a deliberate push: past PAD.VERT of the radius, and steeper than PAD.STEEP degrees from level.
  var PAD = IN.PAD = { DEAD: 0.16, SIDE: 0.2, VERT: 0.6, STEEP: 32 };
  IN.padDirs = function (nx, ny) {
    var o = {};
    if (Math.sqrt(nx * nx + ny * ny) < PAD.DEAD) return o;
    if (nx > PAD.SIDE) o.right = true; else if (nx < -PAD.SIDE) o.left = true;
    if (Math.abs(ny) > PAD.VERT && Math.abs(ny) > Math.abs(nx) * Math.tan(PAD.STEEP * Math.PI / 180)) {
      if (ny < 0) { o.up = true; o.menuUp = true; } else { o.down = true; o.menuDown = true; }
    }
    return o;
  };
  function dpadActions(el, x, y) {
    var r = el.getBoundingClientRect(), rad = r.width / 2;
    return IN.padDirs((x - (r.left + rad)) / rad, (y - (r.top + r.height / 2)) / rad);
  }
  // Which button is under a touch. A touch on a button is that button; a touch just outside (within a fifth of the
  // button's size) counts for the nearest one, so a thumb that lands a little off still works.
  function btnActions(x, y) {
    var best = null, bd = 1e9;
    var list = document.querySelectorAll('#tbtns [data-a]');
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect(); if (!r.width) continue;          // hidden (ENTER away from a door)
      var pad = Math.max(10, Math.min(r.width, r.height) * 0.2);
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) {
        var cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) d -= 1000;        // on the button itself
        if (d < bd) { bd = d; best = list[i]; }
      }
    }
    var o = {};
    if (best) {
      best.getAttribute('data-a').split(' ').forEach(function (a) { o[a] = true; });
    }
    return o;
  }
  function highlight() {
    var h = IN.held;
    var list = document.querySelectorAll('#tbtns [data-a]');
    for (var i = 0; i < list.length; i++) {
      var on = list[i].getAttribute('data-a').split(' ').some(function (a) { return h[a]; });
      list[i].classList.toggle('on', !!on);
    }
    var dp = document.getElementById('dpad');
    if (dp) ['left', 'right', 'up', 'down'].forEach(function (a) { dp.classList.toggle('on-' + a, !!h[a]); });
  }
  function touchUpdate(e) {
    var p = pointers[e.pointerId]; if (!p) return;
    var o = p.kind === 'dpad' ? dpadActions(p.el, e.clientX, e.clientY) : btnActions(e.clientX, e.clientY);
    setSource('p' + e.pointerId, o); highlight();
  }
  IN.bindTouch = function (root) {
    root.addEventListener('pointerdown', function (e) {
      // a touch anywhere in the pad's zone (the lower left of the screen) works the pad, read from the pad's centre
      var zone = e.target.closest && e.target.closest('#padzone');
      var tb = e.target.closest && e.target.closest('#tbtns');
      if (!zone && !tb) return;
      e.preventDefault();
      IN.touch = true;
      pointers[e.pointerId] = { kind: zone ? 'dpad' : 'btn', el: zone ? document.getElementById('dpad') : tb };
      try { (zone || tb).setPointerCapture(e.pointerId); } catch (er) { }
      touchUpdate(e);
      if (IN.onActivity) IN.onActivity();
    }, { passive: false });
    root.addEventListener('pointermove', function (e) { if (pointers[e.pointerId]) { e.preventDefault(); touchUpdate(e); } }, { passive: false });
    function end(e) { if (pointers[e.pointerId]) { delete pointers[e.pointerId]; setSource('p' + e.pointerId, {}); highlight(); } }
    root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end); root.addEventListener('lostpointercapture', end);
  };
  // When the screen changes (pause, a menu, the next level) nothing stays held from before: every finger's actions are
  // dropped. A thumb still resting on the pad counts again as soon as it moves.
  IN.dropTouches = function () { Object.keys(pointers).forEach(function (id) { setSource('p' + id, {}); }); highlight(); };
  IN.bindCanvas = function (canvas) {
    canvas.addEventListener('pointerdown', function (e) {
      var r = canvas.getBoundingClientRect();
      IN.taps.push({ x: (e.clientX - r.left) / r.width * canvas.width, y: (e.clientY - r.top) / r.height * canvas.height });
      if (e.pointerType !== 'mouse') IN.touch = true;
      if (IN.onActivity) IN.onActivity();
    });
  };
  IN.bindKeys = function () {
    window.addEventListener('keydown', function (e) { onKey(e, true); });
    window.addEventListener('keyup', function (e) { onKey(e, false); });
    window.addEventListener('blur', function () { keys = {}; IN.clearAll(); highlight(); });
  };
  // ---------- gamepad ----------
  IN.pollPad = function () {
    var pads = (navigator.getGamepads && navigator.getGamepads()) || [];
    var gp = null; for (var i = 0; i < pads.length; i++) if (pads[i]) { gp = pads[i]; break; }
    if (!gp) { if (IN.src.pad) setSource('pad', {}); return; }
    var b = function (n) { return gp.buttons[n] && gp.buttons[n].pressed; };
    var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, o = {};
    if (ax < -0.45 || b(14)) o.left = true; if (ax > 0.45 || b(15)) o.right = true;
    if (ay < -0.5 || b(12)) { o.up = true; o.menuUp = true; } if (ay > 0.5 || b(13)) { o.down = true; o.menuDown = true; }
    if (b(0)) { o.jump = true; o.confirm = true; } if (b(2) || b(1) || b(5) || b(7)) o.fire = true;
    if (b(9)) o.pause = true;
    var prev = JSON.stringify(IN.src.pad || {}), now = JSON.stringify(o);
    if (prev !== now) setSource('pad', o);
  };
  IN.highlight = highlight;
})(DDD);
