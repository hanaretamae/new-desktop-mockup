// KDL 2.0 (https://kdl.dev/spec), as far as settings need it: nodes with values,
// properties and children, all kinds of comments, quoted, raw and bare strings.
// Strings over several lines and type annotations are not supported.

const BARE = /^(?![+-]?\.?\d)[^\s\\/(){};[\]"#=]+$/u;
const KEYWORDS = new Set(["true", "false", "null", "inf", "-inf", "nan"]);
const LITERALS = { "#true": true, "#false": false, "#null": null };
const ESCAPES = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", s: " ", '"': '"', "\\": "\\" };

const nameText = (name) => (BARE.test(name) && !KEYWORDS.has(name) ? name : JSON.stringify(name));
const valueText = (value) => (typeof value === "string" ? JSON.stringify(value) : typeof value === "number" ? String(value) : `#${value}`);

// A node is { name, args, props, children }; only the name is needed.
export function writeKdl(nodes, depth = 0) {
  const indent = "    ".repeat(depth);
  return nodes.map(({ name, args = [], props = {}, children = [] }) => {
    const head = [nameText(name), ...args.map(valueText), ...Object.entries(props).map(([key, value]) => `${nameText(key)}=${valueText(value)}`)].join(" ");
    return `${indent}${head}${children.length ? ` {\n${writeKdl(children, depth + 1)}${indent}}` : ""}\n`;
  }).join("");
}

export function readKdl(source) {
  const text = source.replace(/^\uFEFF/, "");
  let at = 0;
  const fail = (what) => {
    throw new SyntaxError(`KDL line ${text.slice(0, at).split("\n").length}: ${what}`);
  };
  const take = (pattern) => {
    pattern.lastIndex = at;
    const found = pattern.exec(text);
    if (found) at = pattern.lastIndex;
    return found;
  };

  // Spaces and comments; line ends too if `lines`. Tells whether there were any.
  const skip = (lines) => {
    const start = at;
    for (;;) {
      if (take(lines ? /\s+|\/\/[^\n]*/y : /[^\S\n\r]+|\\[^\S\n\r]*(?:\/\/[^\n]*)?(?:\r?\n|$)/y)) continue;
      if (!text.startsWith("/*", at)) return at > start;
      for (let depth = 0; ;) {
        const mark = take(/[^]*?(\/\*|\*\/)/y) || fail("a comment does not end");
        depth += mark[1] === "/*" ? 1 : -1;
        if (!depth) break;
      }
    }
  };

  const string = () => {
    if (text.startsWith('"""', at) || /^#+"""/.test(text.slice(at, at + 12))) fail("strings over several lines are not supported");
    const raw = take(/(#+)"([^\n]*?)"\1/y);
    if (raw) return raw[2];
    const quoted = take(/"((?:[^"\\\n]|\\.)*)"/yu);
    if (quoted) return quoted[1].replace(/\\(?:u\{([0-9a-fA-F]{1,6})\}|(.))/gu, (_, code, letter) => (code ? String.fromCodePoint(parseInt(code, 16)) : ESCAPES[letter] ?? fail(`\\${letter} is no escape`)));
    const bare = take(/[^\s\\/(){};[\]"#=]+/yu);
    if (!bare) return fail(`unexpected ${JSON.stringify(text[at] ?? "end")}`);
    if (!BARE.test(bare[0]) || KEYWORDS.has(bare[0])) fail(`${bare[0]} needs quotes`);
    return bare[0];
  };

  const value = () => {
    const word = take(/#(?:true|false|null)\b/y);
    if (word) return LITERALS[word[0]];
    const number = take(/[+-]?(?:0x[\da-fA-F][\da-fA-F_]*|0o[0-7][0-7_]*|0b[01][01_]*|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)(?![^\s\\/(){};[\]"#=])/y);
    if (!number) return string();
    const plain = number[0].replaceAll("_", "");
    return plain.startsWith("-") ? -Number(plain.slice(1)) : Number(plain.replace("+", ""));
  };

  const node = () => {
    const result = { name: string(), args: [], props: {}, children: [] };
    for (;;) {
      const apart = skip(false);
      if (at >= text.length || text[at] === "}" || take(/;|\r?\n|\/\/[^\n]*/y)) return result;
      const ignored = Boolean(take(/\/-/y));
      if (ignored) skip(true);
      if (take(/\{/y)) {
        const children = nodes(true);
        if (!ignored) result.children = children;
        continue;
      }
      if (!apart && !ignored) fail("a space is missing");
      const start = at;
      const first = value();
      if (typeof first === "string" && take(/[^\S\n\r]*=[^\S\n\r]*/y)) {
        const own = value();
        if (!ignored) result.props[first] = own;
      } else if (!ignored) result.args.push(first);
      if (at === start) fail("a value is missing");
    }
  };

  const nodes = (inside) => {
    const list = [];
    for (;;) {
      skip(true);
      if (take(/;/y)) continue;
      if (at >= text.length) return inside ? fail("a } is missing") : list;
      if (inside && take(/\}/y)) return list;
      const ignored = Boolean(take(/\/-/y));
      if (ignored) skip(true);
      const next = node();
      if (!ignored) list.push(next);
    }
  };
  return nodes(false);
}
