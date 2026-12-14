// Small music-theory toolkit: note names, scales, chord shapes, and the
// library of well-known tunes used by the Excerpt game.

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

const LETTERS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteToMidi(name) {
  const letter = name[0].toUpperCase();
  if (!(letter in LETTERS)) return null;
  let semitone = LETTERS[letter];
  let rest = name.slice(1);
  while (rest[0] === "#" || rest[0] === "b") {
    semitone += rest[0] === "#" ? 1 : -1;
    rest = rest.slice(1);
  }
  const octave = Number(rest);
  if (!Number.isFinite(octave)) return null;
  return (octave + 1) * 12 + semitone;
}

// "G4:0.5 A4:0.5 R:1" pairs of note:beats. R is a rest. "|" is ignored.
function tune(spec) {
  return spec
    .trim()
    .split(/\s+/)
    .filter((token) => token !== "|")
    .map((token) => {
      const [name, beats] = token.split(":");
      return {
        midi: name.toUpperCase() === "R" ? null : noteToMidi(name),
        beats: beats ? Number(beats) : 1,
      };
    })
    .filter((note) => note.midi !== undefined && Number.isFinite(note.beats));
}

// Tunes everybody knows, and all long out of copyright.
export const LIBRARY = [
  {
    id: "happy-birthday",
    title: "Happy Birthday to You",
    credit: "traditional, 1893",
    notes: tune(
      "G4:0.5 G4:0.5 A4:1 G4:1 C5:1 B4:3 | G4:0.5 G4:0.5 A4:1 G4:1 D5:1 C5:3 | G4:0.5 G4:0.5 G5:1 E5:1 C5:1 B4:1 A4:2 | F5:0.5 F5:0.5 E5:1 C5:1 D5:1 C5:3"
    ),
  },
  {
    id: "twinkle",
    title: "Twinkle, Twinkle, Little Star",
    credit: "traditional, 1761",
    notes: tune(
      "C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 G4:1 G4:1 F4:1 F4:1 E4:1 E4:1 D4:2 C4:1 C4:1 G4:1 G4:1 A4:1 A4:1 G4:2 F4:1 F4:1 E4:1 E4:1 D4:1 D4:1 C4:2"
    ),
  },
  {
    id: "ode-to-joy",
    title: "Ode to Joy",
    credit: "Beethoven, 1824",
    notes: tune(
      "E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:0.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:0.5 C4:2"
    ),
  },
  {
    id: "jingle-bells",
    title: "Jingle Bells",
    credit: "James Lord Pierpont, 1857",
    notes: tune(
      "E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:0.5 E4:4 F4:1 F4:1 F4:1.5 F4:0.5 F4:1 E4:1 E4:1 E4:0.5 E4:0.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2"
    ),
  },
  {
    id: "fur-elise",
    title: "Für Elise",
    credit: "Beethoven, 1810",
    notes: tune(
      "E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:1 R:0.5 C4:0.5 E4:0.5 A4:0.5 B4:1 R:0.5 E4:0.5 G#4:0.5 B4:0.5 C5:1 R:0.5 E4:0.5 E5:0.5 D#5:0.5 E5:0.5 D#5:0.5 E5:0.5 B4:0.5 D5:0.5 C5:0.5 A4:2"
    ),
  },
  {
    id: "saints",
    title: "When the Saints Go Marching In",
    credit: "traditional gospel",
    notes: tune(
      "C4:1 E4:1 F4:1 G4:3 C4:1 E4:1 F4:1 G4:3 C4:1 E4:1 F4:1 G4:1 E4:1 C4:1 E4:1 D4:3"
    ),
  },
  {
    id: "amazing-grace",
    title: "Amazing Grace",
    credit: "traditional hymn, 1779",
    notes: tune(
      "G4:1 C5:2 E5:1 C5:1 E5:2 D5:1 C5:2 A4:1 G4:3 G4:1 C5:2 E5:1 C5:1 E5:2 D5:1 E5:3 G4:1 C5:2 E5:1 C5:1 E5:2 D5:1 C5:2 A4:1 G4:3 D5:1 E5:2 C5:1 A4:2 G4:3"
    ),
  },
  {
    id: "auld-lang-syne",
    title: "Auld Lang Syne",
    credit: "traditional, 1788",
    notes: tune(
      "C4:1 F4:1 F4:1 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 F4:1 A4:1 C5:1 D5:2 C5:2 C5:1 F5:1 F5:1 E5:1 D5:1 C5:1 D5:1 E5:1 D5:1 C5:1 A4:1 C5:1 D5:2 C5:2"
    ),
  },
  {
    id: "frere-jacques",
    title: "Frère Jacques",
    credit: "traditional French",
    notes: tune(
      "C4:1 D4:1 E4:1 C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 F4:1 G4:2 E4:1 F4:1 G4:2 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:1 C4:1 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4:1 C4:1 C4:1 G3:1 C4:2 C4:1 G3:1 C4:2"
    ),
  },
  {
    id: "mary-lamb",
    title: "Mary Had a Little Lamb",
    credit: "traditional nursery rhyme",
    notes: tune(
      "E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:2 D4:1 D4:1 D4:2 E4:1 G4:1 G4:2 E4:1 D4:1 C4:1 D4:1 E4:1 E4:1 E4:1 E4:1 D4:1 D4:1 E4:1 D4:1 C4:4"
    ),
  },
  {
    id: "old-macdonald",
    title: "Old MacDonald Had a Farm",
    credit: "traditional",
    notes: tune("G4:1 G4:1 G4:1 D4:1 E4:1 E4:1 D4:2 B4:1 B4:1 A4:1 A4:1 G4:4"),
  },
  {
    id: "london-bridge",
    title: "London Bridge Is Falling Down",
    credit: "traditional English",
    notes: tune(
      "G4:1.5 A4:0.5 G4:1 F4:1 E4:1 F4:1 G4:2 D4:1 E4:1 F4:2 E4:1 F4:1 G4:2 G4:1.5 A4:0.5 G4:1 F4:1 E4:1 F4:1 G4:2 D4:2 G4:1 E4:1 C4:4"
    ),
  },
  {
    id: "row-your-boat",
    title: "Row, Row, Row Your Boat",
    credit: "traditional",
    notes: tune(
      "C4:1 C4:1 C4:1 D4:1 E4:3 E4:1 D4:1 E4:1 F4:1 G4:3 C5:1 C5:1 C5:1 G4:1 G4:1 G4:1 E4:1 E4:1 E4:1 C4:1 C4:1 C4:1 G4:1 F4:1 E4:1 D4:1 C4:3"
    ),
  },
  {
    id: "beethoven-fifth",
    title: "Beethoven's Fifth (opening)",
    credit: "Beethoven, 1808",
    notes: tune("G4:1 G4:1 G4:1 Eb4:3 R:1 F4:1 F4:1 F4:1 D4:3"),
  },
  {
    id: "wedding-march",
    title: "Wedding March",
    credit: "Mendelssohn, 1842",
    notes: tune("C4:1 F4:3 G4:1 A4:3 A4:1 G4:1 A4:4"),
  },
  {
    id: "nachtmusik",
    title: "Eine kleine Nachtmusik",
    credit: "Mozart, 1787",
    notes: tune(
      "G4:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:1 G5:0.5 F#5:0.5 E5:0.5 D5:0.5 C5:1 A4:1 B4:1 C5:1 D5:1"
    ),
  },
];
