// The Boot Set Pebble (docs/design/pebble/BOOT.md): the logo on one large shape that becomes the next
// while the system starts (`form` in screen-sets.js, paper-screens.js). screen-sets.js puts a set to use.
export const PEBBLE_BOOT = {
  // The darkest tone there is before black, so that the start of the screen can still be told from it
  "screen-boot-ground": "oklch(from var(--system-accent) 0.16 min(c, 0.02) h)",
  "screen-boot-ink": "oklch(from var(--system-accent) 0.94 min(c, 0.03) h)",
  "screen-boot-mark": "min(220px, 34vh)",
  "screen-boot-name": "var(--text-display)",
  "screen-boot-line": "var(--text-title)",
  "screen-boot-gap": "40px",
  "screen-busy-size": "var(--text-title)",
  "screen-dark-time": "0.9s",
  "screen-veil": "none",
  "screen-veil-time": "0.4s",
  "screen-enter": "0.5s",
  "screen-leave": "0.35s",
};
