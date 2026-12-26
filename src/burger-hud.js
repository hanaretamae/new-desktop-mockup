// Signs and buttons over the stage of Sloppy Burger, as markup.
import { LAOS_SASH, laosLetter } from "./burger-laos-word.js";
import { burgerIcon, episodePicture } from "./burger-art.js";
import { STORIES } from "./burger-scenes.js";
import { BOSS_SECONDS, burgerBest, burgerEpisode, burgerGame, burgerSession, isEpisodeOpen, isLevelOpen, levelsOf, nextOpenLevel } from "./burger-view.js";
import { EPISODES, FINALE_AT, LEVELS, episodesOf, foesLeft, knownBurgers, leftoverPoints, starsFor, waitingBurgers } from "./burger.js";
import { t } from "./i18n.js";
import { escapeText } from "./text.js";

const say = (text, values) => escapeText(t(text, values));

const BURGER_NAMES = {
  classic: { name: "Sloppy burger", ability: "Click in flight: slippery sauce over everything near" },
  cheese: { name: "Cheeseburger", ability: "Click in flight: a cheese string catches the next foe" },
  chicken: { name: "Chicken burger", ability: "Click in flight: flaps, up to three times" },
  big: { name: "Big burger", ability: "Click in flight: belly flop, and the ground shakes" },
  fish: { name: "Fish burger", ability: "Click in flight: a bubble lifts the next foe and drops it" },
  laap: { name: "Laap burger", ability: "Click in flight: toasted rice powder makes everything near sneeze" },
  saioua: { name: "Sai oua burger", ability: "Click in flight: from then on it springs off what it hits" },
  mok: { name: "Mok pa burger", ability: "Click in flight: wraps the next foe up in a banana leaf" },
  jee: { name: "Khao jee burger", ability: "Click in flight: a wave of the river runs ahead of it" },
  niao: { name: "Khao niao burger", ability: "Click in flight: sticky rice, and everything near clings to it" },
};
// What differs between the games: the words of the logo, where the secrets are hidden, what is said at the end
const GAMES = {
  sloppy: { words: ["Sloppy", "Burger"], hidden: "A bottle is hidden in each episode.", locked: "Locked. A bottle is hidden in each episode.", perfect: "Perfect!", lost: "Pickles win…" },
  laos: { words: ["Sloppy", "Burger", "Laos"], hidden: "A clay pot is hidden in each episode.", locked: "Locked. A clay pot is hidden in each episode.", perfect: "Saep lai!", lost: "Eggplants win…" },
};

const picture = (name, mood) => `<img class="burger-picture" src="${burgerIcon(name, typeof mood === "string" ? mood : "calm")}" alt="" draggable="false">`;
const wide = (attribute, label, extra = "") => `<button class="burger-button is-wide ${extra}" type="button" ${attribute}>${say(label)}</button>`;
const round = (attribute, sign, label) => `<button class="burger-button" type="button" ${attribute} aria-label="${say(label)}" title="${say(label)}">${sign}</button>`;

export function burgerStars(stars) {
  return `<span class="burger-stars" role="img" aria-label="${say("{count} of 3 stars", { count: stars })}">${[1, 2, 3].map((star) => `<i class="${star <= stars ? "is-lit" : ""}" style="--n:${star}" aria-hidden="true"></i>`).join("")}</span>`;
}

const FILM = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 6.5C3 5 4 4 5.500 4h13C20 4 21 5 21 6.500v11c0 1.500-1 2.500-2.500 2.500h-13C4 20 3 19 3 17.500zM5 7v2h2V7zm0 4v2h2v-2zm0 4v2h2v-2zm12-8v2h2V7zm0 4v2h2v-2zm0 4v2h2v-2zM10 8.500v7l5.500-3.500z" fill-rule="evenodd"/></svg>`;

// The movies have no words, only a way out.
function storyMarkup(sound) {
  return `<div class="burger-top"><span class="burger-gap"></span>${sound}${round('data-burger-screen="levels"', "»", "Skip")}</div>`;
}

function titleMarkup(sound, game) {
  const { words } = GAMES[game];
  return `<div class="burger-top"><span class="burger-gap"></span>${sound}</div>
    <div class="burger-title"><h2 class="is-${game}" aria-label="${words.join(" ")}">${words.map((word) => `<span data-burger-logo="${word.toLowerCase()}">${word === "Laos" ? LAOS_SASH : ""}${[...word].map((letter, index) => `<i style="--n:${index}">${word === "Laos" ? laosLetter(letter) : letter}</i>`).join("")}</span>`).join("")}</h2>${wide("data-burger-play", "Play!", "is-main is-large")}</div>`;
}

const starsOf = (episode) => levelsOf(episode).reduce((sum, { index }) => sum + burgerBest()[index].stars, 0);
const starPlate = (stars, of) => `<span class="burger-plate"><i class="burger-star" aria-hidden="true"></i>${stars}<small>/${of * 3}</small></span>`;

// First an episode is chosen, then one of its levels.
function episodesMarkup(sound, game) {
  const own = episodesOf(game);
  const { hidden, locked } = GAMES[game];
  const cards = own.map((index) => {
    const episode = EPISODES[index];
    const open = isEpisodeOpen(index);
    const name = open ? t(episode.name) : "？？？";
    const count = levelsOf(index).length;
    const stars = starsOf(index);
    const label = open ? `${t("Episode {number}", { number: episode.number })}: ${name}, ${stars}/${count * 3}` : t(locked);
    return `<button class="burger-button burger-card burger-episode ${stars === count * 3 ? "is-done" : ""} ${episode.secret ? "is-secret" : ""} ${open ? "" : "is-locked"}" type="button" data-burger-episode="${index}" aria-label="${escapeText(label)}" ${open ? "" : "disabled"}>
      <img src="${episodePicture(episode, open)}" alt="" draggable="false">
      <small>${say("Episode {number}", { number: episode.number })}</small><span class="burger-card-name">${escapeText(name)}</span>
      <span class="burger-episode-note">${open ? `<i class="burger-star" aria-hidden="true"></i>${stars}/${count * 3}` : say(hidden)}</span></button>`;
  }).join("");
  const open = own.filter(isEpisodeOpen);
  return `<div class="burger-top">${round('data-burger-screen="title"', "‹", "Back to the title")}<strong class="burger-plate is-menu">${say("Choose an episode")}</strong><span class="burger-gap"></span>${starPlate(open.reduce((sum, index) => sum + starsOf(index), 0), open.reduce((sum, index) => sum + levelsOf(index).length, 0))}${sound}</div>
    <div class="burger-cards is-episodes">${cards}</div>`;
}

function levelsMarkup(sound, episode) {
  const best = burgerBest();
  const cards = levelsOf(episode).map(({ level, index }) => {
    if (!isLevelOpen(index)) {
      const hint = t("Hidden in “{name}”", { name: t(EPISODES[level.from].name) });
      return `<button class="burger-button burger-card is-secret is-locked" type="button" disabled aria-label="${escapeText(`？？？. ${hint}`)}"><b>★</b><span class="burger-card-name">？？？</span><small>${escapeText(hint)}</small></button>`;
    }
    const { stars, score } = best[index];
    const label = `${t("Level {number}: {name}", { number: level.number, name: t(level.name) })}, ${t("{count} of 3 stars", { count: stars })}`;
    return `<button class="burger-button burger-card ${stars ? "is-done" : ""} ${level.secret ? "is-secret" : ""} ${level.boss ? "is-boss" : ""}" type="button" data-burger-level="${index}" aria-label="${escapeText(label)}">
      <b>${level.secret ? "★" : level.number}</b><span class="burger-card-name">${say(level.name)}</span>
      <span class="burger-card-crew">${knownBurgers(level, stars).map(picture).join("") || "？"}</span>
      ${burgerStars(stars)}<small>${score ? score.toLocaleString("en-US") : "–"}</small></button>`;
  }).join("");
  return `<div class="burger-top">${round('data-burger-screen="episodes"', "‹", "All episodes")}<strong class="burger-plate is-menu">${say(EPISODES[episode].name)}</strong><span class="burger-gap"></span>${starPlate(starsOf(episode), levelsOf(episode).length)}${STORIES[episode] ? round('data-burger-screen="story"', FILM, "Watch the movie") : ""}${sound}</div>
    <div class="burger-cards">${cards}</div>`;
}

function resultMarkup({ game, record }) {
  const won = game.phase === "won";
  const next = nextOpenLevel(game.levelIndex);
  const last = next === null;
  const { episode } = LEVELS[game.levelIndex];
  const words = GAMES[EPISODES[episode].game];
  const following = EPISODES[episode + 1]?.game === EPISODES[episode].game && isEpisodeOpen(episode + 1);
  const stars = starsFor(game);
  const bonus = won ? leftoverPoints(game) : 0;
  const again = wide(`data-burger-level="${game.levelIndex}"`, "Try again", won ? "" : "is-main");
  const onward = won && !last ? wide(`data-burger-level="${next}"`, "Next level", "is-main") : won && following ? wide(`data-burger-episode="${episode + 1}"`, "Next episode", "is-main") : wide('data-burger-screen="levels"', "All levels", won ? "is-main" : "");
  const number = (value, late = "") => `<b data-count="${value}" ${late}>${value.toLocaleString("en-US")}</b>`;
  return `<div class="burger-veil ${stars === 3 ? "is-clear" : ""}"></div>${stars === 3 ? `<i class="burger-flash" style="--finale:${FINALE_AT}s" aria-hidden="true"></i>` : ""}<div class="burger-result ${won ? "is-won" : "is-lost"} ${stars === 3 ? "is-perfect" : ""}" style="--finale:${FINALE_AT}s" role="status">
    ${won ? `<i class="burger-rays" aria-hidden="true"></i>` : ""}
    <span class="burger-hero" aria-hidden="true">${won ? picture(LEVELS[game.levelIndex].burgers[0], "cheer") : [...new Set(foesLeft(game))].slice(0, 3).map((name) => picture(name, "smug")).join("")}</span>
    <div class="burger-paper">
      <strong class="burger-ribbon">${say(won ? (last ? "All eaten up!" : stars === 3 ? words.perfect : "Splat-tacular!") : words.lost)}</strong>
      ${won ? burgerStars(stars) : `<p>${say("So close! Another order?")}</p>`}
      <dl><div><dt>${say("Food fight")}</dt><dd>${number(game.score - bonus)}</dd></div>
        ${won ? `<div><dt>${say("Leftover burgers × {count}", { count: game.burgers })}</dt><dd>${number(bonus)}</dd></div><div class="is-total"><dt>${say("Total")}${record ? `<em>${say("New best!")}</em>` : ""}</dt><dd>${number(game.score)}</dd></div>` : ""}</dl>
      <span class="burger-actions">${again}${onward}</span>
    </div></div>`;
}

// Shown for a while; drawn anew it goes on where it was.
function foundMarkup({ clock, found }) {
  const since = clock - found;
  return since < 5 ? `<p class="burger-found" role="status" style="--since:-${since.toFixed(2)}s">${say("A secret recipe!")}</p>` : "";
}

const BOSS_NAMES = { onion: "Baron Onion", eggplant: "King Eggplant", garlic: "Count Garlic", pumpkin: "Chef Pumpkin", lime: "Grumpy Lime", papaya: "Proud Papaya", phet: "Little Hothead", jackfruit: "Big Jackfruit" };

function bossMarkup({ clock, game }) {
  const { boss } = LEVELS[game.levelIndex];
  if (!boss || clock > BOSS_SECONDS || game.phase !== "aim") return "";
  return `<p class="burger-boss" role="status" style="--since:-${clock.toFixed(2)}s">${picture(boss)}<span><small>${say("Boss")}</small><strong>${say(BOSS_NAMES[boss])}</strong></span></p>`;
}

function playMarkup(session, sound) {
  const { game } = session;
  const top = `<div class="burger-top">${round('data-burger-screen="levels"', "‹", "All levels")}<strong class="burger-plate is-menu"><b>${LEVELS[game.levelIndex].secret ? "★" : LEVELS[game.levelIndex].number}</b><span>${say(LEVELS[game.levelIndex].name)}</span></strong><span class="burger-gap"></span><span class="burger-plate burger-foes" role="img" aria-label="${say("{count} left", { count: foesLeft(game).length })}">${foesLeft(game).map(picture).join("") || "✓"}</span><span class="burger-plate burger-score">${game.score.toLocaleString("en-US")}</span>${sound}${round(`data-burger-level="${game.levelIndex}"`, "↻", "Try again")}</div>${foundMarkup(session)}${bossMarkup(session)}`;
  if (game.phase === "won" || game.phase === "lost") return top + resultMarkup(session);
  const flying = game.phase === "flying";
  const type = flying ? game.bodies.find((body) => body.kind === "burger")?.type : waitingBurgers(game)[0];
  if (!type || (flying && !game.ready)) return top;
  const { number, episode, burgers } = LEVELS[game.levelIndex];
  const first = !flying && number === 1 && EPISODES[episode].number === 1 && game.burgers === burgers.length;
  const { name, ability } = BURGER_NAMES[type];
  return `${top}<p class="burger-order ${flying ? "is-ready" : ""}">${picture(type)}<span><strong>${say(name)}</strong><small>${say(first ? "Pull the burger back and let go." : ability)}</small></span></p>`;
}

export function burgerHudMarkup(windowId, soundOn) {
  const session = burgerSession(windowId);
  const sound = `<button class="burger-button burger-sound ${soundOn ? "is-on" : ""}" type="button" role="switch" data-sound-option="gameSound" aria-checked="${soundOn}" aria-label="${say("Game sound")}" title="${say("Game sound")}">♪</button>`;
  if (session.screen === "title") return titleMarkup(sound, burgerGame(windowId));
  if (session.screen === "story") return storyMarkup(sound);
  if (session.screen === "episodes") return episodesMarkup(sound, burgerGame(windowId));
  return session.screen === "levels" ? levelsMarkup(sound, burgerEpisode(windowId)) : playMarkup(session, sound);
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
