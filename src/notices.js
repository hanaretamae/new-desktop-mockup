// The list of notifications, newest first, without the DOM.

export const MAX_NOTICES = 30;
export const MAX_BANNERS = 3;

export const INITIAL_NOTICES = [
  { id: "notice-1", icon: "clipboard", color: "#ffd166", title: "Clipboards grouped", text: "Shelf layout updated in Workspace 1.", minutes: 0 },
  { id: "notice-2", appId: "music", title: "Pulse", text: "Ambient focus is still playing.", minutes: 4 },
  { id: "notice-3", icon: "grid", color: "#8fb8ff", title: "Workspace 5 is ready", text: "Drop a card there to start using it.", minutes: 12 },
];

// What the senders in the test app say if nothing is typed.
export const NOTICE_SAMPLES = [
  { appId: "mail", title: "Mina Park", text: "The new shelf looks great. Lunch at one?" },
  { appId: "calendar", title: "Design review", text: "Starts in 10 minutes · Studio North" },
  { appId: "relay", title: "#design", text: "Theo: The glass edges are ready to test." },
  { appId: "files", title: "Copy finished", text: "24 items are now in Projects." },
];

export function initialNotices(now) {
  return INITIAL_NOTICES.map(({ minutes, ...notice }) => ({ ...notice, at: now - minutes * 60000 }));
}

export function addNotice(notices, notice) {
  return [notice, ...notices.filter(({ id }) => id !== notice.id)].slice(0, MAX_NOTICES);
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
export function swipeEnds(dx, speed, width) {
  return Math.abs(dx) > width * 0.4 || (Math.abs(dx) > 24 && Math.abs(speed) > 0.5 && Math.sign(speed) === Math.sign(dx));
}
