// The Login Set Enamel (docs/design/enamel/LOGIN.md): a band of light along the foot of the screen with small
// pictures in one colour, and the one who is asked beside a thick, leaning plate above it (`form` in
// screen-sets.js, session-view.js). screen-sets.js puts a set to use.
export const ENAMEL_LOGIN = {
  // A deep blue that gets lighter to the right, under folds of light (silk-light.js)
  "screen-ground": "radial-gradient(ellipse 60% 70% at 104% 108%, oklch(from var(--system-accent) 0.7 min(c, 0.14) calc(h - 28)), transparent), radial-gradient(ellipse 46% 60% at 88% 22%, oklch(from var(--system-accent) 0.56 min(c, 0.16) calc(h - 14) / 0.8), transparent), radial-gradient(ellipse 50% 44% at 16% 66%, oklch(from var(--system-accent) 0.42 min(c, 0.15) calc(h + 26) / 0.75), transparent), linear-gradient(114deg, oklch(from var(--system-accent) 0.25 min(c, 0.14) calc(h + 8)) 26%, oklch(from var(--system-accent) 0.38 min(c, 0.16) calc(h + 5)) 58%, oklch(from var(--system-accent) 0.5 min(c, 0.16) calc(h + 6)))",
  "screen-ink": "255 255 255",
  "screen-veil": "none",
  "screen-veil-time": "0.4s",
  "screen-clock-top": "auto", // it stands on the ledge
  "screen-clock-size": "2",
  "screen-clock-weight": "600",
  "screen-clock-spacing": "0",
  "screen-date-size": "var(--text-lead)",
  "screen-pass-top": "45%",
  "screen-portrait": "196px",
  "screen-portrait-round": "0px",
  // The picture is a block of glass; this is the light around it.
  "screen-portrait-shadow": "0 0 0 1px rgb(255 255 255 / 0.3), 0 0 20px 7px rgb(226 243 255 / 0.55), 0 0 60px 16px rgb(170 214 255 / 0.32)",
  "screen-portrait-moves": "1",
  "screen-name-size": "var(--text-title)",
  "screen-name-weight": "700",
  "screen-field-height": "26px",
  "screen-field-round": "var(--round-full)",
  "screen-field-bg": "linear-gradient(180deg, #cfd6e2, #e9edf4 40%, #f7f9fc)",
  "screen-field-ink": "#12233f",
  "screen-field-edge": "inset 0 1px 2px rgb(6 18 60 / 0.4), 0 0 0 1px rgb(255 255 255 / 0.5)",
  "screen-button-size": "34px",
  "screen-button-round": "50%",
  "screen-button-bg": "radial-gradient(ellipse 62% 40% at 50% 20%, rgb(255 255 255 / 0.72), transparent), radial-gradient(circle at 50% 96%, oklch(from var(--system-accent) 0.9 min(c, 0.1) calc(h - 45)), oklch(from var(--system-accent) 0.62 min(c, 0.16) calc(h - 14)) 56%, oklch(from var(--system-accent) 0.42 min(c, 0.15) h))",
  "screen-button-ink": "oklch(from var(--system-accent) 1 0 h)",
  "screen-button-edge": "0 0 0 1px oklch(from var(--system-accent) 0.8 min(c, 0.09) calc(h - 30) / 0.7), 0 0 12px 1px oklch(from var(--system-accent) 0.8 min(c, 0.11) calc(h - 40) / 0.55)",
  "screen-users-bottom": "calc((var(--ledge) - 134px) / 2)",
  "screen-users-gap": "32px",
  "screen-users-size": "88px",
  "screen-users-round": "0px",
  "screen-brand": "flex",
  "screen-busy-size": "var(--text-title)",
  "screen-enter": "0.6s",
  "screen-leave": "0.5s",
  "screen-flight": "1.15s",
  "screen-return": "0.85s",
  "screen-exit": "1.05s",
};
