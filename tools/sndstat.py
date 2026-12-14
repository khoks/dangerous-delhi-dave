#!/usr/bin/env python3
"""Reads the WAV files the sound lab wrote (test2/sndlab.js) and says what is in them, since nobody here can listen.

  python3 tools/sndstat.py levels shots/snd/music/*.wav      peak, level, A-weighted level, and the level a phone speaker would give
  python3 tools/sndstat.py spec out.png a.wav [b.wav ...]     spectrograms, one under another (log frequency, 60 dB of range)
  python3 tools/sndstat.py pitch a.wav [t0 t1]                the pitch of a single voice over time, as note names
  python3 tools/sndstat.py roll out.png notes.json            a theme drawn as notes (the JSON comes from: node tools/snd.js notes <theme>)

Levels are in dB below full scale. "A" is the A-weighted level: roughly how loud it sounds. "phone" is the level
after a 400 Hz high-pass, 12 dB an octave: roughly what is left when a phone's speaker has dropped the bass."""
import sys, wave
import numpy as np
from scipy import signal

def read(path):
    with wave.open(path, 'rb') as w:
        n, rate, ch, sw = w.getnframes(), w.getframerate(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
    assert sw == 2, 'only 16-bit files'
    d = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32767.0
    if ch > 1: d = d.reshape(-1, ch).mean(axis=1)
    return d, rate

def a_weight(rate):
    f1, f2, f3, f4 = 20.598997, 107.65265, 737.86223, 12194.217
    A1000 = 1.9997
    nums = [(2 * np.pi * f4) ** 2 * (10 ** (A1000 / 20)), 0, 0, 0, 0]
    dens = np.polymul([1, 4 * np.pi * f4, (2 * np.pi * f4) ** 2], [1, 4 * np.pi * f1, (2 * np.pi * f1) ** 2])
    dens = np.polymul(np.polymul(dens, [1, 2 * np.pi * f3]), [1, 2 * np.pi * f2])
    return signal.bilinear(nums, dens, rate)

def db(x): return 20 * np.log10(max(1e-9, x))

def measure(d, rate):
    b, a = a_weight(rate)
    da = signal.lfilter(b, a, d)
    sos = signal.butter(2, 400, 'hp', fs=rate, output='sos')
    dp = signal.sosfilt(sos, d)
    act = np.abs(d) > 1e-4
    if act.any():
        i0, i1 = np.argmax(act), len(d) - np.argmax(act[::-1])
    else:
        i0, i1 = 0, len(d)
    seg = slice(i0, i1)
    rms = lambda x: float(np.sqrt(np.mean(x[seg] ** 2))) if i1 > i0 else 0.0
    # the loudest 50 ms, A-weighted: what a short effect amounts to
    w = max(1, int(0.05 * rate)); p = np.convolve(da ** 2, np.ones(w) / w, mode='same')
    return dict(peak=db(np.max(np.abs(d))), rms=db(rms(d)), a=db(rms(da)), phone=db(rms(dp)), a50=db(float(np.sqrt(p.max()))), dur=(i1 - i0) / rate)

def levels(paths):
    print('%-28s %7s %7s %7s %7s %7s %6s' % ('file', 'peak', 'rms', 'A', 'phone', 'A 50ms', 'sec'))
    out = {}
    for p in paths:
        d, rate = read(p); m = measure(d, rate); out[p] = m
        print('%-28s %7.1f %7.1f %7.1f %7.1f %7.1f %6.2f' % (p.split('/')[-1][:28], m['peak'], m['rms'], m['a'], m['phone'], m['a50'], m['dur']))
    return out

def spec(out, paths, t0=None, t1=None, titles=None, dpi=70):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    fig, axes = plt.subplots(len(paths), 1, figsize=(16, 3.2 * len(paths)), squeeze=False)
    fig.patch.set_facecolor(SHEET)
    for k, (ax, p) in enumerate(zip(axes[:, 0], paths)):
        d, rate = read(p)
        if t0 is not None: d = d[int(t0 * rate):int(t1 * rate)]
        f, t, S = signal.spectrogram(d, rate, nperseg=2048, noverlap=1536, window='hann')
        S = 10 * np.log10(S + 1e-12); top = S.max()
        ax.pcolormesh(t + (t0 or 0), f, S, vmin=top - 60, vmax=top, shading='auto', cmap='magma')
        ax.set_yscale('log'); ax.set_ylim(60, rate / 2); ax.set_ylabel('Hz', color=INK); ax.set_title(titles[k] if titles else p.split('/')[-1], loc='left', fontsize=10, color=INK); ax.tick_params(colors=INK)
        for sp in ax.spines.values(): sp.set_color('#4a3d66')
        ax.set_yticks([100, 200, 400, 800, 1600, 3200, 6400, 12800]); ax.set_yticklabels(['100', '200', '400', '800', '1.6k', '3.2k', '6.4k', '12.8k'])
    axes[-1, 0].set_xlabel('seconds', color=INK)
    fig.tight_layout(); fig.savefig(out, dpi=dpi, facecolor=SHEET); plt.close(fig); print('wrote', out)

SHEET, INK = '#15101f', '#d8d0ea'          # the pictures are dark sheets with light lettering: they sit on a light page and a dark one alike
NAMES = ['c', 'c#', 'd', 'eb', 'e', 'f', 'f#', 'g', 'g#', 'a', 'bb', 'b']
def note(f):
    if f <= 0: return '-'
    m = 69 + 12 * np.log2(f / 440.0); n = int(round(m)); return '%s%d%+03d' % (NAMES[n % 12], n // 12 - 1, int(round((m - n) * 100)))

def pitch_track(d, rate, hop=0.02, win=0.05, fmin=70, fmax=1800):
    """Autocorrelation pitch of one voice, every hop seconds: [(time, Hz or 0)]."""
    out = []; W = int(win * rate); H = int(hop * rate); lo = int(rate / fmax); hi = int(rate / fmin)
    for i in range(0, len(d) - W - hi, H):
        x = d[i:i + W + hi]
        if np.sqrt(np.mean(x[:W] ** 2)) < 2e-3: out.append((i / rate, 0.0)); continue
        a = x[:W] - x[:W].mean()
        c = np.array([np.dot(a, x[l:l + W] - x[l:l + W].mean()) for l in range(lo, hi)])
        e = np.dot(a, a)
        if e <= 0: out.append((i / rate, 0.0)); continue
        c = c / e; k = int(np.argmax(c))
        # the first peak that is nearly as good as the best: the best may be a multiple of the true period
        for j in range(1, len(c) - 1):
            if c[j] > 0.9 * c[k] and c[j] >= c[j - 1] and c[j] >= c[j + 1]: k = j; break
        out.append((i / rate, rate / (lo + k) if c[k] > 0.5 else 0.0))
    return out

def pitch(path, t0=None, t1=None):
    d, rate = read(path)
    tr = pitch_track(d, rate)
    last = None; start = 0; line = []
    for t, f in tr:
        if t0 is not None and (t < t0 or t > t1): continue
        n = note(f)[:-3] if f else '-'
        if n != last:
            if last is not None: line.append('%s(%.2f)' % (last, t - start))
            last, start = n, t
    print(' '.join(line))

def roll(out, notes_json, title=None, dpi=70):
    """A theme drawn as notes: time across, pitch up, one colour a voice, drums as ticks along the bottom."""
    import json
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    S = json.load(open(notes_json)) if isinstance(notes_json, str) else notes_json
    bar, steps = S['bar'], S['steps']; bars = steps // bar
    cols = {'lead': '#ff9933', 'low': '#b06a2a', 'alto': '#ffd23f', 'pah': '#5aa0e0', 'chord': '#5aa0e0', 'bass': '#3ad04a', 'tan': '#3ad04a', 'drone': '#6a607a', 'arp': '#e05ab0'}
    rows = 2 if bars > 8 else 1; per = (bars + rows - 1) // rows
    fig, axes = plt.subplots(rows, 1, figsize=(16, 4.4 * rows), squeeze=False)
    fig.patch.set_facecolor(SHEET)
    pit = [n for e in S['events'] if e['n'] for n in e['n']]; lo, hi = min(pit) - 2, max(pit) + 2
    drums = sorted({e['d'] for e in S['events'] if e['d']})
    for r in range(rows):
        ax = axes[r, 0]; s0, s1 = r * per * bar, min(steps, (r + 1) * per * bar)
        ax.set_facecolor('#15101f')
        for b in range(s0, s1 + 1, bar): ax.axvline(b, color='#4a3d66', lw=1)
        for b in range(s0, s1, 4): ax.axvline(b, color='#2a2238', lw=0.5)
        for n in range(lo, hi + 1):
            if n % 12 == 0: ax.axhline(n - 0.5, color='#3a2f55', lw=0.6)
        for e in S['events']:
            if e['s'] < s0 or e['s'] >= s1: continue
            if e['n']:
                c = cols.get(e['v'], '#cccccc'); z = 3 if e['v'] == 'lead' else 2
                for n in e['n']: ax.barh(n, e['l'] * 0.92, left=e['s'], height=0.8, color=c, zorder=z, alpha=1 if e['v'] in ('lead', 'bass', 'tan') else 0.75)
            else:
                ax.plot([e['s'] + 0.1], [lo - 1.5 - drums.index(e['d']) * 0.9], marker='|', color='#e0d4f2', ms=6, zorder=2)
        ax.set_xlim(s0, s0 + per * bar); ax.set_ylim(lo - 2 - len(drums) * 0.9, hi + 1)
        ax.set_xticks([s0 + i * bar + bar / 2 for i in range(per)]); ax.set_xticklabels(['bar %d' % (s0 // bar + i + 1) for i in range(per)], fontsize=9)
        ticks = [n for n in range(lo, hi + 1) if n % 12 in (0, 7)]
        ax.set_yticks(ticks); ax.set_yticklabels([NAMES[n % 12].upper() + str(n // 12 - 1) for n in ticks], fontsize=8)
        ax.tick_params(length=0, colors=INK)
        for sp in ax.spines.values(): sp.set_color('#4a3d66')
    voices = [v for v in S['voices'] if any(e['v'] == v and e['n'] for e in S['events'])]
    handles = [plt.Rectangle((0, 0), 1, 1, color=cols.get(v, '#cccccc')) for v in voices]
    leg = axes[0, 0].legend(handles, voices, loc='lower right', bbox_to_anchor=(1, 1.0), ncol=len(voices), fontsize=9, frameon=False, borderaxespad=0.3)
    for t in leg.get_texts(): t.set_color(INK)
    axes[0, 0].set_title((title or S.get('title') or S['name']) + '   %d beats a minute, %d bars, %.0f seconds' % (S['bpm'], bars, S['len']), loc='left', fontsize=11, color=INK)
    fig.tight_layout(); fig.savefig(out, dpi=dpi, facecolor=SHEET); plt.close(fig); print('wrote', out)

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'levels': levels(sys.argv[2:])
    elif cmd == 'spec':
        args = sys.argv[3:]; t0 = t1 = None
        if len(args) >= 3 and args[-1].replace('.', '').isdigit() and args[-2].replace('.', '').isdigit(): t0, t1 = float(args[-2]), float(args[-1]); args = args[:-2]
        spec(sys.argv[2], args, t0, t1)
    elif cmd == 'roll': roll(sys.argv[2], sys.argv[3])
    elif cmd == 'pitch': pitch(sys.argv[2], *(map(float, sys.argv[3:5]) if len(sys.argv) >= 5 else []))
