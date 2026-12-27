// What the Music app plays. The tracks of the default playlist are silent, as
// they always were; the others are original scores, the system and the game.
import { scoreLength } from "../sound/audio.js";
import { LAOS_EFFECTS } from "../burger/burger-laos-sound.js";
import { EFFECTS, STORY_SCORES, barLength, barScore, barsOf, tuneLength } from "../burger/burger-sound.js";
import { OST } from "./ost.js";
import { WONDERS } from "./ost-wonders.js";
import { SOUND_SETS, SYSTEM_SOUNDS, soundKit, soundNote } from "../sound/sounds.js";
import { TRIO } from "./trio.js";
import { WORLDS_OST, WORLDS_PLAYLIST } from "./worlds.js";

// A piece that is one score, with some time to fade away
const whole = (score, tail = 2) => {
  const length = scoreLength(score) + tail;
  return { duration: Math.ceil(length), part: (index) => (index ? null : { score, length }) };
};

const rag = (tune, rounds) => ({
  duration: Math.round(tuneLength(tune, rounds)),
  part: (index) => (index < barsOf(tune, rounds) ? { score: barScore(tune, index), length: barLength(tune, index) } : null),
});

// Every sound of the system once, in the order of a day: work comes in, a drive is used, things go
// wrong, the battery runs down and is charged again.
const DAY = ["startup", "signIn", "notify", "mail", "message", "volume", "reminder", "question", "deviceIn", "done", "deviceOut", "screenshot", "trash", "alert", "warning", "error", "timer", "batteryLow", "batteryEmpty", "charging", "lock", "signOut", "shutdown"];
function suite(kit) {
  let at = 0;
  const score = DAY.map((name) => {
    const placed = soundNote(name, at, kit);
    at += Math.max(1.5, placed.len * 0.85);
    return placed;
  });
  return whole(score);
}

const calm = (title, subtitle, duration) => ({ title, subtitle, duration, cover: title });
// Everything that can be heard names its composer and detailed model.
const CLAUDE = "Claude Opus 5.6";
const KIMI = "Kimi K3.1 Pro";
const DEEPSEEK = "DeepSeek V4.1 Flash 1214";
// The sounds of a Sound Set, first a day with them and then each one. The first set has the plain name.
function systemSounds({ id, label }) {
  const kit = soundKit(id);
  const name = kit === soundKit() ? "Shorthorn System Sounds" : `Shorthorn System Sounds (${label})`;
  const system = (title, piece) => ({ title, composer: CLAUDE, subtitle: name, cover: name, amount: 1, made: true, ...piece });
  return { name, group: "System sounds", tracks: [system("A day with Shorthorn", suite(kit)), ...Object.entries(SYSTEM_SOUNDS).map(([sound, { label: title }]) => system(title, whole([soundNote(sound, 0, kit)], 1)))] };
}
const burger = (title, piece) => ({ title, composer: CLAUDE, subtitle: "Sloppy Burger OST", cover: "Sloppy Burger OST", amount: 0.7, ...piece });
const laos = (title, piece) => ({ ...burger(title, piece), subtitle: "Sloppy Burger Laos OST", cover: "Sloppy Burger Laos OST" });

// In the order of the app: what is there from the start, the sounds of the system in the order of the
// Sound Sets, then the soundtracks, that of the game after the albums. `group` is the heading they stand below.
export const PLAYLISTS = [
  {
    name: "Default playlist",
    group: "Playlists",
    tracks: [calm("Tidal Drift", "Glass Halls · Ambient focus", 248), calm("Glass Halls", "Soft Orbit · Ambient focus", 212), calm("Soft Orbit", "Tidal Drift · Ambient focus", 236)],
  },
  ...SOUND_SETS.map(systemSounds),
  {
    name: "Six Windows OST",
    group: "Soundtracks",
    tracks: OST.map((track) => ({ composer: CLAUDE, subtitle: "Six Windows OST", cover: track.title, ...track })),
  },
  {
    name: WORLDS_PLAYLIST,
    group: "Soundtracks",
    tracks: WORLDS_OST.map((track) => ({ ...track, composer: KIMI })),
  },
  {
    name: "Small Wonders OST",
    group: "Soundtracks",
    tracks: WONDERS.map((track) => ({ composer: DEEPSEEK, subtitle: "Small Wonders OST", cover: track.title, ...track })),
  },
  {
    name: "Common Thread OST",
    group: "Soundtracks",
    tracks: TRIO.map((track) => ({ subtitle: "Common Thread OST", ...track, cover: track.title })),
  },
  {
    name: "Sloppy Burger OST",
    group: "Soundtracks",
    tracks: [burger("Picnic rag", rag("play", 3)), burger("The menu, please", rag("menu", 2)), burger("Here comes the boss", rag("boss", 2)), burger("Kitchen shuffle", rag("kitchen", 3)), burger("The kitchen, tidied up", rag("kitchenMenu", 2)), burger("Tango for a chef", rag("chef", 2)), burger("Psst, the secret sauce", rag("secret", 1)), burger("How it all began", whole(STORY_SCORES[0], 1)), burger("Shake well before use", whole(STORY_SCORES[1], 1)), burger("All eaten up!", whole(EFFECTS.won3, 1)), burger("Pickles win…", whole(EFFECTS.lost, 1))],
  },
  {
    name: "Sloppy Burger Laos OST",
    group: "Soundtracks",
    tracks: [laos("Come and dance", { ...rag("laosTitle", 2), made: true }), laos("Down the Mekong", rag("mekong", 2)), laos("Mist over the hills", rag("mekongMenu", 1)), laos("Lights of the night market", rag("market", 2)), laos("Before the stalls open", rag("marketMenu", 1)), laos("Too big for his basket", rag("laosBoss", 3)), laos("Grandmother's khaen", rag("laosSecret", 2)), laos("The jar on the boat", whole(STORY_SCORES[3], 1)), laos("Follow that khaen!", whole(STORY_SCORES[4], 1)), laos("Saep lai!", whole(LAOS_EFFECTS.won3, 1)), laos("Eggplants win…", whole(LAOS_EFFECTS.lost, 1))],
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
