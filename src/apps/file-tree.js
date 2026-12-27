// Everything on the disk of the mockup, laid out like a Linux system: the
// Filesystem Hierarchy Standard for the whole, the XDG specifications for the
// home folder, starters of apps, sounds and the trash. Apps, tracks, sounds,
// wallpapers and notes come from the same data the apps use, so there is nothing
// here that the system does not have.
//
// Folders are nested objects. A file is its size, or a File with more.
import { COMPONENTS, configText, defaultText } from "../config.js";
import { COMPUTER, CORES, PROCESSOR } from "../computer.js";
import { APP_CATEGORIES } from "./app-categories.js";
import { APPS, NOTES, WALLPAPERS } from "../data.js";
import { SYSTEM_SOUNDS } from "../sound/sounds.js";
import { PLAYLISTS, TRACKS } from "../music/tracks.js";
import { OS_BUILD, OS_NAME, USERS } from "../session/session.js";
import { stillOf } from "./films.js";
import { glassPicture, screenPicture, viewPicture } from "./pictures.js";
import ja from "../locales/ja.js";

export class File {
  constructor(facts) {
    Object.assign(this, facts);
  }
}

const sized = (bytes) => (bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`);
const text = (...lines) => {
  const content = `${lines.join("\n")}\n`;
  return new File({ text: content, size: sized(new TextEncoder().encode(content).length) });
};
// A settings file of the system, always as it is stored now
const settingsFile = (id, content = configText) => Object.defineProperties(new File({}), {
  text: { get: () => content(id), enumerable: true },
  size: { get: () => sized(new TextEncoder().encode(content(id)).length), enumerable: true },
});
const link = (to) => new File({ to });
const program = (size) => new File({ size, kind: "Program" });
const device = () => new File({ size: "0 B", kind: "Device" });
const files = (entries) => Object.fromEntries(entries);
// A name cannot have a slash in it.
const safe = (name) => name.replaceAll("/", "∕");

// ---------- Apps ----------
const VENDORS = { blokk: "blokk", relay: "relay", tally: "tally", burger: "sloppy-burger", "burger-laos": "sloppy-burger-laos" };
// What each app opens; the first one that names a type is the one for it (file-apps.js).
export const MIME = {
  files: "inode/directory;", browser: "text/html;application/pdf;x-scheme-handler/https;", code: "application/javascript;application/typescript;text/css;application/json;text/x-config;",
  notes: "text/markdown;text/plain;", music: "audio/flac;audio/ogg;audio/x-mpegurl;", mail: "x-scheme-handler/mailto;", photos: "image/png;image/webp;image/jpeg;image/svg+xml;", player: "video/mp4;video/webm;audio/flac;audio/ogg;",
  archiver: "application/zip;application/x-compressed-tar;application/x-zstd-compressed-tar;application/x-7z-compressed;",
};
export const programName = (id) => VENDORS[id] || `shorthorn-${id === "winver" ? "osver" : id}`;
export const desktopId = (id) => (VENDORS[id] ? `com.${VENDORS[id].replaceAll("-", "")}.${VENDORS[id].replaceAll("-", "")}` : `org.shorthorn.${id}`);
const execOf = (id) => (VENDORS[id] ? `/opt/${VENDORS[id]}/${VENDORS[id]}` : `/usr/bin/${programName(id)}`);

const starter = (app) => {
  const file = text(
    "[Desktop Entry]", "Type=Application", "Version=1.5", `Name=${app.name}`,
    ...(ja[app.name] && ja[app.name] !== app.name ? [`Name[ja]=${ja[app.name]}`] : []),
    `Exec=${execOf(app.id)}${MIME[app.id] ? " %U" : ""}`, `Icon=${desktopId(app.id)}`, "Terminal=false", `Categories=${APP_CATEGORIES[app.id].join(";")};`,
    ...(MIME[app.id] ? [`MimeType=${MIME[app.id]}`] : []), "StartupNotify=true",
  );
  return Object.assign(file, { app: app.id, kind: "Application" });
};
const apps = Object.values(APPS);
const starters = files(apps.map((app) => [`${desktopId(app.id)}.desktop`, starter(app)]));
const own = apps.filter(({ id }) => !VENDORS[id]);

// ---------- Sounds, by the names of the freedesktop sound theme ----------
const SOUND_NAMES = {
  startup: "system-ready", signIn: "desktop-login", signOut: "desktop-logout", shutdown: "system-shutdown", lock: "desktop-screen-lock",
  notify: "message-new-instant", alert: "dialog-warning", error: "dialog-error", timer: "alarm-clock-elapsed", volume: "audio-volume-change",
};
const sounds = files(Object.entries(SYSTEM_SOUNDS).map(([id, { length }]) => [`${SOUND_NAMES[id] || `x-shorthorn-${id}`}.oga`, new File({ sound: id, size: sized(Math.round(length * 24000)), kind: "Audio" })]));

// ---------- Music and pictures ----------
const music = files(PLAYLISTS.map(({ name }, playlist) => {
  const tracks = TRACKS.map((track, index) => ({ ...track, index })).filter((track) => track.playlist === playlist)
    .map((track, place) => [`${String(place + 1).padStart(2, "0")} ${safe(track.title)}.flac`, new File({ track: track.index, size: sized(Math.round(track.duration * 88000)), kind: "Audio" })]);
  return [safe(name), { ...files(tracks), "playlist.m3u8": text("#EXTM3U", ...tracks.map(([file]) => file)) }];
}));

const picture = (size, markup) => new File({ size, kind: "Image", picture: markup });
const gradient = (id, from, to) => picture(`${620 + id * 37} KB`, glassPicture(id, from, to));
const view = (name, size) => [name, picture(size, viewPicture(name))];
// A film shows its still.
const film = (name, size) => [name, new File({ size, kind: "Video", picture: stillOf(name) })];
// The frames of the Photos app
export const FRAMES = [["#ff8a6b", "#ff4d8d"], ["#5eead4", "#3b82f6"], ["#fde68a", "#fb7185"], ["#818cf8", "#38bdf8"], ["#f0abfc", "#7c3aed"], ["#86efac", "#0d9488"], ["#fdba74", "#c2410c"], ["#93c5fd", "#1d4ed8"]];
const FRAME_NAMES = ["coral", "lagoon", "apricot", "periwinkle", "orchid", "fern", "ember", "harbour"];

const notes = files(NOTES.map(({ id, title, intro, points, callout }) => [`${id}.md`, text(`# ${title}`, "", intro, "", ...points.map((point) => `- ${point}`), "", `> ${callout}`)]));

// ---------- The home folder ----------
const PROJECT = "Projects/new-desktop-mockup";
const HOME = {
  Desktop: { "Desktop study": link("~/Documents/Desktop study"), "sloppy-burger.desktop": starters[`${desktopId("burger")}.desktop`] },
  Documents: {
    "Desktop study": {
      Sketches: {
        Rooms: { "corner-shelf.webp": "840 KB", "window-light.webp": "912 KB" },
        "first-idea.webp": "640 KB",
        "island-pills.webp": "388 KB",
        "shelf-tilt.webp": "520 KB",
      },
      References: { "glass-paperweight.png": "1.2 MB", "museum-shelf.png": "2.1 MB", "links.md": "1 KB" },
      "Old drafts": { "brief-v1.md": "3 KB", "brief-v2.md": "4 KB" },
      "goals.md": "2 KB",
      "interviews.md": "11 KB",
      "materials.md": "5 KB",
      "moodboard.webp": "1.8 MB",
      "palette.svg": "3 KB",
      "roadmap.md": "2 KB",
      "status-bar.png": "210 KB",
      "timeline.svg": "7 KB",
      "tokens.css": "6 KB",
    },
    "Shelf layouts": {
      Screens: { "both-sides.png": "1.4 MB", "left-only.png": "1.1 MB", "right-only.png": "1.1 MB" },
      Experiments: { "fan.tsx": "5 KB", "stack.tsx": "4 KB" },
      "cards.css": "9 KB",
      "group.tsx": "7 KB",
      "spacing.md": "2 KB",
      "shelf.tsx": "12 KB",
      "tilt.js": "3 KB",
      "wide.svg": "4 KB",
    },
    "Motion tests": {
      Curves: { "ease-out.svg": "2 KB", "spring.svg": "2 KB" },
      "flip.js": "4 KB",
      "lift.js": "3 KB",
      "notes.md": "2 KB",
      "spring.js": "6 KB",
    },
    "brief.md": "4 KB",
    "sketch.webp": "96 KB",
    "layout.tsx": "18 KB",
    "tilt-notes.md": "2 KB",
    "rim-light.png": "1.6 MB",
    "easing-curves.svg": "6 KB",
  },
  Downloads: { "shorthorn-4075-release-notes.pdf": "1.2 MB", "tsubamex-warranty.pdf": "318 KB", "inter-4.1.zip": "31.4 MB", "blokk-3.2.0-x86_64.tar.zst": "88.6 MB" },
  Music: music,
  Pictures: {
    Moodboard: files(FRAMES.map(([from, to], index) => [`${String(index + 1).padStart(2, "0")}-${FRAME_NAMES[index]}.webp`, gradient(index, from, to)])),
    Screenshots: { "Screenshot 2026-12-18 21-04-11.png": picture("1.9 MB", screenPicture(true)), "Screenshot 2026-12-23 09-40-52.png": picture("2.3 MB", screenPicture(false)) },
  },
  Projects: {
    "new-desktop-mockup": {
      docs: { "REQUIREMENTS.md": "61 KB", "SPEC.md": "118 KB" },
      src: { locales: { "en.js": "1 KB", "ja.js": "58 KB" }, "main.js": "448 KB", "state.js": "62 KB", "styles.css": "472 KB" },
      tests: { "state.test.mjs": "41 KB" },
      "AGENTS.md": "7 KB",
      "index.html": "14 KB",
      "package.json": "3 KB",
      "README.md": "2 KB",
    },
  },
  Public: {},
  Templates: { "Note.md": text("# Title", "", "Date:", ""), "Empty file.txt": new File({ text: "", size: "0 B" }) },
  Videos: files([film("shelf-tilt-test.webm", "18.2 MB"), film("burger-perfect-run.mp4", "64.7 MB")]),
  ".cache": {
    shorthorn: { wallpaper: files(WALLPAPERS.map(({ id }) => [`${id}-1920x1080.png`, "2.8 MB"])), "covers.db": "1.1 MB" },
    thumbnails: { normal: {}, large: {} },
    fontconfig: {},
  },
  ".config": {
    autostart: {},
    hornfetch: { "config.kdl": text('logo "shorthorn"', "modules {", "    title", ...[["os", "host", "kernel", "packages", "uptime"], ["cpu", "gpu", "memory", "swap", "disk", "display", "battery"], ["de", "wm", "theme", "shell", "terminal", "locale"]].flatMap((group) => ["    line", ...group.map((name) => `    ${name}`)]), "    colors", "}") },
    shorthorn: {
      "aurora.kdl": settingsFile("aurora"),
      "horness.kdl": settingsFile("horness"),
      apps: { "browser.kdl": settingsFile("browser"), "files.kdl": settingsFile("files") },
      "keys.kdl": text("binds {", "    Mod+Space { launcher; }", "    Mod+Tab { overview; }", "    Mod+Up { focus-window-up; }", "    Mod+Down { focus-window-down; }", "    Mod+Ctrl+Up { move-window-up; }", "}"),
    },
    "sloppy-burger": { "sloppy-burger.kdl": settingsFile("sloppy-burger") },
    "mimeapps.list": text("[Default Applications]", ...Object.entries(MIME).flatMap(([id, types]) => types.split(";").filter(Boolean).map((type) => `${type}=${desktopId(id)}.desktop`))),
    "user-dirs.dirs": text(
      "# This file is written by xdg-user-dirs-update",
      ...[["DESKTOP", "Desktop"], ["DOWNLOAD", "Downloads"], ["TEMPLATES", "Templates"], ["PUBLICSHARE", "Public"], ["DOCUMENTS", "Documents"], ["MUSIC", "Music"], ["PICTURES", "Pictures"], ["VIDEOS", "Videos"]]
        .map(([key, name]) => `XDG_${key}_DIR="$HOME/${name}"`),
    ),
    "user-dirs.locale": text("en_US"),
  },
  ".local": {
    bin: {},
    share: {
      applications: { "mimeinfo.cache": "1 KB" },
      shorthorn: { notes, "sloppy-burger": { "save.json": "2 KB" }, "clipboard.db": "412 KB" },
      Trash: {
        files: { "old-wallpaper.png": "3.1 MB", "untitled.md": "0 B" },
        info: {
          "old-wallpaper.png.trashinfo": text("[Trash Info]", "Path=Pictures/old-wallpaper.png", "DeletionDate=2026-12-19T18:22:05"),
          "untitled.md.trashinfo": text("[Trash Info]", "Path=Documents/untitled.md", "DeletionDate=2026-12-22T10:02:41"),
        },
      },
      "recently-used.xbel": "6 KB",
    },
    state: { shorthorn: { "shell.log": "38 KB", "session.json": "4 KB" }, shotsh: { history: "3 KB" } },
  },
  ".profile": text('export PATH="$HOME/.local/bin:$PATH"'),
  ".shotshrc": text("HISTORY=${XDG_STATE_HOME:-$HOME/.local/state}/shotsh/history", "set share-history", "alias ll='ls -la'", "hornfetch"),
};

// ---------- The system ----------
const VERSION = OS_BUILD.replace("Build ", "");
const release = text(`NAME="Shorthorn"`, `PRETTY_NAME="${OS_NAME}"`, "ID=shorthorn", `VERSION="6.0 (${VERSION})"`, "VERSION_ID=6.0", `BUILD_ID=${VERSION}`, 'VARIANT="Evaluation copy"', "LOGO=shorthorn-logo");
const TOOLS = { cat: "44 KB", cp: "152 KB", date: "112 KB", echo: "40 KB", env: "48 KB", grep: "188 KB", hornfetch: "1.4 MB", hostname: "27 KB", ls: "143 KB", mkdir: "84 KB", mv: "148 KB", node: "98.0 MB", npm: "3 KB", pwd: "40 KB", rm: "72 KB", sh: "1.1 MB", tree: "96 KB", uname: "40 KB", whoami: "40 KB", wickline: "336 KB", "xdg-open": "31 KB", "xdg-user-dir": "1 KB", "xdg-user-dirs-update": "31 KB", shotsh: "924 KB" };

export const ROOT = {
  bin: link("/usr/bin"),
  boot: { EFI: { shorthorn: { "first-light.efi": "2.6 MB" } }, "early-files.img": "24.8 MB", kernel: "14.2 MB" },
  dev: { dri: { card1: device(), renderD128: device() }, input: { event0: device(), mice: device() }, null: device(), nvme0n1: device(), nvme0n1p1: device(), nvme0n1p2: device(), random: device(), sda: device(), sda1: device(), tty1: device(), zero: device() },
  etc: {
    shorthorn: { "first-light.kdl": settingsFile("first-light"), "long-login.kdl": settingsFile("long-login") },
    wickline: { system: { "display-manager.service": link("/usr/lib/wickline/system/shorthorn-session.service") } },
    xdg: {
      autostart: { "org.shorthorn.shelf.desktop": text("[Desktop Entry]", "Type=Application", "Name=Shelf", "Exec=/usr/lib/shorthorn/shelf", "NoDisplay=true") },
      "user-dirs.conf": text("enabled=True", "filename_encoding=UTF-8"),
      "user-dirs.defaults": text("DESKTOP=Desktop", "DOWNLOAD=Downloads", "TEMPLATES=Templates", "PUBLICSHARE=Public", "DOCUMENTS=Documents", "MUSIC=Music", "PICTURES=Pictures", "VIDEOS=Videos"),
    },
    fstab: text("# <file system>  <dir>  <type>  <options>  <dump>  <pass>", "/dev/nvme0n1p2  /      loamfs  rw,relatime  0  0", "/dev/nvme0n1p1  /boot  seedfs  rw,relatime  0  2"),
    hostname: text("shorthorn"),
    hosts: text("127.0.0.1  localhost", "::1        localhost", "127.0.1.1  shorthorn"),
    "locale.conf": text("LANG=ja_JP.UTF-8"),
    "os-release": link("/usr/lib/os-release"),
    passwd: text("root:x:0:0::/root:/usr/bin/shotsh", ...USERS.map(({ id, name }, index) => `${id}:x:${1000 + index}:${1000 + index}:${name}:/home/${id}:/usr/bin/shotsh`)),
    shells: text("/bin/sh", "/usr/bin/shotsh"),
  },
  home: {},
  lib: link("/usr/lib"),
  media: {
    // The clouds, as if they were drives
    OneDrove: {
      Documents: { "season-plan.md": "6 KB", "pasture-map.pdf": "2.4 MB", "herd-budget.csv": "18 KB" },
      "Shared with me": { "barn-raising.md": "3 KB", "logo-drafts.zip": "24.6 MB" },
      "getting-started.txt": text("Welcome to OneDrove.", "What you put here is on all of your computers."),
    },
    Haybox: {
      "Camera uploads": files([view("IMG_2107.jpg", "5.2 MB"), view("IMG_2108.jpg", "4.9 MB"), view("IMG_2111.jpg", "6.3 MB")]),
      Team: { "release-notes.md": "4 KB", ...files([film("demo-cut.mp4", "186 MB")]) },
      "getting-started.txt": text("Welcome to Haybox.", "Every bale in its place."),
    },
    HIRUNDO: {
      Backups: { "shorthorn-2026-12-01.tar.zst": "48.2 GB", "shorthorn-2026-12-20.tar.zst": "51.7 GB" },
      Holiday: files([view("IMG_2041.jpg", "6.1 MB"), view("IMG_2042.jpg", "5.8 MB"), film("swallows.mp4", "412 MB")]),
      "read-me.txt": text("Backups of the evaluation copy.", "Please unplug gently."),
    },
  },
  mnt: {},
  opt: files(Object.entries(VENDORS).map(([id, name]) => [name, { [name]: Object.assign(program("41.8 MB"), { app: id }), resources: { "app.asar": "23.5 MB" }, LICENSE: "2 KB" }])),
  proc: {
    cmdline: text("root=/dev/nvme0n1p2 rw quiet splash"),
    cpuinfo: text("processor   : 0", `vendor_id   : ${COMPUTER.processor.maker}`, `model name  : ${PROCESSOR}`, `cpu cores   : ${CORES}`),
    meminfo: text(`MemTotal:       ${COMPUTER.memory * 1024} kB`, "MemAvailable:    9728000 kB", `SwapTotal:       ${COMPUTER.swap * 1024} kB`),
    version: text(`Shorthorn kernel 6.0-${VERSION} (build@michealsoft) #1 SMP PREEMPT_DYNAMIC`),
  },
  root: {},
  run: { user: { 1000: { bus: device(), "aurora-1": device(), "overtune-0": device() } } },
  sbin: link("/usr/bin"),
  srv: {},
  sys: { class: { backlight: { panel0: { brightness: text("100"), max_brightness: text("100") } }, power_supply: { BAT0: { capacity: text(String(COMPUTER.battery.charge)), status: text("Discharging") } } } },
  tmp: {},
  usr: {
    bin: files([...Object.entries(TOOLS).map(([name, size]) => [name, program(size)]), ...own.map(({ id }, index) => [programName(id), Object.assign(program(`${(1.2 + index * 0.3).toFixed(1)} MB`), { app: id })])].sort(([a], [b]) => (a < b ? -1 : 1))),
    lib: {
      shorthorn: { aurora: program("6.4 MB"), "first-light": program("640 KB"), horness: program("5.1 MB"), "long-login": program("1.8 MB"), shelf: program("2.2 MB"), "libglass.so.6": "3.9 MB", "libaurora.so.1": "812 KB" },
      wickline: {
        system: { "shorthorn-session.service": text("[Unit]", "Description=Long Login Manager", "", "[Service]", "ExecStart=/usr/lib/shorthorn/long-login", "", "[Install]", "Alias=display-manager.service") },
        user: { "shorthorn-shelf.service": text("[Unit]", "Description=Shelves", "PartOf=graphical-session.target", "", "[Service]", "ExecStart=/usr/lib/shorthorn/shelf") },
      },
      "os-release": release,
    },
    local: { bin: {}, share: {} },
    share: {
      applications: starters,
      shorthorn: { defaults: Object.fromEntries(COMPONENTS.map(({ id }) => [`${id}.kdl`, settingsFile(id, defaultText)])) },
      backgrounds: { shorthorn: files(WALLPAPERS.map(({ id }) => [`${id}.png`, "4.6 MB"])) },
      fonts: { inter: { "InterVariable.ttf": "859 KB" }, "noto-cjk": { "NotoSansCJK-VF.ttc": "31.6 MB" } },
      icons: {
        Shorthorn: {
          cursors: { default: "18 KB", pointer: "18 KB", text: "12 KB", grab: "18 KB" },
          scalable: { apps: files(apps.map(({ id }) => [`${desktopId(id)}.svg`, new File({ size: "4 KB", kind: "Image", art: id })])) },
          "index.theme": text("[Icon Theme]", "Name=Shorthorn", "Comment=Cast glass", "Inherits=hicolor", "Directories=scalable/apps", "", "[scalable/apps]", "Size=64", "Type=Scalable", "Context=Applications"),
        },
      },
      locale: { ja: { LC_MESSAGES: { "shorthorn.mo": "86 KB" } } },
      sounds: { shorthorn: { stereo: sounds, "index.theme": text("[Sound Theme]", "Name=Shorthorn", "Directories=stereo", "", "[stereo]", "OutputProfile=stereo") } },
      sessions: { "shorthorn.desktop": text("[Desktop Entry]", "Name=Shorthorn", "Exec=/usr/lib/shorthorn/aurora", "Type=Application") },
    },
  },
  var: { cache: { fontconfig: {} }, lib: { wickline: {} }, log: { journal: {}, "shorthorn-install.log": "212 KB" }, tmp: {} },
};
// The drives this tree lies on, in GB. What is not below the folder of another one
// is on the first.
export const DRIVES = [
  { name: "Shorthorn", path: "/", kind: "System drive", device: "/dev/nvme0n1p2", system: "loamfs", used: 212.4, size: 511 },
  { name: "EFI", path: "/boot", kind: "Startup partition", device: "/dev/nvme0n1p1", system: "seedfs", used: 0.1, size: 1 },
  { name: "HIRUNDO", path: "/media/HIRUNDO", kind: "External drive", device: "/dev/sda1", system: "ferryfs", used: 118.6, size: 128, removable: true },
];

// The clouds, each with the folder it is shown in; in GB
export const CLOUDS = [
  { name: "OneDrove", path: "/media/OneDrove", used: 31.8, size: 100 },
  { name: "Haybox", path: "/media/Haybox", used: 1.4, size: 2 },
];

// Everyone has a home. Only that of the one who is signed in can be read; they
// all share one desktop, so its contents are the same.
export { HOME, PROJECT };
