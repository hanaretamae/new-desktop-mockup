import test from "node:test";
import assert from "node:assert/strict";

import { CLIPBOARD_DEFS, FILES } from "../src/data.js";
import { artInside, extensionOf, fileIcon, thumbnailOf } from "../src/apps/file-art.js";
import { TRASH, canPrint, driveItems, driveOf, freeSpace, fileArtName, filePath, homeFolderOf, filesAt, folderAt, homePath, isFolder, isTrash, joinPath, pagesIn, pathIcon, pathsIcon, setTrashEmptied } from "../src/apps/folders.js";
import { ICONS } from "../src/design/icons.js";
import ja from "../src/locales/ja.js";
import { addDroppedEntries, createInitialState } from "../src/state.js";

test("every item of the Files app is at its path, with as many items as it says", () => {
  const documents = folderAt("~/Documents");
  for (const file of FILES) {
    const entry = documents.find(({ name }) => name === file.name);
    assert.ok(entry, file.name);
    assert.equal(entry.count, file.count, file.name);
    assert.equal(folderAt(filePath(file.name))?.length, file.count, file.name);
  }
  assert.equal(documents.length, FILES.length);
});

test("folders lead on into folders, and those come first", () => {
  const path = filePath("Desktop study");
  assert.deepEqual(folderAt(path).slice(0, 4).map(({ kind }) => kind), ["folder", "folder", "folder", "file"]);
  assert.deepEqual(folderAt(joinPath(path, "Sketches", "Rooms")).map(({ name }) => name), ["corner-shelf.webp", "window-light.webp"]);
  assert.deepEqual(folderAt(`${path}/`), folderAt(path));
});

test("the Files app shows what is in a folder, on every level", () => {
  const files = filesAt("~/Documents");
  assert.deepEqual(files.find(({ name }) => name === "brief.md"), { ...FILES.find(({ name }) => name === "brief.md"), path: "~/Documents/brief.md" });
  const deep = filesAt(filePath("Motion tests/Curves"));
  assert.deepEqual(deep[0], { name: "ease-out.svg", path: "~/Documents/Motion tests/Curves/ease-out.svg", kind: "Image", icon: "image", meta: "2 KB", modified: "Dec 18" });
  assert.equal(filesAt("~/Nowhere"), null);
  const visit = (path) => {
    for (const file of filesAt(path)) {
      assert.ok(ja[file.kind] && ja[file.modified], file.path);
      if (file.count) visit(file.path);
    }
  };
  visit("~");
});

test("nothing is made up about folders that are not known", () => {
  for (const path of ["/home/user/Projects/", "Projects", "~/Nowhere", "~/constructor", "~/Documents/brief.md", "~/Documents/brief.md/length", ""]) {
    assert.equal(folderAt(path), null, path);
  }
});

test("the folders on the shelves of the demo can be opened", () => {
  for (const clip of Object.values(CLIPBOARD_DEFS).filter(({ kind }) => isFolder(kind))) assert.ok(folderAt(clip.detail)?.length, clip.id);
});

test("the names of folders in the documents are translated", () => {
  const visit = (path) => {
    for (const { name, kind } of folderAt(path)) {
      if (kind !== "folder") continue;
      assert.ok(ja[name], name);
      visit(joinPath(path, name));
    }
  };
  visit("~/Documents");
});

test("a path on a shelf has the symbol of what it leads to", () => {
  const icon = (title, kind = "file") => pathIcon(title, kind);
  assert.equal(icon("Desktop study", "folder"), "folder");
  assert.equal(icon("old.png", "directory"), "folder", "a folder stays one whatever its name");
  assert.deepEqual(["brief.md", "layout.tsx", "RIM.PNG", "song.flac", "a.tar.gz", "unknown"].map((name) => icon(name)), ["text", "code", "image", "music", "archive", "text"]);
  const file = (title) => ({ title, kind: "file" });
  assert.equal(pathsIcon([file("a.png"), file("b.webp")]), "image");
  assert.equal(pathsIcon([file("a.png"), file("b.md")]), "file");
  assert.equal(pathsIcon([file("a.png"), { title: "b", kind: "folder" }]), "folder");
  for (const name of ["a.md", "a.js", "a.png", "a.mp3", "a.mp4", "a.zip", "a"]) assert.ok(ICONS[icon(name)], name);
});

test("a path from the Files app says so on the shelf", () => {
  const state = createInitialState();
  const path = filePath("Desktop study");
  const next = addDroppedEntries(state, [{ name: "Desktop study", path, kind: "folder", source: "Files" }], { groupId: "grp-1" });
  const clip = next.clipboards[next.groups["grp-1"].items.at(-1).id];
  assert.deepEqual([clip.title, clip.kind, clip.detail, clip.source], ["Desktop study", "folder", path, "Files"]);
});

test("every folder at home that is not hidden has a picture of its own", async () => {
  const { FILE_ART, fileArtwork } = await import("../src/design/icons.js");
  const names = filesAt("~").filter(({ count }) => count !== undefined).map(fileArtName);
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.ok(/^[a-z]+Folder$/.test(name) && name !== "emptyFolder" && FILE_ART[name], name);
  assert.equal(fileArtName({ path: "~/Documents/Music", count: 2 }), "folder", "only at home");
  assert.equal(fileArtName({ path: "~/Desktop/Songs", to: "~/Music", count: 2 }), "musicFolder", "a link looks like what it leads to");
  assert.equal(fileArtName({ path: "~/.config", count: 7 }), "folder");
});

test("what looks out of a folder is what is in it", () => {
  assert.equal(artInside({ name: "a.md", icon: "note" }), undefined, "a file has nothing in it");
  assert.deepEqual(artInside({ path: "~/Documents/none", count: 0 }), []);
  assert.deepEqual(artInside({ path: "~/from outside", count: 2 }), [{ name: "file" }, { name: "file" }], "nothing is known about it");
  for (const folder of filesAt("~").filter(({ count }) => count)) assert.deepEqual(artInside(folder), [], "those at home stay closed");
  for (const folder of [...filesAt("/"), ...filesAt("~/Documents"), ...filesAt("~/Music"), ...filesAt("~/Pictures")].filter(({ count }) => count)) {
    const inside = artInside(folder).map(({ name }) => name);
    const items = filesAt(folder.to || folder.path) || [];
    const files = items.filter(({ count }) => count === undefined).map(fileArtName);
    assert.equal(inside.length, Math.min(3, files.length || items.length || folder.count), folder.path);
    if (items.length) assert.ok(inside.every((name) => (files.length ? files.includes(name) : name === "folder")), folder.path);
    if (files.length) assert.equal(new Set(inside).size, Math.min(3, new Set(files).size), "different kinds come first");
  }
});

test("a file shows its thumbnail, or else its extension", () => {
  for (const [name, extension] of [["brief.md", "MD"], ["a.tar.zst", "ZST"], ["layout.tsx", "TSX"], [".profile", ""], ["libc.so.6", ""], ["shotsh", ""], ["user-dirs.dirs", "DIRS"], ["a.b c", ""]]) assert.equal(extensionOf(name), extension, name);
  const songs = filesAt("~/Music").filter(({ count }) => count).flatMap(({ path }) => filesAt(path)).filter(({ track }) => track !== undefined);
  assert.ok(songs.length > 5);
  for (const song of songs) {
    assert.match(thumbnailOf(song).cover, /^data:image\/svg\+xml,[^"<]+$/);
    assert.match(fileIcon(song), /<image href="data:/);
    assert.doesNotMatch(fileIcon(song), /<text/, "one or the other");
  }
  const sketch = { name: "sketch.webp", icon: "image" };
  assert.ok(thumbnailOf(sketch).photo);
  assert.doesNotMatch(fileIcon(sketch), /<text/);
  assert.equal(thumbnailOf({ name: "Screenshot.png", icon: "image" }), null);
  assert.match(fileIcon({ name: "Screenshot.png", icon: "image" }), />PNG<\/text>/);
  assert.doesNotMatch(fileIcon({ name: "shotsh", icon: "code" }), /<text/);
  // The same picture twice on a page: no name twice
  const names = (markup) => [...markup.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  const rim = { name: "rim-light.png", icon: "image" };
  const [one, two] = [names(fileIcon(rim)), names(fileIcon(rim))];
  assert.ok(one.length > 1 && one.every((id) => !two.includes(id)));
});

test("the drives are folders that say how full they are", async () => {
  const drives = driveItems();
  assert.deepEqual(drives.map(({ path }) => path), ["/", "/boot", "/media/HIRUNDO"]);
  const devices = Object.keys((await import("../src/apps/file-tree.js")).ROOT.dev);
  for (const { name, path, count, drive } of drives) {
    assert.ok(count > 0 && folderAt(path), name);
    assert.ok(drive.used > 0 && freeSpace(drive) > 0, name);
    assert.ok(devices.includes(drive.device.replace("/dev/", "")), name);
  }
  assert.deepEqual(["~/Documents", "/boot/EFI", "/bootleg", "/media/HIRUNDO/Backups"].map((path) => driveOf(path).name), ["Shorthorn", "EFI", "Shorthorn", "HIRUNDO"]);
  assert.deepEqual(drives.map(fileArtName), ["drive", "drive", "externalDrive"]);
});

test("the bar over a folder of the home knows which one it lies in", async () => {
  assert.deepEqual(["~/Music", "~/Music/Demos/One", "~/Musical", "~", "/etc", undefined].map(homeFolderOf), ["music", "music", null, null, null, null]);
  const { readFileSync } = await import("node:fs");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const homes = folderAt("~").filter((item) => /Folder$/.test(fileArtName({ ...item, count: item.count ?? 1, path: `~/${item.name}` })) && homeFolderOf(`~/${item.name}`)).map(({ name }) => name.toLowerCase());
  assert.ok(homes.length >= 8);
  for (const home of homes) assert.ok(css.includes(`.files-main[data-home="${home}"] {`), home);
});

test("the trash can be emptied, wherever one looks at it, and comes back with a reset", () => {
  const before = folderAt(TRASH);
  assert.ok(before.length > 1);
  setTrashEmptied(true);
  assert.deepEqual(folderAt(TRASH), []);
  assert.deepEqual(folderAt("~/.local/share/Trash/info"), [], "what is known about the files goes too");
  assert.deepEqual(folderAt(joinPath(homePath(), ".local/share/Trash/files")), []);
  assert.ok(folderAt("~/Documents").length);
  setTrashEmptied(false);
  assert.deepEqual(folderAt(TRASH), before);
  assert.ok(isTrash(TRASH) && isTrash(`${TRASH}/`) && !isTrash("~/.local/share/Trash") && !isTrash(null));
});

test("what is written and pictures can be printed, and it is known on how many pages", () => {
  const file = (name) => FILES.find((one) => one.name === name);
  assert.ok(canPrint(file("brief.md")) && canPrint(file("layout.tsx")) && canPrint(file("sketch.webp")));
  assert.ok(!canPrint(file("Desktop study")) && !canPrint({ icon: "music" }) && !canPrint({ icon: "code", kind: "Device" }) && !canPrint({ icon: "note", app: "mail" }));
  assert.equal(pagesIn(file("sketch.webp")), 1);
  assert.equal(pagesIn(file("layout.tsx")), 6);
  assert.equal(pagesIn({ icon: "note", text: "a\n".repeat(49) }), 2);
  assert.equal(pagesIn({ icon: "note", text: "" }), 1);
  assert.equal(pagesIn({ icon: "note", meta: "0 B" }), 1);
});
