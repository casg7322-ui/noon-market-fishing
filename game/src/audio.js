// All sound is synthesised with WebAudio — no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration */ }
}

function noise(dur, gain = 0.08, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 900;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  } catch { /* ignore */ }
}

export const sfx = {
  cast() { noise(0.35, 0.05); tone(700, 0.3, "sine", 0.04, 180); },
  splash() { noise(0.25, 0.1); tone(320, 0.18, "sine", 0.06, 90); },
  bite() { tone(1180, 0.12, "square", 0.06); tone(1180, 0.12, "square", 0.06, null, 0.16); },
  hook() { tone(520, 0.15, "triangle", 0.12, 940); noise(0.15, 0.07); },
  reelTick() { tone(1500, 0.03, "square", 0.015); },
  surge() { tone(220, 0.4, "sawtooth", 0.05, 130); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", 0.11, null, i * 0.09)); noise(0.3, 0.06); },
  coin() { tone(1568, 0.1, "square", 0.05); tone(2093, 0.18, "square", 0.05, null, 0.07); },
  snap() { tone(900, 0.25, "sawtooth", 0.09, 120); noise(0.2, 0.09); },
  buy() { tone(880, 0.1, "triangle", 0.1); tone(1319, 0.16, "triangle", 0.1, null, 0.08); },
  bell() { [1047, 1047, 1568].forEach((f, i) => tone(f, 0.5, "sine", 0.12, null, i * 0.28)); },
};
