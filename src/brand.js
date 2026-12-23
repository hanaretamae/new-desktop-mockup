// The marks of the operating system and of the made-up computer it runs on.
import { OS_LINES } from "./session.js";

// A shorthorn reduced to three ideas: short horns, a balanced face and its
// central blaze. Solid currentColor and generous negative space keep the mark
// monochrome and legible from the sign-in footer to the large boot screen.
export function shorthornMark(className = "") {
  const both = (art) => `${art}<g transform="matrix(-1 0 0 1 120 0)">${art}</g>`;
  return `<svg class="shorthorn ${className}" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true" focusable="false">
  ${both(`<path d="M47 40C37 39 29 35 25 29c-3-5-3-11 0-15 3 6 8 9 16 10l7 1z"/><path d="M39 45c-9-6-18-5-25 2 6 8 15 10 25 8z"/>`)}
  <path fill-rule="evenodd" d="M60 27c15 0 25 10 25 25v5c0 10-4 18-9 25-5-4-10-6-16-6s-11 2-16 6c-5-7-9-15-9-25v-5c0-15 10-25 25-25zm0 8c-5 0-7.5 3.5-6.6 8.5L56 64h8l2.6-20.5c.9-5-1.6-8.5-6.6-8.5zM47 54c-2 0-3 1.6-3 3.5s1 3.5 3 3.5 3-1.6 3-3.5-1-3.5-3-3.5zm26 0c-2 0-3 1.6-3 3.5s1 3.5 3 3.5 3-1.6 3-3.5-1-3.5-3-3.5z"/>
  <path fill-rule="evenodd" d="M60 73c11 0 18 5 19 14 1 12-6 21-19 21S40 99 41 87c1-9 8-14 19-14zM49 86c2-1 5 1 5 4s-2 5-4 5-4-2-4-4c0-2 1-4 3-5zm22 0c-2-1-5 1-5 4s2 5 4 5 4-2 4-4c0-2-1-4-3-5z"/></svg>`;
}

// The name as set in the logo: the lines end together, the n of Shorthorn under
// the last e of Codename (styles.css).
export const osName = () => `<span class="os-name"><small>${OS_LINES[0]}</small><strong class="shorthorn-word">${OS_LINES[1]}</strong></span>`;

// The same mark in block characters, for fastfetch in the terminal
export const SHORTHORN_TEXT = [
  "   ▗▙                          ▟▖",
  "   ▐██▄                      ▄██▌",
  "   ▐██████▄▄▄▖        ▗▄▄▄██████▌",
  "    ▜████████▄▄██████▄▄████████▛",
  "     ▝▜██████████████████████▛▘",
  "        ▀▜█████▛    ▜█████▛▀",
  "  ▄▄▄▄▄▄▄██████▌    ▐██████▄▄▄▄▄▄▄",
  "▄██████████████▌    ▐██████████████▄",
  " ▜█████████████▙    ▟█████████████▛",
  "   ▀▀▀▀▀████▀▀██    ██▀▀████▀▀▀▀▀",
  "        ▜███ ▗██    ██▖ ███▛",
  "        ▐███████▙▄▄▟███████▌",
  "        ▝██████████████████▘",
  "         ▜████████████████▛",
  "          ▜██████████████▛",
  "           ██████████████",
  "          ▗██████████████▖",
  "          ▐█▛  ▐████▌  ▜█▌",
  "          ▐█▙  ▟████▙  ▟█▌",
  "           ▜████████████▛",
  "            ▜██████████▛",
  "             ▝▀██████▀▘",
].join("\n");

// The maker of the computer, which does not exist: Tsubamex, after tsubame, the
// swallow. The bird darts to the upper right with swept wings and a forked
// tail, as one solid shape in the same ink as the OS mark.
export const MAKER_NAME = "TSUBAMEX";

export function makerMark() {
  return `<svg class="maker-mark" viewBox="0 0 120 120" fill="currentColor" aria-hidden="true" focusable="false"><path transform="rotate(42 60 60)" d="M60 13C65 16 67 23 67 31C86 32 105 45 116 71C100 58 83 53 69 57C69 64 68 70 67 75C70 89 77 100 86 111C74 105 64 96 60 87C56 96 46 105 34 111C43 100 50 89 53 75C52 70 51 64 51 57C37 53 20 58 4 71C15 45 34 32 53 31C53 23 55 16 60 13z"/></svg>`;
}
