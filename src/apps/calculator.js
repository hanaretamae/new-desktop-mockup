// Calculator: it reads whole expressions, shows the result while they are typed, and keeps what was
// worked out in a list. No DOM in the first half: text goes in, a number comes out.
import { choice, pushButton, toolButton } from "../ui/components.js";
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";

// Sums of decimals come out as one writes them: 0.1 + 0.2 is 0.3.
const tidy = (value) => (Number.isFinite(value) ? Number(value.toPrecision(13)) : value);
const FUNCTIONS = ["sin", "cos", "tan", "ln", "log", "√"];
const TOKEN = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|(sin|cos|tan|ln|log|√)|([πe])|([-+−×÷*/^%!()]))/y;

function tokensOf(text) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.trimEnd().length) {
    const found = TOKEN.exec(text);
    if (!found) return null;
    const [, number, name, constant, sign] = found;
    tokens.push(number !== undefined ? Number(number) : name || constant || { "*": "×", "/": "÷", "-": "−" }[sign] || sign);
  }
  return tokens;
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0 || value > 170) return NaN;
  let product = 1;
  for (let factor = 2; factor <= value; factor += 1) product *= factor;
  return product;
}

// The value of an expression; NaN for what has none, null for what is not finished. Brackets that
// are still open close at the end. `50 + 10%` is a tenth more, as on every pocket calculator.
export function calculate(text, { degrees = true } = {}) {
  const tokens = tokensOf(text);
  if (!tokens?.length) return null;
  let at = 0;
  const next = (...signs) => signs.includes(tokens[at]) && tokens[at++];
  const angle = degrees ? Math.PI / 180 : 1;
  const apply = {
    sin: (x) => tidy(Math.sin(x * angle) + 1) - 1, cos: (x) => tidy(Math.cos(x * angle) + 1) - 1,
    tan: (x) => (Math.abs(Math.cos(x * angle)) < 1e-14 ? NaN : Math.tan(x * angle)), ln: Math.log, log: Math.log10, "√": Math.sqrt,
  };
  const missing = () => { throw new SyntaxError("not finished"); };
  const atom = () => {
    const token = tokens[at];
    at += 1;
    if (typeof token === "number") return token;
    if (token === "π") return Math.PI;
    if (token === "e") return Math.E;
    if (token === "(") {
      const value = sum();
      if (!next(")") && at < tokens.length) missing();
      return value;
    }
    if (FUNCTIONS.includes(token)) return apply[token](tokens[at] === "(" ? atom() : signed());
    return missing();
  };
  const raised = () => {
    let value = atom();
    while (next("!")) value = factorial(value);
    return next("^") ? value ** signed() : value;
  };
  const signed = () => (next("−") ? -signed() : next("+") ? signed() : raised());
  // Whether what was read last is a percentage alone, as in `+ 10%`
  let percent = false;
  const part = () => {
    let value = signed();
    percent = false;
    while (next("%")) [value, percent] = [value / 100, true];
    return value;
  };
  const product = () => {
    let value = part();
    for (;;) {
      const ends = typeof tokens[at] === "number" || ["(", "π", "e", ...FUNCTIONS].includes(tokens[at]);
      const sign = next("×", "÷") || (ends && "×"); // 2π, 3(4 + 1)
      if (!sign) return value;
      const other = part();
      value = sign === "×" ? value * other : other === 0 ? NaN : value / other;
      percent = false;
    }
  };
  const sum = () => {
    let value = product();
    for (let sign = next("+", "−"); sign; sign = next("+", "−")) {
      const other = product();
      const amount = percent ? value * other : other;
      value = tidy(sign === "+" ? value + amount : value - amount);
      percent = false;
    }
    return value;
  };
  try {
    const value = sum();
    return at < tokens.length ? null : tidy(value);
  } catch {
    return null;
  }
}

// With commas between the thousands; very large and very small ones as powers of ten
export function figure(value) {
  if (Number.isNaN(value)) return t("Not defined");
  if (!Number.isFinite(value)) return t("Too large");
  const size = Math.abs(value);
  if (size && (size >= 1e13 || size < 1e-7)) return Number(value.toPrecision(9)).toExponential().replace("e+", " × 10^").replace("e-", " × 10^−").replace("-", "−");
  const [whole, part] = String(Number(value.toPrecision(12))).split(".");
  const plain = size < 1e-6 && size ? value.toFixed(12).replace(/0+$/, "").split(".") : [whole, part];
  return `${plain[0].replace(/\B(?=(\d{3})+$)/g, ",")}${plain[1] ? `.${plain[1]}` : ""}`.replace("-", "−");
}
// The same as it goes on in an expression
export const plainFigure = (value) => String(tidy(value)).replace("e+", "e").replace(/^-/, "−");

// What a key does to the expression. After `=` a digit begins anew, a sign goes on with the result.
export function typed({ entry, done, result }, key) {
  const begin = done ? (/^[\d.(πe√]|^(sin|cos|tan|ln|log)/.test(key) ? "" : Number.isFinite(result) ? plainFigure(result) : "") : entry;
  if (/^[+×÷^]$/.test(key)) return begin ? `${begin.replace(/[-+−×÷^]+$/, "")}${key}` : begin;
  if (key === "−") return `${begin.replace(/[+−]$/, "")}−`;
  if (key === ".") return /(^|[^\d.])$/.test(begin) ? `${begin}0.` : /\.\d*$/.test(begin) ? begin : `${begin}.`;
  if (key === "()") return `${begin}${(begin.match(/\(/g) || []).length > (begin.match(/\)/g) || []).length && /[\d)πe%!]$/.test(begin) ? ")" : "("}`;
  if (/^[%!]$/.test(key)) return /[\d)πe%!]$/.test(begin) ? begin + key : begin;
  if (/^\d$/.test(key)) return begin.replace(/(^|[^\d.])0$/, "$1") + key;
  return FUNCTIONS.includes(key) ? `${begin}${key}(` : begin + key;
}
export const shortened = (entry) => entry.replace(/(?:(?:sin|cos|tan|ln|log|√)\(|.)$/, "");

// ---------- The keys ----------
const BASIC = [
  ["clear", "AC", "Clear"], ["()", "( )", "Brackets"], ["%", "%", "Percent"], ["÷", "÷", "Divide"],
  ["7"], ["8"], ["9"], ["×", "×", "Multiply"], ["4"], ["5"], ["6"], ["−", "−", "Subtract"],
  ["1"], ["2"], ["3"], ["+", "+", "Add"], ["0"], ["."], ["back", "⌫", "Delete the last sign"], ["=", "=", "Equals"],
];
const MORE = [
  ["sin", "sin", "Sine"], ["cos", "cos", "Cosine"], ["tan", "tan", "Tangent"], ["ln", "ln", "Natural logarithm"], ["log", "log", "Logarithm"], ["^2", "x²", "Square"],
  ["^", "xʸ", "Power"], ["√", "√", "Square root"], ["!", "n!", "Factorial"], ["^−1", "1/x", "Reciprocal"], ["π", "π", "Pi"], ["e", "e", "Euler's number"], ["(", "(", "Open bracket"], [")", ")", "Close bracket"], ["ans", "Ans", "Last result"],
];
const keyKind = (key) => (/^[\d.]$/.test(key) ? "is-digit" : key === "=" ? "is-equals" : /^[+−×÷]$/.test(key) ? "is-sign" : "is-tool");
const keyButton = ([key, text = key, name]) => pushButton({ label: text, tone: key === "=" ? "main" : "", className: `calc-key ${keyKind(key)}`, attrs: { "data-own": "key", "data-value": key, "aria-label": name && t(name) } });
const TYPED = { Enter: "=", "=": "=", Backspace: "back", Delete: "clear", Escape: "clear", "*": "×", "/": "÷", "-": "−", ",": ".", "(": "(", ")": ")", "%": "%", "+": "+", "^": "^", "!": "!", p: "π" };
export const keyFor = (key) => (/^[\d.]$/.test(key) ? key : TYPED[key]);

const begin = () => ({ entry: "", done: false, result: 0, mode: "basic", degrees: true, list: [] });
const spaced = (entry) => entry.replace(/([+×÷]|(?<=[\d)πe%!])−)/g, " $1 ");

export function calculatorMarkup(shown) {
  const { mode, degrees, list } = shown;
  const more = mode === "more";
  return `<div class="content content-calculator ${more ? "has-more" : ""}">
    <div class="calc-main">
      <div class="calc-bar">${choice({ label: t("Keys"), options: [["basic", "Basic"], ["more", "Scientific"]].map(([id, label]) => ({ text: t(label), active: id === mode, attrs: { "data-own": "mode", "data-value": id } })) })}${more ? pushButton({ label: degrees ? t("Degrees") : t("Radians"), small: true, attrs: { "data-own": "angle", "aria-label": t("Angles in {unit}", { unit: degrees ? t("Degrees") : t("Radians") }) } }) : ""}<span></span>${toolButton({ icon: "copy", label: t("Copy the result"), attrs: { "data-own": "copy" } })}</div>
      <div class="calc-screen" role="status" aria-live="polite">${screenMarkup(shown)}</div>
      <div class="calc-pads">${more ? `<div class="calc-pad is-more">${MORE.map(keyButton).join("")}</div>` : ""}<div class="calc-pad">${BASIC.map(keyButton).join("")}</div></div>
    </div>
    <aside class="calc-list" aria-label="${escapeText(t("History"))}">${listMarkup(list)}</aside>
  </div>`;
}
function screenMarkup({ entry, done, result, degrees }) {
  const value = done ? result : calculate(entry, { degrees });
  const live = value !== null && (done || /\D/.test(entry)) ? figure(value) : "";
  return done ? `<small>${escapeText(`${spaced(entry)} =`)}</small><strong>${escapeText(live)}</strong>` : `<strong>${escapeText(spaced(entry) || "0")}</strong><small>${escapeText(live) || "&nbsp;"}</small>`;
}
const listMarkup = (list) => `<div class="calc-list-head"><strong>${escapeText(t("History"))}</strong>${list.length ? toolButton({ icon: "trash", label: t("Clear the history"), shape: "small", attrs: { "data-own": "forget" } }) : ""}</div>${list.length ? `<ol>${list.map(({ entry, result }, index) => `<li><button type="button" data-own="take" data-value="${index}" aria-label="${escapeText(t("Go on with {result}", { result: figure(result) }))}"><small>${escapeText(spaced(entry))}</small><strong>${escapeText(figure(result))}</strong></button></li>`).join("")}</ol>` : `<p>${escapeText(t("What you work out is listed here."))}</p>`}`;

export function createCalculator(desk) {
  const calculators = new Map();
  const of = (win) => calculators.get(win.id) ?? calculators.set(win.id, begin()).get(win.id);
  return {
    render: (win) => calculatorMarkup(of(win)),
    act(name, value, win, root) {
      const own = of(win);
      if (name === "copy") {
        const result = own.done ? own.result : calculate(own.entry, own);
        return desk.copy(plainFigure(result ?? 0).replace("−", "-"));
      }
      if (name === "mode" || name === "angle") {
        Object.assign(own, name === "mode" ? { mode: value } : { degrees: !own.degrees });
        return desk.redraw(win);
      }
      if (name === "forget") own.list = [];
      else if (name === "take") Object.assign(own, { entry: plainFigure(own.list[value].result), done: false });
      else if (value === "clear") Object.assign(own, { entry: "", done: false });
      else if (value === "back") Object.assign(own, { entry: own.done ? "" : shortened(own.entry), done: false });
      else if (value === "=") {
        const result = calculate(own.entry, own);
        if (result === null || own.done) return undefined;
        Object.assign(own, { done: true, result, ...(Number.isFinite(result) && { list: [{ entry: own.entry, result }, ...own.list].slice(0, 40) }) });
      } else if (own.entry.length < 120) {
        const last = own.list[0]?.result;
        Object.assign(own, { entry: value === "ans" ? (own.done ? "" : own.entry) + (last === undefined ? "" : last < 0 ? `(${plainFigure(last)})` : plainFigure(last)) : value.startsWith("^") && value !== "^" ? `${typed(own, "^")}${typed(own, "^") ? value.slice(1) : ""}` : typed(own, value), done: false });
      }
      root.querySelector(".calc-screen").innerHTML = screenMarkup(own);
      // A long one stays at its end.
      for (const line of root.querySelectorAll(".calc-screen > *")) line.scrollLeft = line.scrollWidth;
      if (["=", undefined].includes(value) || name !== "key") root.querySelector(".calc-list").innerHTML = listMarkup(own.list);
      return undefined;
    },
    key(event, win, root) {
      const key = keyFor(event.key);
      if (!key || (event.key === "Enter" && event.target.closest?.("button:not(.calc-key)"))) return false;
      this.act("key", key, win, root);
      const button = root.querySelector(`.calc-key[data-value="${CSS.escape(key)}"]`);
      button?.classList.add("is-pressed");
      window.setTimeout(() => button?.classList.remove("is-pressed"), 110);
      return true;
    },
    reset() {
      calculators.clear();
      for (const [win] of desk.windows("calculator")) desk.redraw(win);
    },
  };
}
