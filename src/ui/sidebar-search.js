// The list at the side of a window, and the search on top of it. While something
// is searched for, the entries whose name has all the words come first, and below
// them what was found on the pages, page by page.
import { searchField } from "./components.js";
import { t } from "../i18n.js";
import { escapeText } from "./text.js";

export const sidebarSearch = () => searchField({ label: t("Search"), className: "sidebar-search", attrs: { "data-sidebar-search": true } });

const heading = (label, className = "") => `<div class="sidebar-label ${className}">${escapeText(label)}</div>`;

// Every sidebar is made here. The search is on top; `groups` are [heading, rows as
// markup]. One group alone gets no heading: the title of the window says it
// already; a group without a name has none either. `foot` is markup that stays at the end. Only the list between them scrolls.
export function sidebar({ label, className, groups, search = true, foot = "" }) {
  return `<aside class="${className}" aria-label="${escapeText(label)}">
      ${search ? sidebarSearch() : ""}
      <div class="sidebar-list">${groups.map(([name, rows]) => `${groups.length > 1 && name ? heading(name) : ""}${rows.join("")}`).join("")}</div>
      ${foot}
    </aside>`;
}

// Entries in the order of their `group`, as the groups of a sidebar
export function grouped(entries, row) {
  const groups = new Map();
  for (const entry of entries) groups.set(entry.group, [...(groups.get(entry.group) || []), row(entry)]);
  return [...groups].map(([name, rows]) => [name ? t(name) : "", rows]);
}

const plain = (text) => text.normalize("NFKC").toLowerCase();
export const wordsOf = (query) => plain(query).split(/\s+/).filter(Boolean);
export const hasWords = (text, words) => words.every((word) => plain(text).includes(word));

// Things on a page that a search can lead to, and running text, which counts only
// where it is not part of such a thing
const THINGS = ".setting-row, .help-card, .help-keys dl > div, figure, .file-item, .mail-row, .music-track, .monitor-row, .gallery-grid button";
const TEXTS = "li, .note-callout, .sheet-heading, h2, h3, p";
// The player is the same on every page, and what lies in a further pane is on the page too.
const ELSEWHERE = "aside, .music-now";

// The parts of a page with all the words, in the order of the page
export function foundParts(page, words) {
  if (!words.length) return [];
  const found = [...page.querySelectorAll(`${THINGS}, ${TEXTS}`)].filter((part) => !part.closest(ELSEWHERE) && hasWords(part.textContent, words));
  return found.filter((part) => !found.some((other) => other !== part && other.contains(part)));
}

// What a part is called in the list
export function partName(part) {
  const name = part.matches(THINGS) ? part.querySelector("strong, dt, h3, .file-name, button > span") || part.querySelector("figcaption")?.firstChild : null;
  return (name || part).textContent.trim().replace(/\s+/g, " ");
}

// The list below the entries: `pages` are { id, label, hits }, the hits { name,
// place } with their place in foundParts. A page with many finds shows the first and leads to the rest.
const MOST = 6;
export function hitsMarkup(pages) {
  return pages.map(({ id, label, hits }) => {
    const row = ({ name, place }, className = "") => `<button class="sidebar-row sidebar-hit ${className}" type="button" data-sidebar-hit="${escapeText(id)}" data-hit-place="${place}" title="${escapeText(name)}"><span>${escapeText(name)}</span></button>`;
    const shown = hits.slice(0, MOST).map((hit) => row(hit));
    if (hits.length > MOST) shown.push(row({ name: t("{count} more", { count: hits.length - MOST }), place: hits[MOST].place }, "is-more"));
    return `<div role="group" aria-label="${escapeText(label)}">${heading(label)}${shown.join("")}</div>`;
  }).join("");
}

// `pageOf(id)` gives the page of an entry as a document fragment.
export function filterSidebar(aside, query, pageOf) {
  const words = wordsOf(query);
  const rows = [...aside.querySelectorAll("[data-sidebar-entry]")];
  const nameOf = (row) => (row.querySelector("strong, span") || row).textContent.trim();
  aside.querySelectorAll(".sidebar-hits, .sidebar-empty, .sidebar-label.is-entries").forEach((part) => part.remove());
  for (const row of rows) row.hidden = !hasWords(row.textContent, words);
  // The headings of the groups make way for those of the search.
  for (const label of aside.querySelectorAll(".sidebar-label")) label.hidden = words.length > 0;
  for (const form of aside.querySelectorAll(".tag-form")) form.hidden = words.length > 0;
  if (!words.length) return;
  const pages = rows.map((row) => {
    const label = nameOf(row);
    // The title of a page that is called like its entry would be there twice.
    const hits = foundParts(pageOf(row.dataset.sidebarEntry), words).map((part, place) => ({ name: partName(part), place })).filter(({ name }) => name && name !== label);
    return { id: row.dataset.sidebarEntry, label, hits };
  }).filter(({ hits }) => hits.length);
  if (rows.some((row) => !row.hidden)) rows[0].insertAdjacentHTML("beforebegin", heading(t("Sidebar"), "is-entries"));
  else if (!pages.length) rows.at(-1).insertAdjacentHTML("afterend", `<p class="sidebar-empty" role="status">${escapeText(t("No matches"))}</p>`);
  if (pages.length) rows.at(-1).insertAdjacentHTML("afterend", `<div class="sidebar-hits">${hitsMarkup(pages)}</div>`);
}

// Marks what was looked for on the page that is shown, and goes to the part at
// `place`, or to the first.
export function markFound(content, query, place = null) {
  content.querySelectorAll(".is-found").forEach((part) => part.classList.remove("is-found", "is-sought"));
  const parts = foundParts(content, wordsOf(query));
  parts.forEach((part) => part.classList.add("is-found"));
  if (place !== null) parts[place]?.classList.add("is-sought");
  parts[place ?? 0]?.scrollIntoView({ block: place === null ? "nearest" : "center" });
}
