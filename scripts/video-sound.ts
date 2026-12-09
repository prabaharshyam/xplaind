// VID-1: the explainer videos' background music and sound effects, synthesised here so they are our own (no licence,
// no YouTube copyright claims). Deterministic: the same files every run.
//   npm run video:sound      (also run by video:voice when the files are missing)
// Output (not in git): video/public/sound/*.wav
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const OUT = path.resolve(__dirname, "../video/public/sound");

function wav(samples: Float32Array, file: string) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(path.join(OUT, file), buf);
}

/** Seeded noise so every run gives the same files. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function normalise(x: Float32Array, peak: number) {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  for (let i = 0; i < x.length; i++) x[i] = (x[i] / (m || 1)) * peak;
  return x;
}

/** A one-pole low-pass, cutoff in Hz (may change per sample). */
function lowpass(x: Float32Array, cutoff: (i: number) => number) {
  const y = new Float32Array(x.length);
  let prev = 0;
  for (let i = 0; i < x.length; i++) {
    const a = 1 - Math.exp((-2 * Math.PI * cutoff(i)) / SR);
    prev += a * (x[i] - prev);
    y[i] = prev;
  }
  return y;
}

/**
 * Calm, warm background loop: Fmaj7, G6, Em7, Am7, two bars each at 84 bpm, four times round (about 91 s), with a
 * soft pad, a quiet plucked arpeggio with an echo, a round bass, a gentle kick and shaker for pulse. It loops cleanly
 * because the pad and echo tails wrap around to the start.
 */
function music() {
  const bpm = 84;
  const beat = 60 / bpm;
  const bar = 4 * beat;
  const chords = [
    [53, 57, 60, 64], // Fmaj7
    [55, 59, 62, 64], // G6
    [52, 55, 59, 62], // Em7
    [57, 60, 64, 67], // Am7
  ];
  const len = Math.round(chords.length * 2 * bar * 4 * SR);
  const out = new Float32Array(len);
  const add = (start: number, data: Float32Array, gain: number) => {
    for (let i = 0; i < data.length; i++) out[(start + i) % len] += data[i] * gain;
  };
  const noise = rng(7);
  for (let rep = 0; rep < 4; rep++) {
    chords.forEach((notes, c) => {
      const t0 = (rep * chords.length + c) * 2 * bar;
      const s0 = Math.round(t0 * SR);
      // Pad: detuned sine stacks with a slow swell, two bars long plus a tail.
      const padLen = Math.round((2 * bar + 1.6) * SR);
      const pad = new Float32Array(padLen);
      for (const n of notes) {
        for (const det of [-0.12, 0, 0.12]) {
          const f = hz(n) * 2 ** (det / 12);
          for (let i = 0; i < padLen; i++) {
            const t = i / SR;
            const env = Math.min(1, t / 1.4) * Math.min(1, (padLen / SR - t) / 1.6);
            pad[i] += (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(4 * Math.PI * f * t)) * env * (0.5 + 0.5 * Math.sin(t * 0.9 + n));
          }
        }
      }
      add(s0, pad, 0.05);
      // Bass: the root, two octaves down, a soft note on beats 1 and 3.
      for (let b = 0; b < 8; b += 2) {
        const f = hz(notes[0] - 24);
        const bl = Math.round(beat * 1.9 * SR);
        const bass = new Float32Array(bl);
        for (let i = 0; i < bl; i++) {
          const t = i / SR;
          bass[i] = Math.sin(2 * Math.PI * f * t) * Math.min(1, t / 0.02) * Math.exp(-t * 1.4);
        }
        add(s0 + Math.round(b * beat * SR), bass, 0.22);
      }
      // Pluck arpeggio in eighths, an octave up, on the second time round onwards.
      if (rep > 0) {
        const order = [0, 1, 2, 3, 2, 1, 3, 2];
        for (let e = 0; e < 16; e++) {
          if ((e * 5 + c) % 7 === 3) continue; // leave little gaps so it breathes
          const f = hz(notes[order[e % 8]] + 12);
          const pl = Math.round(0.9 * SR);
          const p = new Float32Array(pl);
          for (let i = 0; i < pl; i++) {
            const t = i / SR;
            p[i] = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 18)) * Math.min(1, t / 0.004) * Math.exp(-t * 6);
          }
          const at = s0 + Math.round(e * (beat / 2) * SR);
          add(at, p, 0.06);
          add(at + Math.round(beat * 0.75 * SR), p, 0.025); // echo
          add(at + Math.round(beat * 1.5 * SR), p, 0.01);
        }
      }
      // Pulse: a soft kick on 1 and 3, a hushed shaker on the off-beats, from the third time round.
      if (rep > 1) {
        for (let b = 0; b < 8; b++) {
          if (b % 2 === 0) {
            const kl = Math.round(0.3 * SR);
            const k = new Float32Array(kl);
            let ph = 0;
            for (let i = 0; i < kl; i++) {
              const t = i / SR;
              ph += (2 * Math.PI * (45 + 60 * Math.exp(-t * 30))) / SR;
              k[i] = Math.sin(ph) * Math.exp(-t * 11);
            }
            add(s0 + Math.round(b * beat * SR), k, 0.2);
          }
          const sl = Math.round(0.08 * SR);
          const sh = new Float32Array(sl);
          let last = 0;
          for (let i = 0; i < sl; i++) {
            const v = noise();
            sh[i] = (v - last) * Math.exp((-i / SR) * 60);
            last = v;
          }
          add(s0 + Math.round((b + 0.5) * beat * SR), sh, 0.02);
        }
      }
    });
  }
  // Round off the top end a little.
  return normalise(lowpass(out, () => 5200), 0.7);
}

function blip(f0: number, f1: number, dur: number, decay: number) {
  const n = Math.round(dur * SR);
  const x = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t * 40))) / SR;
    x[i] = (Math.sin(ph) + 0.25 * Math.sin(2 * ph)) * Math.min(1, t / 0.002) * Math.exp(-t * decay);
  }
  return normalise(x, 0.8);
}

function whoosh() {
  const n = Math.round(0.75 * SR);
  const r = rng(3);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r();
  const y = lowpass(x, (i) => 300 + 2600 * Math.sin((i / n) * Math.PI));
  for (let i = 0; i < n; i++) y[i] *= Math.sin((i / n) * Math.PI) ** 2;
  return normalise(y, 0.6);
}

function chime() {
  const n = Math.round(1.2 * SR);
  const x = new Float32Array(n);
  for (const [m, at, g] of [[76, 0, 1], [83, 0.07, 0.7]] as const) {
    for (let i = Math.round(at * SR); i < n; i++) {
      const t = i / SR - at;
      x[i] += g * (Math.sin(2 * Math.PI * hz(m) * t) + 0.2 * Math.sin(2 * Math.PI * hz(m) * 2.76 * t) * Math.exp(-t * 8)) * Math.min(1, t / 0.003) * Math.exp(-t * 3.2);
    }
  }
  return normalise(x, 0.6);
}

/** A 1.3 s swell (filtered noise opening up, plus a rising tone) that peaks right at its end, to lead into a reveal. */
function riser() {
  const n = Math.round(1.3 * SR);
  const r = rng(11);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = r();
  const y = lowpass(x, (i) => 200 + 5000 * (i / n) ** 2);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    ph += (2 * Math.PI * (220 + 440 * t * t)) / SR;
    y[i] = (y[i] * 0.8 + 0.25 * Math.sin(ph)) * t ** 2.2 * Math.min(1, (1 - t) * 40);
  }
  return normalise(y, 0.55);
}

/** A soft, deep impact with a short shimmer on top, for the moment a big idea lands. */
function hit() {
  const n = Math.round(1.6 * SR);
  const r = rng(5);
  const x = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (40 + 70 * Math.exp(-t * 18))) / SR;
    x[i] = Math.sin(ph) * Math.exp(-t * 3.5) + r() * 0.15 * Math.exp(-t * 30);
    for (const m of [88, 95]) x[i] += 0.08 * Math.sin(2 * Math.PI * hz(m) * t) * Math.exp(-t * 4);
  }
  return normalise(lowpass(x, () => 6000), 0.7);
}

/** The three-note sound logo for the opening sting. */
function logo() {
  const n = Math.round(2.4 * SR);
  const x = new Float32Array(n);
  for (const [m, at] of [[69, 0.1], [76, 0.28], [81, 0.46]] as const) {
    for (let i = Math.round(at * SR); i < n; i++) {
      const t = i / SR - at;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 2.4);
      x[i] += env * (Math.sin(2 * Math.PI * hz(m) * t) + 0.3 * Math.sin(2 * Math.PI * hz(m + 12) * t) * Math.exp(-t * 6) + 0.12 * Math.sin(2 * Math.PI * hz(m) * 3.01 * t) * Math.exp(-t * 10));
    }
  }
  return normalise(x, 0.6);
}

export function makeSounds(force = false) {
  fs.mkdirSync(OUT, { recursive: true });
  const files: [string, () => Float32Array][] = [
    ["music.wav", music],
    ["pop.wav", () => blip(980, 620, 0.18, 26)],
    ["pop-low.wav", () => blip(560, 330, 0.3, 14)],
    ["tick.wav", () => blip(2200, 1800, 0.05, 90)],
    ["whoosh.wav", whoosh],
    ["chime.wav", chime],
    ["riser.wav", riser],
    ["hit.wav", hit],
    ["logo.wav", logo],
  ];
  for (const [name, make] of files) if (force || !fs.existsSync(path.join(OUT, name))) wav(make(), name);
}

if (require.main === module) {
  makeSounds(true);
  console.log(`sounds written to ${OUT}`);
}
