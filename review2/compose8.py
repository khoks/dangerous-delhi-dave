"""Pass 8's pictures for the plan page: Version 15 beside Version 16, from the screenshots test2/look8c.js takes.
    node test2/look8c.js dist/published-v15.html v15 && node test2/look8c.js dist/published.html v16
    python3 review2/compose8.py
Writes review2/site/frames/v16-*.jpg and adds their sizes to review2/sizes.json."""
import json, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); SHOTS = os.path.join(ROOT, 'shots'); OUT = os.path.join(HERE, 'site', 'frames')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
INK = (11, 7, 18)

def shot(ver, name): return Image.open(os.path.join(SHOTS, 'p8c-%s-%s.png' % (ver, name))).convert('RGB')
def tag(im, text, x=None, y=None):
    """a small plate naming the version, by default at the bottom centre, between the thumbs"""
    d = ImageDraw.Draw(im); w = d.textlength(text, font=F)
    x = (im.size[0] - w) / 2 if x is None else x; y = im.size[1] - 58 if y is None else y
    d.rectangle([x - 12, y - 6, x + w + 12, y + 40], fill=(10, 6, 16)); d.rectangle([x - 12, y + 38, x + w + 12, y + 40], fill=(255, 153, 51))
    d.text((x, y - 2), text, font=F, fill=(255, 255, 255)); return im
def bar(text, w):
    im = Image.new('RGB', (w, 46), INK); d = ImageDraw.Draw(im); d.text((12, 4), text, font=F, fill=(255, 255, 255)); d.rectangle([0, 44, w, 46], fill=(255, 153, 51)); return im
def stack(parts, gap=8):
    W = max(p.size[0] for p in parts); H = sum(p.size[1] for p in parts) + gap * (len(parts) - 1)
    out = Image.new('RGB', (W, H), INK); y = 0
    for p in parts: out.paste(p, (0, y)); y += p.size[1] + gap
    return out
def big(im, k=2): return im.resize((im.size[0] * k, im.size[1] * k), Image.NEAREST)

pics = {}
# 1. the strip, old and new: each version's strip cut in two and doubled, so the sizes can be compared
rows = []
for ver, name in (('v15', 'Version 15'), ('v16', 'Version 16')):
    s = shot(ver, 'hud').crop((0, 0, 1766, 48)); rows += [bar(name, 1766), big(s.crop((0, 0, 883, 48))), big(s.crop((883, 0, 1766, 48)))]
pics['v16-strip'] = stack(rows, 6)
# 2. the new strip and buttons in play
pics['v16-play'] = shot('v16', 'hud')
# 3. the buttons over Palika's floor, FIRE held
pics['v16-buttons'] = stack([tag(shot('v15', 'palika').crop((0, 370, 1766, 720)), 'Version 15', y=14), tag(shot('v16', 'palika').crop((0, 370, 1766, 720)), 'Version 16', y=14)])
# 4. the boss's arena at its right-hand end, and 5. the left-hand end of Level 1
pics['v16-arena'] = stack([tag(shot('v15', 'arena'), 'Version 15'), tag(shot('v16', 'arena'), 'Version 16')])
pics['v16-start'] = stack([tag(shot('v15', 'start'), 'Version 15'), tag(shot('v16', 'start'), 'Version 16')])
# 6. the last life (two moments of each) and a reward's toast
cut = lambda ver, t: big(shot(ver, 'lastlife%d' % t).crop((0, 0, 600, 48)))
ll = Image.new('RGB', (1766, 46 + 96 + 8 + 46 + 96), INK)
ll.paste(bar('Version 15: the head blinks, on and off', 1766), (0, 0)); ll.paste(cut('v15', 15).crop((0, 0, 870, 96)), (0, 46)); ll.paste(cut('v15', 25).crop((0, 0, 870, 96)), (896, 46))
ll.paste(bar('Version 16: the head stays, the red swells and fades', 1766), (0, 150)); ll.paste(cut('v16', 15).crop((0, 0, 870, 96)), (0, 196)); ll.paste(cut('v16', 45).crop((0, 0, 870, 96)), (896, 196))
pics['v16-lastlife'] = ll
pics['v16-toast'] = shot('v16', 'toast').crop((0, 0, 1766, 400))
# 7. the level's name plate
pics['v16-banner'] = stack([tag(shot('v15', 'banner').crop((0, 0, 1766, 480)), 'Version 15'), tag(shot('v16', 'banner').crop((0, 0, 1766, 480)), 'Version 16')])
# 8. the frame meter
pics['v16-meter'] = shot('v16', 'meter').crop((0, 0, 1766, 400))
# 9. a door under a thumb: Level 2's door 2 seen from the podium (frame g084 of the recording), and the plate that now marks it
pics['v16-doormark'] = stack([tag(shot('v15', 'door2').crop((560, 230, 1766, 720)), 'Version 15', x=24, y=16), tag(shot('v16', 'door2').crop((560, 230, 1766, 720)), 'Version 16', x=24, y=16)])
# 10. two more plates: both doors numbered 1 under the pad in Level 1, and the EXIT under FIRE in the first boss's arena
two = Image.new('RGB', (1766, 490), INK); two.paste(shot('v16', 'doorpad').crop((0, 230, 878, 720)), (0, 0)); two.paste(shot('v16', 'exitfire').crop((888, 230, 1766, 720)), (888, 0))
pics['v16-doormark2'] = two

sz = json.load(open(os.path.join(HERE, 'sizes.json')))
for k, im in pics.items():
    p = os.path.join(OUT, k + '.jpg'); im.save(p, 'JPEG', quality=84, optimize=True, progressive=True); sz[k] = [im.size[0], im.size[1]]
    print(k, im.size, os.path.getsize(p))
json.dump(sz, open(os.path.join(HERE, 'sizes.json'), 'w'), indent=0)
