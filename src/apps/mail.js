// Mail: the mailboxes, the list of one of them and the message that is read beside it. What was
// answered or put away lasts until the page is loaded again.
import { MAILBOXES } from "../data.js";
import { backButton, pushButton, sidebarButton, toolButton } from "../ui/components.js";
import { emptyState, textArea } from "../ui/form-parts.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";
import { svgIcon } from "../design/icons.js";

export const mailDefaults = () => MAILBOXES.map((box) => ({ ...box, messages: box.messages.map((message, index) => ({ ...message, id: `${box.id}-${index}`, unread: box.id === "inbox" && index === 1 })) }));
const boxOf = (boxes, id) => boxes.find((box) => box.messages.some((message) => message.id === id))?.id;
const changed = (boxes, change) => boxes.map((box) => ({ ...box, messages: change(box) }));
export const readMail = (boxes, id) => changed(boxes, ({ messages }) => messages.map((message) => (message.id === id ? { ...message, unread: false } : message)));

// Into another mailbox, at its top
export function moveMail(boxes, id, to) {
  const message = boxes.flatMap(({ messages }) => messages).find((entry) => entry.id === id);
  if (!message || boxOf(boxes, id) === to) return boxes;
  return changed(boxes, ({ id: box, messages }) => (box === to ? [message, ...messages] : messages.filter((entry) => entry.id !== id)));
}
export function answerMail(boxes, id, text) {
  const words = text.trim();
  const message = boxes.flatMap(({ messages }) => messages).find((entry) => entry.id === id);
  if (!message || !words) return boxes;
  const sent = boxes.find((box) => box.id === "sent").messages;
  const answer = { ...message, id: `sent-${sent.length}-${id}`, subject: `Re: ${message.subject.replace(/^Re: /, "")}`, preview: words.split("\n")[0], body: words.split(/\n+/), time: "Now", unread: false };
  return changed(boxes, ({ id: box, messages }) => (box === "sent" ? [answer, ...messages] : messages));
}
// "Re: Weekly mix" is translated without its sign.
const subjectText = (subject) => (subject.startsWith("Re: ") && t(subject) === subject ? `Re: ${t(subject.slice(4))}` : t(subject));

const act = (own, value) => ({ "data-own": own, ...(value !== undefined && { "data-value": value }) });
const face = ({ name, color }) => `<span class="mail-avatar" style="--avatar:${color}" aria-hidden="true">${escapeText([...name][0])}</span>`;

export function mailMarkup(boxes, box, message, { reading = false, answering = false, draft = "" } = {}) {
  const rows = box.messages.map((entry) => `<button class="mail-row ${entry.id === message?.id ? "is-active" : ""} ${entry.unread ? "is-unread" : ""}" type="button" data-own="read" data-value="${escapeText(entry.id)}" ${entry.id === message?.id ? 'aria-current="true"' : ""}>${face(entry)}<span class="mail-text"><strong>${escapeText(t(entry.name))}</strong><b>${escapeText(subjectText(entry.subject))}</b><span>${escapeText(t(entry.preview))}</span></span><time>${escapeText(t(entry.time))}</time></button>`).join("");
  const page = message ? `<div class="mail-tools">${backButton({ label: t("Back to the list"), className: "mail-back", attrs: act("back") })}<span></span>${toolButton({ icon: "open", label: t("Reply"), active: answering, attrs: act("answer") })}${box.id === "archive" ? toolButton({ icon: "mail", label: t("Move to the inbox"), attrs: act("move", "inbox") }) : toolButton({ icon: "archive", label: t("Archive"), attrs: act("move", "archive") })}</div>
    <article class="mail-page"><h2>${escapeText(subjectText(message.subject))}</h2>
      <header>${face(message)}<span><strong>${escapeText(t(message.name))}</strong><small>${escapeText(t(box.id === "sent" || box.id === "drafts" ? "To {name}" : "To me", { name: t(message.name) }))}</small></span><time>${escapeText(t(message.time))}</time></header>
      ${(message.body ?? [message.preview]).map((line) => `<p>${escapeText(t(line))}</p>`).join("")}
      ${answering ? `<div class="app-sheet mail-answer">${textArea({ label: t("Answer to {name}", { name: t(message.name) }), value: draft, rows: 4, attrs: { "data-own-input": "draft", placeholder: t("Answer to {name}", { name: t(message.name) }) } })}<div>${pushButton({ label: t("Discard"), attrs: act("discard") })}${pushButton({ label: t("Send"), tone: "main", attrs: act("send") })}</div></div>` : `<div class="page-actions">${pushButton({ label: t("Reply"), attrs: act("answer") })}</div>`}
    </article>` : emptyState({ icon: "mail", title: t("Nothing here"), text: t("Messages of this mailbox are shown here.") });
  const unread = (entry) => entry.messages.filter((one) => one.unread).length;
  return `<div class="content content-mail ${reading ? "is-reading" : ""}">
    ${sidebar({ label: t("Mailboxes"), className: "mail-sidebar", groups: [["", boxes.map((entry) => sidebarButton("sidebar-row", entry.id, entry.id === box.id, `${svgIcon(entry.icon)}<span>${escapeText(t(entry.label))}</span>${unread(entry) ? `<b>${unread(entry)}</b>` : ""}`))]] })}
    <div class="mail-main"><div class="mail-list">
      <div class="mail-list-head"><strong>${escapeText(t(box.label))}</strong><span>${escapeText(t("{count} messages", { count: box.messages.length }))}</span></div>
      <div class="app-sheet">${rows}</div>
    </div><div class="mail-reader">${page}</div></div>
  </div>`;
}

export function createMail(desk) {
  let boxes = mailDefaults();
  const views = new Map(); // by window: { chosen, reading, answering, draft }
  const of = (win) => views.get(win.id) ?? views.set(win.id, {}).get(win.id);
  const now = (win) => {
    const view = of(win);
    const box = desk.entry(win, boxes);
    return { view, box, message: box.messages.find(({ id }) => id === view.chosen) ?? box.messages[0] };
  };
  const redrawAll = () => { for (const [win] of desk.windows("mail")) desk.redraw(win); };
  return {
    render(win) {
      const { view, box, message } = now(win);
      return mailMarkup(boxes, box, message, view);
    },
    shown: (win) => desk.entry(win, boxes).label,
    act(name, value, win) {
      const { view, message } = now(win);
      if (name === "read") {
        if (value !== message?.id) Object.assign(view, { answering: false, draft: "" });
        Object.assign(view, { chosen: value, reading: true });
        boxes = readMail(boxes, value);
      } else if (name === "back") view.reading = false;
      else if (name === "answer") view.answering = !view.answering;
      else if (name === "discard") Object.assign(view, { answering: false, draft: "" });
      else if (name === "move") {
        boxes = moveMail(boxes, message.id, value);
        Object.assign(view, { chosen: undefined, reading: false, answering: false, draft: "" });
        desk.toast(t(value === "archive" ? "Archived" : "Moved to the inbox"));
      } else if (name === "send") {
        if (!view.draft?.trim()) return;
        boxes = answerMail(boxes, message.id, view.draft);
        Object.assign(view, { answering: false, draft: "" });
        desk.toast(t("Sent"));
      }
      redrawAll();
      if (name === "answer") desk.root(win)?.querySelector(".mail-answer textarea")?.focus({ preventScroll: true });
    },
    input(name, value, win) {
      of(win).draft = value;
    },
    reset() {
      boxes = mailDefaults();
      views.clear();
      redrawAll();
    },
  };
}
