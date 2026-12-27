// Messages, the chat of the system: its conversations without the DOM, and its page
// as markup. What the others answer is written down here.
import { pushButton, sidebarButton, textField } from "../ui/components.js";
import { t } from "../i18n.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";

export const THREADS = [
  { id: "mina", name: "Mina Park", color: "#d62f68", unread: 1, messages: [
    { text: "Did you see the first pictures of the meadow?", time: "11:52" },
    { own: true, text: "Yes! The grass moves like the real thing.", time: "11:55" },
    { text: "The new shelf looks great. Lunch at one?", time: "12:04" },
  ], answers: ["Great, see you there!", "I will bring the sketches.", "Ha, exactly what I thought."] },
  { id: "jon", name: "Jon Bell", color: "#ee5a2a", messages: [
    { text: "The dock rises out of the pill now.", time: "10:18" },
    { own: true, text: "Looks right. Leave it like that.", time: "10:21" },
  ], answers: ["Will do.", "Let me check and come back to you.", "Done, it is on the test build."] },
  { id: "ada", name: "Ada Lovelace", color: "#4a66d8", messages: [
    { text: "I counted the steps of the machine again.", time: "9:03" },
    { own: true, text: "And?", time: "9:04" },
    { text: "Twenty-five, as in my notes.", time: "9:06" },
  ], answers: ["It can do whatever we know how to order it to perform.", "I shall write it down.", "Let us calculate."] },
];

export const threadOf = (threads, id) => threads.find((thread) => thread.id === id) || threads[0];
const changed = (threads, id, change) => threads.map((thread) => (thread.id === id ? { ...thread, ...change(thread) } : thread));
export const addMessage = (threads, id, message, { unread = false } = {}) => changed(threads, id, (thread) => ({ messages: [...thread.messages, message], unread: unread ? (thread.unread || 0) + 1 : thread.unread }));
export const readThread = (threads, id) => changed(threads, id, () => ({ unread: 0 }));
// One answer after the other, from the first again after the last
export function nextAnswer({ answers, messages }) {
  const sent = messages.filter(({ own }) => own).length;
  return answers[Math.max(0, sent - 2) % answers.length];
}
export const clockTime = (date) => `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;

export const personMark = ({ name, color }) => `<span class="person-mark" style="--person:${color}" aria-hidden="true">${escapeText(name.slice(0, 1))}</span>`;
export const unreadMark = ({ unread }) => (unread ? `<b aria-label="${escapeText(t("{count} unread", { count: unread }))}">${unread}</b>` : "");

// What others wrote is part of the mockup and is translated, one's own words are not.
export function messageRows({ messages, typing }) {
  const rows = messages.map(({ own, text, time }, index) => {
    const last = Boolean(messages[index + 1]?.own) !== Boolean(own) || index === messages.length - 1;
    return `<li class="message${own ? " is-own" : ""}${last ? " is-last" : ""}"><p>${escapeText(own && !THREADS.some((thread) => thread.messages.some((known) => known.text === text)) ? text : t(text))}</p>${last ? `<time>${escapeText(time)}</time>` : ""}</li>`;
  });
  return `${rows.join("")}${typing ? `<li class="message is-typing" aria-label="${escapeText(t("Writing…"))}"><p><i></i><i></i><i></i></p></li>` : ""}`;
}

export function messagesMarkup(threads, current) {
  const label = t("Message to {name}", { name: t(current.name) });
  return `<div class="content content-mail content-messages">
    ${sidebar({ label: t("Conversations"), className: "mail-sidebar", groups: [["", threads.map((thread) => sidebarButton("sidebar-row", thread.id, thread === current, `${personMark(thread)}<span>${escapeText(t(thread.name))}</span>${unreadMark(thread)}`))]] })}
    <div class="mail-list message-page">
      <div class="mail-list-head"><strong>${escapeText(t(current.name))}</strong></div>
      <ol class="message-list" data-thread="${escapeText(current.id)}">${messageRows(current)}</ol>
      <form class="message-composer" data-message-form="${escapeText(current.id)}">${textField({ label, attrs: { name: "text", maxlength: 300, placeholder: label } })}${pushButton({ label: t("Send"), tone: "main", attrs: { "data-send-form": true } })}</form>
    </div>
  </div>`;
}
