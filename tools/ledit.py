#!/usr/bin/env python3
"""Small, checked edits to a level's text map: each edit names the tile, what is there now and what goes there.
    from ledit import Level;  L = Level(2);  L.put(50, 12, 'S', '.');  L.save()
An edit whose "what is there now" does not match stops with an error, so a script cannot quietly edit the wrong tile."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Level:
    def __init__(self, n, bg=False):
        self.n = n; self.d = os.path.join(ROOT, 'levels'); self.name = '%02d' % n
        self.rows = [list(r) for r in open(os.path.join(self.d, self.name + '.map.txt'), encoding='utf-8').read().rstrip('\n').split('\n')]
        self.bg = [list(r) for r in open(os.path.join(self.d, self.name + '.bg.txt'), encoding='utf-8').read().rstrip('\n').split('\n')]
        self.head = json.load(open(os.path.join(self.d, self.name + '.json'), encoding='utf-8'))
    def get(self, x, y): return self.rows[y][x]
    def put(self, x, y, was, now, bg=False):
        g = self.bg if bg else self.rows
        if g[y][x] != was: raise SystemExit('level %d (%d,%d): expected %r, found %r' % (self.n, x, y, was, g[y][x]))
        g[y][x] = now
    def text(self, x, y, was, now, bg=False):
        for i, (a, b) in enumerate(zip(was, now)): self.put(x + i, y, a, b, bg)
    def prop(self, *p): self.head['props'].append(list(p))
    def unprop(self, *p):
        if list(p) not in self.head['props']: raise SystemExit('level %d: no prop %r' % (self.n, p))
        self.head['props'].remove(list(p))
    def save(self):
        open(os.path.join(self.d, self.name + '.map.txt'), 'w', encoding='utf-8').write('\n'.join(''.join(r) for r in self.rows) + '\n')
        open(os.path.join(self.d, self.name + '.bg.txt'), 'w', encoding='utf-8').write('\n'.join(''.join(r) for r in self.bg) + '\n')
        open(os.path.join(self.d, self.name + '.json'), 'w', encoding='utf-8').write(json.dumps(self.head, ensure_ascii=False, indent=1) + '\n')
