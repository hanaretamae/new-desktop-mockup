// The first Boot Set, Aurora: how the system looks while it starts and while it ends
// (docs/design/aurora/BOOT.md). screen-sets.js puts a set to use.
export const BOOT = {
  // Nothing but black, as if the screen were still off
  "screen-boot-ground": "#000000",
  "screen-boot-ink": "#ffffff",
  "screen-boot-mark": "190px",
  "screen-boot-name": "var(--text-poster)",
  "screen-boot-line": "var(--text-large)",
  // From the name down to the turning ring
  "screen-boot-gap": "76px",
  // Shutting down, restarting
  "screen-busy-size": "var(--text-large)",
  "screen-dark-time": "2.5s", // until the desktop has gone dark
  "screen-veil": "blur(30px) saturate(1.25)",
  "screen-veil-time": "0.9s",
  "screen-enter": "0.7s",
  "screen-leave": "0.6s",
};
