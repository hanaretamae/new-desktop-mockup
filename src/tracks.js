// What the Music app plays. The tracks of the default playlist are silent, as
// they always were; the others are the scores of the system and of the game.
import { scoreLength } from "./audio.js";
import { EFFECTS, RAG, STORY_SCORE, barLength, barScore } from "./burger-sound.js";
import { SYSTEM_SOUNDS } from "./sounds.js";

// A piece that is one score, with some time to fade away
const whole = (score, tail = 2) => {
  const length = scoreLength(score) + tail;
  return { duration: Math.ceil(length), part: (index) => (index ? null : { score, length }) };
};

const rag = (tune, rounds) => ({
  duration: Math.round(barLength(tune) * RAG.length * rounds),
  part: (index) => (index < RAG.length * rounds ? { score: barScore(tune, index), length: barLength(tune) } : null),
});

// Every sound of the system once, in the order of a day.
function suite() {
  let at = 0;
  const score = ["startup", "signIn", "notify", "volume", "alert", "lock", "error", "timer", "signOut", "shutdown"].flatMap((name) => {
    const { score: notes } = SYSTEM_SOUNDS[name];
    const placed = notes.map((note) => ({ ...note, at: note.at + at }));
    at += Math.max(1.5, scoreLength(notes) * 0.72);
    return placed;
  });
  return whole(score);
}

const calm = (title, subtitle, duration) => ({ title, subtitle, duration, cover: title });
const system = (title, piece) => ({ title, subtitle: "Shorthorn System Sounds", cover: "Shorthorn System Sounds", amount: 1, ...piece });
const burger = (title, piece) => ({ title, subtitle: "Sloppy Burger OST", cover: "Sloppy Burger OST", amount: 0.7, ...piece });

export const PLAYLISTS = [
  {
    name: "Default playlist",
    tracks: [calm("Tidal Drift", "Glass Halls · Ambient focus", 248), calm("Glass Halls", "Soft Orbit · Ambient focus", 212), calm("Soft Orbit", "Tidal Drift · Ambient focus", 236)],
  },
  {
    name: "Shorthorn System Sounds",
    tracks: [system("A day with Shorthorn", suite()), ...Object.values(SYSTEM_SOUNDS).map(({ label, score }) => system(label, whole(score)))],
  },
  {
    name: "Sloppy Burger OST",
    tracks: [burger("Picnic rag", rag("play", 3)), burger("The menu, please", rag("menu", 2)), burger("Here comes the boss", rag("boss", 2)), burger("Psst, the secret sauce", rag("secret", 1)), burger("How it all began", whole(STORY_SCORE, 1)), burger("All eaten up!", whole(EFFECTS.won3, 1)), burger("Pickles win…", whole(EFFECTS.lost, 1))],
  },
];

export const TRACKS = PLAYLISTS.flatMap(({ tracks }, playlist) => tracks.map((track) => ({ ...track, playlist })));

// The track before or after one in its playlist, around the ends.
export function stepTrack(index, step) {
  const { playlist } = TRACKS[index];
  const first = TRACKS.findIndex((track) => track.playlist === playlist);
  const count = PLAYLISTS[playlist].tracks.length;
  return first + ((index - first + step + count) % count);
}
