// Dialogs that a window opens over itself: a question, choosing a file, sharing and printing. The window behind rests
// until it is answered, all others go on. Each gives back a promise of the answer, or null where it was called off.
import { appIcon, attributes, breadcrumbs, pushButton, segment, selectButton, textField } from "./components.js";
import { checkField } from "./part-moves.js";
import { checkBox, dataTable, emptyState, formField, numberField, pageNotice, radioGroup } from "./form-parts.js";
import { t } from "../i18n.js";
import { svgIcon } from "../design/icons.js";
import { escapeText } from "./text.js";

let count = 0;

// `actions`: { id, label, tone, disabled }, the main one last. `body` is markup.
export function dialogCard({ icon, tone = "", title, text, body = "", actions, wide = false }) {
  const id = `dialog-${(count += 1)}`;
  return `<section class="dialog-card${wide ? " is-wide" : ""}${tone ? ` is-${tone}` : ""}" role="${body ? "dialog" : "alertdialog"}" aria-modal="true" aria-labelledby="${id}-title"${attributes({ "aria-describedby": text ? `${id}-text` : null })}>
    <header class="dialog-head"><h2 id="${id}-title">${escapeText(title)}</h2></header>
    ${text || icon ? `<div class="dialog-words">${icon ? `<span class="dialog-sign">${svgIcon(icon)}</span>` : ""}<p id="${id}-text">${escapeText(text || "")}</p></div>` : ""}
    ${body ? `<div class="dialog-body">${body}</div>` : ""}
    <footer class="dialog-actions">${actions.map((action) => pushButton({ label: action.label, tone: action.tone, attrs: { "data-answer": action.id, disabled: Boolean(action.disabled) } })).join("")}</footer>
  </section>`;
}

const REACHED = 'button:not(:disabled, [tabindex="-1"]), input:not(:disabled), textarea, [tabindex="0"]';

// Puts a card over `over`, a window. `read(answer, layer)` makes the result of an answer; where it gives undefined, the
// dialog stays. `started(layer, answer)` may listen to what is in it.
export function showDialog(over, card, { read = (answer) => answer, started } = {}) {
  over.querySelector(":scope > .window-dialog")?.dispatchEvent(new CustomEvent("dialogend"));
  const before = document.activeElement;
  const layer = document.createElement("div");
  layer.className = "window-dialog";
  layer.innerHTML = dialogCard(card);
  const behind = [...over.children].filter((child) => child.matches(".window-body, .window-menubar"));
  return new Promise((resolve) => {
    const end = (result) => {
      layer.remove();
      for (const part of behind) part.inert = false;
      if (before?.isConnected) before.focus({ preventScroll: true });
      resolve(result);
    };
    const answer = (id) => {
      const result = id === "cancel" ? null : read(id, layer);
      if (result !== undefined) end(result);
    };
    layer.addEventListener("dialogend", () => end(null));
    layer.addEventListener("click", (event) => {
      const button = event.target.closest("[data-answer]");
      if (button) answer(button.dataset.answer);
    });
    layer.addEventListener("keydown", (event) => {
      // A menu within the dialog closes first.
      if (event.defaultPrevented || layer.querySelector(":popover-open")) return;
      if (event.key === "Escape") answer("cancel");
      else if (event.key === "Enter" && event.target.matches("input:not([type=checkbox], [type=radio]), tr") && !event.isComposing) layer.querySelector(".dialog-actions .push-button:last-child:not(:disabled)")?.click();
      else if (event.key === "Tab") {
        const all = [...layer.querySelectorAll(REACHED)].filter((element) => element.checkVisibility());
        const at = all.indexOf(document.activeElement);
        const next = event.shiftKey ? (at <= 0 ? all.at(-1) : null) : at === all.length - 1 ? all[0] : null;
        if (!next) return;
        next.focus();
      } else return;
      event.preventDefault();
      event.stopPropagation();
    });
    over.append(layer);
    for (const part of behind) part.inert = true;
    started?.(layer, answer);
    (layer.querySelector("[data-first]") || layer.querySelector(`.dialog-actions .push-button:${card.tone === "danger" ? "first" : "last"}-child`)).focus({ preventScroll: true });
  });
}

const cancel = () => ({ id: "cancel", label: t("Cancel") });

// A question before something is done. `action` names what the button does; where that cannot be undone (`tone`
// "danger"), Cancel has the focus. `other` is a second way on.
export const confirmFirst = (over, { action, other, tone, ...card }) => showDialog(over, { ...card, tone, actions: [cancel(), ...(other ? [{ id: "other", label: other }] : []), { id: "main", label: action, tone: tone || "main" }] }, { read: (answer) => (answer === "main" ? action : other) });

// ---------- Choosing a file ----------

const isFolder = (file) => file.count !== undefined;

// The steps from a place to a folder within it
export function wayTo(places, folder) {
  const place = places.filter(({ path }) => folder === path || folder.startsWith(`${path}/`)).sort((a, b) => b.path.length - a.path.length)[0];
  const from = place?.path ?? "";
  const names = folder.slice(from.length).split("/").filter(Boolean);
  return [...(place ? [{ label: place.label, path: from }] : []), ...names.map((name, index) => ({ label: name, path: [from, ...names.slice(0, index + 1)].filter(Boolean).join("/") }))];
}

// `places`: { label, icon, path }, `list(folder)` gives its files, `icon(file)` the picture of one. With `save` a name
// is asked for, `name` to begin with. The answer is a path.
export function chooseFile(over, { places, list, icon, folder, save = false, name = "" }) {
  let at = folder;
  let chosen = null;
  const files = () => list(at).toSorted((a, b) => isFolder(b) - isFolder(a));
  const inside = () => {
    const all = files();
    return `<div class="chooser-top">${breadcrumbs({ label: t("Folder"), steps: wayTo(places, at).map(({ label, path }) => ({ label, attrs: { "data-chooser-folder": path } })) })}</div>
      ${all.length ? dataTable({ label: t("Files"), picks: true, columns: [{ id: "name", label: t("Name") }, { id: "kind", label: t("Kind") }, { id: "modified", label: t("Modified") }], rows: all.map((file) => ({ cells: { name: { text: file.name, icon: `<span class="chooser-icon">${icon(file)}</span>` }, kind: t(file.kind), modified: t(file.modified) }, attrs: { "data-chooser-file": file.name } })) }) : emptyState({ icon: "folder", title: t("This folder is empty"), text: save ? t("What you save will be the first thing in it.") : t("Choose another place at the left.") })}`;
  };
  const rail = () => places.map((place) => `<button class="chooser-place${place.path === at ? " is-active" : ""}" type="button"${attributes({ "data-chooser-folder": place.path, "aria-current": place.path === at ? "true" : null })}>${svgIcon(place.icon)}<span>${escapeText(place.label)}</span></button>`).join("");
  const nameField = save ? formField({ id: "chooser-name", label: t("Save as"), check: "name", error: t("A name cannot be empty or have a slash in it."), field: (attrs) => textField({ label: t("Save as"), attrs: { ...attrs, value: name, maxlength: 120, "data-first": true } }) }) : "";
  const body = `${nameField}<div class="chooser"><nav class="chooser-places" aria-label="${escapeText(t("Places to look in"))}"></nav><div class="chooser-files"></div></div><div class="chooser-note"></div>`;
  return showDialog(over, { title: save ? t("Save a file") : t("Choose a file"), body, wide: true, actions: [cancel(), { id: "main", label: save ? t("Save") : t("Choose"), tone: "main" }] }, {
    read: (answer, layer) => {
      if (!save) return chosen && !isFolder(chosen) ? `${at}/${chosen.name}` : undefined;
      const field = layer.querySelector(".form-field");
      if (!checkField(field)) return field.querySelector("input").focus();
      return `${at}/${field.querySelector("input").value.trim()}`;
    },
    started: (layer, answer) => {
      const main = layer.querySelector(".dialog-actions .push-button:last-child");
      const input = layer.querySelector("#chooser-name");
      const tell = () => {
        // What is there already is named before it is written over.
        const there = save && files().some((file) => file.name === input.value.trim());
        layer.querySelector(".chooser-note").innerHTML = there ? pageNotice({ tone: "warn", title: t("There is a “{name}” already", { name: input.value.trim() }), text: t("Saving replaces it.") }) : "";
        main.textContent = there ? t("Replace") : save ? t("Save") : t("Choose");
        main.disabled = !save && (!chosen || isFolder(chosen));
      };
      const show = (to) => {
        at = to;
        chosen = null;
        layer.querySelector(".chooser-places").innerHTML = rail();
        layer.querySelector(".chooser-files").innerHTML = inside();
        tell();
      };
      const fileOf = (row) => files().find((file) => file.name === row.dataset.chooserFile);
      const enter = (row) => {
        const file = fileOf(row);
        if (isFolder(file)) show(`${at}/${file.name}`);
        else answer("main");
      };
      layer.addEventListener("click", ({ target }) => {
        const step = target.closest("[data-chooser-folder]");
        if (step) show(step.dataset.chooserFolder);
      });
      layer.addEventListener("change", ({ target }) => {
        if (!target.matches("[data-chooser-file]")) return;
        chosen = fileOf(target);
        if (save && !isFolder(chosen)) input.value = chosen.name;
        tell();
      });
      layer.addEventListener("input", ({ target }) => { if (target === input) tell(); });
      layer.addEventListener("dblclick", ({ target }) => { const row = target.closest("[data-chooser-file]"); if (row) enter(row); });
      layer.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" || !event.target.matches("[data-chooser-file]")) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        enter(event.target);
        layer.querySelector("[data-chooser-file]")?.focus();
      }, true);
      show(at);
      if (!save) layer.querySelector("[data-chooser-file]")?.setAttribute("data-first", "");
      input?.setSelectionRange(0, input.value.includes(".") ? input.value.lastIndexOf(".") : input.value.length);
    },
  });
}

// ---------- Sharing ----------

const WAYS = [["link", "Copy the link", () => svgIcon("link")], ["mail", "Mail", () => appIcon("mail")], ["messages", "Messages", () => appIcon("messages")], ["files", "A folder", () => svgIcon("folder")]];

// `people`: { id, name, picture }; `picture` and `icon` are markup. `ways` are those of WAYS that are offered, `rights`
// asks what others may do with it. The answer is { kind, id, name }: "person" or "way", and which.
export function shareThing(over, { name, note, icon, people, ways = WAYS.map(([id]) => id), rights = true }) {
  const way = (kind, id, label, picture) => `<button class="share-way" type="button" data-answer="${kind}:${escapeText(id)}"><i class="is-${kind}">${picture}</i><span>${escapeText(label)}</span></button>`;
  const body = `<div class="share-what"><i>${icon}</i><span><strong>${escapeText(name)}</strong><small>${escapeText(note)}</small></span></div>
    <div class="share-ways" role="group" aria-label="${escapeText(t("People"))}">${people.map((one) => way("person", one.id, one.name, one.picture)).join("")}</div>
    <div class="share-ways" role="group" aria-label="${escapeText(t("Ways"))}">${WAYS.filter(([id]) => ways.includes(id)).map(([id, label, picture]) => way("way", id, t(label), picture())).join("")}</div>
    ${rights ? `<div class="popup-row"><span>${escapeText(t("Who has the link can"))}</span>${selectButton({ label: t("Who has the link can"), options: [["look", "Look at it"], ["note", "Write notes on it"], ["change", "Change it"]].map(([id, label]) => ({ text: t(label), active: id === "look", attrs: { "data-share-right": id } })) })}</div>` : ""}`;
  return showDialog(over, { title: t("Share"), body, actions: [cancel()] }, {
    read: (answer) => {
      const [kind, id] = answer.split(":");
      return { kind, id, name: kind === "person" ? people.find((one) => one.id === id).name : t(WAYS.find(([way]) => way === id)[1]) };
    },
  });
}

// ---------- Printing ----------

// "1-3, 5" as [1, 2, 3, 5]; null where a page is not there or it says something else
export function pagesOf(text, last) {
  const pages = new Set();
  for (const part of text.split(/[,、]/)) {
    const found = part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!found) return null;
    const [from, to] = [Number(found[1]), Number(found[2] || found[1])];
    if (from < 1 || to > last || from > to) return null;
    for (let page = from; page <= to; page += 1) pages.add(page);
  }
  return [...pages].sort((a, b) => a - b);
}

const PRINTERS = [["studio", "Studio"], ["hallway", "Hallway"], ["pdf", "Save as PDF"]];

// The answer is { printer, name, sheets }, `name` being that of the printer.
export function printPages(over, { name, pages }) {
  const page = '<i class="print-page"><b></b><b></b><b></b><b></b><b></b></i>';
  const row = (label, control) => `<div class="popup-row"><span>${escapeText(label)}</span>${control}</div>`;
  const body = `<div class="print"><div class="print-sample" data-way="tall">${page}<output></output></div><div class="print-options">
      ${row(t("Printer"), selectButton({ label: t("Printer"), options: PRINTERS.map(([id, label], index) => ({ text: t(label), active: !index, attrs: { "data-printer": id } })) }))}
      ${row(t("Copies"), numberField({ label: t("Copies"), value: 1, min: 1, max: 99, attrs: { "data-print-copies": true } }))}
      ${row(t("Pages"), radioGroup({ label: t("Pages"), name: "print-pages", options: [{ text: t("All {count}", { count: pages }), value: "all", active: true }, { text: t("Only these"), value: "some" }] }))}
      ${formField({ id: "print-range", label: t("Which pages"), hint: t("Such as 1-2, 4"), error: t("There are only pages 1 to {count}.", { count: pages }), field: (attrs) => textField({ label: t("Which pages"), attrs: { ...attrs, value: `1-${pages}`, maxlength: 40, disabled: true } }) })}
      ${row(t("Paper"), segment({ label: t("Paper"), options: [["tall", "Upright"], ["wide", "On its side"]].map(([id, label]) => ({ text: t(label), active: id === "tall", attrs: { "data-print-way": id } })) }))}
      ${checkBox({ label: t("In color"), checked: true, attrs: { "data-print-color": true } })}
      ${checkBox({ label: t("On both sides"), note: t("Saves paper"), attrs: { "data-print-both": true } })}
    </div></div>`;
  let sheets = 0;
  return showDialog(over, { title: t("Print “{name}”", { name }), body, wide: true, actions: [cancel(), { id: "main", label: t("Print"), tone: "main" }] }, {
    read: (answer, layer) => {
      const printer = layer.querySelector("[data-printer].is-active").dataset.printer;
      return { printer, name: t(PRINTERS.find(([id]) => id === printer)[1]), sheets };
    },
    started: (layer) => {
      const range = layer.querySelector("#print-range");
      const show = () => {
        const some = layer.querySelector('[name="print-pages"]:checked').value === "some";
        range.disabled = !some;
        const chosen = some ? pagesOf(range.value, pages) : pagesOf(`1-${pages}`, pages);
        range.closest(".form-field").classList.toggle("is-wrong", !chosen);
        range.toggleAttribute("aria-invalid", !chosen);
        const both = layer.querySelector("[data-print-both]").checked;
        const copies = Number(layer.querySelector("[data-print-copies]").getAttribute("aria-valuenow"));
        sheets = chosen ? copies * Math.ceil(chosen.length / (both ? 2 : 1)) : 0;
        layer.querySelector(".print-sample output").textContent = t("{count} sheets", { count: sheets });
        layer.querySelector(".print-sample").classList.toggle("is-gray", !layer.querySelector("[data-print-color]").checked);
        layer.querySelector(".dialog-actions .push-button:last-child").disabled = !chosen;
      };
      layer.addEventListener("change", show);
      layer.addEventListener("input", show);
      layer.addEventListener("click", ({ target }) => {
        const way = target.closest("[data-print-way]");
        if (!way) return;
        for (const other of way.parentElement.children) {
          other.classList.toggle("is-active", other === way);
          other.setAttribute("aria-pressed", String(other === way));
        }
        layer.querySelector(".print-sample").dataset.way = way.dataset.printWay;
      });
      show();
    },
  });
}
