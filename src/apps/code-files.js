// The files that are open in Orbit Code, and their colours.
import { escapeText } from "../ui/text.js";

export const CODE_FILES = [
  {
    name: "desktop.js",
    code: `const shelf = createShelf({
  side: "left",
  tilt: 26,
  items: ["files", "brief"],
});

function focus(win) {
  win.material = "refracting";
  return shelf.raise(win);
}

workspace.on("switch", flipPage);`,
  },
  {
    name: "shelf.css",
    code: `.shelf {
  perspective: 1200px;
  gap: 18px;
}

.shelf-card {
  transform: rotateY(26deg);
  transition: transform 0.6s ease-out;
}

.shelf-card:hover {
  transform: none;
}`,
  },
  {
    name: "workspaces.js",
    code: `import { createWorkspace } from "../state.js";

const names = ["Design", "Writing", "Quiet"];

export const workspaces = names.map((name) => {
  return createWorkspace({ name });
});

export function next(index, step = 1) {
  const count = workspaces.length;
  return (index + step + count) % count;
}`,
  },
];

const PARTS = /("[^"]*")|\b(const|function|return|import|export|from)\b|([.#:]?[a-z][\w-]*)(?=\(| \{|:hover)|(-?\b\d+(?:\.\d+)?(?:px|deg|s)?\b)/gi;

export function highlightCode(line) {
  let html = "";
  let done = 0;
  for (const match of line.matchAll(PARTS)) {
    const kind = ["str", "kw", "fn", "num"][match.slice(1).findIndex(Boolean)];
    html += `${escapeText(line.slice(done, match.index))}<b class="${kind}">${escapeText(match[0])}</b>`;
    done = match.index + match[0].length;
  }
  return html + escapeText(line.slice(done));
}
