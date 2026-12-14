#!/usr/bin/env python3
"""Build the GitHub Pages site into _site/: the landing page, the playable game, the flyer, the media kit and the
docs (docs/*.md turned into pages).

    python3 build2.py            # the game, first (make_site.py runs it if dist/ has no build)
    python3 tools/make_site.py   # writes _site/
    python3 -m http.server -d _site 8000

Needs Python 3 with the `markdown` package (see requirements.txt). The pictures in site/assets/art/ are drawn from
the game by tools/site_art.js and committed; this script only copies them.
"""
import glob
import html
import json
import os
import re
import shutil
import subprocess
import sys

import markdown

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, '_site')
SITE_URL = 'https://khoks.github.io/dangerous-delhi-dave/'
REPO_URL = 'https://github.com/khoks/dangerous-delhi-dave'
GAME = os.path.join(ROOT, 'dist', 'dangerous-delhi-dave.html')

# the docs, in the order of the side menu: (file in docs/, page name, menu label)
DOCS = [
    ('README.md', 'index', 'All docs'),
    ('vision.md', 'vision', 'Vision'),
    ('requirements.md', 'requirements', 'Requirements'),
    ('input-requirements.md', 'input-requirements', 'Input requirements'),
    ('critical-prompts.md', 'critical-prompts', 'Critical prompts'),
    ('decisions.md', 'decisions', 'Decisions'),
    ('plan.md', 'plan', 'Plan'),
    ('todo.md', 'todo', 'To do'),
    ('analysis.md', 'analysis', 'Analysis'),
    ('history.md', 'history', 'History'),
]
SOURCE_GUIDE = ('source-guide', 'Source guide')

NAV = [('', 'Home'), ('play/', 'Play'), ('docs/vision.html', 'Vision'), ('docs/todo.html', 'To do'),
       ('docs/decisions.html', 'Decisions'), ('docs/', 'Docs'), ('media.html', 'Banner & flyer'), (REPO_URL, 'GitHub')]


def esc(s):
    return html.escape(str(s), quote=True)


def version():
    with open(os.path.join(ROOT, 'src2', 'render.js'), encoding='utf-8') as f:
        m = re.search(r'R\.VERSION\s*=\s*(\d+)', f.read())
    return m.group(1) if m else '?'


def page(title, body, depth=0, here='', desc=None, wide=False):
    """The shared frame of every page. depth is how many folders below the site root the page sits."""
    up = '../' * depth
    desc = desc or 'Dangerous Delhi Dave: a Delhi platformer in your browser. Squirt the smog out of Delhi with a Holi pichkari, from Chandni Chowk to India Gate.'
    nav = ''.join('<a href="%s"%s>%s</a>' % (esc(h if h.startswith('http') else up + h), ' class="on"' if h == here else '', esc(t)) for h, t in NAV)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE_URL}">
<meta property="og:image" content="{SITE_URL}assets/art/social-card.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}assets/art/hero-card.png">
<link rel="stylesheet" href="{up}assets/site.css">
</head>
<body>
<div class="tricolour"></div>
<header class="top"><div class="wrap">
<a class="brand" href="{up}">Dangerous Delhi Dave</a>
<nav>{nav}</nav>
</div></header>
<main class="wrap">
{body}
</main>
<footer><div class="wrap">
<div>Dangerous Delhi Dave, Version {version()}. Made by Rahul with Claude.<br>
A Delhi tribute to the 1991 DOS game <i>Dangerous Dave in the Haunted Mansion</i>: the genre and the rules, with all-new art, levels, characters and sound.</div>
<div><a href="{REPO_URL}">Source on GitHub</a> · <a href="{up}docs/">Docs</a> · <a href="{up}media.html">Banner &amp; flyer</a></div>
</div></footer>
</body>
</html>
'''


def levels():
    out = []
    for p in sorted(glob.glob(os.path.join(ROOT, 'levels', '[0-9][0-9].json'))):
        with open(p, encoding='utf-8') as f:
            d = json.load(f)
        out.append(d)
    return out


def title_case(s):
    small = {'KI', 'OF', 'THE', 'AND', '&'}
    words = s.lower().split(' ')
    return ' '.join(w if w.upper() in small and i else w[:1].upper() + w[1:] for i, w in enumerate(words)).replace('Dda', 'DDA')


def landing():
    cards = []
    for d in levels():
        n = d['id']
        name = d['name']
        boss = ':' in name and 'arena' in d
        place, _, bossname = name.partition(':')
        tag = '<span class="tag">Level %d</span>' % n + ('<span class="tag boss">Boss: %s</span>' % esc(title_case(bossname.strip())) if boss else '')
        cards.append(f'''<div class="card"><img src="assets/art/level-{n}.png" alt="Level {n}, {esc(title_case(place))}" loading="lazy" width="640" height="360">
<div class="body">{tag}<h3>{esc(title_case(place))}</h3><p>Metro: {esc(title_case(d['station']))}.<br><span class="tip">{esc(d['tip'])}</span></p></div></div>''')
    body = f'''
<section class="hero">
  <img class="banner pixel" src="assets/art/banner.png" alt="Dangerous Delhi Dave in Kulhad ki Khoj: the hero card and the two bosses" width="1500" height="500">
  <p class="lede"><b>Diwali week. AQI 999.</b> The Smog Rakshas has turned Dilliwalas into smog zombies. Dave picks up an old
  Holi pichkari and goes market to market, Metro station to Metro station, squirting the smog out of people and back
  into ordinary uncles and aunties who wonder what just happened.</p>
  <div class="cta"><a class="btn" href="play/">Play now, free</a><a class="btn alt" href="docs/">Read the docs</a><a class="btn alt" href="{REPO_URL}">Source code</a></div>
  <p class="small">Runs in the browser on a desktop, or on a phone held sideways. One page, no install, no downloads: every picture and every sound is made by the page itself.</p>
</section>

<section>
  <h2>Delhi, one Metro stop at a time</h2>
  <div class="feature">
    <div><p>The Delhi Metro is the map. Pick a station, ride the Yellow, Blue, Pink or Violet line, and step out into a level
    built on the real place: the havelis and wire tangles of Chandni Chowk, the colonnades of Connaught Place, the
    steps of Agrasen ki Baoli, the tombs of Lodhi Garden, the DDA flats of Dwarka, the haunted Malcha Mahal on the
    Ridge, the Yamuna foam and Mount Ghazipur, and India Gate in the smog.</p>
    <p>A ride costs a Metro token, stations open as you go, and the bazaar sells what a Dilliwala needs: a wider nozzle,
    a longer jet, a Banta belt for more water, and a cutting chai for one more Dave.</p></div>
    <img src="assets/art/metro-map.png" alt="The Delhi Metro map screen" width="640" height="360">
  </div>
</section>

<section>
  <h2>Eight levels</h2>
  <div class="grid">{''.join(cards)}</div>
</section>

<section>
  <h2>Two bosses</h2>
  <div class="grid two">
    <div class="card"><img src="assets/art/boss-machhar-maharaj.png" alt="Machhar Maharaj, the dengue king" width="640" height="360">
      <div class="body"><span class="tag boss">Lodhi Garden</span><h3>Machhar Maharaj</h3><p>The dengue king. He hovers, spits and calls his swarm from the water tubs. Soak him when he is stuck.</p></div></div>
    <div class="card"><img src="assets/art/boss-smog-rakshas.png" alt="Smog Rakshas, the smog demon" width="640" height="360">
      <div class="body"><span class="tag boss">India Gate</span><h3>Smog Rakshas</h3><p>AQI 999 with horns. Wait till he coughs, then soak him. Water settles the smog.</p></div></div>
  </div>
</section>

<section>
  <h2>How it plays</h2>
  <div class="feature rev">
    <div>
      <p>Tight and fair, in the spirit of the 1991 DOS classic: momentum running, hold to jump higher, enemies that warn before
      they strike. Two squirts cure a zombie. The pichkari's tank runs dry, so find a tap. Golden Kulhads hide in every level.</p>
      <table>
        <tr><th></th><th>Desktop</th><th>Phone</th></tr>
        <tr><td>Move</td><td><kbd>←</kbd> <kbd>→</kbd></td><td>D-pad</td></tr>
        <tr><td>Aim</td><td>hold <kbd>↑</kbd> or <kbd>↓</kbd></td><td>D-pad up / down</td></tr>
        <tr><td>Jump (hold for higher)</td><td><kbd>Space</kbd> or <kbd>Z</kbd></td><td>JUMP</td></tr>
        <tr><td>Squirt</td><td><kbd>X</kbd></td><td>FIRE</td></tr>
        <tr><td>Go through a door</td><td><kbd>↑</kbd> at the door</td><td>ENTER</td></tr>
        <tr><td>Pause / mute</td><td><kbd>P</kbd> / <kbd>M</kbd></td><td>pause button</td></tr>
      </table>
    </div>
    <img src="assets/art/title.png" alt="The title screen" width="640" height="360">
  </div>
</section>

<section>
  <h2>How it was made</h2>
  <p>Rahul built the game with Claude over many passes, starting in November 2026: every request, decision and playtest is written down.</p>
  <div class="grid">
    <div class="card"><div class="body"><h3><a href="docs/vision.html">Vision</a></h3><p>What the game is, what it should feel like, where it is going.</p></div></div>
    <div class="card"><div class="body"><h3><a href="docs/requirements.html">Requirements</a></h3><p>What the game must do, and whether Version {version()} does it.</p></div></div>
    <div class="card"><div class="body"><h3><a href="docs/input-requirements.html">Input requirements</a></h3><p>Rahul's requests, word for word, in order.</p></div></div>
    <div class="card"><div class="body"><h3><a href="docs/decisions.html">Decisions</a></h3><p>Every decision, who made it and why, and the open questions.</p></div></div>
    <div class="card"><div class="body"><h3><a href="docs/todo.html">To do</a></h3><p>The improvement catalog from the playtests, with status.</p></div></div>
    <div class="card"><div class="body"><h3><a href="docs/analysis.html">Analysis</a></h3><p>The second playtest, measured.</p></div></div>
  </div>
</section>
'''
    return page('Dangerous Delhi Dave: a Delhi platformer in your browser', body, 0, '')


def media():
    items = [
        ('banner.png', 'Banner', '1500 × 500. For GitHub, X/Twitter headers and posts.'),
        ('social-card.png', 'Social card', '1200 × 630. Shown when the site link is shared.'),
        ('flyer.png', 'Flyer', 'A4, 1588 × 2246. Or open the <a href="flyer.html">printable flyer</a> and print it (no margins, background graphics on).'),
        ('logo.png', 'Logo', '1280 × 184, transparent background.'),
        ('hero-card.png', 'Hero card', 'The DILLI HERO card from the title screen.'),
        ('qr.png', 'QR code', 'Points at this site.'),
    ]
    cards = ''.join(f'''<div class="card"><a href="assets/art/{f}"><img src="assets/art/{f}" alt="{esc(t)}" loading="lazy"></a>
<div class="body"><h3>{esc(t)}</h3><p>{d} <a href="assets/art/{f}" download>Download</a></p></div></div>''' for f, t, d in items)
    shots = ''.join(f'<div class="card"><a href="assets/art/{f}.png"><img src="assets/art/{f}.png" alt="{esc(f)}" loading="lazy" width="640" height="360"></a></div>'
                    for f in ['title', 'metro-map'] + ['level-%d' % i for i in range(1, 9)] + ['boss-machhar-maharaj', 'boss-smog-rakshas'])
    body = f'''
<section>
  <h2>Banner, flyer and media kit</h2>
  <p>Every picture here is drawn by the game itself: <code>tools/site_art.js</code> runs the built page in a headless browser and
  saves its screens, its logo and its hero card, then lays out the banner and the social card with the game's own font and title backdrop.</p>
  <div class="grid">{cards}</div>
</section>
<section>
  <h2>Screenshots</h2>
  <p class="note">640 × 360, the game's own resolution. Scale them up with nearest-neighbour to keep the pixels square.</p>
  <div class="grid">{shots}</div>
</section>
'''
    return page('Banner, flyer and media kit · Dangerous Delhi Dave', body, 0, 'media.html')


def fix_links(text):
    """Turn links between the Markdown docs into links between the pages."""
    def sub(m):
        label, target = m.group(1), m.group(2)
        if re.match(r'^[a-z]+:', target) or target.startswith('#'):
            return m.group(0)
        path, _, frag = target.partition('#')
        frag = '#' + frag if frag else ''
        if path == 'README.md':
            return '[%s](index.html%s)' % (label, frag)
        if path == '../README.txt':
            return '[%s](%s.html%s)' % (label, SOURCE_GUIDE[0], frag)
        if path.endswith('.md') and '/' not in path:
            return '[%s](%s.html%s)' % (label, path[:-3], frag)
        if path.startswith('../'):
            return '[%s](%s/blob/main/%s%s)' % (label, REPO_URL, path[3:], frag)
        return m.group(0)
    return re.sub(r'\[([^\]]*)\]\(([^)\s]+)\)', sub, text)


def doc_page(name, label, html_body, generated):
    side = ''.join('<a href="%s.html"%s>%s</a>' % (n, ' class="on"' if n == name else '', esc(t)) for _, n, t in DOCS)
    side += '<a href="%s.html"%s>%s</a>' % (SOURCE_GUIDE[0], ' class="on"' if name == SOURCE_GUIDE[0] else '', SOURCE_GUIDE[1])
    gen = '<p class="generated">Generated from %s by tools/make_docs.py.</p>' % esc(generated) if generated else ''
    body = f'<div class="doc"><aside>{side}</aside><article>{gen}{html_body}</article></div>'
    title = ('Docs' if name == 'index' else label) + ' · Dangerous Delhi Dave'
    return page(title, body, 1, 'docs/' if name == 'index' else 'docs/%s.html' % name)


def docs():
    md = markdown.Markdown(extensions=['tables', 'fenced_code', 'toc', 'sane_lists'])
    os.makedirs(os.path.join(OUT, 'docs'), exist_ok=True)
    for src, name, label in DOCS:
        with open(os.path.join(ROOT, 'docs', src), encoding='utf-8') as f:
            text = f.read()
        g = re.match(r'<!-- Generated by tools/make_docs.py from (review2/\S+?)\.', text)
        md.reset()
        h = md.convert(fix_links(text))
        h = h.replace('<table>', '<div class="tablewrap"><table>').replace('</table>', '</table></div>')
        write('docs/%s.html' % name, doc_page(name, label, h, g.group(1) if g else None))
    with open(os.path.join(ROOT, 'README.txt'), encoding='utf-8') as f:
        guide = f.read()
    write('docs/%s.html' % SOURCE_GUIDE[0], doc_page(SOURCE_GUIDE[0], SOURCE_GUIDE[1],
          '<h1>Source guide</h1><p>The developer guide that came with the source (<a href="%s/blob/main/README.txt">README.txt</a>).</p><pre>%s</pre>' % (REPO_URL, esc(guide)), None))


def write(rel, text):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text)


def main():
    if not os.path.exists(GAME):
        r = subprocess.run([sys.executable, os.path.join(ROOT, 'build2.py')])
        if r.returncode:
            sys.exit(r.returncode)
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    shutil.copytree(os.path.join(ROOT, 'site', 'assets'), os.path.join(OUT, 'assets'))
    shutil.copy(os.path.join(ROOT, 'site', 'flyer.html'), os.path.join(OUT, 'flyer.html'))
    os.makedirs(os.path.join(OUT, 'play'))
    shutil.copy(GAME, os.path.join(OUT, 'play', 'index.html'))
    write('index.html', landing())
    write('media.html', media())
    docs()
    open(os.path.join(OUT, '.nojekyll'), 'w').close()
    n = sum(len(fs) for _, _, fs in os.walk(OUT))
    print('built _site/ (%d files)' % n)


if __name__ == '__main__':
    main()
