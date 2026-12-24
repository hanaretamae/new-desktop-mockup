// The Boot Set Bevel (docs/design/bevel/BOOT.md): a box on the patterned ground of a
// workstation, with a bar (`panel` in screen-sets.js, start-panel.js). screen-sets.js puts a set to use.
export const BEVEL_BOOT = {
  // Two tones in a chequer of single dots
  "screen-boot-ground": "conic-gradient(#2b5f6b 25%, #377381 0 50%, #2b5f6b 0 75%, #377381 0) 0 0 / 2px 2px",
  "screen-boot-ink": "#ffffff",
  // The name is twice as wide as the logo and fills two thirds of the picture.
  "screen-boot-mark": "min(214px, 30vh, 48vw)",
  "screen-boot-name": "min(116px, 16vh, 20vw)",
  "screen-boot-line": "var(--text-title)",
  "screen-boot-gap": "56px",
  "screen-dark-time": "0.01s",
  // Nothing goes out of focus.
  "screen-veil": "none",
  "screen-veil-time": "0.01s",
  "screen-enter": "0.01s",
  "screen-leave": "0.01s",
};
