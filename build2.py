#!/usr/bin/env python3
"""Concatenate the v2 (Dangerous Dave 2 style) sources into one self-contained HTML page.
dist/dangerous-delhi-dave.html is the page to publish; dist/published.html is the same page inside the skeleton the
artifact host wraps it in, which is what the phone tests load."""
import os, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
ORDER = [('src', 'core.js'), ('src', 'portrait.js'), ('src2', 'hindi.js'), ('src2', 'rig.js'), ('src2', 'enemies.js'), ('src2', 'bosses.js'),
         ('src2', 'tiles.js'), ('src2', 'tiles2.js'), ('src2', 'scenery.js'), ('src2', 'levels.js'), ('src2', 'engine.js'), ('src2', 'boss_engine.js'),
         ('src2', 'fx.js'), ('src2', 'metro.js'), ('src2', 'save.js'), ('src2', 'render.js'), ('src2', 'world.js'), ('src2', 'screens.js'), ('src2', 'audio.js'), ('src2', 'synth.js'), ('src2', 'songs.js'), ('src2', 'place.js'), ('src2', 'music.js'), ('src2', 'input.js'), ('src2', 'main.js')]

def main():
    # the levels are edited as text in levels/; src2/levels.js is generated from them
    r0 = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'levels.py'), 'build'], capture_output=True, text=True)
    if r0.returncode != 0:
        print(r0.stdout, r0.stderr)
        sys.exit(1)
    parts = []
    for d, name in ORDER:
        with open(os.path.join(ROOT, d, name), encoding='utf-8') as f:
            parts.append(f.read().rstrip('\n'))
    js = '\n'.join(parts)
    os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
    js_path = os.path.join(ROOT, 'dist', 'game2.js')
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write(js)
    r = subprocess.run(['node', '--check', js_path], capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr)
        sys.exit(1)
    with open(os.path.join(ROOT, 'src2', 'shell.html'), encoding='utf-8') as f:
        shell = f.read()
    html = shell.replace('/*__SCRIPTS__*/', js)
    out = os.path.join(ROOT, 'dist', 'dangerous-delhi-dave.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    with open(os.path.join(ROOT, 'src2', 'host-prefix.html'), encoding='utf-8') as f:
        prefix = f.read()
    with open(os.path.join(ROOT, 'dist', 'published.html'), 'w', encoding='utf-8') as f:
        f.write(prefix + html.rstrip('\n') + '\n</body></html>')
    print('built', out, len(html), 'bytes')

if __name__ == '__main__':
    main()
