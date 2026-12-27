// Puts the sounds of the system to use: which one belongs to what happens. What they
// are is a Sound Set, which can be exchanged as a whole and does not depend on the
// Visual Set (visual-sets.js). The music and sounds of apps and games are no part of it.
//
// To add one: a module in src/sound/sound-sets/ built as aurora.js there, its design as
// docs/design/<name>/SOUNDS.md, and a line in SOUND_SETS. A sound that a set does not have is taken from the first.
import { SOUNDS, SOUND_KINDS } from "./sound-sets/aurora.js";
import { AQUARELLE_KINDS, AQUARELLE_SOUNDS } from "./sound-sets/aquarelle.js";
import { BEVEL_KINDS, BEVEL_SOUNDS } from "./sound-sets/bevel.js";
import { ENAMEL_KINDS, ENAMEL_SOUNDS } from "./sound-sets/enamel.js";
import { PEBBLE_KINDS, PEBBLE_SOUNDS } from "./sound-sets/pebble.js";

export { BEAT, SOUND_KINDS } from "./sound-sets/aurora.js";

export const SOUND_SETS = [
  { id: "aurora", label: "Aurora", guide: "docs/design/aurora/SOUNDS.md", kinds: SOUND_KINDS, sounds: SOUNDS },
  { id: "pebble", label: "Pebble", guide: "docs/design/pebble/SOUNDS.md", kinds: PEBBLE_KINDS, sounds: PEBBLE_SOUNDS },
  { id: "enamel", label: "Enamel", guide: "docs/design/enamel/SOUNDS.md", kinds: ENAMEL_KINDS, sounds: ENAMEL_SOUNDS },
  { id: "aquarelle", label: "Aquarelle", guide: "docs/design/aquarelle/SOUNDS.md", kinds: AQUARELLE_KINDS, sounds: AQUARELLE_SOUNDS },
  { id: "bevel", label: "Bevel", guide: "docs/design/bevel/SOUNDS.md", kinds: BEVEL_KINDS, sounds: BEVEL_SOUNDS },
];
// Those of the first set, which has all there are
export const SYSTEM_SOUNDS = SOUNDS;

export const soundSet = (value) => (SOUND_SETS.some(({ id }) => id === value) ? value : SOUND_SETS[0].id);

// The kit of a set among the instruments (instruments.js)
export const soundKit = (id = SOUND_SETS[0].id) => (id === SOUND_SETS[0].id ? "system" : `system-${id}`);

// A sound of a kit with what is said of its kind
export function soundIn(kit, name, sets = SOUND_SETS) {
  const own = sets.find(({ id }) => soundKit(id) === kit);
  const { sounds, kinds } = own && Object.hasOwn(own.sounds, name) ? own : SOUND_SETS[0];
  return { ...kinds[sounds[name].kind], ...sounds[name] };
}

// As a note for the music player, which has the sounds of each set as a playlist
export const soundNote = (name, at = 0, kit = soundKit()) => ({ voice: `${kit}.${name}`, made: true, at, key: 60, len: soundIn(kit, name).length, gain: 1 });

// The sound of a stage of the session (session.js) that follows another. The
// start of the computer has one, so the first sign-in after it is silent;
// signing in sounds for those who come back, from the lock screen or, with
// `returning`, after logging out.
// When each one is heard, in the groups and the order of the list in the settings. All
// sound at first. The computer of the mockup has no plugs, no camera and a battery that
// does not run down: what belongs to those is there to be heard in the settings.
export const SOUND_GROUPS = {
  "Start and end": {
    startup: "When the login screen comes up after a start.",
    signIn: "Also when unlocking.",
    lock: "When the screen is locked.",
    signOut: "When logging out.",
    shutdown: "Also when restarting.",
  },
  "Notifications": {
    notify: "When a notification comes in.",
    mail: "When mail comes in.",
    message: "When someone writes in Messages or Relay.",
    reminder: "Before an entry of the calendar begins.",
    alert: "For notifications that wait for an answer.",
    timer: "When the time is up.",
  },
  "Questions and problems": {
    question: "When an app asks for a permission.",
    warning: "When something needs care before it goes on.",
    error: "When the password is wrong.",
  },
  "Devices and power": {
    deviceIn: "When a drive or another device is plugged in.",
    deviceOut: "When it is unplugged.",
    charging: "When the charger is connected.",
    batteryLow: "When 20% of the battery is left.",
    batteryEmpty: "When 5% of the battery is left.",
  },
  "Actions": {
    volume: "When the volume is changed.",
    screenshot: "When a picture of the screen is taken.",
    trash: "When the trash is emptied.",
    done: "When an export, a copy or a download is finished.",
  },
};
export const SOUND_USES = Object.assign({}, ...Object.values(SOUND_GROUPS));
// Apps whose notifications have a sound of their own
const NOTICE_SOUNDS = { mail: "mail", messages: "message", relay: "message", calendar: "reminder", clock: "timer" };
export const soundForNotice = ({ appId, alert }) => (alert ? "alert" : Object.hasOwn(NOTICE_SOUNDS, appId ?? "") ? NOTICE_SOUNDS[appId] : "notify");
export const normalizeHeardSounds = (stored) => Object.fromEntries(Object.keys(SOUND_USES).map((name) => [name, stored?.[name] !== false]));

export function soundForStage(stage, previous, returning = false) {
  if (stage === "desktop") return previous === "lock" ? "signIn" : null;
  if (stage === "login") return previous === "boot" ? "startup" : null;
  if (stage === "welcome") return returning ? "signIn" : null;
  return { lock: "lock", logout: "signOut", shutdown: "shutdown", restart: "shutdown" }[stage] || null;
}
