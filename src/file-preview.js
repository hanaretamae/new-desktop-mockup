// What the Files app shows in its preview: the text of a note, code, a
// picture, or what is known about a folder.
import { escapeText } from "./text.js";
import { t } from "./i18n.js";
import { fileArtwork } from "./icons.js";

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

// Pictures are drawn, 160 × 100.
export const FILE_PICTURES = {
  "sketch.webp": `<path fill="#fbf7ee" d="M0 0h160v100H0z"/><g fill="none" stroke="#4a5568" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M46 20h68v58H46zM46 28h68M14 34l22-5v20l-22-4zM14 56l22 3v18l-22-5zM146 34l-22-5v20l22-4zM146 56l-22 3v18l22-5z"/><path stroke="#9aa6b8" d="M54 38h34M54 44h46M54 50h40M54 60h20v10H54zM80 60h26v10H80z"/><path stroke="#e2703a" d="M22 88c8 5 22 4 30-3m0 0-5 0m5 0-1 5M68 88h40"/></g>`,
  "rim-light.png": `<defs><linearGradient id="fpRimA" x2="1" y2="1"><stop stop-color="#16204a"/><stop offset="1" stop-color="#4a2f78"/></linearGradient><linearGradient id="fpRimB" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#8fe3ff" stop-opacity=".3"/><stop offset="1" stop-color="#ff9ed6"/></linearGradient></defs><path fill="url(#fpRimA)" d="M0 0h160v100H0z"/><circle cx="52" cy="66" r="26" fill="#3aa8f0" opacity=".75"/><circle cx="112" cy="34" r="19" fill="#ff8fc6" opacity=".7"/><rect x="40" y="24" width="80" height="52" rx="14" fill="#fff" fill-opacity=".16" stroke="url(#fpRimB)" stroke-width="2"/><path d="M52 32h34" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`,
  "easing-curves.svg": `<path fill="#f6f9fd" d="M0 0h160v100H0z"/><path d="M24 14v70h112M24 60.5h112M24 37h112M61 14v70M98 14v70" stroke="#d3dde9" fill="none"/><g fill="none" stroke-width="2.6" stroke-linecap="round"><path stroke="#3b7be0" d="M24 84C38 20 60 16 136 16"/><path stroke="#ef7868" d="M24 84C70 84 90 16 136 16"/><path stroke="#46b98a" d="M24 84 136 16"/></g><g fill="#fff" stroke="#4a5568" stroke-width="1.4"><circle cx="24" cy="84" r="3"/><circle cx="136" cy="16" r="3"/></g>`,
};

function noteMarkup(lines) {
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

export function filePreviewMarkup(file) {
  if (FILE_TEXTS[file.name]) return `<div class="preview-note">${noteMarkup(FILE_TEXTS[file.name])}</div>`;
  if (FILE_CODE[file.name]) return `<pre class="preview-code"><code>${codeMarkup(FILE_CODE[file.name])}</code></pre>`;
  if (FILE_PICTURES[file.name]) return `<svg class="preview-picture" viewBox="0 0 160 100" role="img" aria-label="${escapeText(file.name)}">${FILE_PICTURES[file.name]}</svg>`;
  return `<div class="preview-folder">${fileArtwork(file.count ? "folder" : file.icon)}<p>${escapeText(file.count ? t("{count} items", { count: file.count }) : "")}</p></div>`;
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
