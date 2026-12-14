#!/usr/bin/env python3
"""Make the source archive for a pass: a zip for the player, and one JSON file holding every text source, which is
published beside the game so that a lost workspace can be rebuilt from the artifact alone.
    python3 tools/bundle.py 18"""
import json, os, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEEP = [('', ['build2.py', 'README.txt']), ('src', None), ('src2', None), ('levels', None), ('tools', None), ('test2', None),
        ('dist', ['dangerous-delhi-dave.html', 'v13.html', 'v15.html', 'v16.html', 'v17.html']),
        ('review2', ['build.py', 'data_run.py', 'data_catalog.py', 'data_plan.py', 'prep.py', 'shot.js', 'shot2.js', 'shot4.js', 'shot5.js', 'shot6.js', 'shot7.js', 'shot8.js', 'compose8.py', 'compose10.py', 'sound9.py', 'sizes.json', 'sound9.json']),
        ('review-old', ['style.css', 'script.js'])]

def files():
    out = []
    for d, names in KEEP:
        base = os.path.join(ROOT, d)
        for n in sorted(names if names is not None else os.listdir(base)):
            p = os.path.join(base, n)
            if os.path.isfile(p) and not n.endswith('.pyc'): out.append((os.path.join(d, n) if d else n, p))
    return out

def main():
    ver = sys.argv[1] if len(sys.argv) > 1 else 'x'
    fs = files()
    zp = os.path.join(ROOT, 'dist', 'dangerous-delhi-dave-v%s-source.zip' % ver)
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for rel, p in fs: z.write(p, os.path.join('dangerous-delhi-dave-v%s' % ver, rel))
    bundle = {'what': 'Dangerous Delhi Dave: every text source of the game, its levels, tools and tests', 'version': ver, 'files': {}}
    for rel, p in fs:
        if rel.startswith('dist/dangerous-delhi-dave.html'): continue          # the published page itself
        with open(p, encoding='utf-8') as f: bundle['files'][rel] = f.read()
    jp = os.path.join(ROOT, 'dist', 'ddd-source.json')
    with open(jp, 'w', encoding='utf-8') as f: json.dump(bundle, f, ensure_ascii=False)
    print('zip', zp, os.path.getsize(zp), 'bytes,', len(fs), 'files')
    print('json', jp, os.path.getsize(jp), 'bytes,', len(bundle['files']), 'files')

if __name__ == '__main__':
    main()
