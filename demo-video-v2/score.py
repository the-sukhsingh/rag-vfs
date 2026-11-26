"""Original score for the Docket / Quorum demo: bright marimba + pluck, 120 BPM, C major, 97 s.
Code-synthesised (numpy), fixed seed, no samples. Run: python score.py  -> assets/music.wav
Sections follow plan.json: 0-11.4 hook, 11.4-22 engine, 22-57.4 Docket, 57.4-62.4 Quorum lift,
62.4-85.6 Quorum, 85.6-97 finale (resolves on the last chord)."""
import wave, json, numpy as np
from pathlib import Path

PLAN = json.loads(Path('plan.json').read_text())
SH = {s['id']: s for s in PLAN['shots']}
SR = 48000; BPM = 120; BEAT = 60 / BPM; BAR = BEAT * 4; DUR = float(PLAN['duration'])
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(2026)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def put(t0, sig, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i]
    lg, rg = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    L[i:i + len(sig)] += sig * gain * lg; R[i:i + len(sig)] += sig * gain * rg

def tvec(d): return np.arange(int(d * SR)) / SR
def marimba(m, d=0.5):
    t = tvec(d); f = hz(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-6 * t) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-22 * t) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-40 * t)
    return s * np.minimum(1, t / 0.002)
def pluck(m, d=0.7):
    t = tvec(d); f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-7 * t) + 0.2 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-12 * t)) * np.exp(-4.2 * t)
    return s * np.minimum(1, t / 0.003)
def pad(m, d):
    t = tvec(d); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)
    return s * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.5)
def bass(m, d=0.45):
    t = tvec(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-3.2 * t) * np.minimum(1, t / 0.006)
def kick(d=0.28):
    t = tvec(d); ph = 2 * np.pi * (46 * t + 60 * 0.03 * (1 - np.exp(-t / 0.03)))
    return np.sin(ph) * np.exp(-14 * t) * np.minimum(1, t / 0.001)
def clap(d=0.2):
    t = tvec(d); n = rng.uniform(-1, 1, len(t))
    env = np.exp(-30 * t) + 0.6 * np.exp(-30 * np.clip(t - 0.012, 0, None)) * (t > 0.012)
    return n * env * 0.5
def hat(d=0.06, open_=False):
    t = tvec(0.25 if open_ else d); n = rng.uniform(-1, 1, len(t)); n = np.diff(n, prepend=0)
    return n * np.exp(-(14 if open_ else 80) * t) * 0.7
def shaker(d=0.07):
    t = tvec(d); n = rng.uniform(-1, 1, len(t)); n = np.diff(n, prepend=0)
    return n * np.exp(-55 * t) * np.minimum(1, t / 0.008) * 0.5
def riser(d):
    t = tvec(d); n = rng.uniform(-1, 1, len(t)); n = np.convolve(n, np.ones(6) / 6, 'same')
    return n * (t / d) ** 2 * 0.5

# chords: root MIDI, triad tones
C = (48, [60, 64, 67, 71]); G = (43, [59, 62, 67, 71]); Am = (45, [57, 60, 64, 67]); F = (41, [57, 60, 65, 69])
LOOP_A = [C, G, Am, F]; LOOP_B = [F, G, C, Am]
def section(bar):
    t = bar * BAR
    if t < SH['engine']['start']: return 'intro'
    if t < SH['d_home']['start']: return 'engine'
    if t < SH['q_title']['start']: return 'docket'
    if t < SH['q_create']['start']: return 'lift'
    if t < SH['kiro']['start']: return 'quorum'
    if t < SH['outro']['start']: return 'docket'
    return 'finale'

MEL = [0, 2, 4, 2, 5, 4, 2, 0]      # scale-degree walk over the arpeggio (indices into chord tones)
for bar in range(int(DUR / BAR) + 1):
    t0 = bar * BAR; sec = section(bar)
    chord = (LOOP_B if sec in ('quorum', 'finale') else LOOP_A)[bar % 4]
    root, tones = chord
    if sec == 'finale' and t0 >= DUR - 4.6:
        root, tones = C                      # resolve on the tonic
    # pad under everything
    for i, m in enumerate(tones[:3]):
        put(t0, pad(m - 12, BAR + 0.3), 0.05, (i - 1) * 0.3)
    # arpeggio / marimba
    dense = sec in ('docket', 'quorum', 'finale', 'lift')
    steps = 8 if dense else 4
    for s in range(steps):
        t = t0 + s * (BAR / steps)
        m = tones[[0, 1, 2, 3, 2, 1, 3, 2][s % 8]] + (12 if sec == 'finale' else 0)
        put(t, marimba(m + 12 if s % 2 else m), 0.14 if sec != 'intro' else 0.11, -0.25 if s % 2 else 0.25)
    # melodic hook every other bar in groove sections
    if sec in ('docket', 'quorum', 'finale') and bar % 2 == 0:
        for k, (off, deg) in enumerate([(0, 0), (BEAT * .75, 1), (BEAT * 1.5, 2), (BEAT * 2.5, 1)]):
            put(t0 + off, pluck(tones[deg] + 24, 0.8), 0.07, 0.4)
    # bass + drums
    if sec != 'intro':
        for off, o in [(0, 0), (BEAT * 1.5, 0), (BEAT * 2.5, 12)]:
            put(t0 + off, bass(root + o), 0.30)
    if sec in ('docket', 'quorum', 'finale', 'lift'):
        for b in range(4):
            if b % 2 == 0 or sec == 'finale': put(t0 + b * BEAT, kick(), 0.42)
            if b % 2 == 1: put(t0 + b * BEAT, clap(), 0.20, 0.1)
        for h in range(8): put(t0 + h * BEAT / 2 + BEAT / 4 * (h % 2), hat(), 0.05 + 0.02 * (h % 2), 0.3)
    elif sec == 'engine':
        for b in range(4): put(t0 + b * BEAT, kick(), 0.28) if b in (0, 2) else None
        for h in range(8): put(t0 + h * BEAT / 2, shaker(), 0.07, 0.3)
    if sec == 'lift' and 57.4 <= t0 < 62.4:
        pass

# riser into Quorum, impact + cymbal-ish crash on the section hits
for hit in (SH['q_title']['start'], SH['q_create']['start'], SH['kiro']['start'], SH['outro']['start']):
    put(max(0, hit - 2.0), riser(2.0), 0.14); put(hit, kick(0.5), 0.6); put(hit, hat(open_=True), 0.5)
# final chord: C major with shimmer, rings out
for m in (48, 60, 64, 67, 72, 76):
    put(DUR - 4.6, pad(m, 4.4), 0.07, (m - 62) / 40)
for k, m in enumerate((84, 88, 91, 96)):
    put(DUR - 4.6 + k * 0.09, marimba(m, 1.6), 0.12, (k - 1.5) * 0.3)

# gentle bus: soft-clip, fade ends
def bus(x):
    x = np.tanh(x * 1.1)
    f = np.ones(N); f[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR)); f[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR))
    return x * f
L, R = bus(L), bus(R)
peak = max(np.abs(L).max(), np.abs(R).max()); L, R = L / peak * 0.9, R / peak * 0.9
pcm = (np.stack([L, R], 1) * 32767).astype('<i2')
Path('assets').mkdir(exist_ok=True)
with wave.open('assets/music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('assets/music.wav', DUR, 's')
