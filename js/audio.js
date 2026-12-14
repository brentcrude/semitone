// Everything you hear is synthesised here. No audio files, no network requests.

import { midiToFreq, degreeToMidi } from "./theory.js";

let engine = null;

function makeImpulse(ctx, seconds = 1.7, decay = 2.6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return buffer;
}

function init() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctor();

  const master = ctx.createGain();
  master.gain.value = 0.85;
  master.connect(ctx.destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = makeImpulse(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  reverb.connect(wet);
  wet.connect(master);

  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
  const noiseData = noise.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;

  engine = { ctx, master, reverb, noise };
  return engine;
}

function audio() {
  if (!engine) init();
  if (engine.ctx.state === "suspended") engine.ctx.resume();
  return engine;
}

export function context() {
  return audio().ctx;
}

export function now() {
  return audio().ctx.currentTime;
}

export function resume() {
  const e = audio();
  if (e.ctx.state !== "running") e.ctx.resume();
  return e;
}

export function tone(freq, options = {}) {
  const e = audio();
  const ctx = e.ctx;
  const {
    at = 0,
    dur = 0.6,
    type = "triangle",
    gain = 0.24,
    wet = 0.3,
    attack = 0.01,
    filter = 2600,
    detune = 0,
  } = options;

  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  if (detune) osc.detune.value = detune;

  const amp = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = filter;

  const release = Math.min(0.45, dur * 0.55);
  const peak = Math.max(0.0002, gain);

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(peak, start + Math.max(0.005, attack));
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur + release);

  osc.connect(lp);
  lp.connect(amp);
  amp.connect(e.master);

  if (wet > 0) {
    const send = ctx.createGain();
    send.gain.value = wet;
    amp.connect(send);
    send.connect(e.reverb);
  }

  osc.start(start);
  osc.stop(start + dur + release + 0.05);
  return start;
}

export function click(at = 0, options = {}) {
  const e = audio();
  const ctx = e.ctx;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = "square";
  osc.frequency.value = options.freq || 1400;

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(options.gain ?? 0.2, start + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.055);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 4200;

  osc.connect(lp);
  lp.connect(amp);
  amp.connect(e.master);
  osc.start(start);
  osc.stop(start + 0.08);
}

export function kick(at = 0, gain = 0.85) {
  const e = audio();
  const ctx = e.ctx;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(165, start);
  osc.frequency.exponentialRampToValueAtTime(46, start + 0.15);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);

  osc.connect(amp);
  amp.connect(e.master);
  osc.start(start);
  osc.stop(start + 0.34);
}

export function snare(at = 0, gain = 0.32) {
  const e = audio();
  const ctx = e.ctx;
  const start = ctx.currentTime + at;

  const src = ctx.createBufferSource();
  src.buffer = e.noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1900;
  bp.Q.value = 0.8;

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);

  src.connect(bp);
  bp.connect(amp);
  amp.connect(e.master);

  const send = ctx.createGain();
  send.gain.value = 0.4;
  amp.connect(send);
  send.connect(e.reverb);

  src.start(start);
  src.stop(start + 0.24);

  const body = ctx.createOscillator();
  body.type = "triangle";
  body.frequency.value = 188;
  const bodyAmp = ctx.createGain();
  bodyAmp.gain.setValueAtTime(gain * 0.5, start);
  bodyAmp.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
  body.connect(bodyAmp);
  bodyAmp.connect(e.master);
  body.start(start);
  body.stop(start + 0.12);
}

export function hat(at = 0, gain = 0.1) {
  const e = audio();
  const ctx = e.ctx;
  const start = ctx.currentTime + at;

  const src = ctx.createBufferSource();
  src.buffer = e.noise;
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 7200;

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.06);

  src.connect(hp);
  hp.connect(amp);
  amp.connect(e.master);
  src.start(start);
  src.stop(start + 0.09);
}

export function playNote(midi, at = 0, dur = 0.6, options = {}) {
  return tone(midiToFreq(midi), {
    at,
    dur,
    type: options.type || "triangle",
    gain: options.gain ?? 0.26,
    filter: options.filter ?? 2500,
    wet: options.wet ?? 0.34,
  });
}

export function playChord(midis, at = 0, dur = 1.5, options = {}) {
  const gain = options.gain ?? 0.15;
  midis.forEach((midi, index) => {
    tone(midiToFreq(midi), {
      at: at + index * 0.012,
      dur,
      type: "triangle",
      gain,
      filter: 3000,
      wet: 0.42,
    });
  });
}

// Plays a library tune and returns its length in seconds.
// `beats` limits the clip to the opening, so the guess can grow bit by bit.
export function playPiece(piece, at = 0, options = {}) {
  const bpm = options.bpm || 94;
  const beat = 60 / bpm;
  const limit = options.beats || Infinity;
  let cursor = 0;
  for (const note of piece.notes) {
    const dur = note.beats * beat;
    if (cursor >= limit) break;
    const midi =
      typeof note.midi === "number" ? note.midi : degreeToMidi(piece.root, piece.mode, note.deg);
    if (midi !== null && midi !== undefined) {
      playNote(midi, at + cursor, Math.max(0.14, dur * 0.92), { gain: 0.27 });
    }
    cursor += dur;
  }
  return Math.min(cursor, limit === Infinity ? cursor : limit * beat);
}
