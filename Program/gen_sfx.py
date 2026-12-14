# Membuat efek suara kecil (WAV 16-bit mono 22.05 kHz) untuk Sel Rahasia.
# Author : Zainul - Engineer PT. Elmecon Multikencana
import math, struct, wave, sys, os
SR = 22050
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sfx')

def tone(freqs, dur, vol=0.35, shape='sine', decay=6.0):
    n = int(SR * dur); out = []
    for i in range(n):
        t = i / SR; env = math.exp(-decay * t / dur) * min(1, i / 60)
        s = 0
        for f in freqs:
            ph = 2 * math.pi * f * t
            s += math.sin(ph) if shape == 'sine' else (1 if math.sin(ph) > 0 else -1) * 0.5
        out.append(vol * env * s / len(freqs))
    return out

def seq(*parts):
    r = []
    for p in parts: r += p
    return r

def save(name, data):
    with wave.open(os.path.join(OUT, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x)) * 32767)) for x in data))

save('tap.wav', tone([1800], 0.025, 0.25, decay=8))
save('ok.wav', seq(tone([880], 0.07), tone([1320], 0.12)))
save('err.wav', tone([140, 147], 0.22, 0.4, 'square', 3))
save('win.wav', seq(tone([523], 0.09), tone([659], 0.09), tone([784], 0.09), tone([1047, 1568], 0.35, decay=4)))
save('type.wav', tone([2400], 0.012, 0.12, decay=10))
import random
random.seed(7)
def ghost(dur=1.1, vol=0.3):
    # desah hantu: sinus bergetar yang naik lalu turun, plus desis tipis
    n = int(SR * dur); out = []; ph = 0
    for i in range(n):
        t = i / SR; x = t / dur
        f = 220 + 160 * math.sin(math.pi * x) + 18 * math.sin(2 * math.pi * 6 * t)
        ph += 2 * math.pi * f / SR
        env = math.sin(math.pi * x) ** 1.5
        out.append(vol * env * (0.8 * math.sin(ph) + 0.25 * math.sin(2.01 * ph) + 0.08 * (random.random() * 2 - 1)))
    return out
def scare(dur=0.75, vol=0.5):
    # sengatan kejut: akor sumbang + derau yang meluruh cepat
    n = int(SR * dur); out = []
    for i in range(n):
        t = i / SR; env = math.exp(-5 * t / dur) * min(1, i / 30)
        s = sum(math.sin(2 * math.pi * f * t) for f in (311, 329, 466, 622)) / 4
        out.append(vol * env * (0.75 * s + 0.35 * (random.random() * 2 - 1) * math.exp(-14 * t)))
    return out
save('ghost.wav', ghost())
save('scare.wav', scare())
print('ok')
