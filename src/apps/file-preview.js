// What the Files app shows in its preview: the text of a note, code, a
// picture, or what is known about a folder.
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";
import { FILE_PICTURES, fileIcon } from "./file-art.js";
import { appIcon, usageBar } from "../ui/components.js";
import { freeSpace, isFolderItem } from "./folders.js";

export const FILE_TEXTS = {
  "brief.md": ["# Desktop study", "A room with a shelf, not a flat grid of icons.", "## What it has to do", "- Keep what you put aside in sight.", "- Let windows place themselves.", "- Stay quiet until it is needed."],
  "tilt-notes.md": ["# Tilt notes", "Cards lean toward the center and face you when you reach for them.", "- 26° at rest, 0° under the pointer.", "- The shadow follows the tilt."],
};

export const FILE_CODE = {
  "layout.tsx": `export function Shelf({ side, groups }: ShelfProps) {
  const tilt = side === "left" ? 26 : -26;

  return (
    <aside className="shelf" style={{ "--tilt": \`\${tilt}deg\` }}>
      {groups.map((group) => (
        <Group key={group.id} items={group.items} />
      ))}
    </aside>
  );
}`,
};

export function noteMarkup(lines) {
  return lines
    .map((line) => {
      const [, mark = "", text] = line.match(/^(#{1,2} |- )?(.*)$/);
      const tag = { "# ": "h2", "## ": "h3", "- ": "li" }[mark] || "p";
      return `<${tag}>${escapeText(t(text))}</${tag}>`;
    })
    .join("");
}

function codeMarkup(code) {
  return escapeText(code)
    .split("\n")
    .map((line) => `<span>${line.replace(/\b(export|function|const|return)\b/g, '<b>$1</b>') || " "}</span>`)
    .join("");
}

export const driveSpace = (drive) => t("{free} GB free of {size} GB", { free: freeSpace(drive), size: drive.size });
export const driveUsage = (drive) => `${usageBar({ label: driveSpace(drive), used: drive.used, size: drive.size })}<small>${escapeText(driveSpace(drive))}</small>`;

export function filePreviewMarkup(file) {
  if (file.drive) return `<div class="preview-folder">${fileIcon(file)}<div class="drive-space">${driveUsage(file.drive)}</div></div>`;
  if (file.picture) return `<svg class="preview-picture" viewBox="0 0 160 100" role="img" aria-label="${escapeText(file.name)}">${file.picture}</svg>`;
  if (file.art) return `<div class="preview-folder">${appIcon(file.art)}</div>`;
  if (file.text !== undefined) return `<pre class="preview-code"><code>${codeMarkup(file.text.replace(/\n$/, ""))}</code></pre>`;
  if (FILE_TEXTS[file.name]) return `<div class="preview-note">${noteMarkup(FILE_TEXTS[file.name])}</div>`;
  if (FILE_CODE[file.name]) return `<pre class="preview-code"><code>${codeMarkup(FILE_CODE[file.name])}</code></pre>`;
  if (FILE_PICTURES[file.name]) return `<svg class="preview-picture" viewBox="0 0 160 100" role="img" aria-label="${escapeText(file.name)}">${FILE_PICTURES[file.name]}</svg>`;
  return `<div class="preview-folder">${file.app ? appIcon(file.app) : fileIcon(file)}<p>${escapeText(isFolderItem(file) ? t("{count} items", { count: file.count }) : "")}</p></div>`;
}

// Where the small preview goes: beside the pointer, or on its other side
// where there is no room, and always within the area it belongs to.
export function previewPlace(point, card, area, gap = 14, edge = 8) {
  const place = (at, size, room) => {
    const after = at + gap;
    const wanted = after + size <= room - edge ? after : at - gap - size;
    return Math.max(edge, Math.min(room - size - edge, wanted));
  };
  return { left: place(point.x, card.width, area.width), top: place(point.y, card.height, area.height) };
}

// The place of the item an arrow key leads to in a grid of `columns`.
export function stepFile(index, key, count, columns) {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[key];
  if (!step || !count) return index;
  if (index < 0) return 0;
  const next = index + step;
  return next < 0 || next >= count ? index : next;
}
