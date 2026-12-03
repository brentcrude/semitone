// Small music-theory toolkit: note names, scales, chord shapes, and the
// library of original pieces used by the Excerpt game.

export const NOTE_NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
};

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function noteName(midi) {
  return NOTE_NAMES[((midi % 12) + 12) % 12];
}

export function degreeToMidi(root, mode, deg) {
  const scale = SCALES[mode] || SCALES.major;
  const octave = Math.floor(deg / scale.length);
  const index = ((deg % scale.length) + scale.length) % scale.length;
  return root + scale[index] + 12 * octave;
}

export const CHORD_TYPES = [
  { id: "major", name: "Major", intervals: [0, 4, 7] },
  { id: "minor", name: "Minor", intervals: [0, 3, 7] },
  { id: "diminished", name: "Diminished", intervals: [0, 3, 6] },
  { id: "augmented", name: "Augmented", intervals: [0, 4, 8] },
  { id: "sus2", name: "Sus2", intervals: [0, 2, 7] },
  { id: "sus4", name: "Sus4", intervals: [0, 5, 7] },
  { id: "maj7", name: "Major 7th", intervals: [0, 4, 7, 11] },
  { id: "min7", name: "Minor 7th", intervals: [0, 3, 7, 10] },
  { id: "dom7", name: "Dominant 7th", intervals: [0, 4, 7, 10] },
];

// "degree:beats" pairs, where degrees are steps of the piece's scale.
function melody(spec) {
  return spec
    .trim()
    .split(/\s+/)
    .map((token) => {
      const parts = token.split(":");
      return { deg: Number(parts[0]), beats: parts[1] ? Number(parts[1]) : 1 };
    });
}

export const LIBRARY = [
  {
    id: "paper-lanterns",
    title: "Paper Lanterns",
    root: 60,
    mode: "major",
    notes: melody("0:1 2:0.5 4:1 5:1 4:1 2:0.5 0:1 4:2"),
  },
  {
    id: "glass-harbour",
    title: "Glass Harbour",
    root: 57,
    mode: "minor",
    notes: melody("0:1 3:1 5:1 4:0.5 3:0.5 2:2 0:2"),
  },
  {
    id: "slow-meridian",
    title: "Slow Meridian",
    root: 62,
    mode: "major",
    notes: melody("4:1 5:0.5 7:1 4:1 2:0.5 4:1 0:2"),
  },
  {
    id: "tin-can-telephone",
    title: "Tin Can Telephone",
    root: 67,
    mode: "major",
    notes: melody("0:0.5 4:0.5 7:0.5 4:0.5 2:1 4:0.5 7:0.5 9:2"),
  },
  {
    id: "night-bus",
    title: "Night Bus",
    root: 55,
    mode: "minor",
    notes: melody("0:1 3:1 2:0.5 3:0.5 5:1 4:1 3:2"),
  },
  {
    id: "departure-lounge",
    title: "Departure Lounge",
    root: 58,
    mode: "major",
    notes: melody("5:1 4:1 2:1 0:1 2:0.5 4:0.5 5:2"),
  },
  {
    id: "rooftop-garden",
    title: "Rooftop Garden",
    root: 64,
    mode: "major",
    notes: melody("0:0.5 2:0.5 4:1 7:1 4:1 2:1 0:2"),
  },
  {
    id: "salt-flats",
    title: "Salt Flats",
    root: 62,
    mode: "minor",
    notes: melody("4:1 3:0.5 2:1 0:1 3:0.5 2:1 0:2"),
  },
  {
    id: "radio-static-lullaby",
    title: "Radio Static Lullaby",
    root: 60,
    mode: "minor",
    notes: melody("0:1 4:1 3:0.5 4:0.5 2:1 1:1 0:2"),
  },
  {
    id: "first-snow",
    title: "First Snow",
    root: 65,
    mode: "major",
    notes: melody("7:1 5:1 4:0.5 5:0.5 2:1 4:1 0:2"),
  },
  {
    id: "copper-wire",
    title: "Copper Wire",
    root: 63,
    mode: "minor",
    notes: melody("0:0.5 3:0.5 7:1 5:1 3:1 2:1 0:2"),
  },
  {
    id: "long-way-home",
    title: "Long Way Home",
    root: 60,
    mode: "major",
    notes: melody("0:1 2:0.5 4:0.5 2:1 5:1 4:1 2:1 0:2"),
  },
];
