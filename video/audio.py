"""Synthesised sound bed for the AgentGuard promo. Transients land on round(event_seconds*SR)."""
import json, wave, sys
import numpy as np

SR = 48000
TL = json.load(open('timeline.json'))
DUR = TL['seconds']
N = SR * DUR
rng = np.random.default_rng(11)

def at(sec): return round(sec * SR)
def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)
def add(buf, start, sig, gain=1.0):
    i = at(start) if isinstance(start, float) else start
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain
def noise(n): return rng.standard_normal(n)
def lp(x, fc):  # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for k in range(len(x)): s = (1 - a) * x[k] + a * s; y[k] = s
    return y
def sweep(dur, f0, f1, gain_env):
    n = int(dur * SR); t = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * gain_env(n)

L = np.zeros(N); R = np.zeros(N)
def both(start, sig, gain=1.0, pan=0.0):
    add(L, start, sig, gain * (1 - max(pan, 0))); add(R, start, sig, gain * (1 + min(pan, 0)))

# --- bed: very quiet low pad, ducked before the hero impact ---
t = np.arange(N) / SR
pad = 0.5 * np.sin(2 * np.pi * 110 * t) + 0.3 * np.sin(2 * np.pi * 165 * t + 0.4) + 0.2 * np.sin(2 * np.pi * 220.5 * t)
swell = np.clip(t / 1.2, 0, 1) * np.clip((DUR - t) / 0.8, 0, 1)
duck = np.ones(N)
d0, d1, imp = TL['duck'][0], TL['duck'][1], TL['impact']
m = (t >= d0) & (t < imp); duck[m] = 1 - 0.85 * np.clip((t[m] - d0) / (d1 - d0), 0, 1)
m = t >= imp; duck[m] = 0.15 + 0.85 * (1 - np.exp(-(t[m] - imp) / 0.5))
pad = pad * swell * duck * 0.035
L += pad; R += pad

# --- contacts ---
def tick(freq, gain, dur=0.05):
    n = int(dur * SR); return np.sin(2 * np.pi * freq * np.arange(n) / SR) * env(n, 0.0005, 0.012)
def click():
    n = int(0.06 * SR); x = noise(n) * env(n, 0.0003, 0.006)
    return x * 0.5 + np.sin(2 * np.pi * 1800 * np.arange(n) / SR) * env(n, 0.0003, 0.01) * 0.5
def whoosh(dur, f0, f1, peak=0.5):
    n = int(dur * SR); x = noise(n)
    x = lp(x, f1) - lp(x, f0)  # band-ish
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return x * e * peak
def thud(f=55, dur=0.7, noiseamt=0.4):
    n = int(dur * SR); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * (f + 60 * np.exp(-tt / 0.05)) * tt) * env(n, 0.001, 0.18)
    burst = lp(noise(n), 3000) * env(n, 0.0005, 0.03) * noiseamt
    return body + burst
def chime(freqs, dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR; y = np.zeros(n)
    for k, f in enumerate(freqs): y += np.sin(2 * np.pi * f * tt) * env(n, 0.004, 0.5 / (1 + 0.3 * k)) / (1 + k)
    return y

both(TL['click'], click(), 0.5)                                    # button click
w = whoosh(TL['scan'][1] - TL['scan'][0], 400, 5000, 1.4); both(TL['scan'][0], w, 0.18)     # scan sweep
for k in range(9):                                                  # hidden chars pop in
    both(TL['chips'][0] + k * TL['chipStep'] * 0.6, tick(1900 + 110 * k, 1), 0.14, pan=(k - 4) / 12)
both(imp, thud(52, 0.9, 0.5), 0.85)                                 # hero impact (pad ducked beforehand)
both(imp, tick(2600, 1, 0.12), 0.25)
both(TL['panel'][0], whoosh(0.45, 300, 3500, 1.4), 0.12)            # report slides in
for k in range(5): both(TL['hl4'][0] + 0.1 + k * 0.07, tick(2200 + 80 * k, 1, 0.03), 0.07)
both(TL['stamp'], thud(70, 0.55, 0.7), 0.7)                         # BLOCKED stamp
both(TL['wipe'][0], whoosh(TL['wipe'][1] - TL['wipe'][0], 300, 6000, 1.6), 0.22)  # plane wipe
both(TL['end'][0] + 0.2, chime([880, 1320, 1760]), 0.16)            # logo lands
both(TL['end'][0] + 0.2, thud(48, 0.6, 0.2), 0.35)

# gentle fade at the very end, normalise to -3 dBFS peak
fade = np.clip((DUR - t) / 0.4, 0, 1)
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max())
g = 10 ** (-3 / 20) / peak
out = np.stack([L * g, R * g], axis=1)
pcm = (np.clip(out, -1, 1) * 32767).astype('<i2')
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'audio.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print('peak before norm', round(float(peak), 3), 'samples', N)
