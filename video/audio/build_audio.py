"""Build the Short 01 soundtrack: voiceover + original synth music + SFX.

Everything is generated here (no samples, no licences needed).
Inputs : audio/vo1.wav … vo6.wav  (edge-tts, en-IN-PrabhatNeural, decoded to 48k mono)
Output : public/short01-mix.wav  (48 kHz stereo, length = video length)

Timings mirror BEATS in src/Short01.tsx (30 fps, VO_LEAD = 6 frames).
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
FPS = 30
ROOT = Path(__file__).resolve().parent.parent

BEAT_FROM = [0, 136, 281, 439, 615, 861]
VO_LEAD = 6
TOTAL_FRAMES = 1026
N = int(TOTAL_FRAMES / FPS * SR)


def f2s(frame: float) -> int:
    return int(frame / FPS * SR)


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a


def trim(a: np.ndarray) -> np.ndarray:
    env = np.convolve(np.abs(a), np.ones(480) / 480, "same")
    idx = np.where(env > 0.01)[0]
    return a[max(idx[0] - 1200, 0): min(idx[-1] + 2400, len(a))]


def add(buf: np.ndarray, sig: np.ndarray, at: int, gain: float = 1.0) -> None:
    if at >= len(buf):
        return
    end = min(len(buf), at + len(sig))
    buf[at:end] += sig[: end - at] * gain


def env_adsr(n: int, a: float = 0.005, d: float = 0.25) -> np.ndarray:
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def pluck(freq: float, dur: float = 0.9, decay: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    tone = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t)
            + 0.12 * np.sin(6 * np.pi * freq * t))
    return tone * env_adsr(n, 0.003, decay)


def pad(freqs, dur: float) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 1.003 * t) for f in freqs)
    fade = np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.6)
    return s * fade / len(freqs)


def note(midi: int) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


# ---------------------------------------------------------------- music
BPM = 100
BEAT = 60 / BPM
music = np.zeros(N, np.float32)

# chord roots (MIDI) per bar; 4 beats per bar
progression = [
    (57, [57, 60, 64]),  # Am
    (53, [53, 57, 60]),  # F
    (48, [48, 52, 55]),  # C
    (55, [55, 59, 62]),  # G
]
bar_len = 4 * BEAT
lift_at = BEAT_FROM[3] / FPS  # brighter from "What if the first believers…"
end_at = BEAT_FROM[5] / FPS

t0 = 0.0
bar = 0
while t0 < end_at:
    root, chord = progression[bar % 4]
    lifted = t0 >= lift_at
    # bass
    add(music, pluck(note(root - 12), 1.2, 0.5), int(t0 * SR), 0.55)
    add(music, pluck(note(root - 12), 0.8, 0.35), int((t0 + 2 * BEAT) * SR), 0.4)
    # arpeggio: sparse before the lift, eighth notes after
    pattern = [0, 1, 2, 1] if not lifted else [0, 1, 2, 1, 2, 1, 0, 2]
    step = BEAT if not lifted else BEAT / 2
    for k, idx in enumerate(pattern):
        m = chord[idx] + 12
        add(music, pluck(note(m), 0.6, 0.18), int((t0 + k * step) * SR), 0.22 if lifted else 0.2)
    # warm pad after the lift
    if lifted:
        add(music, pad([note(m) for m in chord], bar_len + 0.3), int(t0 * SR), 0.10)
        # soft shaker on off-beats
        for k in range(4):
            n = int(0.05 * SR)
            hat = np.random.default_rng(bar * 10 + k).standard_normal(n) * env_adsr(n, 0.001, 0.015)
            add(music, hat, int((t0 + k * BEAT + BEAT / 2) * SR), 0.05)
    t0 += bar_len
    bar += 1

# end card: resolve on a ringing C major add9 chord
ending = sum(pluck(note(m), 4.0, 1.4) for m in [48, 60, 64, 67, 74])
add(music, ending, f2s(BEAT_FROM[5]), 0.22)
add(music, pad([note(m) for m in [60, 64, 67]], 4.5), f2s(BEAT_FROM[5]), 0.12)

# fade out the last 0.8 s
fade_n = int(0.8 * SR)
music[-fade_n:] *= np.linspace(1, 0, fade_n)

# ---------------------------------------------------------------- SFX
sfx = np.zeros(N, np.float32)


def pop(freq=520.0) -> np.ndarray:
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    sweep = freq * (1 + 1.5 * np.exp(-t / 0.02))
    return np.sin(2 * np.pi * np.cumsum(sweep) / SR) * env_adsr(n, 0.001, 0.04)


def thud() -> np.ndarray:
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(90 * (1 + 2 * np.exp(-t / 0.03))) / SR) * env_adsr(n, 0.001, 0.12)
    noise = np.random.default_rng(1).standard_normal(n) * env_adsr(n, 0.001, 0.03) * 0.5
    return body + noise


def chime(freq: float) -> np.ndarray:
    return pluck(freq, 1.2, 0.45) * 0.8 + pluck(freq * 2.01, 1.2, 0.25) * 0.3


def whoosh(dur=0.6) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = np.random.default_rng(7).standard_normal(n)
    noise = np.convolve(noise, np.ones(40) / 40, "same")  # low-pass
    return noise * np.sin(np.pi * t / dur) ** 2


# ₹? bubble pops in (scene 1, frame 18)
add(sfx, pop(600), f2s(18), 0.35)
# big caption pops (frame 10 of each beat with a caption)
for b in BEAT_FROM[:5]:
    add(sfx, pop(420), f2s(b + 12), 0.25)
# stamp slams (scene 2, stampT 62 + spring settle)
add(sfx, thud(), f2s(BEAT_FROM[1] + 66), 0.7)
# the loop whooshes, speeding up (scene 3)
for k, fr in enumerate([10, 50, 82, 106, 124, 138]):
    add(sfx, whoosh(0.5), f2s(BEAT_FROM[2] + fr), 0.10 + k * 0.012)
# ten believers arrive, rising chimes (scene 4)
scale = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93]
for i, m in enumerate(scale):
    add(sfx, chime(note(m)), f2s(BEAT_FROM[3] + 14 + i * 11 + 3), 0.12)
# seat dots fill on the phone (scene 5)
for i in range(9):
    add(sfx, pop(700 + i * 40), f2s(BEAT_FROM[4] + 40 + i * 12 + 2), 0.16)
# end card logo
add(sfx, whoosh(0.9), f2s(BEAT_FROM[5] - 8), 0.12)

# ---------------------------------------------------------------- voice
voice = np.zeros(N, np.float32)
for i, b in enumerate(BEAT_FROM):
    v = trim(read_wav(ROOT / "audio" / f"vo{i + 1}.wav"))
    v = v / (np.max(np.abs(v)) + 1e-9) * 0.89
    add(voice, v, f2s(b + VO_LEAD))

# duck the music under the voice
venv = np.convolve(np.abs(voice), np.ones(SR // 10) / (SR // 10), "same")
duck = np.where(venv > 0.01, 0.45, 1.0).astype(np.float32)
duck = np.convolve(duck, np.ones(SR // 8) / (SR // 8), "same")  # smooth 125 ms
music *= duck

mix = voice + music * 0.85 + sfx
# loudness for phones: +0.8 dB, then a soft-knee limiter that only touches peaks above 0.8
mix = mix * 1.1
mag = np.abs(mix)
over = mag > 0.8
mix[over] = np.sign(mix[over]) * (0.8 + 0.18 * np.tanh((mag[over] - 0.8) / 0.18))

# light stereo width: music/sfx slightly spread, voice centred
left = mix + 0.04 * np.roll(music, 240)
right = mix - 0.04 * np.roll(music, 240)
stereo = np.stack([left, right], axis=1)
stereo = np.clip(stereo, -1, 1)

out = ROOT / "public" / "short01-mix.wav"
out.parent.mkdir(exist_ok=True)
with wave.open(str(out), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())

print(f"wrote {out} ({len(mix) / SR:.2f}s, peak {np.max(np.abs(stereo)):.2f})")
