// The Aurora wallpaper is costly to paint, and the overview shows it once per
// workspace. So wallpaper-worker.js paints it once per palette into a picture,
// which all copies share. Until one is ready its sky is shown (styles.css).

const RESIZE_DELAY = 400;

// The custom properties that colour it, without their dashes
export const WALLPAPER_COLORS = ["wp-sky-0", "wp-sky-1", "wp-sky-2", "wp-glow", "bloom-deep", "bloom-body", "bloom-bright", "bloom-ice", "bloom-under", "bloom-blush", "bloom-mint", "bloom-lemon"];

// The size to paint for a screen: sharp, but not larger than is of use.
export function pictureSize(width, height, ratio) {
  const scale = Math.min(Math.min(2, ratio), 3200 / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

// Which themes there are to paint: those with the same colours share one.
export function groupPalettes(byTheme) {
  const palettes = [];
  const place = new Map();
  for (const [theme, colors] of byTheme) {
    const key = JSON.stringify(colors);
    let index = palettes.findIndex((palette) => JSON.stringify(palette) === key);
    if (index < 0) index = palettes.push(colors) - 1;
    place.set(theme, index);
  }
  return { palettes, place };
}

function paintPictures(size, palettes, parts = false) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./wallpaper-worker.js", import.meta.url), { type: "module" });
    const end = (settle) => (event) => {
      worker.terminate();
      settle(event.data);
    };
    worker.onmessage = end(resolve);
    worker.onerror = end(reject);
    worker.postMessage({ size, colors: palettes, parts });
  });
}

function colorsNow(app) {
  const style = getComputedStyle(app);
  return Object.fromEntries(WALLPAPER_COLORS.map((name) => [name.replace(/^(wp|bloom)-/, ""), style.getPropertyValue(`--${name}`).trim()]));
}

export const screenSize = () => pictureSize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);

// The wallpaper of the current theme in the parts that move on their own
export function paintWallpaperParts(app) {
  return paintPictures(screenSize(), [colorsNow(app)], true);
}

// `app` carries data-theme and gets --wallpaper-picture; `themes` are painted
// ahead so that switching between them is immediate.
export function installWallpaperPicture(app, themes) {
  let pictures = new Map();
  let round = 0;

  const show = () => {
    const picture = pictures.get(app.dataset.theme);
    app.classList.toggle("has-wallpaper-picture", Boolean(picture));
    if (picture) app.style.setProperty("--wallpaper-picture", `url("${picture.src}")`);
  };

  const colorsOf = (theme) => {
    const current = app.dataset.theme;
    // Only to read the colours; nothing is painted in between.
    app.dataset.theme = theme;
    const colors = colorsNow(app);
    app.dataset.theme = current;
    return colors;
  };

  const paintAll = async () => {
    round += 1;
    const own = round;
    const size = screenSize();
    const { palettes, place } = groupPalettes(themes.map((theme) => [theme, colorsOf(theme)]));
    let painted = [];
    try {
      const blobs = await paintPictures(size, palettes);
      painted = await Promise.all(blobs.map(async (blob) => {
        const picture = new Image();
        picture.src = URL.createObjectURL(blob);
        await picture.decode();
        return picture;
      }));
    } catch {
      return; // The sky stays.
    }
    const old = own === round ? new Set(pictures.values()) : new Set(painted);
    if (own === round) {
      pictures = new Map(themes.map((theme) => [theme, painted[place.get(theme)]]));
      // Both for choosing one in Settings
      for (const tone of ["light", "dark"]) app.style.setProperty(`--wallpaper-${tone}`, `url("${pictures.get(tone).src}")`);
      show();
    }
    for (const picture of old) URL.revokeObjectURL(picture.src);
  };

  new MutationObserver(show).observe(app, { attributes: true, attributeFilter: ["data-theme"] });
  let timer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(paintAll, RESIZE_DELAY);
  });
  paintAll();
}
