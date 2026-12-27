import test from "node:test";
import assert from "node:assert/strict";

import { APPS } from "../src/data.js";
import { cleanPath, filesAt, folderAt, fullPath, hasLocalName, isFolderItem, nodeAt } from "../src/apps/folders.js";
import { File, desktopId } from "../src/apps/file-tree.js";
import ja from "../src/locales/ja.js";
import { complete, fileAt, runCommand, words } from "../src/apps/shell.js";
import { SYSTEM_SOUNDS } from "../src/sound/sounds.js";
import { TRACKS } from "../src/music/tracks.js";

const all = [];
const visit = (path) => {
  for (const file of filesAt(path, { hidden: true })) {
    all.push(file);
    if (isFolderItem(file) && !file.to) visit(file.path);
  }
};
visit("/");
const run = (line, cwd = "~", last = null) => runCommand(line, { cwd, last, user: "sora" });
const shown = ({ lines }) => lines.map((parts) => parts.map(({ text }) => text).join("")).join("\n");

test("the disk has the folders of a Linux system and those of XDG", () => {
  for (const name of ["bin", "boot", "dev", "etc", "home", "lib", "media", "mnt", "opt", "proc", "root", "run", "sbin", "srv", "sys", "tmp", "usr", "var"]) assert.ok(folderAt(`/${name}`), name);
  for (const path of ["~/Desktop", "~/Downloads", "~/Templates", "~/Public", "~/Documents", "~/Music", "~/Pictures", "~/Videos", "~/.config", "~/.cache", "~/.local/share", "~/.local/state", "~/.local/bin"]) assert.ok(folderAt(path), path);
  for (const [, name] of nodeAt("~/.config/user-dirs.dirs").text.matchAll(/="\$HOME\/(.+)"/g)) assert.ok(folderAt(`~/${name}`), name);
});

test("no link and no path in a starter leads nowhere", () => {
  assert.ok(all.length > 300);
  for (const file of all) {
    if (file.to) assert.notEqual(nodeAt(file.to), undefined, file.path);
    if (!file.path.endsWith(".desktop") && !file.path.endsWith(".service")) continue;
    const [, exec] = nodeAt(file.path).text.match(/^Exec(?:Start)?=(\S+)/m);
    assert.notEqual(nodeAt(exec), undefined, `${file.path}: ${exec}`);
  }
});

test("every app has a starter, an icon and a program; every track and sound its file", () => {
  for (const { id } of Object.values(APPS)) {
    assert.equal(fileAt(`/usr/share/applications/${desktopId(id)}.desktop`)?.app, id);
    assert.equal(fileAt(`/usr/share/icons/Shorthorn/scalable/apps/${desktopId(id)}.svg`)?.art, id);
    const [, exec] = nodeAt(`/usr/share/applications/${desktopId(id)}.desktop`).text.match(/^Exec=(\S+)/m);
    assert.equal(run(exec).app, id);
  }
  assert.deepEqual(all.filter(({ track }) => track !== undefined).map(({ track }) => track).sort((a, b) => a - b), TRACKS.map((_, index) => index));
  assert.deepEqual(all.filter(({ sound }) => sound).map(({ sound }) => sound).sort(), Object.keys(SYSTEM_SOUNDS).sort());
  for (const [, id] of nodeAt("~/.config/mimeapps.list").text.matchAll(/=(.+)$/gm)) assert.ok(fileAt(`/usr/share/applications/${id}`), id);
});

test("everything has a size, a kind and a date that are translated", () => {
  for (const file of all) {
    assert.ok(ja[file.kind] && ja[file.modified], `${file.path}: ${file.kind}`);
    if (!isFolderItem(file)) assert.match(file.meta, /^[\d.]+ ([KMG]?B)$|×/, file.path);
  }
  for (const { path, name } of filesAt("~")) assert.ok(!hasLocalName(path) || ja[name], name);
});

test("paths are tidied up, and the home folder is called ~", () => {
  assert.equal(cleanPath("/home/sora/Documents/../Music/"), "~/Music");
  assert.equal(cleanPath("../..", "~/Documents"), "/home");
  assert.equal(cleanPath("/../../etc//./passwd"), "/etc/passwd");
  assert.equal(cleanPath("notes"), "");
  assert.equal(fullPath("~/Music"), "/home/sora/Music");
  assert.ok(folderAt("/home/sora/Documents").length);
  assert.deepEqual(folderAt("/home").map(({ name }) => name), ["sora", "nagi", "guest"]);
  assert.equal(nodeAt("/usr/constructor"), undefined);
  assert.ok(nodeAt("/bin/ls") && nodeAt("/etc/os-release") instanceof File);
});

test("names with a dot in front are hidden until they are asked for", () => {
  assert.ok(!folderAt("~").some(({ name }) => name.startsWith(".")));
  assert.ok(folderAt("~", { hidden: true }).some(({ name }) => name === ".config"));
});

test("the terminal goes through the disk", () => {
  assert.equal(run("cd Documents").cwd, "~/Documents");
  assert.equal(run("cd 'Desktop study'/Sketches", "~/Documents").cwd, "~/Documents/Desktop study/Sketches");
  assert.equal(run("cd ..", "~").cwd, "/home");
  assert.equal(run("cd -", "~", "/etc").cwd, "/etc");
  assert.equal(shown(run("pwd", "~/Music")), "/home/sora/Music");
  assert.match(shown(run("cd nowhere")), /no such file/);
  assert.match(shown(run("ls")), /Documents {2}Downloads {2}Music/);
  assert.match(shown(run("ls -la")), /drwxr-xr-x sora .*\.config/);
  assert.match(shown(run("ls -l /")), /lrwxrwxrwx root .*bin -> \/usr\/bin/);
  assert.match(shown(run("cat /etc/os-release")), /ID=shorthorn/);
  assert.match(shown(run("cat Documents")), /Is a directory/);
  assert.match(shown(run('cat "$XDG_CONFIG_HOME/user-dirs.dirs"')), /XDG_MUSIC_DIR/);
  assert.equal(shown(run("xdg-user-dir MUSIC")), "/home/sora/Music");
  assert.match(shown(run("tree -L 1 ~")), /├── Desktop[\s\S]*directories/);
  assert.match(shown(run("rmdir x")), /command not found/);
});

test("programs start, and files are opened", () => {
  assert.equal(run("shorthorn-files").app, "files");
  assert.deepEqual(run("xdg-open Music").open, { path: "~/Music", folder: true });
  assert.equal(run("xdg-open 'Music/Default playlist/01 Tidal Drift.flac'").open.track, 0);
});

test("words and Tab know quotes, spaces and variables", () => {
  assert.deepEqual(words(`a "b $X" 'c $X' d\\ e ""`, { X: "1" }), ["a", "b 1", "c $X", "d e", ""]);
  assert.equal(complete("cd Doc", { cwd: "~" }), "cd Documents/");
  assert.equal(complete("cd Desktop\\ st", { cwd: "~/Documents" }), "cd Desktop\\ study/");
  assert.equal(complete("cat /etc/os", { cwd: "~" }), "cat /etc/os-release ");
  assert.equal(complete("ls D", { cwd: "~" }), "ls D", "Desktop, Documents and Downloads share no more");
  assert.equal(complete("zzz", { cwd: "~" }), "zzz");
});
