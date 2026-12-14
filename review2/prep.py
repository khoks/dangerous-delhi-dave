# Pictures for the page: the key frames (cropped to the game picture unless marked full), the close-up strips,
# and one contact sheet per level of every sampled frame.
import os, sys, json
from PIL import Image, ImageDraw, ImageFont
S = '/tmp/claude-0/-home-claude/924b0bd8-23f3-5a2f-ba28-483b13f2c0fc/scratchpad/v2'
OUT = '/home/claude/ddd/review2/site/frames'
CROP = (122, 136, 1424, 672)                       # the game picture inside a 1496x672 sample
FULL = {'g006', 'g126'}
KEY = ['g006','g011','g013','g021','g022','g060','g061','g068','g070','g073','g076','g084','g086','g089','g098','g100','g102','g104','g105','g124',
       'g126','g131','g143','g144','g145','g157','g165','g170','g172','g175','g178','g179','g186','g188','g192','g195','g200','g203','g204']
sizes = {}
for k in KEY:
    im = Image.open('%s/g/%s.jpg' % (S, k)).convert('RGB')
    if k not in FULL: im = im.crop(CROP)
    im.save('%s/%s.jpg' % (OUT, k), quality=82, optimize=True); sizes[k] = im.size
for s in ['tank', 'roof', 'smog', 'bat', 'respawn', 'last']:
    im = Image.open('%s/strips2/%s.jpg' % (S, s)).convert('RGB'); im.save('%s/strip-%s.jpg' % (OUT, s), quality=84, optimize=True); sizes['strip-' + s] = im.size
# contact sheets of every sample
dups = {d['name'][:4] for d in json.load(open(S + '/dups.json')) if d['dup']}
def tt(n): return 2*(n-1) if n <= 60 else (120.98+2*(n-61) if n <= 120 else 240.89+2*(n-121))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
TW, TH, COLS, GAP = 300, 124, 5, 4
def sheet(name, ids):
    rows = (len(ids) + COLS - 1) // COLS
    sh = Image.new('RGB', (COLS*TW + (COLS-1)*GAP, rows*TH + (rows-1)*GAP), '#101018')
    for i, n in enumerate(ids):
        k = 'g%03d' % n
        im = Image.open('%s/g/%s.jpg' % (S, k)).convert('RGB').crop(CROP).resize((TW, TH), Image.LANCZOS)
        d = ImageDraw.Draw(im); t = tt(n); lab = '%s %d:%02d' % (k.upper(), int(t)//60, int(t) % 60) + ('  same as last' if k in dups else '')
        w = d.textlength(lab, font=font); d.rectangle((0, TH-18, w+8, TH), fill='#101018'); d.text((4, TH-17), lab, fill='#9a98aa' if k in dups else '#ffd23f', font=font)
        sh.paste(im, ((i % COLS)*(TW+GAP), (i // COLS)*(TH+GAP)))
    sh.save('%s/all-%s.jpg' % (OUT, name), quality=72, optimize=True); sizes['all-' + name] = sh.size
sheet('menus', list(range(1, 6)) + list(range(69, 73)) + list(range(121, 126)) + list(range(156, 159)) + [205, 206])
sheet('level1', list(range(6, 69))); sheet('level2', list(range(73, 121))); sheet('level3', list(range(126, 156))); sheet('level4', list(range(159, 205)))
json.dump(sizes, open('/home/claude/ddd/review2/sizes.json', 'w'))
tot = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
print(len(os.listdir(OUT)), 'files', round(tot/1e6, 2), 'MB'); print({k: v for k, v in sizes.items() if not k.startswith('g')})
