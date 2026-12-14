# -*- coding: utf-8 -*-
# Builds site/index.html for the second playtest review and plan.
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data_run as R, data_catalog as C, data_plan as P

HERE = os.path.dirname(os.path.abspath(__file__))
SIZES = json.load(open(os.path.join(HERE, 'sizes.json')))
SND = json.load(open(os.path.join(HERE, 'sound9.json')))          # pass 9: clips and measured levels, from sound9.py
OLD_CSS = open('/home/claude/ddd/review-old/style.css', encoding='utf-8').read()
OLD_JS = open('/home/claude/ddd/review-old/script.js', encoding='utf-8').read()
NEW_JS = r'''
/* pass 9: the sound clips. A clip is fetched and decoded by the page and played through a sound context of its own;
   where that cannot be done, it is handed to a plain audio element. One clip plays at a time. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, cur = null, cache = {}, raf = 0, live = document.getElementById('clip-live');
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function stop() {
    if (!cur) return; var c = cur; cur = null; cancelAnimationFrame(raf);
    try { if (c.node) { c.node.onended = null; c.node.stop(); } } catch (e) { }
    try { if (c.el) { c.el.pause(); c.el.src = ''; } } catch (e) { }
    c.btn.classList.remove('on', 'wait'); c.btn.setAttribute('aria-pressed', 'false'); c.bar.style.width = '0'; c.time.textContent = c.label;
  }
  function fail(me) { if (cur === me) cur = null; me.btn.classList.remove('wait', 'on'); me.btn.classList.add('err'); me.btn.setAttribute('aria-pressed', 'false'); if (live) live.textContent = 'That clip could not be played here.'; }
  function tick() { if (!cur || !cur.node) return; var t = ctx.currentTime - cur.t0; cur.bar.style.width = Math.min(100, t / cur.dur * 100) + '%'; if (cur.dur >= 10) cur.time.textContent = fmt(t) + ' / ' + fmt(cur.dur); raf = requestAnimationFrame(tick); }
  function viaElement(me, src) {
    try {
      var a = new Audio(src); me.el = a;
      a.onended = function () { if (cur === me) stop(); };
      a.onerror = function () { fail(me); };
      a.ontimeupdate = function () { if (cur === me && a.duration) { me.bar.style.width = a.currentTime / a.duration * 100 + '%'; if (a.duration >= 10) me.time.textContent = fmt(a.currentTime) + ' / ' + fmt(a.duration); } };
      var q = a.play(); me.btn.classList.remove('wait'); me.btn.classList.add('on');
      if (q && q.catch) q.catch(function () { fail(me); });
    } catch (e) { fail(me); }
  }
  function play(btn) {
    var src = btn.getAttribute('data-src'), me = { btn: btn, bar: btn.querySelector('.clip-bar i'), time: btn.querySelector('.clip-d'), label: btn.getAttribute('data-len') };
    cur = me; btn.classList.remove('err'); btn.classList.add('wait'); btn.setAttribute('aria-pressed', 'true'); if (live) live.textContent = '';
    if (!AC || !window.fetch) return viaElement(me, src);
    try { ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return viaElement(me, src); }
    var p = cache[src] || (cache[src] = fetch(src).then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.arrayBuffer(); }).then(function (b) {
      return new Promise(function (ok, no) { var q = ctx.decodeAudioData(b, ok, no); if (q && q.then) q.then(ok, no); });
    }));
    p.then(function (buf) {
      if (cur !== me) return;
      var n = ctx.createBufferSource(); n.buffer = buf; n.connect(ctx.destination); me.node = n; me.t0 = ctx.currentTime; me.dur = buf.duration;
      n.onended = function () { if (cur === me) stop(); };
      n.start(); btn.classList.remove('wait'); btn.classList.add('on'); tick();
    }, function () { delete cache[src]; if (cur === me) viaElement(me, src); });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.clip') : null; if (!b) return;
    var was = cur && cur.btn === b; stop(); if (!was) play(b);
  });
})();
'''
ITEM = {i['id']: i for i in C.ITEMS}
FRAME = {f['g']: f for f in R.FRAMES}
STRIP = {s['id']: s for s in R.STRIPS}
PRI_TXT = {'P0': 'Fix first. The run ended on it.', 'P1': 'High. Decides whether a player gets past the first boss, or how the game reads on the phone.', 'P2': 'Medium. Quality and clarity.', 'P3': 'Low. Polish.'}
EFF_TXT = {'S': 'Small: one rule or one function', 'M': 'Medium: a reworked screen or system', 'L': 'Large: a new art set or a rebuilt level'}
FULL = {'g006', 'g126'}
CX0, CX1, CY0, CY1 = 122 / 1496 * 100, 1424 / 1496 * 100, 136 / 672 * 100, 100.0

def plain(s): return re.sub(r'<[^>]+>', '', s).replace('"', '&quot;')
def ref(i): return '<a class="ref" href="#%s" title="%s">%s</a>' % (i.lower(), plain(ITEM[i]['title']), i)
def refs(l): return ' '.join(ref(i) for i in l)
def mmss(t): return '%d:%02d' % (int(t) // 60, int(t) % 60)
def pct(v): return ('%.2f' % v).rstrip('0').rstrip('.')

# ---------------------------------------------------------------- run
def kpis(rows): return '<div class="kpis">\n' + '\n'.join('<div class="kpi"><div class="kpi-l">%s</div><div class="kpi-v">%s</div><div class="kpi-n">%s</div></div>' % r for r in rows) + '\n</div>'

def timeline():
    T = R.TOTAL; o = ['<figure class="tl" aria-labelledby="tl-cap">', '<div class="tl-plot">', '<div class="tl-bar">']
    for kind, a, b, lw, ln, tip in R.SEGS:
        cls = 'seg seg-%s' % kind + (' tip-r' if a / T > 0.55 else '')
        o.append('<div class="%s" style="left:%s%%;width:%s%%" tabindex="0" data-tip="%s" aria-label="%s"><span class="lw">%s</span><span class="ln">%s</span></div>' % (cls, pct(a / T * 100), pct((b - a) / T * 100 - 0.25), tip, tip, lw, ln))
    for t, tip in R.DEATHS:
        o.append('<span class="death%s" style="left:%s%%" tabindex="0" data-tip="%s" aria-label="%s"></span>' % (' tip-r' if t / T > 0.55 else '', pct(t / T * 100), tip, tip))
    o.append('</div>')
    o.append('<div class="tl-sub">' + ''.join('<span class="dry" style="left:%s%%;width:%s%%"></span>' % (pct(a / T * 100), pct((b - a) / T * 100)) for a, b in R.DRY)
             + ''.join('<span class="xl%s" style="left:%s%%" tabindex="0" data-tip="%s" aria-label="%s"></span>' % (' tip-r' if t / T > 0.55 else '', pct(t / T * 100), tip, tip) for t, tip in R.EXTRA) + '</div>')
    o.append('<div class="tl-axis">' + ''.join('<span class="tick%s" style="left:%s%%"><i></i>%s</span>' % (' odd' if (t // 60) % 2 else '', pct(t / T * 100), mmss(t)) for t in range(0, 414, 60)) + '</div></div>')
    o.append('<figcaption id="tl-cap"><span class="key"><i class="k-life"></i>Playing a level</span><span class="key"><i class="k-idle"></i>Menu or tally</span><span class="key"><i class="k-death"></i>Death</span>'
             '<span class="key"><i class="k-dry"></i>Tank at two drops or fewer</span><span class="key"><i class="k-xl"></i>Extra life</span><span class="key-note">Touch or hover a part for detail.</span></figcaption></figure>')
    return '\n'.join(o)

def level_table():
    h = ['Level', 'Time', 'Par', 'Goods', 'Cured', 'Kulhad', 'Deaths', 'Bonus', 'Note']
    o = ['<div class="scroll"><table class="runs"><thead><tr>' + ''.join('<th scope="col">%s</th>' % x for x in h) + '</tr></thead><tbody>']
    for r in R.LEVELS:
        o.append('<tr><th scope="row">%s</th>' % r[0] + ''.join('<td class="num">%s</td>' % x for x in r[1:8]) + '<td>%s</td></tr>' % r[8])
    o.append('</tbody></table></div>')
    return '\n'.join(o)

# ---------------------------------------------------------------- charts
def boss_plot(W, H, narrow):
    L, Rr, Tp, B = (30, 14, 16, 46) if narrow else (40, 26, 18, 44)
    t0, t1 = 328.0, 408.0
    X = lambda t: L + (t - t0) / (t1 - t0) * (W - L - Rr)
    Y = lambda v: Tp + (24 - v) / 24.0 * (H - Tp - B)
    uid = 'n' if narrow else 'w'
    s = ['<svg viewBox="0 0 %d %d" role="img" aria-labelledby="bc-t%s bc-d%s"><title id="bc-t%s">Boss health during the fight</title><desc id="bc-d%s">Boss health falls in steps from 24 at 5:29 to 2 at 6:46. Shaded bands mark when the tank was at two drops or fewer. Four deaths are marked.</desc>' % (W, H, uid, uid, uid, uid)]
    for a, b in R.BOSS_DRY: s.append('<rect class="band" x="%.1f" y="%.1f" width="%.1f" height="%.1f"/>' % (X(a), Y(24), X(b) - X(a), Y(0) - Y(24)))
    for v in (0, 6, 12, 18, 24):
        s.append('<line class="grid" x1="%d" x2="%d" y1="%.1f" y2="%.1f"/><text class="ax" x="%d" y="%.1f" text-anchor="end">%d</text>' % (L, W - Rr, Y(v), Y(v), L - 7, Y(v) + 4, v))
    for t in range(330, 409, 20 if narrow else 10):
        s.append('<line class="tk" x1="%.1f" x2="%.1f" y1="%.1f" y2="%.1f"/><text class="ax" x="%.1f" y="%.1f" text-anchor="middle">%s</text>' % (X(t), X(t), Y(0), Y(0) + 5, X(t), Y(0) + 18, mmss(t)))
    s.append('<line class="half" x1="%d" x2="%d" y1="%.1f" y2="%.1f"/><text class="ax" x="%.1f" y="%.1f" text-anchor="end">%s</text>' % (L, W - Rr, Y(12), Y(12), W - Rr - 4, Y(12) - 6, 'angry below 12' if narrow else 'angry below 12: a spit every second'))
    pts = [(328.9, 24)] + R.BOSS
    d = 'M%.1f %.1f' % (X(pts[0][0]), Y(pts[0][1]))
    for (ta, va), (tb, vb) in zip(pts, pts[1:]): d += ' H%.1f V%.1f' % (X(tb), Y(vb))
    s.append('<path class="ser" d="%s"/>' % d)
    s.append('<circle class="end" cx="%.1f" cy="%.1f" r="4.5"/>' % (X(pts[-1][0]), Y(pts[-1][1])))
    s.append('<text class="lab-d" x="%.1f" y="%.1f" text-anchor="end">2 left</text>' % (X(400.9) - 6, Y(2) + 5))
    for t, n in R.BOSS_DEATHS:
        x, y = X(t), Y(0)
        s.append('<path class="dm" d="M%.1f %.1f l6 6 l-6 6 l-6 -6 z"/><text class="ax dn" x="%.1f" y="%.1f" text-anchor="middle">%s</text>' % (x, y - 6, x, y + 34, n if narrow else 'death ' + n))
    s.append('</svg>')
    dry = lambda t: any(a <= t < b for a, b in R.BOSS_DRY)
    hits = []
    for i, (t, v) in enumerate(R.BOSS):
        left = (X(t - 1) / W) * 100; w = (X(t + 1) - X(t - 1)) / W * 100
        tip = '%s: boss %d of 24%s' % (mmss(t), v, ', tank red or empty' if dry(t) else '')
        hits.append('<span class="hit%s" style="left:%s%%;width:%s%%" tabindex="0" data-tip="%s" aria-label="%s"></span>' % (' tip-r' if left > 55 else '', pct(left), pct(w), tip, tip))
    return '<div class="plot %s">' % ('only-n' if narrow else 'only-w') + '\n'.join(s) + ''.join(hits) + '</div>'

def boss_chart():
    dry = lambda t: any(a <= t < b for a, b in R.BOSS_DRY)
    rows = ''.join('<tr><td class="num">%s</td><td class="num">%d</td><td>%s</td></tr>' % (mmss(t), v, 'two drops or fewer' if dry(t) else '') for t, v in R.BOSS)
    return ('<figure class="chart"><div class="chart-h"><h4>Boss health, 5:29 to 6:46</h4><p class="fine">Read from the length of the boss bar in each sample. One squirt takes one point.</p></div>'
            + boss_plot(720, 300, False) + boss_plot(400, 300, True) +
            '<figcaption class="clegend"><span class="key"><i class="k-ser"></i>Boss health</span><span class="key"><i class="k-band"></i>Tank at two drops or fewer</span><span class="key"><i class="k-dm"></i>Death, by number</span></figcaption>'
            '<details class="tv"><summary>Show the readings as a table</summary><div class="scroll"><table><thead><tr><th scope="col">Time</th><th scope="col">Boss health</th><th scope="col">Tank</th></tr></thead><tbody>' + rows + '</tbody></table></div></details></figure>')

def share_bars():
    o = ['<figure class="chart"><div class="chart-h"><h4>Samples with the tank at two drops or fewer</h4></div><div class="bars">']
    for name, k, n in R.TANK_SHARE:
        p = k * 100.0 / n
        o.append('<div class="bar-row"><span class="bar-l">%s</span><span class="bar-track"><span class="bar-fill" style="width:%s%%"></span></span><span class="bar-v">%d%% &middot; %d of %d</span></div>' % (name, pct(p / 45 * 100), round(p), k, n))
    o.append('</div></figure>')
    return '\n'.join(o)

def layout_diagram():
    def panel(title, sub, floor, dave_h, hud_top, idp):
        # 600 x 270 units = 2992 x 1344 screen pixels
        s = ['<svg viewBox="0 0 600 271" role="img" aria-label="%s"><rect class="ph" x="0.5" y="0.5" width="599" height="269" rx="10"/>' % plain(title + '. ' + sub)]
        s.append('<rect class="appbar" x="1" y="1" width="598" height="54" rx="9"/><text class="dl" x="62" y="33">Claude app title bar</text>')
        s.append('<rect class="nav" x="571" y="55" width="28" height="214"/>')
        s.append('<rect class="sky" x="49" y="55" width="522" height="%s"/>' % (floor - 55))
        s.append('<rect class="foot" x="49" y="%s" width="522" height="%s"/>' % (floor, 270 - floor))
        s.append('<line class="fl" x1="49" x2="571" y1="%s" y2="%s"/>' % (floor, floor))
        if hud_top:
            s.append('<rect class="hud" x="49" y="55" width="522" height="14"/><text class="dt" x="56" y="65">000550  LEVEL 1</text><text class="dt" x="564" y="65" text-anchor="end">PICHKARI</text>')
        else:
            s.append('<rect class="hud" x="168" y="%s" width="284" height="%s" rx="3"/><text class="db" x="178" y="%s">000550</text><text class="db" x="442" y="%s" text-anchor="end">LEVEL 1</text>' % (floor + 5, 270 - floor - 9, floor + 24, floor + 24))
        s.append('<rect class="dave" x="%s" y="%s" width="%s" height="%s" rx="2"/>' % (310 - dave_h * 0.17, floor - dave_h, dave_h * 0.34, dave_h))
        s.append('<rect class="zom" x="%s" y="%s" width="%s" height="%s" rx="2"/>' % (430, floor - dave_h * 0.96, dave_h * 0.34, dave_h * 0.96))
        s.append('<circle class="pad" cx="107" cy="212" r="46"/><circle class="pad" cx="541" cy="196" r="25"/><circle class="pad" cx="493" cy="236" r="25"/>')
        s.append('</svg>')
        return '<div class="lay"><h4>%s</h4>%s<p class="fine">%s</p></div>' % (title, '\n'.join(s), sub)
    a = panel('Now: 3 screen pixels per game pixel', 'Dave 8 mm tall. HUD labels 1 mm. Floor 57 to 67% of the way down.', 188, 31, True, 'a')
    b = panel('Proposed: 4, with the status bar below', 'Dave 10.8 mm. Labels 2.9 mm. The same seven tiles above the floor.', 235, 41.6, False, 'b')
    return '<figure class="chart"><div class="lays">' + a + b + '</div><figcaption class="fine">Drawn to the scale of the recorded screen, 2,992 by 1,344. Circles are the pad and the two buttons, which keep their size. At 4&times; they sit over the bottom corners of the play area; they are see-through, and Dave stays near the middle.</figcaption></figure>'

# ---------------------------------------------------------------- pictures
def strip(s):
    f = 'frames/strip-%s.jpg' % s['id']; w, h = SIZES['strip-' + s['id']]
    return ('<figure class="strip" id="strip-%s"><button class="shot" type="button" data-full="%s" aria-label="Open the close-up %s full size"><img src="%s" width="%d" height="%d" loading="lazy" alt="%s"></button>'
            '<figcaption><div class="strip-h"><h3>%s</h3><span class="when">%s</span></div><p>Read left to right, top to bottom; each frame has its number and time in the corner. %s</p><p class="refs">%s</p></figcaption></figure>'
            % (s['id'], f, plain(s['title']), f, w, h, s['alt'], s['title'], s['when'], s['text'], refs(s['refs'])))

def frame(f):
    g = f['g']; w, h = SIZES[g]; full = g in FULL
    pins = []; notes = []
    for n in f['notes']:
        if n['n'] is not None:
            x, y = n['x'], n['y']
            if not full: x = (x - CX0) / (CX1 - CX0) * 100; y = (y - CY0) / (CY1 - CY0) * 100
            x = min(97.5, max(2.5, x)); y = min(95, max(5, y))
            pins.append('<span class="pin" style="left:%s%%;top:%s%%" aria-hidden="true"><b>%d</b></span>' % (pct(x), pct(y), n['n']))
            num = '<span class="n">%d</span>' % n['n']
        else: num = '<span class="n n-off">&middot;</span>'
        body = ('<span class="works"><i></i>Works</span> ' if n['works'] else '') + n['text'] + (' ' + refs(n['refs']) if n['refs'] else '')
        notes.append('<li>%s<div class="nt">%s</div></li>' % (num, body))
    return ('<article class="frame" id="%s"><header class="fh"><span class="fid">%s</span><span class="ftime">%s</span><h4>%s</h4></header><div class="fgrid">\n'
            '<div class="shotwrap"><button class="shot" type="button" data-full="frames/%s.jpg" aria-label="Open frame %s full size"><img src="frames/%s.jpg" width="%d" height="%d" loading="lazy" alt="%s"></button>\n%s\n</div>'
            '<ol class="notes">\n%s\n</ol></div></article>' % (g, g.upper(), f['t'], f['title'], g, g.upper(), g, w, h, f['alt'], '\n'.join(pins), '\n'.join(notes)))

def frames():
    o = []
    for gi, (title, sub) in enumerate(R.FRAME_GROUPS):
        fs = [f for f in R.FRAMES if f['group'] == gi]
        o.append('<div class="fgroup-h"><h3>%s</h3><p>%s</p></div>' % (title, sub))
        o += [frame(f) for f in fs]
    return '\n'.join(o)

def all_frames():
    rows = [('menus', 'Menus, tallies and Game Over', 19), ('level1', 'Level 1, 0:10 to 2:16', 63), ('level2', 'Level 2, 2:25 to 4:00', 48), ('level3', 'Level 3, 4:10 to 5:09', 30), ('level4', 'Level 4, 5:16 to 6:46', 46)]
    o = ['<details class="allf"><summary>Show all 206 sampled frames on five contact sheets</summary><div class="sheets">']
    for k, t, n in rows:
        w, h = SIZES['all-' + k]
        o.append('<figure><button class="shot" type="button" data-full="frames/all-%s.jpg" aria-label="Open the contact sheet %s full size"><img src="frames/all-%s.jpg" width="%d" height="%d" loading="lazy" alt="Contact sheet: %s, %d frames"></button><figcaption>%s &middot; %d frames</figcaption></figure>' % (k, t, k, w, h, t, n, t, n))
    o.append('</div><p class="fine">Each frame carries its number and time. Grey labels mark the 9 frames skipped as the same as the one before.</p></details>')
    return '\n'.join(o)

# ---------------------------------------------------------------- catalog
def seen(x):
    if x in FRAME: return '<a class="ref" href="#%s" title="Frame %s at %s">%s</a>' % (x, x.upper(), FRAME[x]['t'], x.upper())
    if x.startswith('strip:'): s = STRIP[x[6:]]; return '<a class="ref" href="#strip-%s">Close-up: %s</a>' % (s['id'], s['title'])
    if x == 'Sources': return '<a class="ref" href="#sources">Sources</a>'
    if x == 'Method': return '<a class="ref" href="#method">Method</a>'
    return '<span class="evx">%s</span>' % x

def catalog():
    n = len(C.ITEMS); cnt = lambda p: sum(1 for i in C.ITEMS if i['pri'] == p)
    o = ['<div class="legend"><div><span class="lab">Priority</span><ul>' + ''.join('<li><span class="pri"><i class="dot %s"></i>%s</span> %s</li>' % (p.lower(), p, PRI_TXT[p]) for p in ('P0', 'P1', 'P2', 'P3')) + '</ul></div>'
         '<div><span class="lab">Size of the change</span><ul>' + ''.join('<li><span class="eff">%s</span> %s</li>' % (e, EFF_TXT[e]) for e in 'SML') + '</ul></div></div>']
    ST = getattr(C, 'STATUS', {}); nst = lambda k: sum(1 for i in C.ITEMS if (ST.get(i['id'], ('open',))[0]) == k)
    o.append('<div class="filters" role="group" aria-label="Filter the catalog"><div class="fgroup"><span class="lab">Priority</span>'
             '<button type="button" class="chip on" id="pf-all" data-pri="" aria-pressed="true">All <span class="cnt">%d</span></button>' % n
             + ''.join('<button type="button" class="chip" id="pf-%s" data-pri="%s" aria-pressed="false"><i class="dot %s"></i>%s <span class="cnt">%d</span></button>' % (p.lower(), p, p.lower(), p, cnt(p)) for p in ('P0', 'P1', 'P2', 'P3'))
             + '</div><div class="fgroup"><label class="lab" for="af">Aspect</label><select id="af"><option value="">All %d aspects</option>' % len(C.ASPECTS)
             + ''.join('<option value="%s">%s (%d)</option>' % (a[0], plain(a[1]), sum(1 for i in C.ITEMS if i['id'].startswith(a[0] + '-'))) for a in C.ASPECTS)
             + '</select></div><div class="fgroup"><span class="lab">Status</span><button type="button" class="chip on" id="sf-all" data-status="" aria-pressed="true">All</button>'
             + ''.join('<button type="button" class="chip" id="sf-%s" data-status="%s" aria-pressed="false">%s <span class="cnt">%d</span></button>' % (k, k, t, nst(k)) for k, t in (('open', 'Open'), ('fixed', 'Fixed'), ('part', 'Part done'), ('declined', 'Not doing')) if nst(k))
             + '</div><span class="fcount" id="fcount" aria-live="polite">%d of %d items</span></div>' % (n, n))
    for code, name, sub in C.ASPECTS:
        its = [i for i in C.ITEMS if i['id'].startswith(code + '-')]
        o.append('<section class="agroup" data-aspect="%s" id="aspect-%s"><header class="ah"><h3>%s</h3><span class="acount">%d</span><p>%s</p></header>' % (code, code.lower(), name, len(its), sub))
        for i in its:
            ev = ('<div class="iev"><span class="lab">Seen in</span> ' + ' '.join(seen(x) for x in i['seen']) + '</div>') if i['seen'] else ''
            st = ST.get(i['id'])
            badge = ('<span class="fixed%s"><i></i>%s</span>' % ('' if st[0] == 'fixed' else ' part' if st[0] == 'part' else ' off', st[1])) if st else ''
            done = ('<div class="idone%s"><span class="lab">%s</span><p>%s</p></div>' % ('' if st[0] == 'fixed' else ' part' if st[0] == 'part' else ' off', st[2], st[3])) if st else ''
            o.append('<article class="item" id="%s" data-pri="%s" data-aspect="%s" data-status="%s"><div class="imeta"><span class="iid">%s</span><span class="pri" title="%s"><i class="dot %s"></i>%s</span><span class="eff" title="%s">%s</span>%s</div>'
                     '<div class="ibody"><h4>%s</h4><p>%s</p></div><div class="ifix"><span class="lab">Change</span><p>%s</p></div>%s%s</article>'
                     % (i['id'].lower(), i['pri'], code, st[0] if st else 'open', i['id'], PRI_TXT[i['pri']], i['pri'].lower(), i['pri'], EFF_TXT[i['eff']], i['eff'], badge, i['title'], i['problem'], i['change'], ev, done))
        o.append('</section>')
    o.append('<p class="empty" id="empty" hidden>No items match these filters.</p>')
    return '\n'.join(o)

# ---------------------------------------------------------------- map
def delhi_map():
    s = ['<svg viewBox="0 0 520 548" role="img" aria-labelledby="mp-t mp-d"><title id="mp-t">Schematic map of Delhi with the game&rsquo;s stages</title>'
         '<desc id="mp-d">The Yamuna on the east, the Ring Road as a loop, four Metro lines, the eight built levels numbered 1 to 8 and the five proposed stages lettered A to E.</desc>']
    s.append('<path class="river" d="M392 -10 C402 90, 380 170, 402 250 S430 420, 452 560"/><text class="pm" x="427" y="352" transform="rotate(80 427 352)">Yamuna</text>')
    s.append('<path class="ring" d="M300 110 C230 104, 130 140, 112 250 C100 330, 170 400, 250 412 C310 418, 362 398, 380 352 C398 290, 388 180, 356 136 C340 116, 320 112, 300 110 Z"/>')
    s.append('<path class="ln ln-p" d="M270 50 C190 56, 96 120, 84 250 C76 340, 150 392, 250 400 C300 404, 340 392, 372 372 C420 344, 468 318, 476 262 C484 200, 462 130, 420 92 C380 60, 320 48, 270 50 Z"/>')
    s.append('<path class="ln ln-b" d="M14 410 L52 392 L100 250 L196 222 L262 232 L296 246 L322 252 L410 262 L468 270 L512 266"/><path class="ln ln-b" d="M410 262 L506 340"/>')
    s.append('<path class="ln ln-v" d="M308 118 L322 150 L326 226 L322 252 L280 284 L304 316 L330 372 L392 472"/>')
    s.append('<path class="ln ln-y" d="M268 12 L270 70 L308 118 L300 160 L262 232 L280 284 L274 326 L250 404 L236 448 L224 476 L228 500 L220 540"/>')
    s.append('<path class="run" d="M128 352 C160 396, 210 410, 250 412 C310 418, 356 400, 376 362"/>')
    s.append('<text class="pm" x="278" y="22">Yellow Line</text><text class="pm" x="146" y="226" text-anchor="middle" transform="rotate(-16 146 226)">Blue Line</text><text class="pm" x="8" y="190">Pink Line,</text><text class="pm" x="8" y="203">the ring</text><text class="pm" x="400" y="490">Violet Line</text>')
    for x, y, t, dx, dy, an in [(308, 118, 'Kashmere Gate', 11, -2, 'start'), (128, 352, 'Dhaula Kuan', -22, 20, 'end'), (376, 362, 'Ashram', 12, -2, 'start'), (236, 448, 'Hauz Khas', 12, 14, 'start')]:
        s.append('<circle class="stn" cx="%d" cy="%d" r="4"/><text class="pm stl" x="%d" y="%d" text-anchor="%s">%s</text>' % (x, y, x + dx, y + dy, an, t))
    for key, kind, name, place, x, y, dx, dy, an in P.MAP_STAGES:
        s.append('<text class="pl" x="%d" y="%d" text-anchor="%s">%s</text><text class="ps" x="%d" y="%d" text-anchor="%s">%s</text>' % (x + dx, y + dy, an, name, x + dx, y + dy + 13, an, place))
    for key, kind, name, place, x, y, dx, dy, an in P.MAP_STAGES:
        s.append('<g class="pinm %s"><circle cx="%d" cy="%d" r="12"/><text class="pk" x="%d" y="%d" text-anchor="middle">%s</text></g>' % (kind, x, y, x, y + 4.5, key))
    s.append('</svg>')
    leg = ('<div class="mlegend"><span class="mkey"><span class="mk old">1</span>Built level</span><span class="mkey"><span class="mk new">A</span>Proposed stage</span>'
           '<span class="mkey"><span class="sw sw-run"></span>The Mudrika Run</span><span class="mkey"><span class="sw sw-ring"></span>Ring Road</span></div><p class="fine">A sketch for planning. Not to scale, and only four of the Metro&rsquo;s lines are drawn.</p>')
    rows = ''.join('<tr><td><span class="mk %s">%s</span></td><th scope="row">%s</th><td data-l="To play">%s</td><td data-l="Status">%s</td></tr>'
                   % ('old' if k.isdigit() else ('opt' if k == 'F' else 'new'), k, nm, what, st) for k, nm, what, st in P.STAGE_TABLE)
    tbl = '<div class="stbl"><table class="cmp stg"><thead><tr><th scope="col"></th><th scope="col">Stage, in running order</th><th scope="col">To play</th><th scope="col">Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
    return '<div class="mapwrap"><figure class="mapfig">' + '\n'.join(s) + leg + '</figure>' + tbl + '</div>'

def stages():
    o = []
    for st in P.NEW_STAGES:
        o.append('<article class="stage" id="stage-%s"><header class="stage-h"><span class="badge%s">%s</span><h3>%s</h3><span class="eff" title="%s">%s</span><p class="place">%s</p><p class="asked">%s</p></header>'
                 '<div class="stage-b"><div class="col"><p class="idea">%s</p><span class="lab">New to play</span><ul>%s</ul></div>'
                 '<div class="col dl"><div><span class="lab">Who and what is there</span><p>%s</p></div><div><span class="lab">The look</span><p>%s</p></div><div><span class="lab">The ending</span><p>%s</p></div>'
                 '<div><span class="lab">Sound</span><p>%s</p></div><div><span class="lab">Needs first</span><p>%s</p></div></div></div></article>'
                 % (st['key'].lower(), ' opt' if st['key'] == 'F' else '', st['key'], st['name'], EFF_TXT[st['size']], st['size'], st['place'], st['asked'], st['idea'],
                    ''.join('<li>%s</li>' % x for x in st['new']), st['cast'], st['look'], st['end'], st['sound'], st['needs']))
    return '\n'.join(o)

def cmp_table(heads, rows, cls=''):
    h = ''.join('<th scope="col">%s</th>' % x for x in heads)
    b = ''
    for r in rows:
        b += '<tr><th scope="row">%s</th>' % r[0] + ''.join('<td data-l="%s">%s</td>' % (plain(heads[i + 1]), c) for i, c in enumerate(r[1:])) + '</tr>'
    return '<div class="stbl"><table class="cmp %s"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (cls, h, b)

def deflist(rows, cls=''):
    return '<dl class="defs %s">' % cls + ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % r for r in rows) + '</dl>'

def fights_table():
    o = []
    for name, how, rows in P.P6_FIGHTS:
        o.append('<div class="ft"><h5>%s</h5><p class="fine">%s</p><div class="scroll only-w"><table class="fights"><thead><tr><th scope="col" rowspan="2">Setting</th><th scope="colgroup" colspan="4">Version 13</th><th scope="colgroup" colspan="4" class="gap">Version 14</th></tr>'
                 '<tr><th scope="col">Won</th><th scope="col">Lives lost</th><th scope="col">Length</th><th scope="col">Low on water</th><th scope="col" class="gap">Won</th><th scope="col">Lives lost</th><th scope="col">Length</th><th scope="col">Low on water</th></tr></thead><tbody>' % (name, how))
        for mode, hits, a, b in rows:
            cell = lambda v, g='': '<td class="num%s">%d of 30</td><td class="num">%.1f</td><td class="num">%d s</td><td class="num">%d%%</td>' % (g, v[0], v[1], v[2], v[3])
            o.append('<tr><th scope="row">%s <span class="hits">%d hit%s a life</span></th>%s%s</tr>' % (mode, hits, '' if hits == 1 else 's', cell(a), cell(b, ' gap')))
        o.append('</tbody></table></div>')
        # the same numbers for a narrow screen: one block a setting, Version 13 then Version 14 on each line
        o.append('<div class="only-n fcards">')
        for mode, hits, a, b in rows:
            pair = lambda l, x, y: '<div><dt>%s</dt><dd><span class="was">%s</span><span class="arr" aria-hidden="true">&rarr;</span><span class="vh"> then </span><b>%s</b></dd></div>' % (l, x, y)
            o.append('<div class="fcard"><h6>%s <span class="hits">%d hit%s a life</span></h6><dl>%s%s%s%s</dl></div>' % (mode, hits, '' if hits == 1 else 's',
                     pair('Won', '%d of 30' % a[0], '%d of 30' % b[0]), pair('Lives lost', '%.1f' % a[1], '%.1f' % b[1]), pair('Length', '%d s' % a[2], '%d s' % b[2]), pair('Low on water', '%d%%' % a[3], '%d%%' % b[3])))
        o.append('<p class="fine">Each line: Version 13, then Version 14.</p></div></div>')
    return '\n'.join(o)

def pass6_result():
    total = sum(n for _, n, _ in P.P6_TESTS)
    o = ['<div class="result"><p><b>Done on 13 December and published as Version 14.</b> Fourteen items are fixed and the workshop is back except for two tools. The title screen now shows V14 in its bottom right corner, so you, and any recording, can tell which build is running. What changed in play:</p>']
    o.append('<dl class="defs wide chg">' + ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % r for r in P.P6_CHANGES) + '</dl>')
    o.append(shots(P.P6_SHOTS, 14))
    o.append('<p class="fine">Version 14 in a desktop browser set to the 883 by 360 screen of your recording, with touch on. Not a phone.</p>')
    o.append('<h4>The same fight, before and after</h4><p>The aim of this pass was that a run like the recorded one ends with Machhar Maharaj beaten. Only a run of yours can show that. The nearest thing I can run is a scripted player, which fought him 30 times at each setting on each version, with the same 30 seeds for the random numbers.</p><p class="fine">Lives lost is the average over the 30 fights, out of four. Length is the average fight, won or lost. Low on water is the share of the fight spent at two drops or fewer.</p>')
    o.append(fights_table())
    o.append('<h4>Checks</h4><p>%d checks in %d sets run against the built page in a browser, and all pass.</p>' % (total, len(P.P6_TESTS)))
    o.append('<div class="scroll"><table class="chk"><thead><tr><th scope="col">Set</th><th scope="col">Checks</th><th scope="col">What it covers</th></tr></thead><tbody>'
             + ''.join('<tr><th scope="row">%s</th><td class="num">%d</td><td>%s</td></tr>' % r for r in P.P6_TESTS) + '</tbody></table></div>')
    o.append('<h4>What this does not show</h4><ul class="lim">' + ''.join('<li><b>%s</b> %s</li>' % r for r in P.P6_LIMITS) + '</ul>')
    o.append('</div>')
    return '\n'.join(o)

def runs_table():
    S = P.P7_SETTINGS
    lost = lambda v: 'no lives lost' if v == 0 else ('%.1f lives lost a run' % v)
    hits = lambda h: '%d hit%s a life' % (h, '' if h == 1 else 's')
    o = ['<div class="scroll only-w"><table class="chk runs7"><thead><tr><th scope="col">Level</th><th scope="col">Direct run</th>'
         + ''.join('<th scope="col">%s <span class="hits">%s</span></th>' % (n, hits(h)) for n, h in S) + '</tr></thead><tbody>']
    for k, name, sec, a, b, c in P.P7_RUNS:
        o.append('<tr><th scope="row">%s&nbsp;&middot;&nbsp;%s</th><td class="num">%.1f s</td>' % (k, name, sec)
                 + ''.join('<td%s><b>%d of 10</b><span class="sub2">%s</span></td>' % (' class="bad"' if v[0] < 10 else '', v[0], lost(v[1])) for v in (a, b, c)) + '</tr>')
    o.append('</tbody></table></div>')
    # the same numbers for a narrow screen: one block a level
    o.append('<div class="only-n fcards">')
    for k, name, sec, a, b, c in P.P7_RUNS:
        o.append('<div class="fcard r3"><h6>%s &middot; %s <span class="hits">direct run %.1f s</span></h6><dl>' % (k, name, sec)
                 + ''.join('<div%s><dt>%s</dt><dd><b>%d of 10</b><span class="sub2">%s</span></dd></div>' % (' class="bad"' if v[0] < 10 else '', n, v[0], lost(v[1]).replace(' a run', '')) for (n, h), v in zip(S, (a, b, c)))
                 + '</dl></div>')
    o.append('<p class="fine">%s.</p></div>' % '; '.join('%s is %s' % (n, hits(h)) for n, h in S))
    return '\n'.join(o)

def pars_table():
    t = lambda x: '%d:%02d' % (x // 60, x % 60)
    return ('<div class="scroll"><table class="chk pars7"><thead><tr><th scope="col">Level</th><th scope="col">Par was</th><th scope="col">Par now</th><th scope="col">Your recording</th></tr></thead><tbody>'
            + ''.join('<tr><th scope="row">%s&nbsp;&middot;&nbsp;%s</th><td class="num">%s</td><td class="num"><b>%s</b></td><td>%s</td></tr>' % (k, name, t(a), t(b), txt) for k, name, a, b, txt in P.P7_PARS)
            + '</tbody></table></div>')

def shots(rows, ver, cls=''):
    return ('<div class="p6shots%s">' % (' ' + cls if cls else '') + ''.join(
        '<figure><button class="shot" type="button" data-full="frames/%s.jpg" aria-label="Open the Version %d picture %s full size"><img src="frames/%s.jpg" width="%d" height="%d" loading="lazy" alt="%s"></button><figcaption><b>%s.</b> %s</figcaption></figure>'
        % (k, ver, plain(t), k, SIZES[k][0], SIZES[k][1], plain(c), t, c) for k, t, c in rows) + '</div>')

def pass7_result():
    total = sum(n for _, n, _ in P.P7_TESTS)
    o = ['<div class="result"><p><b>Done on 13 December and published as Version 15.</b> Thirteen items are fixed, one more is part done, and the workshop item is closed. The title screen shows V15 in its bottom right corner. What changed in play:</p>']
    o.append('<dl class="defs wide chg">' + ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % r for r in P.P7_CHANGES) + '</dl>')
    o.append(shots(P.P7_SHOTS, 15))
    o.append('<p class="fine">Version 15 in a desktop browser set to the 883 by 360 screen of your recording, with touch on. Not a phone.</p>')
    o.append('<h4>The scripted player, level by level</h4><p>The workshop now has a player that walks whole levels through the game&rsquo;s own buttons, with every enemy alive. It follows the quickest route the dead-end check found, squirts whatever the game&rsquo;s own aim says it can hit, jumps chappals, pumps when the tank is low and fights the bosses. It played each level 10 times at each setting.</p>')
    o.append(runs_table())
    o.append('<p class="fine">Direct run is its median time on DILLIWALA, over 30 runs for the two boss levels, where the fight makes the time vary, and over 10 for the rest. Lives lost is the average over the 10 runs, out of four.</p>')
    o.append('<p>On Version 14 the same player could not finish Level 2 or Level 7 on DILLIWALA in any of its 10 runs: the smog took all four lives every time. That is the plainest measure of what settling smog changes. On the other six levels it finishes on both versions.</p>')
    o.append('<h4>Par times</h4><p>Each par is four times the direct run above, to the nearest five seconds.</p>')
    o.append(pars_table())
    o.append('<p class="fine">The par is not shown on screen yet. Level 3 has gained the foam wave since the recording, so a run there will now take longer than 0:54.</p>')
    o.append('<h4>Where it differs from the catalog</h4><ul class="lim">' + ''.join('<li>%s %s</li>' % (ref(i), t) for i, t in P.P7_DIFFERS) + '</ul>')
    o.append('<h4>Checks</h4><p>%d checks in %d sets run against the built page in a browser, and all pass. Pass 6 ended with 162 in eight sets. The first-boss fights of pass 6 were played again on Version 15, and every number came out the same as on Version 14.</p>' % (total, len(P.P7_TESTS)))
    o.append('<div class="scroll"><table class="chk"><thead><tr><th scope="col">Set</th><th scope="col">Checks</th><th scope="col">What it covers</th></tr></thead><tbody>'
             + ''.join('<tr><th scope="row">%s</th><td class="num">%d</td><td>%s</td></tr>' % r for r in P.P7_TESTS) + '</tbody></table></div>')
    o.append('<h4>What this does not show</h4><ul class="lim">' + ''.join('<li><b>%s</b> %s</li>' % r for r in P.P7_LIMITS) + '</ul>')
    o.append('</div>')
    return '\n'.join(o)

def sizes_table():
    return ('<div class="scroll"><table class="chk pars7 sizes8"><thead><tr><th scope="col">In the strip</th><th scope="col">Was</th><th scope="col">Now</th><th scope="col">On your phone</th></tr></thead><tbody>'
            + ''.join('<tr><th scope="row">%s</th><td class="num">%d px</td><td class="num"><b>%d px</b></td><td class="num">%s mm</td></tr>' % r for r in P.P8_SIZES)
            + '</tbody></table></div>')

def pass8_result():
    total = sum(n for _, n, _ in P.P8_TESTS)
    by_level = ', '.join(('%.1f' if v < 1 else '%.0f') % v for v in P.P8_PLATES[:-1]) + ' and ' + '%.0f' % P.P8_PLATES[-1] + '%'
    o = ['<div class="result"><p><b>Done on 13 December and published as Version 16.</b> Six items are fixed and one is part done. No level was edited and no rule of play changed: this pass is about what the phone shows. The title screen shows V16 in its bottom right corner. What changed:</p>']
    o.append('<dl class="defs wide chg">' + ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % r for r in P.P8_CHANGES) + '</dl>')
    o.append(shots(P.P8_SHOTS, 16))
    o.append('<p class="fine">Versions 15 and 16 in a desktop browser set to the 883 by 360 screen of your recording, with touch on. Not a phone.</p>')
    o.append('<h4>How big things are now</h4><p>Heights in game pixels, read off the drawn picture by the new check, and in millimetres on a 6.7-inch phone that shows the game at 3 screen pixels a game pixel, as in your recording.</p>')
    o.append(sizes_table())
    o.append('<p class="fine">The catalog&rsquo;s 1.1 mm for the hearts and 1.5 mm for the drops were read off the video. As drawn they were 8 and 12 pixels: 1.2 and 1.9 mm.</p>')
    o.append('<h4>Doors under the thumbs</h4><p>The new check stands Dave on each of the 1,347 tiles he can stand on in the eight levels, facing each way, with the view settled, peeking up and, in a boss&rsquo;s level, lifted for the boss: 6,036 cases at each of three phone sizes. In none of them is he under the pad or a button. In none is a door, tap, checkpoint, tub or trunk under one while he stands at it or faces it to squirt.</p>'
             '<p>A door he is not standing at is another matter. At the size of your recording some door is a quarter or more under a thumb in 495 of those 6,036 cases, 8%%. For Levels 1 to 8 that is %s. Each of those doors has its plate, and no other door has one: a second, finer measurement of what the controls cover agrees with the game&rsquo;s own in every case. A plate is never under a control or under the ENTER button, and never over Dave or another plate. While the ENTER button is up, a plate for FIRE moves from above FIRE to its left, because ENTER appears above FIRE.</p>' % by_level)
    o.append('<h4>Has play changed?</h4><p>It should not have, and by these measures it has not.</p><ul class="lim">'
             '<li><b>The first boss.</b> The two scripted players of pass 6 fought him again, 30 fights at each of the three settings. Every number is the same as on Versions 14 and 15.</li>'
             '<li><b>Whole levels at the phone&rsquo;s view.</b> The scripted player of pass 7 ran each level five times on DILLIWALA with the picture 883 pixels wide and running 172 and 196 pixels past the ends. It finished all 40 runs. It lost no life in Levels 1 to 7 and 1.4 a run in Level 8, as in pass 7, and each median time is within a second of pass 7&rsquo;s.</li>'
             '<li><b>The desktop strip.</b> Drawn pixel for pixel as Version 15 drew it, in the two states compared. The steady head of the last life is the one intended difference.</li>'
             '<li><b>Speed.</b> Left to run in the browser for six seconds, the loop made 60.1 steps a second.</li></ul>')
    o.append('<h4>Using the frame meter</h4><ol class="lim">'
             '<li>Pause, move to FRAME METER: OFF and choose it, so that it reads ON. Resume. It stays on until you switch it off.</li>'
             '<li>Play as usual and record for more than two minutes. In the last recording the late frames began at about 2:00.</li>'
             '<li>The first line is the screen&rsquo;s refresh rate as the game measures it. The second is ONE STEP A FRAME at 60 Hz, ONE STEP IN 2 FRAMES at 120, or STEPS BY THE CLOCK at any other rate. The third is LATE, the number of frames in the last ten seconds that came 29 ms or more after the one before, and MAX, the longest gap in milliseconds. The fourth is GAME, the game&rsquo;s own work in a frame, average and worst.</li></ol>'
             '<p>If LATE climbs while GAME stays at a millisecond or two, the game&rsquo;s own work is not what makes frames late: the phone or the recorder is. If GAME climbs with it, something in the game grows as a level goes on, and I will look for it.</p>')
    o.append('<h4>Where it differs from the catalog</h4><ul class="lim">' + ''.join('<li>%s %s</li>' % (ref(i), t) for i, t in P.P8_DIFFERS) + '</ul>')
    o.append('<h4>Checks</h4><p>%d checks in %d sets run against the built page in a browser, and all pass. Pass 7 ended with 300 in 13. The new set was tried against deliberate faults: with the view stopped at the level&rsquo;s ends 12 of its checks fail, and with the plate rule loosened and one button&rsquo;s circle moved 20 pixels 6 fail.</p>' % (total, len(P.P8_TESTS)))
    o.append('<div class="scroll"><table class="chk"><thead><tr><th scope="col">Set</th><th scope="col">Checks</th><th scope="col">What it covers</th></tr></thead><tbody>'
             + ''.join('<tr><th scope="row">%s</th><td class="num">%d</td><td>%s</td></tr>' % r for r in P.P8_TESTS) + '</tbody></table></div>')
    o.append('<h4>What this does not show</h4><ul class="lim">' + ''.join('<li><b>%s</b> %s</li>' % r for r in P.P8_LIMITS) + '</ul>')
    o.append('</div>')
    return '\n'.join(o)

# ---- pass 9: sound ----
def mmss1(sec): sec = int(round(sec)); return '%d:%02d' % (sec // 60, sec % 60)
def db1(v): return ('&minus;%.1f' % -v) if v < 0 else ('+%.1f' % v)
def clip(name, title, detail=None):
    c = SND['clips'][name]; t = mmss1(c['seconds']) if c['seconds'] >= 10 else ('%.1f s' % c['seconds'])
    return ('<button class="clip" type="button" data-src="%s" data-len="%s" aria-pressed="false"><span class="clip-ic" aria-hidden="true"></span><span class="clip-t"><b>%s</b>%s</span><span class="clip-d">%s</span><span class="clip-bar" aria-hidden="true"><i></i></span></button>'
            % (c['file'], t, title, '<span>%s</span>' % detail if detail else '', t))
def clips(rows, cls=''): return '<div class="clips %s">' % cls + ''.join(clip(*r) for r in rows) + '</div>'

FX_NAMES = {'land': 'landing', 'spit': 'spit', 'pickup': 'pickup'}
def fx_plot(W, H, narrow):
    L, Rr = (14, 14) if narrow else (96, 22)
    x0, x1 = -66.0, -8.0
    X = lambda v: L + (v - x0) / (x1 - x0) * (W - L - Rr)
    y16, y17, half = (66, 150, 12) if narrow else (58, 132, 12)
    uid = 'n' if narrow else 'w'
    rows = sorted(SND['fx'], key=lambda r: r['a'])
    both = [r for r in rows if r['a16'] is not None]
    o = ['<svg viewBox="0 0 %d %d" role="img" aria-labelledby="fx-t%s fx-d%s"><title id="fx-t%s">How loud each effect is, on Version 16 and on Version 17</title><desc id="fx-d%s">On Version 16 the %d effects are spread from %.0f to %.0f dB under full level. On Version 17 the %d effects lie between %.0f and %.0f.</desc>'
         % (W, H, uid, uid, uid, uid, len(both), -min(r['a16'] for r in both), -max(r['a16'] for r in both), len(rows), -min(r['a'] for r in rows), -max(r['a'] for r in rows))]
    for v in range(-60, -9, 10):
        o.append('<line class="grid" x1="%.1f" x2="%.1f" y1="%d" y2="%d"/><text class="ax" x="%.1f" y="%d" text-anchor="middle">&minus;%d</text>' % (X(v), X(v), y16 - 30, y17 + half + 2, X(v), H - 24, -v))
    o.append('<text class="ax" x="%.1f" y="%d" text-anchor="end">dB under full level</text>' % (W - Rr, H - 6))
    if narrow:
        o.append('<text class="ax dn" x="%d" y="%d">Version 16</text><text class="ax dn" x="%d" y="%d">Version 17</text>' % (L, y16 - 36, L, y17 - 22))
    else:
        o.append('<text class="ax dn" x="8" y="%d">Version 16</text><text class="ax dn" x="8" y="%d">Version 17</text>' % (y16 + 4, y17 + 4))
    # the same effect on both rows, for three of them
    for k in (['land', 'pickup'] if narrow else ['land', 'spit', 'pickup']):
        r = next(x for x in rows if x['name'] == k)
        o.append('<line class="lnk" x1="%.1f" y1="%d" x2="%.1f" y2="%d"/><text class="ax dn" x="%.1f" y="%d" text-anchor="middle">%s</text>' % (X(r['a16']), y16 + half, X(r['a']), y17 - half, X(r['a16']), y16 - half - 6, FX_NAMES[k]))
    for r in both: o.append('<g><title>%s: %.1f dB under full level on Version 16</title><rect class="th" x="%.1f" y="%d" width="7" height="%d"/><line class="t16" x1="%.1f" x2="%.1f" y1="%d" y2="%d"/></g>' % (r['name'], -r['a16'], X(r['a16']) - 3.5, y16 - half, half * 2, X(r['a16']), X(r['a16']), y16 - half, y16 + half))
    for r in rows: o.append('<g><title>%s: %.1f dB under full level on Version 17%s</title><rect class="th" x="%.1f" y="%d" width="7" height="%d"/><line class="t17" x1="%.1f" x2="%.1f" y1="%d" y2="%d"/></g>' % (r['name'], -r['a'], '' if r['a16'] is not None else ' (new)', X(r['a']) - 3.5, y17 - half, half * 2, X(r['a']), X(r['a']), y17 - half, y17 + half))
    # where the music sits, on average
    mx = X(-22.5)
    o.append('<path class="mus" d="M%.1f %d l5 8 h-10 z"/><text class="ax dn" x="%.1f" y="%d" text-anchor="middle">the music, on average</text>' % (mx, y17 + half + 5, mx, y17 + half + 27))
    o.append('</svg>')
    return '<div class="plot %s">' % ('only-n' if narrow else 'only-w') + '\n'.join(o) + '</div>'

def fx_chart():
    rows = sorted(SND['fx'], key=lambda r: (r['a16'] if r['a16'] is not None else 0))
    body = ''.join('<tr><th scope="row">%s</th><td class="num">%s</td><td class="num">%s</td><td class="num">%s</td></tr>'
                   % (r['name'], db1(r['a16']) if r['a16'] is not None else 'new', db1(r['a']), ('+%.1f' % (r['a'] - r['a16'])) if r['a16'] is not None else '') for r in rows)
    return ('<figure class="chart"><div class="chart-h"><h5>Every effect, before and after</h5><p class="fine">The loudest twentieth of a second of each effect, weighted as the ear weights pitch. One tick an effect. Further right is louder.</p></div>'
            + fx_plot(720, 226, False) + fx_plot(400, 246, True) +
            '<figcaption class="clegend"><span class="key"><i class="k-t16"></i>An effect on Version 16</span><span class="key"><i class="k-t17"></i>On Version 17</span><span class="key"><i class="k-lnk"></i>The same effect on both</span><span class="key"><i class="k-mus"></i>The music&rsquo;s average level</span></figcaption>'
            '<details class="tv"><summary>Show every effect as a table</summary><div class="scroll"><table><thead><tr><th scope="col">Effect</th><th scope="col">Version 16</th><th scope="col">Version 17</th><th scope="col">Change, dB</th></tr></thead><tbody>' + body + '</tbody></table></div></details></figure>')

MARK_NAMES = {'bell': 'Cycle-rickshaw bell', 'cooker': 'Pressure cooker', 'auto': 'An auto passing', 'bus': 'A bus pulling in', 'horn': 'Auto horn', 'owl': 'Owl', 'koel': 'Koel', 'kite': 'Kite paper', 'crow': 'Crow'}
PLACE_NAMES = {'1': 'Level 1, the lane', '2': 'Level 2, the street', '3': 'Level 3, the baoli', '4': 'Level 4, the garden', '5': 'Level 5, the flats', '6': 'Level 6, Malcha Mahal', '7': 'Level 7, the Yamuna', '8': 'Level 8, India Gate'}
THEME_NAMES = {'purani': 'Purani Dilli', 'cp': 'Connaught Place', 'baoli': 'the baoli', None: None}
def heard_table():
    waits = {(k, m[0]): (m[1], m[2]) for k, P_ in SND['info']['places'].items() for m in P_['marks']}
    o = ['<div class="scroll"><table class="chk heard9"><thead><tr><th scope="col">Place</th><th scope="col">Mark</th><th scope="col">Comes round every</th><th scope="col">Clears the music by</th><th scope="col">At a busy moment</th><th scope="col">Clears the place sound alone by</th></tr></thead><tbody>']
    for r in SND['heard']:
        w = waits[(r['level'], r['mark'])]
        o.append('<tr><th scope="row">%s</th><td>%s</td><td class="num">%d to %d s</td><td class="num">%s</td><td class="num">%s</td><td class="num">%s dB</td></tr>'
                 % (PLACE_NAMES[r['level']], MARK_NAMES[r['mark']], w[0], w[1], ('%s dB <span class="sub2">%s</span>' % (db1(r['typical']), THEME_NAMES[r['theme']])) if r['theme'] else '<span class="sub2">no theme here</span>', (db1(r['busy']) + ' dB') if r['theme'] else '', db1(r['alone'])))
    o.append('</tbody></table></div>')
    return ''.join(o)

def pass9_result():
    total = sum(n for _, n, _ in P.P9_TESTS)
    sc = {x['name']: x for x in SND['scenes']}
    o = ['<div class="result"><p><b>Done on 14 December and published as Version 17.</b> Six items are fixed. No level was edited and no rule of play changed: this pass is about what the game sounds like. The title screen shows V17 in its bottom right corner. I cannot hear any of it, so this section starts with the sound itself.</p>']
    o.append('<h4>Listen</h4><p>Every clip is what the game puts out, at the game&rsquo;s own level, so set your volume once on the tour and leave it there. Press a clip to play it and press it again to stop.</p><p class="fine" id="clip-live" role="status" aria-live="polite"></p>')
    o.append(clips([P.P9_TOUR], 'one'))
    o.append('<h5>The effects, before and after</h5>' + clips(P.P9_AB) + '<p class="fine">Effects only: no music and no place sound in either clip.</p>')
    o.append('<h5>The five themes</h5>' + clips(P.P9_THEMES) + '<p class="fine">Each clip is one pass through a loop. They are drawn as notes further down.</p>')
    o.append('<h5>Place sound</h5>' + clips(P.P9_PLACES) + '<p class="fine">Place sound on its own, as it is wherever no theme is playing. Under a theme it is 7 dB lower than this.</p>')
    o.append('<h5>Sound marks</h5>' + clips([('mark-' + k, t) for k, t in P.P9_MARKS], 'sm') + '<p class="fine">Each mark alone, brought up to one level so that it can be judged. In the game the first nine belong to places and are far quieter than this, as in the place clips above. The rest are played at about the level of an effect.</p>')
    o.append('<h4>What changed</h4><dl class="defs wide chg">' + ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % r for r in P.P9_CHANGES) + '</dl>')
    o.append(shots(P.P9_SHOTS, 17))
    o.append('<p class="fine">The menu is Version 17 in a desktop browser set to the 883 by 360 screen of your recording. The other pictures are drawn from the game&rsquo;s own sound, worked out without being played.</p>')
    o.append('<h4>How loud things are now</h4>')
    o.append(fx_chart())
    o.append('<p>The music comes out about 22 dB under full level on average. Place sound sits 11 to 15 dB under the music, and 7 dB higher than that where there is no theme. In the tour at the top, the stretches with music measure %.0f to %.0f dB under full level and the garden on its own %.0f. The highest peak anywhere in the tour is %.1f dB under full level.</p>'
             % (-max(sc[k]['a'] for k in ('title', 'level 1', 'level 2', 'level 2 (Palika)', 'level 3', 'level 4 (boss)')), -min(sc[k]['a'] for k in ('title', 'level 1', 'level 2', 'level 2 (Palika)', 'level 3', 'level 4 (boss)')), -sc['level 4']['a'], -sc['tour']['peak']))
    ov = sorted(SND['over'], key=lambda r: r['busy'])
    o.append('<h4>Can it be heard over the music?</h4><p>One sound is heard over another when, in at least one band of pitch, it is about as strong as what covers it. So each mark of a place was split into 17 bands, from 200 Hz to 8 kHz, and set at its loudest eighth of a second against that place&rsquo;s theme, at a typical moment of the theme and at a busy one. The figure is by how many dB the mark clears the music in its best band.</p>')
    o.append(heard_table())
    o.append('<p class="fine">A minus at a busy moment means the mark is covered there and heard in the gaps. Over a tune it is the auto&rsquo;s toot that carries; its putter is heard between phrases, or with MUSIC turned down.</p>')
    o.append('<p>The same was done for all %d effects against every theme that plays in a level. Each clears each theme at a typical moment, a landing by the least: %.1f dB. At a theme&rsquo;s busiest moments three can be covered: a landing, a single drop into the tank and a refill&rsquo;s glug, the three that were made quiet on purpose. Every warning clears the busiest moment of every theme, a cough by the least: %.1f dB.</p>'
             % (len(ov), min(r['typical'] for r in ov), next(r['busy'] for r in ov if r['name'] == 'cough')))
    o.append('<h4>Has play changed?</h4><p>It should not have, and by these measures it has not.</p><ul class="lim">'
             '<li><b>Whole levels.</b> The scripted player of pass 7 ran each of the eight levels four times on Version 16 and four times on Version 17, with the same dice. All 32 runs came out the same, to the tenth of a second and the life.</li>'
             '<li><b>The first boss.</b> The two scripted players of pass 6 fought him again, 30 fights at each of the three settings. Every number is the same as on Versions 14, 15 and 16.</li>'
             '<li><b>One mistake on the way.</b> The line that tells the sound a smog cloud has come close first went in between an <code>if</code> and its <code>else</code>, and clouds drifted home when they should have chased. The scripted player&rsquo;s runs of Level 8 fell from about 70 seconds to 61.5 with no life lost, the par check failed, and the line was moved. That build was never published.</li>'
             '<li><b>Chance.</b> The marks of a place come at times chosen by dice of their own. The game&rsquo;s dice are not touched, so the sound cannot change what happens in play.</li>'
             '<li><b>Speed.</b> One step of the game with sound on takes 0.06 ms here. Saying what should be playing, 60 times a second, makes nothing new unless something has changed.</li></ul>')
    o.append('<h4>Setting the levels</h4><ol class="lim">'
             '<li>Pause and choose SOUND.</li>'
             '<li>Tap MUSIC, EFFECTS or PLACE SOUND to step it round: three boxes is the mix as made, four is louder, then OFF, one and two. On a keyboard, left and right move it.</li>'
             '<li>BACK, then RESUME. The levels are kept for next time.</li></ol>'
             '<p>If the music gets in the way, MUSIC at two boxes is 6 dB down. If the game is too quiet at half volume, try MUSIC and EFFECTS at four boxes and tell me: the whole mix can be raised.</p>')
    o.append('<h4>Where it differs from the catalog</h4><ul class="lim">' + ''.join('<li>%s %s</li>' % (ref(i), t) for i, t in P.P9_DIFFERS)
             + '<li><b>The engine.</b> Two small changes, neither of which alters play: a pickup now says what was picked up, so that a token can ring like a coin, and a smog cloud says when it has come close.</li></ul>')
    o.append('<h4>Checks</h4><p>%d checks in %d sets run against the built page in a browser, and all pass. Pass 8 ended with 377 in 14. The new set was tried against six deliberate faults, and noticed each: the effects back at their old level (7 of its checks fail), the limiter switched off (8), one mark turned down (2), the spit&rsquo;s lift taken away (2), a boss&rsquo;s theme that never starts (2), and a bar of the title march one step short (5).</p>' % (total, len(P.P9_TESTS)))
    o.append('<div class="scroll"><table class="chk"><thead><tr><th scope="col">Set</th><th scope="col">Checks</th><th scope="col">What it covers</th></tr></thead><tbody>'
             + ''.join('<tr><th scope="row">%s</th><td class="num">%d</td><td>%s</td></tr>' % r for r in P.P9_TESTS) + '</tbody></table></div>')
    o.append('<h4>What this does not show</h4><ul class="lim">' + ''.join('<li><b>%s</b> %s</li>' % r for r in P.P9_LIMITS) + '</ul>')
    o.append('</div>')
    return '\n'.join(o)

# ---- pass 10: the map and the money ----
def stations_table():
    return ('<div class="scroll"><table class="chk stn10"><thead><tr><th scope="col">Level</th><th scope="col">Station</th><th scope="col">Lines</th><th scope="col">The ride from the level before</th><th scope="col">Tokens</th><th scope="col">To cure</th><th scope="col">Par</th></tr></thead><tbody>'
            + ''.join('<tr><th scope="row">%s. %s</th><td>%s</td><td>%s</td><td>%s</td><td class="num">%d</td><td class="num">%s</td><td class="num">%s</td></tr>' % r for r in P.P10_STATIONS)
            + '</tbody></table></div>')

def pass10_result():
    F = P.P10_FACTS; total = sum(n for _, n, _ in P.P10_TESTS)
    assert total == F['checks'] and len(P.P10_TESTS) == F['sets'], (total, len(P.P10_TESTS))
    o = ['<div class="result"><p><b>Done on 14 December and published as Version 18.</b> Fourteen of the pass&rsquo;s items are fixed and one is part done. The Malcha Mahal retitle, which was down for a later pass, is fixed with them. The title screen shows V18 in its bottom right corner. This pass changes how the game is got around and what it pays. The levels themselves are as they were, but for a postcard in each.</p>']
    o.append('<h4>The map</h4>' + shots([P.P10_MAP], 18, 'one'))
    o.append(stations_table())
    o.append('<p class="fine">The ride is the one the game works out from the level before. Tokens are all those in the level. To cure is the number of people whose cure wins the second star; Level 4 has tubs to flush in their place.</p>')
    o.append('<h4>What changed</h4><dl class="defs wide chg">' + ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % r for r in P.P10_CHANGES) + '</dl>')
    o.append(shots(P.P10_SHOTS, 18))
    o.append('<p class="fine">Version 18 in a desktop browser set to the 883 by 360 screen of your recording, with touch on, and to 400 by 780 for the upright one. Not a phone.</p>')
    o.append('<h4>What things cost and pay</h4>' + deflist(P.P10_COSTS, 'wide'))
    o.append('<h4>Trying it</h4><ol class="lim">' + ''.join('<li>%s</li>' % t for t in P.P10_TRY) + '</ol>')
    o.append('<h4>The whole game, by the scripted player</h4><p>The scripted player of pass 7 now plays the game the way a person has to: PLAY, a toughness, the map, each station as the map offers it, the ride, the level under the real rules, its tally, and back to the map, through to the last boss and the ending.</p>'
             '<p>On DILLIWALA it clears all eight levels in %d seconds of play and loses %s. It finds %d of the 49 tokens, pays for all %s rides and ends with %d in the wallet. It wins %d of the 24 stars and %s TEZ medals, and scores %s. At the end the books balance: every token banked is in the wallet or was spent on a fare, and the score is the eight stations added up.</p>'
             '<p>On other throws of the dice it scores %s on AARAAM SE and %s on DILLIWALA. On 1991 it cannot get through Level 6, and could not on Version 17 either.</p>'
             % (F['secs'], 'one life' if F['lost'] == 1 else '%d lives' % F['lost'], F['found'], 'seven' if F['paid'] == 7 else str(F['paid']), F['wallet'], F['stars'], 'all eight' if F['tez'] == 8 else str(F['tez']), format(F['score'], ','), F['easy'], F['dilli']))
    o.append('<h4>Has play changed?</h4><p>Inside a level, for a player who has bought nothing, it should not have. By these measures it has not.</p><ul class="lim">'
             '<li><b>Whole levels.</b> The scripted player ran each of the eight levels four times on Version 17 and four times on Version 18, with the same dice, on each of the three settings. All 96 runs came out the same, to the tenth of a second and the life.</li>'
             '<li><b>The first boss.</b> The two scripted players of pass 6 fought him again, 30 fights at each of the three settings. Every number is the same as on Versions 14 to 17.</li>'
             '<li><b>Chance.</b> None of the new rules throws the game&rsquo;s dice, which is why those runs can match at all.</li>'
             '<li><b>What did change, on purpose.</b> What things pay: cures, josh, the toughness. What a life costs: the potli. And the pichkari, once an upgrade is bought.</li></ul>')
    o.append('<h4>Where it differs from the catalog</h4><ul class="lim">' + ''.join('<li>%s %s</li>' % (ref(i), t) for i, t in P.P10_DIFFERS) + '</ul>'
             '<p>Also changed, and not in the catalog:</p><ul class="lim">' + ''.join('<li>%s</li>' % t for t in P.P10_ALSO) + '</ul>')
    o.append('<h4>Checks</h4><p>%d checks in %d sets run against the built page in a browser, and all pass. Pass 9 ended with 437 in 15. The new set was tried against %d deliberate faults, one at a time: the multiplier left off the score, a potli of half the purse, a ride that is not charged for, a star that can be lost again, a station&rsquo;s name written across a line, a tap on a row that buys, and the like. %s</p>'
             % (total, len(P.P10_TESTS), F['mutants'], 'It noticed every one: 47 by a named check that failed, and three by stopping with an error part of the way through, which fails the set as well.' if F['caught'] == F['mutants'] else 'It noticed %d of them.' % F['caught']))
    o.append('<p>The checks and the pictures for this page also caught faults in my own first build of the pass, all put right before anything was published: a dropped potli was announced twice, three station names ran under the ring round a picked station, a ride went on calling its change of trains to the end of the line, the longer pause menu lay over the HUD on a phone, and a second tap on a row of the bazaar bought it, where the first row is picked the moment the bazaar opens.</p>')
    o.append('<div class="scroll"><table class="chk"><thead><tr><th scope="col">Set</th><th scope="col">Checks</th><th scope="col">What it covers</th></tr></thead><tbody>'
             + ''.join('<tr><th scope="row">%s</th><td class="num">%d</td><td>%s</td></tr>' % r for r in P.P10_TESTS) + '</tbody></table></div>')
    o.append('<h4>What this does not show</h4><ul class="lim">' + ''.join('<li><b>%s</b> %s</li>' % r for r in P.P10_LIMITS) + '</ul>')
    o.append('</div>')
    return '\n'.join(o)

RESULT = {'6': pass6_result, '7': pass7_result, '8': pass8_result, '9': pass9_result, '10': pass10_result}

def passes():
    o = ['<ol class="plan">']
    for p in P.PASSES:
        done = p.get('done')
        o.append('<li data-n="%s"%s><div class="ph2"><h3>%s</h3><span class="eff" title="Size of the pass">%s</span>%s</div><p>%s</p>%s<p class="refs">%s</p>%s</li>'
                 % (p['n'], ' class="done" id="pass%s"' % p['n'] if done else '', p['title'], p['size'], '<span class="fixed"><i></i>Done</span>' if done else '', p['text'],
                    '' if done else '<p class="after"><span class="lab">After it</span> %s</p>' % p['after'], refs(p['items']), RESULT[p['n']]() if done else ''))
    o.append('</ol>')
    return '\n'.join(o)

def decisions():
    o = ['<ol class="ask dec">']
    for q, a, then, mine in P.DECISIONS:
        o.append('<li%s><h3>%s</h3><p class="ans">%s</p><p>%s</p></li>' % (' class="mine"' if mine else '', q, a, then))
    o.append('</ol>')
    return '\n'.join(o)

# ---------------------------------------------------------------- css
CSS_NEW = r'''
/* ---- additions for the second review and the plan ---- */
:root { --on-accent: #ffffff; --river: #b9d7f0; --m-yellow: #d9a900; --m-pink: #d6559a; --m-violet: #7d55c7; --sky: #d9dcec; --foot: #a9a7b8; --hudc: #2b2740; --hud-ink: #ffffff; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --on-accent: #1a1206; --river: #27425c; --m-yellow: #f2c81e; --m-pink: #ea79b4; --m-violet: #a283e6; --sky: #2a2740; --foot: #1b1826; --hudc: #0b0910; --hud-ink: #eceaf4; } }
:root[data-theme="dark"] { --on-accent: #1a1206; --river: #27425c; --m-yellow: #f2c81e; --m-pink: #ea79b4; --m-violet: #a283e6; --sky: #2a2740; --foot: #1b1826; --hudc: #0b0910; --hud-ink: #eceaf4; }
.answer { display: grid; gap: 6px; padding: 14px 18px; border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: 0 10px 10px 0; background: var(--surface); }
.answer h2 { font-size: 17px; margin: 0; }
.answer p { color: var(--ink-2); max-width: 78ch; }
.xl { position: absolute; top: 0; width: 8px; height: 8px; margin-left: -4px; background: var(--good); transform: rotate(45deg); }
.xl::before { content: ""; position: absolute; inset: -9px; }
.k-xl { background: var(--good); width: 9px !important; height: 9px !important; border-radius: 0 !important; transform: rotate(45deg); }
.tl-sub { height: 14px; }
.keep ul li b { color: var(--ink); font-weight: 600; }
.chart { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 18px 18px 14px; display: grid; gap: 12px; min-width: 0; }
.chart-h { display: grid; gap: 2px; }
.plot { position: relative; }
.plot svg { display: block; width: 100%; height: auto; }
.only-n { display: none; }
.hit { position: absolute; top: 4%; bottom: 14%; border-radius: 3px; }
.hit:hover, .hit:focus-visible { background: rgba(127, 127, 150, 0.22); outline: none; }
.hit[data-tip]:hover::after, .hit[data-tip]:focus-visible::after { bottom: auto; top: 4px; }
svg text { font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.ax { fill: var(--muted); font-size: 11px; font-variant-numeric: tabular-nums; }
.dn { fill: var(--ink-2); }
.grid { stroke: var(--line); stroke-width: 1; }
.tk { stroke: var(--muted); stroke-width: 1; }
.half { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 4 4; }
.ser { fill: none; stroke: var(--series); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.end { fill: var(--series); stroke: var(--surface); stroke-width: 2; }
.band { fill: var(--warn); opacity: 0.3; }
.dm { fill: var(--crit); stroke: var(--surface); stroke-width: 2; }
.lab-d { fill: var(--ink); font-size: 13px; font-weight: 600; }
.clegend, .mlegend { display: flex; flex-wrap: wrap; gap: 6px 16px; align-items: center; font-size: 13px; color: var(--ink-2); }
.k-ser { background: var(--series); height: 3px !important; }
.k-band { background: var(--warn); opacity: 0.45; }
.k-dm { background: var(--crit); width: 9px !important; height: 9px !important; border-radius: 0 !important; transform: rotate(45deg); }
.tv summary, .allf summary { cursor: pointer; color: var(--accent); font-weight: 500; font-size: 14px; padding: 4px 0; }
.tv table { max-width: 420px; margin-top: 8px; }
.bars { display: grid; gap: 9px; max-width: 620px; }
.bar-row { display: grid; grid-template-columns: 104px minmax(0, 1fr) 118px; gap: 10px; align-items: center; font-size: 13.5px; }
.bar-track { display: block; height: 14px; background: var(--surface-2); border-radius: 4px; }
.bar-fill { display: block; height: 14px; background: var(--series); border-radius: 4px; min-width: 3px; }
.bar-v { font-variant-numeric: tabular-nums; color: var(--ink-2); white-space: nowrap; }
.lays { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px; }
.lay { display: grid; gap: 8px; min-width: 0; }
.lay svg { display: block; width: 100%; height: auto; }
.ph { fill: var(--surface-2); stroke: var(--line); }
.appbar { fill: var(--deemph); opacity: 0.55; }
.nav { fill: var(--deemph); opacity: 0.35; }
.sky { fill: var(--sky); } .foot { fill: var(--foot); } .fl { stroke: var(--ink); stroke-width: 1.5; }
.hud { fill: var(--hudc); }
.dt { fill: var(--hud-ink); font-size: 6.5px; font-weight: 600; letter-spacing: 0.04em; }
.db { fill: var(--hud-ink); font-size: 17px; font-weight: 600; letter-spacing: 0.04em; }
.dl { fill: var(--ink-2); font-size: 13px; }
.dave { fill: var(--series); } .zom { fill: var(--good); }
.pad { fill: none; stroke: var(--ink); stroke-width: 1.5; opacity: 0.7; }
.dcap { fill: var(--ink-2); font-size: 13px; }
.fgroup-h { display: grid; gap: 2px; padding-top: 22px; }
.fgroup-h p { color: var(--muted); font-size: 14px; }
.fh h4 { font-size: 16px; }
.sheets { display: grid; gap: 18px; margin-top: 12px; }
.sheets figure { display: grid; gap: 6px; }
.mapwrap { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); gap: 24px; align-items: start; }
.mapfig { background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 12px 12px 14px; display: grid; gap: 10px; min-width: 0; }
.mapfig svg { display: block; width: 100%; height: auto; }
.river { fill: none; stroke: var(--river); stroke-width: 18; stroke-linecap: round; }
.ring { fill: none; stroke: var(--muted); stroke-width: 2; stroke-dasharray: 3 5; }
.ln { fill: none; stroke-width: 3.5; stroke-linejoin: round; stroke-linecap: round; }
.ln-y { stroke: var(--m-yellow); } .ln-b { stroke: var(--series); } .ln-p { stroke: var(--m-pink); } .ln-v { stroke: var(--m-violet); }
.run { fill: none; stroke: var(--accent); stroke-width: 9; stroke-linecap: round; opacity: 0.55; }
.stn { fill: var(--surface); stroke: var(--ink-2); stroke-width: 1.5; }
.pm { fill: var(--muted); font-size: 11px; }
.pl { fill: var(--ink); font-size: 13.5px; font-weight: 600; paint-order: stroke; stroke: var(--surface); stroke-width: 3.5px; stroke-linejoin: round; }
.ps { fill: var(--ink-2); font-size: 11px; paint-order: stroke; stroke: var(--surface); stroke-width: 3px; stroke-linejoin: round; }
.pinm circle { stroke: var(--surface); stroke-width: 2; }
.pinm.old circle { fill: var(--ink); } .pinm.old .pk { fill: var(--bg); }
.pinm.new circle { fill: var(--accent); } .pinm.new .pk { fill: var(--on-accent); }
.pinm.opt circle { fill: var(--surface); stroke: var(--accent); stroke-width: 2.5; } .pinm.opt .pk { fill: var(--accent); }
.pk { font: 600 12px/1 "JetBrains Mono", ui-monospace, Menlo, monospace; }
.mk { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; font: 600 12px/1 var(--mono); font-style: normal; flex: none; box-sizing: border-box; }
.mk.old { background: var(--ink); color: var(--bg); } .mk.new { background: var(--accent); color: var(--on-accent); } .mk.opt { border: 2px solid var(--accent); color: var(--accent); }
.mkey { display: inline-flex; align-items: center; gap: 7px; }
.sw { display: inline-block; width: 24px; height: 0; }
.runs { min-width: 760px; }
.sw-run { border-top: 6px solid var(--accent); opacity: 0.6; border-radius: 3px; }
.sw-ring { border-top: 2px dashed var(--muted); }
.stbl { min-width: 0; }
.cmp th, .cmp td { padding: 9px 14px 9px 0; }
.cmp tbody th { white-space: normal; }
.stg td:first-child { width: 30px; padding-right: 8px; }
.stg td, .stg th { font-size: 13.5px; }
.stage { display: grid; gap: 14px; padding: 22px 0 24px; border-top: 1px solid var(--line); scroll-margin-top: 12px; }
.stage-h { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; }
.badge { display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 600 14px/1 var(--mono); flex: none; }
.badge.opt { background: none; border: 2px solid var(--accent); color: var(--accent); box-sizing: border-box; }
.stage-h h3 { font: 400 13px/1.7 var(--display); letter-spacing: 0.01em; }
.stage .place { flex-basis: 100%; color: var(--ink-2); max-width: 78ch; }
.stage .asked { flex-basis: 100%; font-size: 13px; color: var(--muted); }
.stage-b { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 14px 36px; align-items: start; }
.stage-b .col { display: grid; gap: 10px; align-content: start; min-width: 0; }
.stage-b ul { padding-left: 18px; display: grid; gap: 8px; color: var(--ink-2); }
.stage-b li b { color: var(--ink); font-weight: 600; }
.idea { font-size: 17px; line-height: 1.45; color: var(--ink); }
.dl div { display: grid; gap: 3px; }
.dl p { color: var(--ink-2); font-size: 14.5px; }
.sub { display: grid; gap: 12px; margin-top: 14px; }
.sub > p { color: var(--ink-2); max-width: 72ch; }
.defs { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 0 28px; margin: 0; }
.defs div { padding: 9px 0; border-top: 1px solid var(--line); display: grid; gap: 2px; align-content: start; }
.defs dt { font-weight: 600; font-size: 14.5px; }
.defs dd { margin: 0; color: var(--ink-2); font-size: 14px; }
.defs.wide { grid-template-columns: minmax(0, 1fr); max-width: 86ch; }
.made { display: flex; height: 26px; border-radius: 5px; overflow: hidden; max-width: 620px; gap: 2px; background: var(--surface); }
.made span { display: block; height: 100%; background: var(--series); }
.made span:nth-child(2) { opacity: 0.62; } .made span:nth-child(3) { opacity: 0.36; }
.madek { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 13.5px; color: var(--ink-2); }
.madek i { display: inline-block; width: 12px; height: 10px; border-radius: 2px; background: var(--series); margin-right: 6px; }
.madek span:nth-child(2) i { opacity: 0.62; } .madek span:nth-child(3) i { opacity: 0.36; }
.kpis.k4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.chips { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 8px; }
.chips li { border: 1px solid var(--line); background: var(--surface); border-radius: 999px; padding: 4px 11px; font-size: 13.5px; color: var(--ink-2); }
.rules { padding: 14px 18px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink-2); max-width: 78ch; }
.plan { list-style: none; padding: 0; display: grid; gap: 0; }
.plan > li { display: grid; gap: 7px; padding: 16px 0 16px 78px; border-top: 1px solid var(--line); position: relative; }
.plan > li::before { content: attr(data-n); position: absolute; left: 0; top: 16px; min-width: 56px; box-sizing: border-box; padding: 0 8px; height: 28px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); font: 600 13px/26px var(--mono); text-align: center; color: var(--ink-2); }
.ph2 { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: baseline; }
.plan > li > p { color: var(--ink-2); max-width: 74ch; }
.plan .after { color: var(--ink); }
.plan .after .lab { margin-right: 6px; }
.ask { list-style: none; padding: 0; counter-reset: q; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 32px; }
.ask li { counter-increment: q; display: grid; gap: 4px; padding: 14px 0 14px 38px; border-top: 1px solid var(--line); position: relative; align-content: start; }
.ask li::before { content: counter(q); position: absolute; left: 0; top: 14px; width: 26px; height: 26px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 600 13px/26px var(--mono); text-align: center; }
.ask h3 { font-size: 16px; }
.ask p { color: var(--ink-2); font-size: 14.5px; }
.srcs { padding-left: 18px; display: grid; gap: 7px; color: var(--ink-2); font-size: 14px; max-width: 90ch; }
.srcs a { overflow-wrap: anywhere; }
.srcs span { color: var(--muted); }
.fixed.off i { background: var(--muted); border-radius: 2px; }
.idone.off { border-left-color: var(--muted); }
.plan > li.done::before { background: var(--good); border-color: var(--good); color: #fff; }
.plan .result { display: grid; gap: 12px; margin-top: 6px; padding: 14px 0 2px 16px; border-left: 3px solid var(--good); min-width: 0; }
.plan .result > * { min-width: 0; }
.plan .result p { color: var(--ink); max-width: 74ch; }
.plan .result p.fine { color: var(--muted); }
.plan .result h4 { margin-top: 8px; }
.plan .result h5 { margin: 0; font: 600 14.5px/1.35 var(--sans); }
.chg dt { font-size: 15px; }
.p6shots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 18px; }
.p6shots figure { display: grid; gap: 7px; align-content: start; min-width: 0; }
.p6shots.one { grid-template-columns: minmax(0, 1fr); max-width: 883px; }
.chk.stn10 { min-width: 760px; }
.stn10 td { color: var(--ink); }
.stn10 thead th:nth-child(n+5), .stn10 td.num { text-align: right; }
.p6shots figcaption { font-size: 13.5px; color: var(--ink-2); }
.p6shots figcaption b { color: var(--ink); font-weight: 600; }
.ft { display: grid; gap: 6px; min-width: 0; }
.fights, .chk { border-collapse: collapse; width: 100%; font-size: 14px; }
.fights { min-width: 660px; } .chk { min-width: 520px; }
.fights th, .fights td, .chk th, .chk td { padding: 7px 12px 7px 0; border-top: 1px solid var(--line); text-align: left; vertical-align: top; }
.fights thead th, .chk thead th { border-top: 0; font: 600 11px/1.3 var(--mono); letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); white-space: nowrap; }
.fights thead tr:first-child th { color: var(--ink-2); padding-bottom: 4px; vertical-align: bottom; }
.fights thead tr:first-child th[colspan] { text-align: center; }
.fights td.num, .fights thead tr + tr th, .chk td.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.fights thead tr + tr th { border-top: 0; }
.fights .gap { padding-left: 22px; border-left: 1px solid var(--line); }
.fights tbody th { font-weight: 600; white-space: nowrap; }
.fights .hits { display: block; font: 400 12px/1.4 var(--sans); color: var(--muted); }
.chk tbody th { font-weight: 600; white-space: nowrap; }
.fcards { gap: 0; }
.fcard { padding: 10px 0; border-top: 1px solid var(--line); display: grid; gap: 6px; }
.fcard h6 { margin: 0; font: 600 14.5px/1.35 var(--sans); display: flex; flex-wrap: wrap; gap: 2px 10px; align-items: baseline; }
.fcard .hits { font: 400 12.5px/1.4 var(--sans); color: var(--muted); }
.fcard dl { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 14px; }
.fcard dl div { display: grid; gap: 1px; }
.fcard dt { font: 600 10.5px/1.5 var(--mono); letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
.fcard dd { margin: 0; font-size: 14.5px; font-variant-numeric: tabular-nums; color: var(--ink-2); display: flex; gap: 6px; align-items: baseline; }
.fcard dd b { color: var(--ink); font-weight: 600; }
.fcard .arr { color: var(--muted); }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.chk td:last-child { color: var(--ink-2); }
.lim { padding-left: 18px; display: grid; gap: 8px; color: var(--ink-2); max-width: 78ch; }
.lim b { color: var(--ink); font-weight: 600; }
.runs7 { min-width: 640px; max-width: 880px; }
.runs7 thead th { white-space: normal; vertical-align: bottom; }
.runs7 .hits { display: block; font: 400 12px/1.4 var(--sans); color: var(--muted); text-transform: none; letter-spacing: 0; }
.runs7 td b, .fcard.r3 dd b { display: block; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
.runs7 td:last-child { color: inherit; }
.sub2 { display: block; font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.runs7 td.bad b, .fcard.r3 .bad dd b { color: var(--crit); }
.pars7 { max-width: 720px; }
.pars7 td.num b { font-weight: 600; color: var(--ink); }
.sizes8 { max-width: 560px; min-width: 0; }
.sizes8 td:last-child { color: var(--ink); }
.sizes8 thead th + th { text-align: right; }
.fcard.r3 dl { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px 10px; }
.fcard.r3 dd { display: grid; gap: 0; }
.dec .ans { color: var(--ink); font-weight: 600; font-size: 15.5px; }
.dec li.mine::before { background: none; border: 2px solid var(--accent); color: var(--accent); box-sizing: border-box; line-height: 22px; }
.update ul { padding-left: 18px; display: grid; gap: 4px; color: var(--ink-2); max-width: 78ch; }
.update ul b { color: var(--ink); font-weight: 600; }
/* ---- pass 9: clips to listen to, and the chart of effects ---- */
.clips { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: 880px; }
.clips.one { grid-template-columns: minmax(0, 1fr); max-width: 640px; }
.clips.sm { grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); }
.clip { position: relative; display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; gap: 2px 12px; align-items: center; text-align: left; padding: 10px 14px 12px 10px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink); font: inherit; cursor: pointer; overflow: hidden; min-width: 0; }
.clip:hover { border-color: var(--accent); }
.clip-ic { width: 34px; height: 34px; border-radius: 50%; background: var(--accent); position: relative; }
.clip-ic::before { content: ""; position: absolute; left: 13px; top: 10px; border-left: 11px solid var(--on-accent); border-top: 7px solid transparent; border-bottom: 7px solid transparent; }
.clip.on .clip-ic::before { left: 11px; top: 11px; width: 12px; height: 12px; border: 0; background: var(--on-accent); border-radius: 2px; }
.clip.wait .clip-ic { opacity: 0.5; }
.clip-t { display: grid; gap: 1px; min-width: 0; }
.clip-t b { font-weight: 600; }
.clip-t span { font-size: 13px; line-height: 1.4; color: var(--ink-2); }
.clip-d { font: 500 12.5px/1 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.clip-bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; }
.clip-bar i { display: block; height: 100%; width: 0; background: var(--accent); }
.clip.err { border-color: var(--crit); }
.clips.sm .clip { grid-template-columns: 26px minmax(0, 1fr) auto; padding: 7px 10px 9px 8px; gap: 2px 8px; }
.clips.sm .clip-ic { width: 26px; height: 26px; }
.clips.sm .clip-ic::before { left: 10px; top: 8px; border-left-width: 8px; border-top-width: 5px; border-bottom-width: 5px; }
.clips.sm .clip.on .clip-ic::before { left: 8px; top: 8px; width: 10px; height: 10px; }
.clips.sm .clip-t b { font-weight: 500; font-size: 14px; }
.t16 { stroke: var(--muted); stroke-width: 2; opacity: 0.75; }
.t17 { stroke: var(--series); stroke-width: 2; opacity: 0.85; }
.th { fill: transparent; }
.lnk { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 3 3; }
.mus { fill: var(--accent); }
.k-t16 { background: var(--muted); width: 3px !important; height: 14px !important; border-radius: 1px !important; }
.k-t17 { background: var(--series); width: 3px !important; height: 14px !important; border-radius: 1px !important; }
.k-lnk { background: none; border-top: 1px dashed var(--muted); height: 0 !important; border-radius: 0 !important; }
.k-mus { background: none; width: 0 !important; height: 0 !important; border-radius: 0 !important; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid var(--accent); }
.chart h5 { margin: 0; font: 600 15px/1.35 var(--sans); }
.heard9 { min-width: 720px; max-width: 940px; }
.heard9 td .sub2 { display: inline; margin-left: 4px; }
.heard9 td:nth-child(2) { white-space: nowrap; }
.plan .result code { font-size: 0.9em; }
@media (max-width: 640px) { .clips { grid-template-columns: minmax(0, 1fr); } .clips.sm { grid-template-columns: repeat(2, minmax(0, 1fr)); } .clips.sm .clip-d { display: none; } .clips.sm .clip { grid-template-columns: 26px minmax(0, 1fr); } }
@media (max-width: 900px) {
  .p6shots { grid-template-columns: minmax(0, 1fr); }
  .mapwrap { grid-template-columns: minmax(0, 1fr); }
  .kpis.k4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kpis.k4 .kpi:nth-child(odd) { border-left: 0; } .kpis.k4 .kpi:nth-child(4) { border-left: 1px solid var(--line); } .kpis.k4 .kpi:nth-child(n+3) { border-top: 1px solid var(--line); }
}
@media (max-width: 560px) { .tick.odd { display: none; } }
@media (max-width: 820px) {
  .stage-b { grid-template-columns: minmax(0, 1fr); }
  .lays { grid-template-columns: minmax(0, 1fr); }
  .ask { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 640px) {
  .only-w { display: none; } .only-n { display: block; }
  .cmp thead { display: none; }
  .cmp tr { display: grid; gap: 4px; padding: 12px 0; border-top: 1px solid var(--line); }
  .cmp th, .cmp td { display: block; border: 0; padding: 0; }
  .cmp td[data-l]::before { content: attr(data-l); display: block; font: 600 10.5px/1.5 var(--mono); letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
  .stg tr { grid-template-columns: 30px minmax(0, 1fr); gap: 2px 8px; }
  .stg td:first-child { grid-row: 1 / span 3; width: auto; }
  .stg th, .stg td[data-l] { grid-column: 2; }
  .stg td[data-l="To play"]::before, .stg td[data-l="Status"]::before { display: none; }
  .stg td[data-l="Status"] { color: var(--muted); }
  .ps, .stl { display: none; } .pl { font-size: 15px; } .pm { font-size: 13px; } .pk { font-size: 13.5px; } .pinm circle { r: 13px; }
  .bar-row { grid-template-columns: 92px minmax(0, 1fr); }
  .bar-v { grid-column: 2; }
  .plan > li { padding-left: 0; padding-top: 52px; }
  .plan .result { padding-left: 12px; }
  .fcards.only-n { display: grid; }
  .chk { min-width: 0; font-size: 13.5px; }
  .chk tbody th { white-space: normal; }
  .chk th, .chk td { padding-right: 9px; }
  .pars7 td.num { white-space: nowrap; }
  .pars7 thead th:last-child { white-space: normal; }
  .chart { padding: 14px 12px 12px; }
  .stage-h h3 { font-size: 11.5px; }
}
'''

# ---------------------------------------------------------------- page
def page():
    n_items = len(C.ITEMS); T = R.TOTAL
    made_total = sum(v for _, v in P.SCORE_MADE)
    made = '<div class="made" role="img" aria-label="How the 41,330 points were made">' + ''.join('<span style="width:%s%%"></span>' % pct(v * 100.0 / made_total) for _, v in P.SCORE_MADE) + '</div><div class="madek">' + ''.join('<span><i></i>%s: %s</span>' % (k, format(v, ',')) for k, v in P.SCORE_MADE) + '</div>'
    H = []
    H.append('''<title>Delhi Dave playtest two</title>
<meta name="claude:search" content="The second playtest review of Dangerous Delhi Dave, a platform game set in Delhi, with a plan for new levels and the results of passes 6 to 10. A phone recording read frame by frame: annotated screenshots, close-up strips, a filterable catalog of 76 improvement items with their status, a map of Delhi with built and proposed stages, plans for scoring, sound and music, the decisions taken, and what passes 6, 7, 8, 9 and 10 changed and how they were tested, with sound clips of the music, place sound and sound marks added in pass 9 and pictures of the Metro map, bazaar, tally and album added in pass 10. A long report with pictures, charts, tables and sound.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Press+Start+2P&display=swap">
<style>''' + OLD_CSS + CSS_NEW + '''</style>
<div class="page">
<header class="top">
  <p class="eyebrow">Dangerous Delhi Dave &middot; phone recording of Version 13, 12 December &middot; updated 14 December</p>
  <h1>Delhi Dave: second playtest and the plan</h1>
  <p class="lede">Your 6:54 recording, sampled every 2 seconds and read frame by frame. Dave cleared three levels in four and a half minutes, then lost his last four lives to the first boss, which had 2 of its 24 health left. Below: what the recording shows, %d things to improve, and a plan to put much more of Delhi into the game.</p>
  <ul class="meta">
    <li>6:54 in three files</li>
    <li>206 frames sampled, 197 reviewed, 9 duplicates skipped</li>
    <li>6 close-up strips</li>
    <li>%d improvement items</li>
    <li>5 new stages, 4 rides</li>
  </ul>
  <div class="update">
    <h2>Update, 14 December: your answers, and passes 6 to 10 are done</h2>
    <ul>
      <li><b>Fixes first.</b> The <a href="#order">order of work</a> stands.</li>
      <li><b>The party is the baraat on the road.</b> It is now the centre of the <a href="#stage-d">Ring Road stage</a>, and the wedding level is dropped.</li>
      <li><b>Real names.</b> Places, colleges, markets and old shops are named as they are: <a class="ref" href="#del-5">DEL-5</a>.</li>
      <li><b>No bigger picture.</b> <a class="ref" href="#scr-1">SCR-1</a> and <a class="ref" href="#scr-2">SCR-2</a> are closed, and the HUD has grown inside the top strip instead.</li>
    </ul>
    <p>The game is at Version 18. <a href="#pass6">Pass 6</a>: water trickles in while Dave moves, taps fill the tank at once, and Machhar Maharaj gives a fair opening and leaves a new life alone for four seconds. <a href="#pass7">Pass 7</a>: three squirts settle smog, bats warn before they swoop, Palika is thinned out, lessons leave when they are done, trunks open, and Levels 2 and 3 now practise what the first boss asks for. <a href="#pass8">Pass 8</a>: on the phone the HUD&rsquo;s labels, hearts and drops are larger, the buttons are dark discs with thick rings, the view keeps Dave clear of the thumbs and a door under one gets a plate, rewards have a plate of their own, and the pause menu has a frame meter. <a href="#pass9">Pass 9</a>: the effects are six times louder and more, every level has music with a quiet bed of place sound under it, Delhi&rsquo;s sound marks come and go, and the pause menu has a page of sound levels. All of it can be heard on this page. <a href="#pass10">Pass 10</a>: PLAY now leads to a map of the Delhi Metro with the levels at their real stations, tokens are money for fares and for three upgrades to the pichkari, each level has three stars, a medal for speed and a hidden postcard, josh replaces the combo, the tally shows where what was missed lies, and there is a real save. %d items are fixed and marked in the <a href="#catalog">catalog</a>. What changed, the test results and what is still untested are under Order of work. Everything from The run down to the catalog describes Version 13, the build in the recording.</p>
  </div>
  <div class="answer">
    <h2>Was there sound?</h2>
    <p>Yes. The recording carries 482 game sound effects. They are short and quiet, with silence for most of the time and no music, so they are easy to miss even at full volume. <a href="#sound">Sound and music</a> has the measurements and the plan. Since Version 17 the effects are far louder and there is music and place sound: <a href="#pass9">hear it under pass 9</a>.</p>
  </div>
  <nav class="toc" aria-label="Sections">
    <a href="#run">The run</a><a href="#findings">What decided it</a><a href="#closeups">Close-ups</a><a href="#frames">Frame by frame</a><a href="#catalog">Catalog</a><a href="#delhi">The Delhi plan</a><a href="#scoring">Scoring</a><a href="#sound">Sound and music</a><a href="#order">Order of work</a><a href="#method">Method and sources</a>
  </nav>
</header>
''' % (n_items, n_items, sum(1 for v in C.STATUS.values() if v[0] == 'fixed')))

    H.append('<section id="run">\n  <h2>The run</h2>\n' + kpis(R.KPIS) + '\n' + timeline() + '\n' + level_table()
             + '\n<p class="fine">Times, goods and bonuses are from the game&rsquo;s own tally screens. Pars are from the level data. He started with four lives, earned two more at 20,000 and 40,000 points, and finished on 41,330.</p>\n</section>')

    F = ['<section id="findings">\n  <h2>What decided the run</h2>\n  <div class="findings">']
    F.append('<article class="finding"><h3>The boss was two squirts from beaten</h3><p>The fight ran for 77 seconds. Machhar Maharaj went from 24 health to 2. Dave landed 22 hits and lost four lives doing it.</p>' + boss_chart()
             + '<p>At 6:41.9 the boss was down on the floor beside Dave with 2 health left, and Dave had 2 drops. He had just been knocked over by the dive. He fired a second later and missed a boss that had already lifted. Below half health the boss stays stuck for 0.83 seconds, down from 1.17, so the opening is shortest when the player most needs it.</p><p class="fine"><span class="fixed"><i></i>Since pass 6</span> He is stuck for 1.5 seconds in both halves of the fight and for 2 when the dive hit Dave, he cannot hurt while stuck, and squirts count double then. TRY AGAIN keeps half the damage done.</p><p class="refs">' + refs(['BOSS-1', 'TNK-6', 'BOSS-5']) + ' <a class="ref" href="#strip-last">Close-up: Two squirts short</a></p></article>')
    F.append('<article class="finding"><h3>The water rule works against the fight</h3><p>The tank refills only while Dave stands still. The boss aims each spit at the spot where Dave is standing, once a second in the second half of the fight. The one safe way to get water is the one thing the boss punishes.</p>' + share_bars()
             + '<p>From 6:06 to 6:16 the gauge read KHAALI in six samples running, and STOP TO REFILL sat over a running Dave in five of them. There was no water to take inside the tomb, and the piao at its door filled the tank only once, on becoming the checkpoint.</p><p class="fine"><span class="fixed"><i></i>Since pass 6</span> The tank gains a drop every 1.5 seconds on the move, two taps in the tomb fill it at once, and an empty tank is pointed toward the nearest of them.</p><p class="refs">' + refs(['TNK-1', 'TNK-2', 'BOSS-6']) + ' ' + seen('g186') + ' ' + seen('g188') + '</p></article>')
    F.append('<article class="finding"><h3>A new life at the boss lasted four seconds</h3><p>The fourth death was at 6:23. The new life appeared at 6:25, lost a heart at about 6:27 and was over at 6:28.9. A new life is protected for 2.5 seconds and a hit for 1.7. Ordinary enemies also hold off while a new life is protected, a rule from pass 4. The boss does not, and he followed Dave to the checkpoint.</p><p class="fine"><span class="fixed"><i></i>Since pass 6</span> A new life gets four quiet seconds with the boss at the far end and the swarm gone, and he no longer leaves the tomb.</p><p class="refs">' + refs(['BOSS-2', 'BOSS-3']) + ' <a class="ref" href="#strip-respawn">Close-up: A four-second life</a></p></article>')
    F.append('<article class="finding"><h3>Smog is the one enemy water does nothing to, and it stood in the way</h3><p>The smog cloud has 999 health and follows Dave at half a pixel a tick. A squirt moves it 10 pixels. In Level 2 he emptied the tank on it twice, stood still to refill with the cloud two tiles off, then tried to get past it to the stairs and died. The message both times was to run. Delhi itself sprays water mist to settle its dust, so a pichkari that does nothing to smog is also the less Delhi answer.</p><p class="fine"><span class="fixed"><i></i>Since pass 7</span> Three squirts settle a cloud into a puddle for eight seconds, walls stop it, and the Level 2 cloud stays above the lawn.</p><p class="refs">' + refs(['FAIR-1', 'FAIR-2', 'TNK-3']) + ' <a class="ref" href="#strip-smog">Close-up: Smog in the way</a></p></article>')
    F.append('<article class="finding"><h3>One bat touch cost a whole life</h3><p>In the baoli a bat hit Dave in mid-jump and the knock-back dropped him into the black water. The rule that puts Dave back on the last ledge needs a spare heart, and the bat had just taken it. The bat itself is a few dark pixels on dark brick.</p><p class="fine"><span class="fixed"><i></i>Since passes 6 and 7</span> A hit in the air drops Dave straight down, and water touched while that hit still protects him puts him back on the ledge. The bat now has pale wing edges and bright eyes, and spreads its wings for 0.4 seconds before it swoops.</p><p class="refs">' + refs(['FAIR-3', 'FAIR-4']) + ' <a class="ref" href="#strip-bat">Close-up: One bat, one life</a></p></article>')
    F.append('<article class="finding"><h3>Three levels in four and a half minutes, then a wall</h3><p>Levels 1 to 3 took 2:01, 1:31 and 0:54 and cost two lives between them. The first boss took four lives in fifty seconds. Nothing in the first three levels asks for what the boss tests. And nothing asks the player back: the tally lists what was missed without saying where, TRY AGAIN puts the boss back to full health, and tokens and kulhads buy nothing.</p><p class="fine"><span class="fixed part"><i></i>Since passes 6 and 7</span> Level 2 has mosquitoes to aim up at and Level 3 a wave of foam that outlasts one tank, so the first three levels now ask for what the boss tests. TRY AGAIN keeps half the damage done.</p><p class="fine"><span class="fixed"><i></i>Since pass 10</span> The tally draws a plan of the level with a mark on what was missed, any cleared station can be played again from the map, and tokens pay fares and buy upgrades.</p><p class="refs">' + refs(['LVL-1', 'LVL-6', 'SCO-1', 'SCO-2', 'BOSS-5']) + '</p></article>')
    F.append('<article class="finding"><h3>The picture is a quarter smaller than it was designed to be</h3><p>Inside the Claude app the title bar takes the top fifth of the screen. The layout rule from pass 3 then fits only at 3 screen pixels per game pixel, where the design assumed 4. The bottom of the screen is footing, and it has room for a status bar.</p>' + layout_diagram()
             + '<p class="fine"><span class="fixed off"><i></i>Decided</span> Your answer was no: the picture stays at 3&times; and the HUD stays at the top. SCR-3 is revised to enlarge the HUD inside its strip.</p><p class="fine"><span class="fixed"><i></i>Since pass 8</span> On a touch screen the labels are 2.2 mm high, the hearts 2.5 and the drops 3.1, worked out for the phone in the recording.</p><p class="refs">' + refs(['SCR-1', 'SCR-2', 'SCR-3']) + ' ' + seen('g006') + '</p></article>')
    F.append('<article class="finding"><h3>Sound is there, and thin</h3><p>The recording&rsquo;s sound track holds 482 game effects, so the phone was playing sound. The typical effect lasts 0.15 seconds and sits 33 dB below full level. Between effects the track is digital silence. There is no music and no sound of any place.</p><p class="refs">' + refs(['AUD-1', 'AUD-2', 'AUD-3']) + ' <a class="ref" href="#sound">Sound and music</a></p></article>')
    F.append('''<div class="keep"><h3>What worked</h3><ul>
<li><b>Level 1 without a death.</b> In the first recording all four lives went there in 70 seconds.</li>
<li><b>The repainted Level 1</b> reads well on the phone even at 3&times;.</li>
<li><b>ENTER and EXIT.</b> He used the door button at every door.</li>
<li><b>Aimed shots land.</b> He hit the boss in flight at 5:49, 6:07 and 6:39.</li>
<li><b>Checkpoints.</b> The diya, the chai stall and the piao each put him back close to where he fell.</li>
<li><b>The cured citizens&rsquo; lines</b> (&lsquo;CHAI PIYOGE?&rsquo;, &lsquo;SHUKRIYA BETA!&rsquo;) and KOI BAAT NAHI on Game Over.</li>
<li><b>Every hit and every death named its cause.</b></li>
<li><b>His furthest run.</b> The title offered CONTINUE LEVEL 3 at the start; this run reached Level 4.</li>
</ul></div>''')
    F.append('  </div>\n</section>')
    H.append('\n'.join(F))

    H.append('<section id="closeups">\n  <h2>Close-ups</h2>\n  <p class="intro">Six moments at half a second to a second between frames, cropped to the game picture. Touch a strip to open it full size.</p>\n  <div class="strips">\n' + '\n'.join(strip(s) for s in R.STRIPS) + '\n  </div>\n</section>')

    H.append('<section id="frames">\n  <h2>Frame by frame</h2>\n  <p class="intro">%d of the 197 reviewed frames carry notes. Numbers on a picture match the notes beside it. Most pictures are cropped to the game; two show the whole phone screen. Tags link to the catalog.</p>\n' % len(R.FRAMES) + frames() + '\n' + all_frames() + '\n</section>')

    H.append('<section id="catalog">\n  <h2>Catalog of improvements</h2>\n  <p class="intro">%d items in %d aspects. Each says what is wrong, what to change, and where it was seen. Passes 6 to 10 fixed %d and part of %d more, %d are not being done after your answers, and the other %d are open. The <a href="#order">order of work</a> assigns every open one to a pass.</p>\n' % (n_items, len(C.ASPECTS), sum(1 for v in C.STATUS.values() if v[0] == 'fixed'), sum(1 for v in C.STATUS.values() if v[0] == 'part'), sum(1 for v in C.STATUS.values() if v[0] == 'declined'), n_items - len(C.STATUS)) + catalog() + '\n</section>')

    D = ['<section id="delhi">\n  <h2>The Delhi plan</h2>\n  <p class="intro">You asked for more of the city: the rickshaw and the auto, the party, the Delhi University colleges, the ring roads, the buses, the Metro with its stations and tokens, Dilli Haat and Sarojini Nagar. Here is each as something to play: five new stages, four kinds of ride between stages, and a set of objects and days that can turn up anywhere. The party is the baraat on the Ring Road, as you chose, and boards carry real names.</p>']
    D.append(delhi_map())
    D.append('<p class="fine"><span class="fixed"><i></i>Since pass 10</span> The game has a Metro map of its own, drawn from the real lines, with the eight built levels at their stations. It is pictured under <a href="#pass10">pass 10</a>. The sketch above is still the plan for where the new stages go.</p>')
    D.append('<div class="sub"><h3>The new stages</h3></div>')
    D.append(stages())
    D.append('<div class="sub" id="rides"><h3>Rides between stages</h3><p>The ten seconds of tally become half a minute of play. Each ride is short and low-risk, pays in tokens, and ends with the tally. The kind of ride depends on the journey.</p>'
             + cmp_table(['Ride', 'Where', 'What Dave does'], P.RIDES) + '<p class="fine">Since pass 10 a ride between stations is a few seconds in a Metro coach that shows the line and calls the changes. The played rides in this table start with pass 11.</p></div>')
    D.append('<div class="sub" id="old"><h3>What the built levels gain</h3>' + deflist(P.OLD_GAINS, 'wide') + '</div>')
    D.append('<div class="sub" id="things"><h3>Objects and animals that can turn up anywhere</h3>' + deflist(P.THINGS) + '</div>')
    D.append('<div class="sub" id="days"><h3>Aaj ka din: one twist a day</h3><p>Each day the map shows one condition that changes every level a little. It can be switched off.</p>' + deflist(P.DAYS) + '</div>')
    D.append('</section>')
    H.append('\n'.join(D))

    H.append('<section id="scoring">\n  <h2>Scoring, penalties and incentives</h2>\n  <p class="intro">How the 41,330 points of this run were made, and what would change. Most of the right-hand column is in the game since <a href="#pass10">pass 10</a>.</p>\n' + made
             + '\n' + cmp_table(['', 'Now', 'Proposed'], [(r[0], r[1], r[2] + ' ' + ref(r[3])) for r in P.SCORE_ROWS], 'sc') + '\n</section>')

    S = ['<section id="sound">\n  <h2>Sound and music</h2>\n  <p class="intro">What the recording&rsquo;s sound track holds, and what the game should sound like.</p>',
         kpis(P.SOUND_STATS).replace('class="kpis"', 'class="kpis k4"'),
         '<div class="sub"><h3>Music: one theme for each part of the city</h3><p>All original and all made in the game: each theme is 30 to 60 seconds of notes for two leads, a bass and drums, played by a small sequencer. No sound files.</p>' + cmp_table(['Where', 'Feel', 'Built from'], P.MUSIC) + '<p class="fine">The first five are in the game since Version 17, and can be heard under <a href="#pass9">pass 9</a>. They are worked out once and looped, not sequenced as the game runs, and they run 25 to 38 seconds.</p></div>',
         '<div class="sub"><h3>Place sound</h3><p>A quiet bed under each place, built from synthesized layers.</p>' + deflist(P.BEDS) + '<p class="fine">The first five are in the game since Version 17. The Metro one is the inside of a car, for the ride between levels: there is no station hall yet.</p></div>',
         '<div class="sub"><h3>Delhi sound marks</h3><ul class="chips">' + ''.join('<li>%s</li>' % m for m in P.MARKS) + '</ul><p class="fine">All fourteen are in the game since Version 17.</p></div>',
         '<p class="rules">Everything is synthesized in the game. No film songs and no other existing tune or recording. No religious sounds of any faith. No copy of the real Metro&rsquo;s jingle or announcer.</p>',
         '</section>']
    H.append('\n'.join(S))

    H.append('<section id="order">\n  <h2>Order of work</h2>\n  <p class="intro">Passes 1 to 10 are done. Every open catalog item is in one of the passes below. Each pass ends tested and published, with a source archive sent to you.</p>\n' + passes()
             + '\n<div class="sub" id="decisions"><h3>Decided</h3><p>Your four answers of 12 December, and two questions I am going ahead on without one.</p>' + decisions() + '</div>\n</section>')

    H.append('<section id="method">\n  <h2>Method and limits</h2>\n  <ul class="method">\n' + '\n'.join('    <li><b>%s</b> %s</li>' % m for m in P.METHOD)
             + '\n  </ul>\n  <div class="sub" id="sources"><h3>Sources for the Delhi facts</h3><ul class="srcs">' + ''.join('<li><a href="%s">%s</a> <span>%s</span></li>' % (u, t, n) for t, u, n in P.SOURCES) + '</ul></div>\n</section>')

    H.append('''</div>
<dialog id="lb" aria-label="Full-size picture">
  <div class="lb-bar"><span id="lb-name"></span><button type="button" id="lb-close">Close</button></div>
  <div class="lb-scroll"><img id="lb-img" alt=""></div>
</dialog>
<script>
''' + OLD_JS + NEW_JS + '''
</script>
''')
    return '\n'.join(H)

if __name__ == '__main__':
    html = page()
    out = os.path.join(HERE, 'site', 'index.html')
    open(out, 'w', encoding='utf-8').write(html)
    print('wrote', out, len(html.encode('utf-8')), 'bytes;', len(R.FRAMES), 'frames,', len(C.ITEMS), 'items')
