// A theme and display options for one window, whatever those of the desktop
// are. The stylesheet asks for them on #app; here every such rule is told to
// pass by the windows with a look of their own (`data-own-theme`), and gets a
// twin just for them that asks for `data-window-theme`, `data-own-material`
// and `own-no-<option>` on #app instead. Rules for #app itself
// hold the colours all others take: their twins set them on the window.

const OWN = "[data-own-theme]";
const ASKED = /\[data-theme(?=[\]=~|^$*])|\[data-visual-set(?=[\]=])|\[data-window-material(?=[\]=])|\.no-(?=(?:transparency|effects|animations|opaqueUnfocused)(?![\w-]))/g;
const OWN_NAMES = { "[data-theme": "[data-window-theme", "[data-visual-set": "[data-own-visual-set", "[data-window-material": "[data-own-material", ".no-": ".own-no-" };
const forOwn = (selector) => selector.replace(ASKED, (name) => OWN_NAMES[name]);
// Weaker than all rules for the window and what is in it
const LAYER = "own-theme";

// "a, b:is(c, d)" → ["a", "b:is(c, d)"]
export function splitSelectors(text) {
  const parts = [""];
  let depth = 0;
  for (const letter of text) {
    if ("([".includes(letter)) depth += 1;
    if (")]".includes(letter)) depth -= 1;
    if (letter === "," && !depth) parts.push("");
    else parts[parts.length - 1] += letter;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

// Puts a condition on what the selector is about, before a pseudo-element
function onSubject(selector, condition) {
  let depth = 0;
  let end = selector.length;
  for (let index = 0; index < selector.length; index += 1) {
    if ("([".includes(selector[index])) depth += 1;
    if (")]".includes(selector[index])) depth -= 1;
    if (!depth && selector.startsWith("::", index)) {
      end = index;
      break;
    }
  }
  return `${selector.slice(0, end)}${condition}${selector.slice(end)}`;
}

const isRoot = (selector) => /^(:root|#app)(?![\w-])/.test(selector) && !/[\s>+~]/.test(selector.replace(/\([^)]*(\([^)]*\)[^)]*)*\)/g, "")) && !selector.includes("::");

// The selectors of a rule with its twins; null if it does not ask for a theme.
// :where() adds no weight, so the order of all rules stays what it was.
export function ownThemeSelectors(text) {
  let changed = false;
  const selectors = splitSelectors(text).flatMap((selector) => {
    if (selector.search(ASKED) < 0 || isRoot(selector)) return [selector];
    changed = true;
    return [onSubject(selector, `:where(:not(${OWN}, ${OWN} *))`), onSubject(forOwn(selector), `:where(${OWN}, ${OWN} *)`)];
  });
  return changed ? selectors.join(", ") : null;
}

// The selectors of a rule from the stylesheet of the Visual Set `set`. Its twins hold only while the
// windows with a look of their own have that set, and all of its rules pass them by otherwise. With
// `only` it is loaded just for those windows, and nothing else gets it.
export function ownSetSelectors(text, set, only = false) {
  return splitSelectors(text).flatMap((selector) => {
    if (isRoot(selector)) return only ? [] : [selector];
    const own = onSubject(forOwn(selector), `:where(${OWN}, ${OWN} *):where([data-own-visual-set="${set}"] *)`);
    return only ? [own] : [onSubject(selector, `:where(:not(${OWN}, ${OWN} *))`), own];
  }).join(", ") || ":not(*)";
}

// Where the colours of a rule for #app go; null if it is for something else
export function ownRootSelectors(text, set = null) {
  const guard = set ? `:where([data-own-visual-set="${set}"] *)` : "";
  const roots = splitSelectors(text).filter(isRoot).map((selector) => `${forOwn(selector)} ${OWN}${guard}`);
  return roots.length ? roots.join(", ") : null;
}

const colours = (style) => [...style].filter((name) => name.startsWith("--")).map((name) => `${name}:${style.getPropertyValue(name)}`).join(";");

// Returns the element with the twins of the rules for #app. `before` is that of a
// stylesheet that comes later in the page. `set` is the Visual Set the sheet belongs to, `only` as above.
export function installOwnTheme(sheet, before = null, { set = null, only = false } = {}) {
  const roots = [];
  const visit = (rules, wrap = (text) => text) => {
    for (const rule of rules) {
      if (rule.selectorText) {
        const root = ownRootSelectors(rule.selectorText, set);
        const values = root && colours(rule.style);
        if (values) roots.push(wrap(`${root}{${values}}`));
        const selectors = set ? ownSetSelectors(rule.selectorText, set, only) : ownThemeSelectors(rule.selectorText);
        if (selectors) rule.selectorText = selectors;
      } else if (rule.cssRules && !rule.name) {
        const condition = rule.cssText.slice(0, rule.cssText.indexOf("{"));
        visit(rule.cssRules, (text) => wrap(`${condition}{${text}}`));
      }
    }
  };
  visit(sheet.cssRules);
  const style = document.createElement("style");
  style.textContent = `@layer ${LAYER}{${roots.join("\n")}}`;
  document.head.insertBefore(style, before);
  return style;
}
