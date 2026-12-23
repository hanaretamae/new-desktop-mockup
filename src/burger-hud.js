// Signs and buttons over the stage of Sloppy Burger, as markup.
import { burgerIcon } from "./burger-art.js";
import { BOSS_SECONDS, burgerBest, burgerSession, shownLevels } from "./burger-view.js";
import { FINALE_AT, LEVELS, OPEN_LEVELS, foesLeft, leftoverPoints, starsFor, waitingBurgers } from "./burger.js";
import { t } from "./i18n.js";
import { escapeText } from "./text.js";

const say = (text, values) => escapeText(t(text, values));

const BURGER_NAMES = {
  classic: { name: "Sloppy burger", ability: "Click in flight: slippery sauce over everything near" },
  cheese: { name: "Cheeseburger", ability: "Click in flight: a cheese string catches the next foe" },
  chicken: { name: "Chicken burger", ability: "Click in flight: flaps, up to three times" },
  big: { name: "Big burger", ability: "Click in flight: belly flop, and the ground shakes" },
};

const picture = (name) => `<img class="burger-picture" src="${burgerIcon(name)}" alt="" draggable="false">`;
const wide = (attribute, label, extra = "") => `<button class="burger-button is-wide ${extra}" type="button" ${attribute}>${say(label)}</button>`;
const round = (attribute, sign, label) => `<button class="burger-button" type="button" ${attribute} aria-label="${say(label)}" title="${say(label)}">${sign}</button>`;

export function burgerStars(stars) {
  return `<span class="burger-stars" role="img" aria-label="${say("{count} of 3 stars", { count: stars })}">${[1, 2, 3].map((star) => `<i class="${star <= stars ? "is-lit" : ""}" style="--n:${star}" aria-hidden="true"></i>`).join("")}</span>`;
}

const FILM = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 6.5C3 5 4 4 5.500 4h13C20 4 21 5 21 6.500v11c0 1.500-1 2.500-2.500 2.500h-13C4 20 3 19 3 17.500zM5 7v2h2V7zm0 4v2h2v-2zm0 4v2h2v-2zm12-8v2h2V7zm0 4v2h2v-2zm0 4v2h2v-2zM10 8.500v7l5.500-3.500z" fill-rule="evenodd"/></svg>`;

// The opening has no words, only a way out.
function storyMarkup({ back }, sound) {
  return `<div class="burger-top"><span class="burger-gap"></span>${sound}${round(`data-burger-screen="${back}"`, "»", "Skip")}</div>`;
}

function titleMarkup(sound) {
  return `<div class="burger-top"><span class="burger-gap"></span>${round('data-burger-screen="story"', FILM, "Watch the opening")}${sound}</div>
    <div class="burger-title"><h2 aria-label="Sloppy Burger">${["Sloppy", "Burger"].map((word) => `<span data-burger-logo>${[...word].map((letter) => `<i>${letter}</i>`).join("")}</span>`).join("")}</h2>${wide('data-burger-screen="levels"', "Play!", "is-main is-large")}</div>`;
}

function levelsMarkup(sound) {
  const best = burgerBest();
  const cards = shownLevels().map((level, index) => {
    const { stars, score } = best[index];
    const label = `${t("Level {number}: {name}", { number: index + 1, name: t(level.name) })}, ${t("{count} of 3 stars", { count: stars })}`;
    return `<button class="burger-button burger-card ${stars ? "is-done" : ""} ${level.secret ? "is-secret" : ""} ${level.boss ? "is-boss" : ""}" type="button" data-burger-level="${index}" aria-label="${escapeText(label)}">
      <b>${level.secret ? "★" : index + 1}</b><span class="burger-card-name">${say(level.name)}</span>
      <span class="burger-card-crew">${[...new Set(level.burgers)].map(picture).join("")}</span>
      ${burgerStars(stars)}<small>${score ? score.toLocaleString("en-US") : "–"}</small></button>`;
  }).join("");
  return `<div class="burger-top">${round('data-burger-screen="title"', "‹", "Back to the title")}<strong class="burger-plate is-menu">${say("Choose a level")}</strong><span class="burger-gap"></span><span class="burger-plate"><i class="burger-star" aria-hidden="true"></i>${best.reduce((sum, { stars }) => sum + stars, 0)}<small>/${shownLevels().length * 3}</small></span>${sound}</div>
    <div class="burger-cards">${cards}</div>`;
}

function resultMarkup({ game, record }) {
  const won = game.phase === "won";
  const last = game.levelIndex >= OPEN_LEVELS - 1;
  const stars = starsFor(game);
  const bonus = won ? leftoverPoints(game) : 0;
  const again = wide(`data-burger-level="${game.levelIndex}"`, "Try again", won ? "" : "is-main");
  const onward = won && !last ? wide(`data-burger-level="${game.levelIndex + 1}"`, "Next level", "is-main") : wide('data-burger-screen="levels"', "All levels", won ? "is-main" : "");
  const number = (value, late = "") => `<b data-count="${value}" ${late}>${value.toLocaleString("en-US")}</b>`;
  return `<div class="burger-veil ${stars === 3 ? "is-clear" : ""}"></div>${stars === 3 ? `<i class="burger-flash" style="--finale:${FINALE_AT}s" aria-hidden="true"></i>` : ""}<div class="burger-result ${won ? "is-won" : "is-lost"} ${stars === 3 ? "is-perfect" : ""}" style="--finale:${FINALE_AT}s" role="status">
    ${won ? `<i class="burger-rays" aria-hidden="true"></i>` : ""}
    <span class="burger-hero" aria-hidden="true">${won ? picture(LEVELS[game.levelIndex].burgers[0]) : [...new Set(foesLeft(game))].slice(0, 3).map(picture).join("")}</span>
    <div class="burger-paper">
      <strong class="burger-ribbon">${say(won ? (last ? "All eaten up!" : stars === 3 ? "Perfect!" : "Splat-tacular!") : "Pickles win…")}</strong>
      ${won ? burgerStars(stars) : `<p>${say("So close! Another order?")}</p>`}
      <dl><div><dt>${say("Food fight")}</dt><dd>${number(game.score - bonus)}</dd></div>
        ${won ? `<div><dt>${say("Leftover burgers × {count}", { count: game.burgers })}</dt><dd>${number(bonus)}</dd></div><div class="is-total"><dt>${say("Total")}${record ? `<em>${say("New best!")}</em>` : ""}</dt><dd>${number(game.score)}</dd></div>` : ""}</dl>
      <span class="burger-actions">${again}${onward}</span>
    </div></div>`;
}

// Shown for a while; drawn anew it goes on where it was.
function foundMarkup({ clock, found }) {
  const since = clock - found;
  return since < 5 ? `<p class="burger-found" role="status" style="--since:-${since.toFixed(2)}s">${say("A secret level!")}</p>` : "";
}

const BOSS_NAMES = { onion: "Baron Onion", eggplant: "King Eggplant" };

function bossMarkup({ clock, game }) {
  const { boss } = LEVELS[game.levelIndex];
  if (!boss || clock > BOSS_SECONDS || game.phase !== "aim") return "";
  return `<p class="burger-boss" role="status" style="--since:-${clock.toFixed(2)}s">${picture(boss)}<span><small>${say("Boss")}</small><strong>${say(BOSS_NAMES[boss])}</strong></span></p>`;
}

function playMarkup(session, sound) {
  const { game } = session;
  const top = `<div class="burger-top">${round('data-burger-screen="levels"', "‹", "All levels")}<strong class="burger-plate is-menu"><b>${LEVELS[game.levelIndex].secret ? "★" : game.levelIndex + 1}</b><span>${say(LEVELS[game.levelIndex].name)}</span></strong><span class="burger-gap"></span><span class="burger-plate burger-foes" role="img" aria-label="${say("{count} left", { count: foesLeft(game).length })}">${foesLeft(game).map(picture).join("") || "✓"}</span><span class="burger-plate burger-score">${game.score.toLocaleString("en-US")}</span>${sound}${round(`data-burger-level="${game.levelIndex}"`, "↻", "Try again")}</div>${foundMarkup(session)}${bossMarkup(session)}`;
  if (game.phase === "won" || game.phase === "lost") return top + resultMarkup(session);
  const flying = game.phase === "flying";
  const type = flying ? game.bodies.find((body) => body.kind === "burger")?.type : waitingBurgers(game)[0];
  if (!type || (flying && !game.ready)) return top;
  const first = !flying && game.levelIndex === 0 && game.burgers === LEVELS[0].burgers.length;
  const { name, ability } = BURGER_NAMES[type];
  return `${top}<p class="burger-order ${flying ? "is-ready" : ""}">${picture(type)}<span><strong>${say(name)}</strong><small>${say(first ? "Pull the burger back and let go." : ability)}</small></span></p>`;
}

export function burgerHudMarkup(windowId, soundOn) {
  const session = burgerSession(windowId);
  const sound = `<button class="burger-button burger-sound ${soundOn ? "is-on" : ""}" type="button" role="switch" data-sound-option="gameSound" aria-checked="${soundOn}" aria-label="${say("Game sound")}" title="${say("Game sound")}">♪</button>`;
  if (session.screen === "title") return titleMarkup(sound);
  if (session.screen === "story") return storyMarkup(session, sound);
  return session.screen === "levels" ? levelsMarkup(sound) : playMarkup(session, sound);
}

// The points of a result run up, one row after the other.
export function countUp(hud) {
  const rows = [...hud.querySelectorAll("[data-count]")];
  if (!rows.length) return;
  const start = performance.now();
  const frame = (now) => {
    if (!hud.contains(rows[0])) return;
    let going = false;
    rows.forEach((row, index) => {
      const way = Math.min(1, Math.max(0, (now - start - 350 - index * 420) / 620));
      if (way < 1) going = true;
      row.textContent = Math.round(Number(row.dataset.count) * (1 - (1 - way) ** 3)).toLocaleString("en-US");
    });
    if (going) window.requestAnimationFrame(frame);
  };
  frame(start);
}
