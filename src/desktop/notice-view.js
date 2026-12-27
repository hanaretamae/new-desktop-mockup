// What can be done in a notification itself, and how a group of them looks: the
// same markup for pop-ups, the Notification Center and the Design Gallery.
import { appIcon, attributes, pushButton, textField } from "../ui/components.js";
import { t } from "../i18n.js";
import { svgIcon } from "../design/icons.js";
import { CODE_MS, codeOf } from "./notices.js";
import { escapeText } from "../ui/text.js";

export const noticeIcon = ({ appId, color, icon }) => (appId
  ? `<span class="notification-icon notification-app-icon">${appIcon(appId)}</span>`
  : `<span class="notification-icon" style="--n:${color}">${svgIcon(icon)}</span>`);

// Icon, title and text, and what was answered
export const noticeWords = (notice) => `${noticeIcon(notice)}<span><strong>${escapeText(t(notice.title))}</strong><small>${escapeText(t(notice.text))}</small>${notice.answer ? `<small class="notice-answer">${svgIcon("check")}${escapeText(notice.answer.own ? t("You: {text}", { text: notice.answer.text }) : t(notice.answer.text))}</small>` : ""}</span>`;

const tool = (name) => ({ "data-notice-tool": name });

// `draft`: what has been typed so far, undefined while the field is closed. Once it
// was answered nothing is left to do.
export function noticeTools(notice, { draft, now = Date.now() } = {}) {
  const { reply, choices, code, until, answer } = notice;
  if (answer) return "";
  const parts = [];
  if (code) {
    const left = until - now;
    parts.push(left > 0
      ? `<span class="notice-code"><i class="code-time" style="--code-age:${Math.min(0, Math.round(left - CODE_MS))}ms" aria-hidden="true"></i><output aria-label="${escapeText(t("Code"))}">${escapeText(codeOf(code))}</output></span>${pushButton({ label: t("Copy"), icon: "copy", tone: "main", attrs: tool("copy") })}`
      : `<span class="notice-code is-over">${escapeText(t("This code has expired"))}</span>`);
  }
  if (choices) parts.push(...choices.map((label, index) => pushButton({ label: t(label), tone: index ? "" : "main", attrs: { ...tool("choose"), "data-choice": label } })));
  if (reply && draft === undefined) parts.push(pushButton({ label: t("Reply"), attrs: tool("reply") }));
  if (reply && draft !== undefined) {
    parts.push(`<form class="notice-reply" data-notice-form>${textField({ label: t("Reply"), attrs: { name: "text", maxlength: 300, value: draft, placeholder: t("Write a reply") } })}${pushButton({ label: t("Send"), tone: "main", attrs: { "data-send-form": true } })}</form>`);
  }
  return parts.length ? `<div class="notice-tools">${parts.join("")}</div>` : "";
}

// Under the newest one: that there are more, and the edges of those below it
export const noticeMore = (count, attrs, open = false) => (count ? `<button class="notice-more" type="button"${attributes({ ...attrs, "aria-expanded": String(open) })}><span>${escapeText(open ? t("Show less") : t("{count} more", { count }))}</span>${svgIcon("chevronDown")}</button>${open ? "" : noticeEdges(count)}` : "");
const noticeEdges = (count) => `<i class="notice-edges${count > 1 ? " is-double" : ""}" aria-hidden="true"></i>`;

// The others of a group that is spread out in a pop-up, drawn like the newest one
export const noticeOlder = (notices, { attrs = () => ({}), age = () => t("now") } = {}) => `<div class="notice-older">${notices.map((notice) => `<button class="banner-main" type="button"${attributes(attrs(notice))}>${noticeWords(notice)}<time>${escapeText(age(notice))}</time></button>`).join("")}</div>`;

// The list of the Notification Center: a line above and below what is spread out
// tells the group from its neighbours. `parts`: { markup, spread }
export const noticeList = (parts) => `<div class="notification-list">${parts.map(({ markup, spread }, index) => `${index && (spread || parts[index - 1].spread) ? '<hr class="notice-line">' : ""}${markup}`).join("")}</div>`;
