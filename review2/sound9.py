"""Pass 9's sound clips, pictures and numbers for the plan page.

Nobody at this end can listen, so the page lets the reader do it: every theme, every place and every sound mark as a
clip, a tour of the whole mix, and the same stretch of effects on Version 16 and Version 17. This script makes those
clips again from the sources, with the pictures and the measured numbers the page quotes.

    python3 review2/sound9.py              everything
    python3 review2/sound9.py clips        review2/site/snd/*.mp3
    python3 review2/sound9.py pics         review2/site/frames/v17-*.jpg (run test2/look9.js first), sizes in sizes.json
    python3 review2/sound9.py numbers      review2/sound9.json

Needs Node with Playwright, ffmpeg with an MP3 encoder, numpy, scipy, matplotlib and Pillow.
Everything is rendered through the game's own chain (test2/sndlab.js, tools/snd.js): a clip is what the game puts out.
The one exception is the sound marks: each is brought up to one level so that it can be judged alone."""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SND = os.path.join(ROOT, 'shots', 'snd'); OUT = os.path.join(HERE, 'site', 'snd'); FRAMES = os.path.join(HERE, 'site', 'frames')
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import sndstat

def node(*args):
    r = subprocess.run(['node'] + list(args), cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0: raise SystemExit('node %s failed:\n%s\n%s' % (' '.join(args), r.stdout[-2000:], r.stderr[-2000:]))
    return r.stdout

def read(path):
    with wave.open(path, 'rb') as w: n, rate = w.getnframes(), w.getframerate(); raw = w.readframes(n)
    return np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32767.0, rate

def write(path, d, rate):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes((np.clip(d, -1, 1) * 32767).astype('<i2').tobytes())

def mp3(src, name, kbps=64):
    os.makedirs(OUT, exist_ok=True); dst = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '44100', '-codec:a', 'libmp3lame', '-b:a', '%dk' % kbps, dst], check=True)
    d, rate = read(src); m = sndstat.measure(d, rate)
    return dict(file='snd/%s.mp3' % name, seconds=round(len(d) / rate, 1), bytes=os.path.getsize(dst), peak=round(m['peak'], 1), a=round(m['a'], 1))

# clip name -> the lab's arguments, and the file it writes
SCENES = [
    ('theme-title', ['scene', 'title', '32.6', 'nofx'], 'title-nofx'),
    ('theme-purani', ['scene', '1', '39', 'nofx', 'nobed'], 'level1-nobed-nofx'),
    ('theme-cp', ['scene', '2', '36.2', 'nofx', 'nobed'], 'level2-nobed-nofx'),
    ('theme-cp-palika', ['scene', '2', '36.2', 'under', 'nofx', 'nobed'], 'level2-under-nobed-nofx'),
    ('theme-baoli', ['scene', '3', '29.7', 'nofx', 'nobed'], 'level3-nobed-nofx'),
    ('theme-boss', ['scene', '4', '25.9', 'boss', 'nofx', 'nobed'], 'level4-boss-nobed-nofx'),
    ('place-lane', ['scene', '1', '26', 'nomusic', 'nofx'], 'level1-nomusic-nofx'),
    ('place-cp', ['scene', '2', '26', 'nomusic', 'nofx'], 'level2-nomusic-nofx'),
    ('place-palika', ['scene', '2', '20', 'under', 'nomusic', 'nofx'], 'level2-under-nomusic-nofx'),
    ('place-baoli', ['scene', '3', '26', 'nomusic', 'nofx'], 'level3-nomusic-nofx'),
    ('place-lodhi', ['scene', '4', '30', 'nomusic', 'nofx'], 'level4-nomusic-nofx'),
    ('place-metro', ['scene', 'ride', '14'], 'ride'),
]
MARKS = ['horn', 'auto', 'bell', 'bus', 'metro', 'cooker', 'dhol', 'band', 'chai', 'coin', 'koel', 'crow', 'kite', 'growl', 'crackers', 'owl', 'lesson', 'smog']

def clips():
    out = {}
    print(node('test2/sndlab.js', 'tour').strip())
    out['tour'] = mp3(os.path.join(SND, 'scene', 'tour.wav'), 'tour')
    print(node('test2/sndlab.js', 'ab').strip())
    out['fx-v16'] = mp3(os.path.join(SND, 'scene', 'fx-v16.wav'), 'fx-v16'); out['fx-v17'] = mp3(os.path.join(SND, 'scene', 'fx-v17.wav'), 'fx-v17')
    for name, args, f in SCENES:
        print(node('test2/sndlab.js', *args).strip())
        out[name] = mp3(os.path.join(SND, 'scene', f + '.wav'), name, 56 if name.startswith('place') else 64)
    node('tools/snd.js', 'marks')
    for m in MARKS:                       # each mark alone, brought up to 6 dB under full level, with a little silence round it
        d, rate = read(os.path.join(SND, 'marks', m + '.wav')); live = np.nonzero(np.abs(d) > 2e-4)[0]
        d = d[:live[-1] + int(0.12 * rate)] * (0.5 / max(1e-9, np.abs(d).max())); d = np.concatenate([np.zeros(int(0.05 * rate)), d])
        tmp = os.path.join(SND, 'marks', m + '-up.wav'); write(tmp, d, rate); out['mark-' + m] = mp3(tmp, 'mark-' + m)
    total = sum(c['bytes'] for c in out.values())
    print('%d clips, %.0f seconds, %d bytes' % (len(out), sum(c['seconds'] for c in out.values()), total))
    return out

def numbers(clip_meta=None):
    J = {}
    node('test2/sndlab.js', 'fx'); node('test2/sndlab.js', 'fx16'); node('test2/sndlab.js', 'over')
    new = {r['name']: r for r in json.load(open(os.path.join(SND, 'fx.json')))}; old = {r['name']: r for r in json.load(open(os.path.join(SND, 'fx16.json')))}
    J['fx'] = [dict(name=n, a=round(new[n]['a'], 1), peak=round(new[n]['peak'], 1), raw=round(new[n]['raw'], 1), a16=round(old[n]['a'], 1) if n in old else None, peak16=round(old[n]['peak'], 1) if n in old else None) for n in sorted(new)]
    J['over'] = [dict(name=r['name'], typical=round(r['typical'], 1), busy=round(r['busy'], 1)) for r in json.load(open(os.path.join(SND, 'over.json')))]
    J['heard'] = [dict(r, typical=None if r['typical'] is None else round(r['typical'], 1), busy=None if r['busy'] is None else round(r['busy'], 1), alone=round(r['alone'], 1)) for r in json.loads(node('tools/snd.js', 'heard', 'json'))]
    J['info'] = json.loads(node('tools/snd.js', 'info'))
    # the parts of the tour, measured: what the game puts out in each place
    J['scenes'] = []
    for line in node('test2/sndlab.js', 'tour').strip().split('\n'):
        p = line.split(); name = line[:26].strip()
        J['scenes'].append(dict(name=name, peak=float(p[-3]), a=float(p[-1])))
    if clip_meta is None and os.path.exists(os.path.join(HERE, 'sound9.json')): clip_meta = json.load(open(os.path.join(HERE, 'sound9.json'))).get('clips')
    J['clips'] = clip_meta or {}
    json.dump(J, open(os.path.join(HERE, 'sound9.json'), 'w'), indent=1, sort_keys=True)
    a = sorted(r['a'] for r in J['fx']); a16 = sorted(r['a16'] for r in J['fx'] if r['a16'] is not None); pk = sorted(r['peak'] for r in J['fx']); pk16 = sorted(r['peak16'] for r in J['fx'] if r['peak16'] is not None)
    print('effects: %d now, %d then; loudness median %.1f (was %.1f), from %.1f to %.1f (was %.1f to %.1f); peaks median %.1f (was %.1f), highest %.1f (was %.1f)'
          % (len(a), len(a16), a[len(a) // 2], a16[len(a16) // 2], a[0], a[-1], a16[0], a16[-1], pk[len(pk) // 2], pk16[len(pk16) // 2], pk[-1], pk16[-1]))
    return J

def pics():
    from PIL import Image
    import matplotlib
    matplotlib.use('Agg')
    sz = json.load(open(os.path.join(HERE, 'sizes.json'))); made = {}
    def save(k, im):
        im = im.convert('RGB'); p = os.path.join(FRAMES, k + '.jpg'); im.save(p, 'JPEG', quality=86, optimize=True, progressive=True); sz[k] = [im.size[0], im.size[1]]; made[k] = os.path.getsize(p); print(k, im.size, made[k])
    shots = os.path.join(ROOT, 'shots')
    # 1. the pause menu and its SOUND page, one above the other, cut to the menu
    a = Image.open(os.path.join(shots, 'p9-v17-pause.png')).crop((380, 90, 1386, 640)); b = Image.open(os.path.join(shots, 'p9-v17-sound.png')).crop((380, 90, 1386, 640))
    two = Image.new('RGB', (a.size[0] * 2 + 12, a.size[1]), (11, 7, 18)); two.paste(a, (0, 0)); two.paste(b, (a.size[0] + 12, 0)); save('v17-menu', two)
    # 2. each theme drawn as notes
    for th in ['title', 'purani', 'cp', 'baoli', 'boss']:
        notes = json.loads(node('tools/snd.js', 'notes', th)); png = os.path.join(SND, 'roll-%s.png' % th)
        sndstat.roll(png, notes, dpi=110); save('v17-roll-' + th, Image.open(png))
    # 3. half a minute of Level 1: the whole mix above, its place sound alone below
    node('test2/sndlab.js', 'scene', '1', '30'); node('test2/sndlab.js', 'scene', '1', '30', 'nomusic', 'nofx')
    png = os.path.join(SND, 'spec-level1.png'); sndstat.spec(png, [os.path.join(SND, 'scene', 'level1.wav'), os.path.join(SND, 'scene', 'level1-nomusic-nofx.wav')], titles=['Level 1 as the game mixes it: Purani Dilli, the lane, and a player at work', 'The same half minute with MUSIC off and nobody playing: the lane alone'], dpi=110)
    save('v17-spec', Image.open(png))
    json.dump(sz, open(os.path.join(HERE, 'sizes.json'), 'w'))
    return made

if __name__ == '__main__':
    what = sys.argv[1:] or ['clips', 'pics', 'numbers']
    meta = clips() if 'clips' in what else None
    if 'pics' in what: pics()
    if 'numbers' in what or meta is not None:
        if 'numbers' in what: numbers(meta)
        else:
            p = os.path.join(HERE, 'sound9.json'); J = json.load(open(p)) if os.path.exists(p) else {}; J['clips'] = meta; json.dump(J, open(p, 'w'), indent=1, sort_keys=True)
