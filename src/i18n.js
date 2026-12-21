import en from "./locales/en.js";
import ja from "./locales/ja.js";

export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "ja", label: "日本語", short: "JA" },
];

const locales = { en, ja };
let currentLanguage = "en";

function resolve(locale, key) {
  return locales[locale] && Object.prototype.hasOwnProperty.call(locales[locale], key)
    ? locales[locale][key]
    : null;
}

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(language) {
  const next = SUPPORTED_LANGUAGES.some((entry) => entry.code === language)
    ? language
    : "en";
  currentLanguage = next;
  return currentLanguage;
}

export function t(key, vars = null) {
  let message = resolve(currentLanguage, key);
  if (message === null) message = resolve("en", key);
  if (message === null) message = key;
  if (!vars || typeof message !== "string") return message;
  return message.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

export function translateDom(root, documentRef = globalThis.document) {
  if (!root) return;
  const html = documentRef?.documentElement;
  if (html) html.lang = currentLanguage === "ja" ? "ja" : "en";
  root.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  const attributes = [
    ["data-i18n-aria-label", "aria-label"],
    ["data-i18n-title", "title"],
    ["data-i18n-placeholder", "placeholder"],
  ];
  for (const [dataAttribute, targetAttribute] of attributes) {
    root.querySelectorAll(`[${dataAttribute}]`).forEach((element) => {
      element.setAttribute(targetAttribute, t(element.getAttribute(dataAttribute)));
    });
  }
}

export function formatList(items, separator = ", ") {
  return items.filter(Boolean).join(separator);
}
