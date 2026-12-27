// The commands of the terminal, for the disk in file-tree.js. No DOM: a line and
// the folder it is typed in go in, words with their tones come out.
import { cleanPath, filesAt, folderAt, fullPath, homePath, isFolderItem, joinPath, nodeAt } from "./folders.js";
import { File } from "./file-tree.js";
import { OS_BUILD } from "../session/session.js";

const XDG_DIRS = { DESKTOP: "Desktop", DOWNLOAD: "Downloads", TEMPLATES: "Templates", PUBLICSHARE: "Public", DOCUMENTS: "Documents", MUSIC: "Music", PICTURES: "Pictures", VIDEOS: "Videos" };
export const environment = (user) => ({
  HOME: homePath(), USER: user, SHELL: "/usr/bin/shotsh", LANG: "en_US.UTF-8", PATH: `${homePath()}/.local/bin:/usr/local/bin:/usr/bin`,
  XDG_CONFIG_HOME: `${homePath()}/.config`, XDG_DATA_HOME: `${homePath()}/.local/share`, XDG_STATE_HOME: `${homePath()}/.local/state`, XDG_CACHE_HOME: `${homePath()}/.cache`,
  XDG_DATA_DIRS: "/usr/local/share:/usr/share", XDG_CONFIG_DIRS: "/etc/xdg", XDG_RUNTIME_DIR: "/run/user/1000",
  XDG_CURRENT_DESKTOP: "Shorthorn", XDG_SESSION_TYPE: "aurora", AURORA_DISPLAY: "aurora-1",
});

// Words, with quotes, backslashes and variables taken into account
export function words(line, variables = {}) {
  const found = [];
  let word = null;
  let quote = "";
  for (let at = 0; at < line.length; at += 1) {
    const sign = line[at];
    const name = quote !== "'" && sign === "$" && line.slice(at).match(/^\$(?:(\w+)|\{(\w+)\})/);
    if (name) {
      word = (word ?? "") + (variables[name[1] || name[2]] ?? "");
      at += name[0].length - 1;
    } else if (quote ? sign === quote : sign === '"' || sign === "'") {
      quote = quote ? "" : sign;
      word ??= "";
    } else if (sign === "\\" && !quote && at + 1 < line.length) word = (word ?? "") + line[(at += 1)];
    else if (!quote && /\s/.test(sign)) {
      if (word !== null) found.push(word);
      word = null;
    } else word = (word ?? "") + sign;
  }
  if (word !== null) found.push(word);
  return found;
}

const plain = (text, tone = "") => [{ text, tone }];
const failed = (text) => ({ lines: [plain(text, "error")] });
const shownName = (file) => [{ text: file.name, tone: isFolderItem(file) ? "folder" : file.kind === "Program" ? "program" : file.to ? "link" : "" }];
const byName = (a, b) => a.name.replace(/^\./, "").localeCompare(b.name.replace(/^\./, ""), "en");

function list(args, cwd, user) {
  const flags = args.filter((arg) => /^-\w/.test(arg)).join("");
  const places = args.filter((arg) => !/^-\w/.test(arg));
  const lines = [];
  for (const place of places.length ? places : ["."]) {
    const path = cleanPath(place, cwd);
    const node = nodeAt(path);
    if (node === undefined) {
      lines.push(plain(`ls: cannot access '${place}': No such file or directory`, "error"));
      continue;
    }
    const items = folderAt(path) ? filesAt(path, { hidden: /[aA]/.test(flags) }).sort(byName) : [fileAt(path)];
    if (places.length > 1 && folderAt(path)) lines.push(plain(`${place}:`));
    if (flags.includes("l")) {
      for (const file of items) {
        const kind = file.to ? "l" : isFolderItem(file) ? "d" : file.kind === "Device" ? "c" : "-";
        const rights = file.to ? "rwxrwxrwx" : isFolderItem(file) || file.kind === "Program" ? "rwxr-xr-x" : "rw-r--r--";
        const owner = cleanPath(file.path).startsWith("~") ? user : "root";
        lines.push([{ text: `${kind}${rights} ${owner.padEnd(5)} ${(isFolderItem(file) ? "-" : file.meta || "-").padStart(8)}  `, tone: "dim" }, ...shownName(file), ...(file.to ? [{ text: ` -> ${fullPath(file.to)}`, tone: "dim" }] : [])]);
      }
    } else if (items.length) lines.push(items.flatMap((file, index) => [...(index ? plain("  ") : []), ...shownName(file)]));
  }
  return { lines };
}

// One item by its path
export function fileAt(path) {
  const clean = cleanPath(path);
  const cut = clean.lastIndexOf("/");
  return filesAt(clean.slice(0, cut) || "/", { hidden: true })?.find(({ name }) => name === clean.slice(cut + 1)) || null;
}

function tree(args, cwd) {
  const place = args.find((arg) => !arg.startsWith("-")) || ".";
  const depth = Number(args[args.indexOf("-L") + 1]) || (args.includes("-L") ? 1 : 3);
  const path = cleanPath(args.includes("-L") ? args.filter((arg, index) => !arg.startsWith("-") && args[index - 1] !== "-L")[0] || "." : place, cwd);
  if (!folderAt(path)) return failed(`${place} [error opening dir]`);
  const lines = [plain(path === cleanPath(cwd) ? "." : path, "folder")];
  const count = { folders: 0, files: 0 };
  const visit = (at, lead, left) => {
    const items = filesAt(at, { hidden: args.includes("-a") }).sort(byName);
    items.forEach((file, index) => {
      const last = index === items.length - 1;
      count[isFolderItem(file) ? "folders" : "files"] += 1;
      if (lines.length < 200) lines.push([{ text: `${lead}${last ? "└── " : "├── "}`, tone: "dim" }, ...shownName(file)]);
      if (isFolderItem(file) && !file.to && left > 1) visit(file.path, `${lead}${last ? "    " : "│   "}`, left - 1);
    });
  };
  visit(path, "", depth);
  return { lines: [...lines, plain(`${count.folders} directories, ${count.files} files`, "dim")] };
}

const COMMANDS = {
  ls: (args, { cwd, user }) => list(args, cwd, user),
  ll: (args, { cwd, user }) => list(["-la", ...args], cwd, user),
  tree: (args, { cwd }) => tree(args, cwd),
  pwd: (_, { cwd }) => ({ lines: [plain(fullPath(cwd))] }),
  cd: ([place = "~"], { cwd, last }) => {
    const path = place === "-" ? last || cwd : cleanPath(place, cwd);
    if (nodeAt(path) === undefined) return failed(`cd: no such file or directory: ${place}`);
    if (!folderAt(path)) return failed(`cd: not a directory: ${place}`);
    return { cwd: path, lines: [] };
  },
  cat: (args, { cwd }) => ({
    lines: args.flatMap((place) => {
      const node = nodeAt(cleanPath(place, cwd));
      if (node === undefined) return [plain(`cat: ${place}: No such file or directory`, "error")];
      if (folderAt(cleanPath(place, cwd))) return [plain(`cat: ${place}: Is a directory`, "error")];
      if (!(node instanceof File) || node.text === undefined) return [plain(`cat: ${place}: Contents are not part of the mockup`, "dim")];
      return node.text.replace(/\n$/, "").split("\n").map((line) => plain(line));
    }),
  }),
  echo: (args) => ({ lines: [plain(args.join(" "))] }),
  env: (_, { user }) => ({ lines: Object.entries(environment(user)).map(([name, value]) => plain(`${name}=${value}`)) }),
  whoami: (_, { user }) => ({ lines: [plain(user)] }),
  hostname: () => ({ lines: [plain("shorthorn")] }),
  uname: (args) => ({ lines: [plain(args.length ? `Shorthorn shorthorn 6.0-${OS_BUILD.replace("Build ", "")} x86_64` : "Shorthorn")] }),
  which: (args) => ({ lines: args.map((name) => (nodeAt(`/usr/bin/${name}`) === undefined ? plain(`${name} not found`, "error") : plain(`/usr/bin/${name}`))) }),
  "xdg-user-dir": ([name = "DESKTOP"]) => ({ lines: [plain(joinPath(homePath(), ...(XDG_DIRS[name] ? [XDG_DIRS[name]] : [])))] }),
  "xdg-open": ([place], { cwd }) => {
    if (!place) return failed("Usage: xdg-open { file | URL }");
    const path = cleanPath(place, cwd);
    if (nodeAt(path) === undefined) return failed(`xdg-open: file '${place}' does not exist`);
    return { lines: [], open: folderAt(path) ? { path, folder: true } : fileAt(path) };
  },
  clear: () => ({ lines: [], clear: true }),
  help: () => ({ lines: [plain(["hornfetch", ...Object.keys(COMMANDS)].sort().join("  "))] }),
};

// `lines` are lists of { text, tone }. `cwd` is set when the folder changes,
// `open` when something is to be opened, `app` when a program was started, and
// `clear` to wipe the screen.
export function runCommand(line, { cwd, last, user }) {
  const [name, ...args] = words(line, environment(user));
  if (!name) return { lines: [] };
  if (Object.hasOwn(COMMANDS, name)) return COMMANDS[name](args, { cwd, last, user });
  const path = name.includes("/") ? cleanPath(name, cwd) : `/usr/bin/${name}`;
  const node = nodeAt(path);
  if (node instanceof File && node.kind === "Program" && node.app) return { lines: [], app: node.app };
  if (name.includes("/") && node !== undefined) return folderAt(path) ? { cwd: path, lines: [] } : failed(`shotsh: permission denied: ${name}`);
  if (node instanceof File) return { lines: [plain(`${name}: not part of the mockup`, "dim")] };
  return failed(name.includes("/") ? `shotsh: no such file or directory: ${name}` : `shotsh: command not found: ${name}`);
}

// What Tab adds: the rest of the only name that fits, or what all of them share
export function complete(line, { cwd }) {
  const [, before, word] = line.match(/^(.*?)((?:[^\s\\]|\\.)*)$/s);
  const real = word.replace(/\\(.)/g, "$1");
  const cut = real.lastIndexOf("/") + 1;
  const names = !before.trim() && !cut
    ? [...Object.keys(COMMANDS), ...folderAt("/usr/bin").map(({ name }) => name)].filter((name) => name.startsWith(real))
    : (filesAt(cleanPath(real.slice(0, cut) || ".", cwd), { hidden: real.slice(cut).startsWith(".") }) || []).filter(({ name }) => name.startsWith(real.slice(cut))).map((file) => `${file.name}${isFolderItem(file) ? "/" : ""}`);
  const found = [...new Set(names)];
  if (!found.length) return line;
  let shared = found[0];
  for (const name of found) while (!name.startsWith(shared)) shared = shared.slice(0, -1);
  return `${before}${(real.slice(0, cut) + shared).replace(/([\s'"\\$])/g, "\\$1")}${found.length === 1 && !shared.endsWith("/") ? " " : ""}`;
}
