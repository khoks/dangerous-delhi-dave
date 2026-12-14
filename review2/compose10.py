"""Pass 10's pictures for the plan page, from the screenshots test2/look10.js and test2/look10bg.js take.
    node test2/look10.js dist/published.html phone && node test2/look10.js dist/published.html tall
    node test2/look10bg.js dist/published.html && node test2/look10bg.js dist/v17.html v17
    python3 review2/compose10.py
Writes review2/site/frames/v18-*.jpg and adds their sizes to review2/sizes.json."""
import json, os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); SHOTS = os.path.join(ROOT, 'shots'); OUT = os.path.join(HERE, 'site', 'frames')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
INK = (11, 7, 18)

def shot(name, size='phone'): return Image.open(os.path.join(SHOTS, 'p10-%s-%s.png' % (size, name))).convert('RGB')
def bar(text, w):
    im = Image.new('RGB', (w, 46), INK); d = ImageDraw.Draw(im); d.text((12, 4), text, font=F, fill=(255, 255, 255)); d.rectangle([0, 44, w, 46], fill=(255, 153, 51)); return im
def stack(parts, gap=8):
    W = max(p.size[0] for p in parts); H = sum(p.size[1] for p in parts) + gap * (len(parts) - 1)
    out = Image.new('RGB', (W, H), INK); y = 0
    for p in parts: out.paste(p, (0, y)); y += p.size[1] + gap
    return out
def big(im, k=2): return im.resize((im.size[0] * k, im.size[1] * k), Image.NEAREST)

pics = {}
# 1. the map some way into a run: four stations cleared, Dave at Jor Bagh, Dwarka chosen, and the ride there marked
pics['v18-map'] = shot('map-mid')
# 2. the map as a new game shows it, and what it says of the last station
pics['v18-map2'] = stack([bar('A new game: one station is open', 1766), shot('map-new'), bar('The last station', 1766), shot('map-shut')], 6)
# 3. a ride with a change in it: Jor Bagh to Dwarka Sector 21
pics['v18-ride'] = stack([bar('The first train: Yellow Line, Jor Bagh to New Delhi', 1766), shot('ride'), bar('After the change: Airport Express to Dwarka Sector 21', 1766), shot('ride2')], 6)
# 4. play: the wallet in the strip, josh under it on the left, the TEZ clock on the right
pics['v18-hud'] = shot('hud')
# 5. the tally, with the plan of what was left behind
pics['v18-tally'] = shot('tally')
# 6. the bazaar
pics['v18-bazaar'] = shot('bazaar')
# 7. the album, and one card held up
pics['v18-album'] = stack([shot('album'), shot('card6')])
# 8. Game Over at a boss
pics['v18-gameover'] = shot('gameover')
# 9. a table for each toughness
pics['v18-scores'] = shot('scores')
# 10. the second ending
pics['v18-chai'] = shot('chai')
# 11. the map on a phone held upright: the top of that screen
pics['v18-upright'] = shot('map-mid', 'tall').crop((0, 0, 800, 560))
# 12. Level 6's sky, Version 17 and Version 18: each backdrop as the game draws it, doubled
#     (look10bg.js lays the eight backdrops out two to a row, 646 by 346 apart; Level 6's is the second of the third row)
box = (646, 692, 1286, 1028)
a = big(Image.open(os.path.join(SHOTS, 'p10-backdrops-v17.png')).convert('RGB').crop(box)); b = big(Image.open(os.path.join(SHOTS, 'p10-backdrops.png')).convert('RGB').crop(box))
for im in (a, b): ImageDraw.Draw(im).rectangle([0, 0, 140, 34], fill=tuple(im.getpixel((200, 20))))      # (the sheet's own small label, painted out with the sky beside it)
pics['v18-ridge'] = stack([bar('Version 17: the Qutab Minar, nine kilometres from the lodge', 1280), a, bar('Version 18: the Earth Station next door to it', 1280), b], 6)

sz = json.load(open(os.path.join(HERE, 'sizes.json')))
for k, im in pics.items():
    p = os.path.join(OUT, k + '.jpg'); im.save(p, 'JPEG', quality=84, optimize=True, progressive=True); sz[k] = [im.size[0], im.size[1]]
    print(k, im.size, os.path.getsize(p))
json.dump(sz, open(os.path.join(HERE, 'sizes.json'), 'w'), indent=0)
