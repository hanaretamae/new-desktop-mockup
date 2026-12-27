// The list of notifications, newest first, without the DOM. One that was opened,
// swiped away or removed is `past`: it is in the history until that is cleared.

export const MAX_NOTICES = 30;
export const MAX_HISTORY = 100;
export const MAX_BANNERS = 3;

export const INITIAL_NOTICES = [
  { id: "notice-1", icon: "clipboard", color: "#ffd166", title: "Clipboards grouped", text: "Shelf layout updated in Workspace 1.", target: { panel: "clipboards" }, minutes: 0 },
  { id: "notice-2", appId: "music", title: "Pulse", text: "Ambient focus is still playing.", minutes: 4 },
  { id: "notice-3", icon: "spaces", color: "#8fb8ff", title: "Workspace 5 is ready", text: "Drop a card there to start using it.", target: { workspace: "ws-5" }, minutes: 12 },
  { id: "notice-4", appId: "messages", title: "Mina Park", text: "The new shelf looks great. Lunch at one?", reply: { thread: "mina" }, target: { thread: "mina" }, minutes: 14 },
  { id: "notice-5", appId: "calendar", title: "Design review", text: "Today at 15:00 · Studio North", choices: ["Accept", "Maybe", "Decline"], minutes: 21 },
  { id: "notice-6", appId: "messages", title: "Jon Bell", text: "The dock rises out of the pill now.", reply: { thread: "jon" }, target: { thread: "jon" }, minutes: 38 },
];

// What the senders in the test app say if nothing is typed. `kind` names what can be
// done in the notification, `more` has the texts of a second and a third one.
export const NOTICE_SAMPLES = [
  { appId: "messages", kind: "Reply", title: "Mina Park", text: "The new shelf looks great. Lunch at one?", more: ["I found a table by the window.", "Bring the sketches, please."], reply: { thread: "mina" }, target: { thread: "mina" } },
  { appId: "calendar", kind: "Choices", title: "Design review", text: "Today at 15:00 · Studio North", more: ["It moved to 15:30.", "It is in the small room now."], choices: ["Accept", "Maybe", "Decline"] },
  { appId: "browser", kind: "Code", title: "Sign-in code for Relay", text: "Do not give it to anyone.", code: true },
  { appId: "relay", kind: "Reply", title: "#design", text: "Theo: The glass edges are ready to test.", more: ["Theo: They bend less in the middle now.", "Mika: Trying it."], reply: { channel: "design" } },
  { appId: "mail", title: "Studio North", text: "Can we try the warm paper cards on the shelf?", more: ["Your invoice is attached.", "Thank you for the quick answer."] },
  { appId: "files", title: "Copy finished", text: "24 items are now in Projects." },
];

// How long a code is good for, and how it is read
export const CODE_MS = 30000;
export const codeOf = (code) => `${code.slice(0, 3)} ${code.slice(3)}`;
export const sampleCode = (random = Math.random) => String(Math.floor(random() * 1e6)).padStart(6, "0");

// One group for each sender, in the order of its newest one. `key` is the app, or
// "system" for what comes from none.
export const groupKey = ({ appId }) => appId || "system";
export function groupNotices(notices) {
  const groups = new Map();
  for (const notice of notices) groups.set(groupKey(notice), [...(groups.get(groupKey(notice)) || []), notice]);
  return [...groups].map(([key, members]) => ({ key, notices: members }));
}

export const normalizeNoticeGroups = (value) => ({ center: value?.center !== false, popups: value?.popups !== false });

// Answered in place it is dealt with. `own`: in words of one's own
export function answerNotice(notices, id, text, own = false) {
  return dismissNotices(notices.map((notice) => (notice.id === id ? { ...notice, answer: { text, own } } : notice)), [id]);
}

export function initialNotices(now) {
  return INITIAL_NOTICES.map(({ minutes, ...notice }) => ({ ...notice, at: now - minutes * 60000 }));
}

export function addNotice(notices, notice) {
  const next = [notice, ...notices.filter(({ id }) => id !== notice.id)];
  // What does not fit any more goes into the history.
  return trimHistory(dismissNotices(next, currentNotices(next).slice(MAX_NOTICES).map(({ id }) => id)));
}

export const currentNotices = (notices) => notices.filter(({ past }) => !past);
export const pastNotices = (notices) => notices.filter(({ past }) => past);

export function dismissNotices(notices, ids) {
  return trimHistory(notices.map((notice) => (ids.includes(notice.id) ? { ...notice, past: true } : notice)));
}

function trimHistory(notices) {
  const kept = new Set(pastNotices(notices).slice(0, MAX_HISTORY));
  return notices.filter((notice) => !notice.past || kept.has(notice));
}

// What was stored, or null if that is not a list. Only known fields come back.
export function restoreNotices(stored) {
  if (!Array.isArray(stored)) return null;
  return stored
    .filter((notice) => typeof notice?.id === "string" && typeof notice.title === "string" && typeof notice.text === "string" && Number.isFinite(notice.at))
    .map(({ id, title, text, at, past, alert, appId, icon, color, target, reply, choices, code, until, answer }) => ({
      id, title, text, at,
      ...(past === true && { past }),
      ...(alert === true && { alert }),
      ...(typeof appId === "string" ? { appId } : { icon: typeof icon === "string" ? icon : "bell", color: /^#[\da-f]{6}$/i.test(color) ? color : "#8fb8ff" }),
      ...(target && typeof target === "object" && { target }),
      ...((typeof reply?.thread === "string" || typeof reply?.channel === "string") && { reply }),
      ...(Array.isArray(choices) && choices.length && choices.every((label) => typeof label === "string") && { choices: choices.slice(0, 3) }),
      ...(/^\d{6}$/.test(code) && Number.isFinite(until) && { code, until }),
      ...(typeof answer?.text === "string" && { answer: { text: answer.text, own: answer.own === true } }),
    }));
}

export function removeNotice(notices, id) {
  return notices.filter((notice) => notice.id !== id);
}

// "" within the first minute, then minutes, hours and days.
export function noticeAge(at, now) {
  const minutes = Math.max(0, Math.floor((now - at) / 60000));
  if (minutes < 1) return "";
  if (minutes < 60) return `${minutes}m`;
  return minutes < 1440 ? `${Math.floor(minutes / 60)}h` : `${Math.floor(minutes / 1440)}d`;
}

// Which banners have to go when another one comes: the oldest beyond the
// limit, those that wait for an answer last.
export function surplusBanners(banners, limit = MAX_BANNERS) {
  const surplus = banners.length - limit;
  if (surplus <= 0) return [];
  return [...banners.filter((banner) => !banner.alert), ...banners.filter((banner) => banner.alert)].slice(0, surplus).map(({ id }) => id);
}

// Whether a swipe by `dx` px, let go at `speed` px/ms, takes it away: far
// enough, or a flick in the same direction.
const DRAG_SLACK = 6;
const CARRY_REACH = 36;
// What a drag from its place means: mostly sideways it swipes the notification
// away, however far it goes and even if the hand slips; clearly up or down it
// takes it out to be carried. null as long as neither is certain.
export function dragMeans(dx, dy) {
  const [across, along] = [Math.abs(dx), Math.abs(dy)];
  if (Math.max(across, along) < DRAG_SLACK) return null;
  if (across >= along) return "swipe";
  return along > CARRY_REACH ? "carry" : null;
}

export function swipeEnds(dx, speed, width) {
  return Math.abs(dx) > width * 0.4 || (Math.abs(dx) > 24 && Math.abs(speed) > 0.5 && Math.sign(speed) === Math.sign(dx));
}

// Where banners come up: a corner, or the middle of the upper or lower edge
// How long a banner stays, in ms. Where its time runs down like sand (`countdown` of a Visual Set), a text of one line
// goes sooner than a longer one, as in the guidelines for Longhorn.
export const bannerStay = (runsDown = false, lines = 1) => (!runsDown ? 5200 : lines < 2 ? 4000 : 8000);

export const BANNER_PLACES = ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"];
export const bannerPlace = (value) => (BANNER_PLACES.includes(value) ? value : "top-right");

// A banner grows like the Dynamic Island out of a pill at its own side of the
// screen: { banner, shell, words } are the keyframes of the whole, of its glass
// and of what is written on it. `away` is how far beyond its place, across the
// edge, the pill sets out; `radius` that of the finished banner.
export function bannerGrowth(place, { width, height, radius }, away) {
  const [edge, side] = place.split("-");
  const pill = { width: Math.min(132, width), height: Math.min(32, height) };
  const free = { x: width - pill.width, y: height - pill.height };
  const left = { left: 0, center: free.x / 2, right: free.x }[side];
  const top = edge === "top" ? 0 : free.y;
  const small = { inset: `${top}px ${free.x - left}px ${free.y - top}px ${left}px`, borderRadius: `${pill.height / 2}px` };
  return {
    banner: [
      { offset: 0, transform: `translateY(${edge === "top" ? -away : away}px)`, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
      { offset: 0.34, transform: "none" },
      { offset: 1, transform: "none" },
    ],
    shell: [
      { offset: 0, ...small, opacity: 0 },
      { offset: 0.14, opacity: 1 },
      { offset: 0.34, ...small, easing: "cubic-bezier(0.3, 0.9, 0.25, 1)" },
      { offset: 1, inset: "0px 0px 0px 0px", borderRadius: `${radius}px`, opacity: 1 },
    ],
    words: [
      { offset: 0, opacity: 0, filter: "blur(8px)" },
      { offset: 0.42, opacity: 0, filter: "blur(8px)" },
      { offset: 0.85, opacity: 1, filter: "blur(0px)" },
      { offset: 1, opacity: 1, filter: "blur(0px)" },
    ],
  };
}

// What the Design Gallery sends: `count` notifications from one sample, one after the
// other with its further texts, or with "random" from any, never twice in a row from
// the same one.
export const RANDOM_SENDER = "random";
export function noticesToSend(sender, count, random = Math.random) {
  const pick = (length) => Math.min(length - 1, Math.floor(random() * length));
  let last = -1;
  return Array.from({ length: count }, (_, turn) => {
    let index = sender;
    if (sender === RANDOM_SENDER) {
      index = pick(NOTICE_SAMPLES.length - (last < 0 ? 0 : 1));
      if (last >= 0 && index >= last) index += 1;
      last = index;
    }
    const { more = [], kind, ...sample } = NOTICE_SAMPLES[index];
    const texts = [sample.text, ...more];
    return { ...sample, text: texts[sender === RANDOM_SENDER ? pick(texts.length) : turn % texts.length] };
  });
}
