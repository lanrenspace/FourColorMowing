#!/usr/bin/env python3
"""Generate original, compact PCM audio for 四色割草 (no external libraries/assets)."""
from __future__ import annotations
import math
import random
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'assets' / 'resources' / 'audio'
SR = 22050
TAU = math.tau


def write_wav(name: str, samples: list[float], peak: float = 0.92) -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    maximum = max((abs(v) for v in samples), default=1.0) or 1.0
    scale = min(peak / maximum, 1.0)
    with wave.open(str(ROOT / name), 'wb') as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(SR)
        out.writeframes(b''.join(struct.pack('<h', round(max(-1, min(1, v * scale)) * 32767)) for v in samples))


def midi(n: int) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def tone(freq: float, t: float, duration: float, harmonics=((1, 1.0),)) -> float:
    env = (1 - math.exp(-t * 55)) * math.exp(-t * 4.8) if 0 <= t < duration else 0.0
    return env * sum(a * math.sin(TAU * freq * h * t) for h, a in harmonics)


def make_bgm() -> None:
    duration = 16.0
    count = int(SR * duration)
    chords = [
        [50, 57, 62, 64],  # Dm add9
        [46, 53, 57, 60],  # Bb maj7
        [41, 48, 53, 55],  # F add9
        [48, 55, 60, 62],  # Csus2
    ]
    # Quantizing each partial to a whole-loop harmonic guarantees a seamless join.
    def loopfreq(hz: float) -> float:
        return round(hz * duration) / duration
    out = [0.0] * count
    for i in range(count):
        t = i / SR
        local = t % duration
        bar = int(local // 4)
        within = local - bar * 4
        chord_mix = 0.0
        transition = 0.72
        if within < transition:
            blend = 0.5 - 0.5 * math.cos(math.pi * within / transition)
            for note in chords[(bar - 1) % 4]:
                f = loopfreq(midi(note))
                chord_mix += 0.5 * math.sin(TAU * f * t) + 0.12 * math.sin(TAU * loopfreq(f * 2.002) * t)
            chord_mix *= 1.0 - blend
            for note in chords[bar]:
                f = loopfreq(midi(note))
                chord_mix += blend * (0.5 * math.sin(TAU * f * t) + 0.12 * math.sin(TAU * loopfreq(f * 2.002) * t))
        else:
            for note in chords[bar]:
                f = loopfreq(midi(note))
                chord_mix += 0.5 * math.sin(TAU * f * t) + 0.12 * math.sin(TAU * loopfreq(f * 2.002) * t)
        slow_breath = 0.84 + 0.16 * math.sin(TAU * t / 16.0 - 0.6)
        out[i] += 0.064 * chord_mix * slow_breath

    # A quiet bass heartbeat on a four-second grid.
    bass = [38, 34, 29, 36]
    for event in range(4):
        start = event * 4.0
        f = loopfreq(midi(bass[event]))
        end = min(count, int((start + 2.2) * SR))
        for i in range(int(start * SR), end):
            t = i / SR - start
            env = (1 - math.exp(-t * 22)) * math.exp(-t * 1.8)
            out[i] += 0.09 * env * (math.sin(TAU * f * t) + 0.25 * math.sin(TAU * loopfreq(f * 2) * t))

    # Twenty evenly spaced glassy plucks per loop (the last event also reaches the join evenly).
    melody = [62, 69, 74, 77, 74, 69, 65, 62, 58, 65, 70, 74, 70, 65, 60, 67, 72, 76, 72, 67]
    for event, note in enumerate(melody):
        start = event * 0.8
        f = loopfreq(midi(note))
        end = min(count, int((start + 0.65) * SR))
        for i in range(int(start * SR), end):
            t = i / SR - start
            env = (1 - math.exp(-t * 90)) * math.exp(-t * 5.7)
            out[i] += 0.085 * env * (math.sin(TAU * f * t) + 0.28 * math.sin(TAU * loopfreq(f * 2.76) * t))
    write_wav('music.wav', out, 0.68)


def render(duration: float, fn) -> list[float]:
    n = int(SR * duration)
    return [fn(i / SR) for i in range(n)]


def make_sfx() -> None:
    rng = random.Random(80421)
    write_wav('shot.wav', render(0.16, lambda t: (1-math.exp(-t*180))*math.exp(-t*24) * (
        0.58*math.sin(TAU*(980-2100*t)*t) + 0.27*math.sin(TAU*1760*t) + 0.08*math.sin(TAU*83*t))))
    write_wav('hit.wav', render(0.24, lambda t: (1-math.exp(-t*90))*math.exp(-t*18) * (
        0.42*math.sin(TAU*170*t) + 0.35*math.sin(TAU*1260*t) + 0.18*math.sin(TAU*2310*t))))
    write_wav('player-hit.wav', render(0.34, lambda t: (1-math.exp(-t*35))*math.exp(-t*8) * (
        0.58*math.sin(TAU*72*t) + 0.24*math.sin(TAU*144*t) + 0.18*math.sin(TAU*(520-250*t)*t))))

    noise = [rng.uniform(-1, 1) for _ in range(int(SR * 0.55))]
    def bomb(t: float) -> float:
        if t >= 0.55: return 0.0
        n = noise[int(t * SR)]
        wind = n * math.exp(-((t - 0.23) / 0.16) ** 2) * 0.18
        pulse = math.sin(TAU * (68 + 90*t) * t) * math.exp(-t * 4.1) * (1-math.exp(-t*35)) * 0.52
        crystal = (math.sin(TAU*740*t)+0.4*math.sin(TAU*1110*t))*math.exp(-t*6.5)*0.19
        return wind + pulse + crystal
    write_wav('skill-bomb.wav', render(0.55, bomb))
    def pulse(t: float) -> float:
        ring = math.exp(-((t - 0.09) / 0.055) ** 2)
        tail = math.exp(-t * 5.8)
        return ring * (0.48*math.sin(TAU*440*t) + 0.28*math.sin(TAU*660*t) + 0.18*math.sin(TAU*880*t)) + tail*0.13*math.sin(TAU*(240+390*t)*t)
    write_wav('skill-pulse.wav', render(0.48, pulse))
    write_wav('ui.wav', render(0.19, lambda t: (1-math.exp(-t*130))*math.exp(-t*22) * (0.65*math.sin(TAU*1046*t)+0.2*math.sin(TAU*1568*t))))

    def notes(events, duration):
        buf = [0.0] * int(SR * duration)
        for start, freq, amp, decay in events:
            end = min(len(buf), int((start + 0.8) * SR))
            for i in range(int(start * SR), end):
                t = i / SR - start
                env = (1-math.exp(-t*80))*math.exp(-t*decay)
                buf[i] += amp*env*(math.sin(TAU*freq*t)+0.24*math.sin(TAU*freq*2.01*t))
        return buf
    write_wav('wave-start.wav', notes([(0,392,0.48,4.5),(0.16,587.33,0.36,4.0)], 0.74))
    write_wav('wave-clear.wav', notes([(0,523.25,0.38,3.2),(0.20,659.25,0.40,3.0),(0.41,783.99,0.42,2.8),(0.66,1046.5,0.47,2.4)], 1.22))
    write_wav('rebirth.wav', notes([(0,293.66,0.34,3.5),(0.22,440,0.36,3.2),(0.47,587.33,0.38,3.0),(0.72,783.99,0.38,2.6)], 1.24))
    write_wav('death.wav', notes([(0,587.33,0.4,3.2),(0.23,440,0.38,3.0),(0.48,293.66,0.38,2.7),(0.72,196,0.38,2.4)], 1.22))
    write_wav('victory.wav', notes([(0,523.25,0.30,3.0),(0.16,659.25,0.32,2.9),(0.32,783.99,0.34,2.7),(0.52,1046.5,0.37,2.5),(0.78,1318.5,0.4,2.2)], 1.44))


if __name__ == '__main__':
    make_bgm()
    make_sfx()
    total = sum(p.stat().st_size for p in ROOT.glob('*.wav'))
    print(f'Generated {len(list(ROOT.glob("*.wav")))} PCM WAV files ({total:,} bytes) in {ROOT}')
