
(function () {
  'use strict';
  // ---- full-size viewer ----
  var lb = document.getElementById('lb'), img = document.getElementById('lb-img'), nameEl = document.getElementById('lb-name');
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.shot') : null;
    if (!b || !lb || typeof lb.showModal !== 'function') return;
    img.src = b.getAttribute('data-full');
    var small = b.querySelector('img'); img.alt = small ? small.alt : '';
    nameEl.textContent = (b.getAttribute('aria-label') || '').replace(/^Open (the )?/, '').replace(/ full size$/, '');
    lb.showModal();
    var sc = lb.querySelector('.lb-scroll'); if (sc) { sc.scrollTop = 0; sc.scrollLeft = 0; }
  });
  if (lb) {
    document.getElementById('lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  // ---- catalog filters ----
  var state = { pri: '', aspect: '', status: '' };
  var items = Array.prototype.slice.call(document.querySelectorAll('.item'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.agroup'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-pri]'));
  var schips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-status]'));
  var sel = document.getElementById('af'), count = document.getElementById('fcount'), empty = document.getElementById('empty');
  function apply() {
    var shown = 0;
    items.forEach(function (it) {
      var ok = (!state.pri || it.getAttribute('data-pri') === state.pri) && (!state.aspect || it.getAttribute('data-aspect') === state.aspect) && (!state.status || it.getAttribute('data-status') === state.status);
      it.hidden = !ok; if (ok) shown++;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector('.item:not([hidden])'); });
    chips.forEach(function (c) { var on = c.getAttribute('data-pri') === state.pri; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    schips.forEach(function (c) { var on = c.getAttribute('data-status') === state.status; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (sel) sel.value = state.aspect;
    if (count) count.textContent = shown + ' of ' + items.length + ' items';
    if (empty) empty.hidden = shown > 0;
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { state.pri = c.getAttribute('data-pri'); apply(); }); });
  schips.forEach(function (c) { c.addEventListener('click', function () { state.status = c.getAttribute('data-status'); apply(); }); });
  if (sel) sel.addEventListener('change', function () { state.aspect = sel.value; apply(); });
  // a link to a catalog item that the filters are hiding clears the filters first
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null; if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (t && t.classList.contains('item') && t.hidden) { state.pri = ''; state.aspect = ''; state.status = ''; apply(); }
  });
  apply();
})();

