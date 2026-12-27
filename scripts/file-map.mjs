// Keeps the map of the files in docs/SPEC.md the same as what is there.
//   node scripts/file-map.mjs          adds new files to it and takes out those that are gone
//   node scripts/file-map.mjs --check  fails if the map is out of date, and checks the syntax of every script
// The descriptions in the map are written by hand and stay. A new file gets the
// first sentence of the comment it begins with.
import { execFile } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const ROOT = new URL("../", import.meta.url);
const SPEC = new URL("docs/SPEC.md", ROOT);
// Folders that are listed with all that is in them
const FOLDERS = ["docs", "src", "scripts", "tests"];
const LISTED = /\.(m?js|css|html|md|nix|lock)$/;
const MAP = /(## File Layout\n\n```text\n)([\s\S]*?)(```)/;

const read = (path) => readFileSync(new URL(path, ROOT), "utf8");

// A file stands before those that are named after it: ost.js, ost-wonders.js.
const stem = (name) => `${name.split(".")[0]} ${name}`;

// The files of a folder, then those of the folders in it
function filesIn(folder, deep = true) {
  const entries = readdirSync(new URL(folder || ".", ROOT), { withFileTypes: true });
  const path = (name) => (folder ? `${folder}/${name}` : name);
  const files = entries.filter((entry) => entry.isFile() && LISTED.test(entry.name)).map(({ name }) => name).sort((a, b) => (stem(a) < stem(b) ? -1 : 1)).map(path);
  const folders = deep ? entries.filter((entry) => entry.isDirectory()).map(({ name }) => name).sort().map(path) : [];
  return [...files, ...folders.flatMap((name) => filesIn(name))];
}

export const filesThere = () => [...filesIn("", false), ...FOLDERS.flatMap((folder) => filesIn(folder))];

// The first sentence of the comment at the top
export function firstSentence(source) {
  const lines = [];
  for (const line of source.split("\n")) {
    if (!line.startsWith("//")) break;
    lines.push(line.slice(2).trim());
  }
  return lines.join(" ").match(/^.*?[.:](?=\s|$)/)?.[0].slice(0, -1) || lines.join(" ");
}

// { path: description } of a map: a line with a path, or one that goes on with the text
export function readMap(map) {
  const described = new Map();
  let last = null;
  for (const line of map.split("\n").filter(Boolean)) {
    const [, path, text] = line.match(/^(\S+)\s+(.*)$/) || [];
    if (path) described.set((last = path), text);
    else if (last) described.set(last, `${described.get(last)} ${line.trim()}`);
  }
  return described;
}

// The files of a folder stand together.
export function writeMap(described, files, sourceOf) {
  const width = Math.max(...files.map((path) => path.length)) + 2;
  return files.map((path) => `${path.padEnd(width)}${described.get(path) || firstSentence(sourceOf(path)) || "(no description yet)"}\n`).join("");
}

async function checkSyntax(files) {
  const scripts = files.filter((path) => /\.m?js$/.test(path));
  const failed = [];
  const next = async () => {
    for (let path = scripts.shift(); path; path = scripts.shift()) {
      await promisify(execFile)(process.execPath, ["--check", fileURLToPath(new URL(path, ROOT))]).catch(({ stderr }) => failed.push(stderr));
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, next));
  return failed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const spec = readFileSync(SPEC, "utf8");
  const files = filesThere();
  const map = writeMap(readMap(spec.match(MAP)[2]), files, read);
  const current = spec.match(MAP)[2] === map;
  if (!process.argv.includes("--check")) {
    if (!current) writeFileSync(SPEC, spec.replace(MAP, (_, before, __, after) => `${before}${map}${after}`));
    console.log(current ? "The map is up to date." : "docs/SPEC.md: the map was brought up to date.");
  } else {
    const failed = await checkSyntax(files);
    if (!current) failed.push("The file map in docs/SPEC.md is out of date. Run: npm run map");
    for (const text of failed) console.error(text);
    process.exitCode = failed.length ? 1 : 0;
  }
}
