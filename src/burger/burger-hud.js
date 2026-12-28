// Signs and buttons over the stage of Sloppy Burger, as markup.
import { LAOS_SASH, laosLetter } from "./burger-laos-word.js";
import { burgerIcon, episodePicture } from "./burger-art.js";
import { burgerSign } from "./burger-signs.js";
import { STORIES, storyLength } from "./burger-scenes.js";
import { BOSS_SECONDS, FLIGHT_PACE, burgerBest, burgerEpisode, burgerGame, burgerSession, isEpisodeOpen, isLevelOpen, levelsOf, moviesOf, shotsOf, nextOpenLevel } from "./burger-view.js";
import { EPISODES, FINALE_AT, LEVELS, episodesOf, foesLeft, knownBurgers, leftoverPoints, nextEpisode, starsFor, waitingBurgers } from "./burger.js";
import { t } from "../i18n.js";
import { escapeText } from "../ui/text.js";

const say = (text, values) => escapeText(t(text, values));

const BURGER_NAMES = {
  classic: { name: "Sloppy burger", ability: "Click in flight: slippery sauce over everything near" },
  cheese: { name: "Cheeseburger", ability: "Click in flight: a cheese string catches the next foe" },
  chicken: { name: "Chicken burger", ability: "Click in flight: flaps, up to three times" },
  big: { name: "Big burger", ability: "Click in flight: belly flop, and the ground shakes" },
  fish: { name: "Fish burger", ability: "Click in flight: a bubble lifts the next foe and drops it" },
  shrimp: { name: "Shrimp burger", ability: "Click in flight: the whole table tips the way it flies" },
  laap: { name: "Laap burger", ability: "Click in flight: toasted rice powder makes everything near sneeze" },
  saioua: { name: "Sai oua burger", ability: "Click in flight: from then on it springs off what it hits" },
  mok: { name: "Mok pa burger", ability: "Click in flight: a banana leaf closes around the next foe" },
  jee: { name: "Khao jee burger", ability: "Click in flight: a wave of the river runs ahead of it" },
  niao: { name: "Khao niao burger", ability: "Click in flight: strands of sticky rice draw in and press what is near" },
  poon: { name: "Khao poon burger", ability: "Click in flight: a noodle holds on to a cloud, and it swings under it and up" },
};
// What differs between the games: the words of the logo, where the secrets are hidden, what is said at the end
const GAMES = {
  sloppy: { words: ["Sloppy", "Burger"], hidden: "A bottle is hidden in episodes 1 to 4.", locked: "Locked. A bottle is hidden in episodes 1 to 4.", perfect: "Perfect!", lost: "Pickles win…" },
  laos: { words: ["Sloppy", "Burger", "Laos"], hidden: "A clay pot is hidden in episodes 1 to 4.", locked: "Locked. A clay pot is hidden in episodes 1 to 4.", perfect: "Saep lai!", lost: "Eggplants win…" },
};

const picture = (name, mood) => `<img class="burger-picture" src="${burgerIcon(name, typeof mood === "string" ? mood : "calm")}" alt="" draggable="false">`;
const wide = (attribute, label, extra = "") => `<button class="burger-button is-wide ${extra}" type="button" ${attribute}>${say(label)}</button>`;
const round = (attribute, sign, label) => `<button class="burger-button" type="button" ${attribute} aria-label="${say(label)}" title="${say(label)}">${sign}</button>`;

export function burgerStars(stars) {
  return `<span class="burger-stars" role="img" aria-label="${say("{count} of 3 stars", { count: stars })}">${[1, 2, 3].map((star) => `<i class="${star <= stars ? "is-lit" : ""}" style="--n:${star}" aria-hidden="true"></i>`).join("")}</span>`;
}

// A pot with the hat of a cook over it, for the walkthrough
const KITCHEN_SIGN = `<svg viewBox="0 0 32 24" width="30" height="22" aria-hidden="true" stroke="#3a1d12" stroke-width="1.800" stroke-linejoin="round" stroke-linecap="round"><path d="M11 12l-.6-3.400C6 8 6.200 2.600 11 2.800c1.600-2.600 8.400-2.600 10 0 4.800-.2 5 5.200.6 5.800L21 12z" fill="#fffaf0"/><path d="M5 15H2v3h3M27 15h3v3h-3" fill="none"/><path d="M5 13h22l-1.200 8c-.2 1.400-1 2-2.400 2H8.600c-1.400 0-2.200-.6-2.400-2z" fill="#e8452c"/><path d="M4 12.500h24" stroke-width="2.600"/></svg>`;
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
    return `<button class="burger-button burger-card burger-episode ${stars === count * 3 ? "is-done" : ""} ${episode.secret ? "is-secret" : ""} ${episode.hard ? "is-hard" : ""} ${open ? "" : "is-locked"}" type="button" data-burger-episode="${index}" aria-label="${escapeText(label)}" ${open ? "" : "disabled"}>
      <img src="${episodePicture(episode, open)}" alt="" draggable="false">
      <small>${say("Episode {number}", { number: episode.number })}${episode.hard ? ` <em>${say("Hard")}</em>` : ""}</small><span class="burger-card-name">${escapeText(name)}</span>
      <span class="burger-episode-note">${open ? `<i class="burger-star" aria-hidden="true"></i>${stars}/${count * 3}` : say(hidden)}</span></button>`;
  }).join("");
  const open = own.filter(isEpisodeOpen);
  return `<div class="burger-top">${round('data-burger-screen="title"', "‹", "Back to the title")}<strong class="burger-plate is-menu">${say("Choose an episode")}</strong><span class="burger-gap"></span>${starPlate(open.reduce((sum, index) => sum + starsOf(index), 0), open.reduce((sum, index) => sum + levelsOf(index).length, 0))}${sound}</div>
    <div class="burger-cards is-episodes">${cards}</div>
    <div class="burger-extras"><button class="burger-button is-wide is-animees" type="button" data-burger-screen="animees">${burgerSign("animees", game)}</button><button class="burger-button is-wide is-kitchen" type="button" data-burger-kitchen="${own[0]}">${burgerSign("kitchen", game)}</button></div>`;
}

// ---------- SloppyBurgerKitchen, the walkthrough ----------

// One picture for each burger: how far to pull back, and when to click
function shotMarkup(index, [degrees, frame], shot) {
  const type = LEVELS[index].burgers[shot];
  return `<li><burger-shot data-level="${index}" data-shot="${shot}" aria-hidden="true"></burger-shot><span>${picture(type)}<b>${`${degrees}°`.replace("-", "−")}</b><small>${say(frame ? "Click after {seconds} s" : "No click", { seconds: (frame / 60 / FLIGHT_PACE).toFixed(1) })}</small></span></li>`;
}

function kitchenMarkup(sound, game, episode) {
  const tabs = episodesOf(game).map((index) => `<button class="burger-button is-wide ${index === episode ? "is-main" : ""}" type="button" data-burger-kitchen="${index}" aria-pressed="${index === episode}" title="${say(EPISODES[index].name)}">${EPISODES[index].secret ? "★" : EPISODES[index].number}</button>`).join("");
  const rows = levelsOf(episode).map(({ level, index }) => {
    const shots = shotsOf(index);
    return `<article class="burger-guide"><header><b>${level.secret ? "★" : level.number}</b><h3>${say(level.name)}</h3><span class="burger-guide-count">${say(shots.length === 1 ? "1 burger" : "{count} burgers", { count: shots.length })}${burgerStars(Math.min(3, level.burgers.length - shots.length + 1))}</span>${wide(`data-burger-demo="${index}"`, "Watch", "is-main")}</header>
      <ol>${shots.map((shot, number) => shotMarkup(index, shot, number)).join("")}</ol>${isLevelOpen(index) ? "" : `<p>${say("Hidden in “{name}”", { name: t(EPISODES[level.from].name) })}</p>`}</article>`;
  }).join("");
  return `<div class="burger-top">${round('data-burger-screen="episodes"', "‹", "All episodes")}<strong class="burger-head">${burgerSign("kitchen", game)}</strong><span class="burger-gap"></span>${sound}</div>
    <div class="burger-page is-kitchen" tabindex="0"><div class="burger-tabs" role="group" aria-label="${say("Choose an episode")}">${tabs}</div><h2>${say("Episode {number}", { number: EPISODES[episode].number })}: ${say(EPISODES[episode].name)}</h2><p>${say("Three stars in every level, with the fewest burgers. Switch the measuring fork on with the dial above: it shows the angle, and the level waits for your shot as it does here. Always pull the band back all the way, once everything stands still.")}</p>${rows}</div>`;
}

// ---------- Animees, the cinema ----------

const minutes = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;
function animeesMarkup(sound, game) {
  const movies = moviesOf(game);
  const cards = movies.map((index) => {
    const name = t(EPISODES[index].name);
    return `<button class="burger-button burger-card burger-episode is-movie" type="button" data-burger-movie="${index}" aria-label="${escapeText(`${t("Watch the movie")}: ${name}`)}">
      <burger-poster data-episode="${index}"></burger-poster><small>${say("Episode {number}", { number: EPISODES[index].number })}</small><span class="burger-card-name">${escapeText(name)}</span><span class="burger-episode-note">${FILM}${minutes(storyLength(index))}</span></button>`;
  }).join("");
  return `<div class="burger-top">${round('data-burger-screen="episodes"', "‹", "All episodes")}<strong class="burger-head">${burgerSign("animees", game)}</strong><span class="burger-gap"></span>${sound}</div>
    <div class="burger-cards is-episodes is-animees">${cards}</div>
    <div class="burger-extras">${wide(`data-burger-movie="${movies[0]}" data-burger-all`, "Play all", "is-main")}</div>`;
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

// After a level that has played itself
function demoMarkup({ game, demo }) {
  const index = game.levelIndex;
  return `<div class="burger-veil"></div><div class="burger-result is-won is-demo" style="--finale:0s" role="status"><span class="burger-hero" aria-hidden="true">${picture(LEVELS[index].burgers[0], "cheer")}</span><div class="burger-paper"><strong class="burger-ribbon">${say("That is how!")}</strong><p>${say(demo.shots.length === 1 ? "1 burger" : "{count} burgers", { count: demo.shots.length })}</p>
      <span class="burger-actions">${wide(`data-burger-demo="${index}"`, "Watch again")}${isLevelOpen(index) ? wide(`data-burger-level="${index}"`, "Try it yourself", "is-main") : ""}${wide(`data-burger-kitchen="${LEVELS[index].episode}"`, "Back to the Kitchen")}</span></div></div>`;
}

function resultMarkup({ game, record }) {
  const won = game.phase === "won";
  const next = nextOpenLevel(game.levelIndex);
  const last = next === null;
  const { episode } = LEVELS[game.levelIndex];
  const words = GAMES[EPISODES[episode].game];
  const after = nextEpisode(episode);
  const following = after !== null && isEpisodeOpen(after);
  const stars = starsFor(game);
  const bonus = won ? leftoverPoints(game) : 0;
  const again = wide(`data-burger-level="${game.levelIndex}"`, "Try again", won ? "" : "is-main");
  const onward = won && !last ? wide(`data-burger-level="${next}"`, "Next level", "is-main") : won && following ? wide(`data-burger-episode="${after}"`, "Next episode", "is-main") : wide('data-burger-screen="levels"', "All levels", won ? "is-main" : "");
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

const BOSS_NAMES = { onion: "Baron Onion", eggplant: "King Eggplant", garlic: "Count Garlic", pumpkin: "Chef Pumpkin", lime: "Grumpy Lime", papaya: "Proud Papaya", phet: "Little Hothead", jackfruit: "Big Jackfruit", chili: "Stoker Chili", corn: "Captain Corn", kheua: "Sly Kheua", durian: "King Durian" };

function bossMarkup({ clock, game }) {
  const { boss } = LEVELS[game.levelIndex];
  if (!boss || clock > BOSS_SECONDS || game.phase !== "aim") return "";
  return `<p class="burger-boss" role="status" style="--since:-${clock.toFixed(2)}s">${picture(boss)}<span><small>${say("Boss")}</small><strong>${say(BOSS_NAMES[boss])}</strong></span></p>`;
}

function playMarkup(session, sound) {
  const { game, demo } = session;
  const top = `<div class="burger-top">${demo ? round(`data-burger-kitchen="${LEVELS[game.levelIndex].episode}"`, "‹", "Back to the Kitchen") : round('data-burger-screen="levels"', "‹", "All levels")}<strong class="burger-plate is-menu"><b>${LEVELS[game.levelIndex].secret ? "★" : LEVELS[game.levelIndex].number}</b><span>${say(LEVELS[game.levelIndex].name)}</span></strong><span class="burger-gap"></span><span class="burger-plate burger-foes" role="img" aria-label="${say("{count} left", { count: foesLeft(game).length })}">${foesLeft(game).map(picture).join("") || "✓"}</span><span class="burger-plate burger-score">${game.score.toLocaleString("en-US")}</span>${sound}${demo ? round(`data-burger-demo="${game.levelIndex}"`, "↻", "Watch again") : round(`data-burger-level="${game.levelIndex}"`, "↻", "Try again")}</div>${foundMarkup(session)}${bossMarkup(session)}`;
  if (demo) return top + (game.phase === "won" ? demoMarkup(session) : `<p class="burger-order is-demo">${KITCHEN_SIGN}<span><strong>SloppyBurgerKitchen</strong><small>${say("Burger {number} of {count}", { number: Math.min(demo.shot + 1, demo.shots.length), count: demo.shots.length })}</small></span></p>`);
  if (game.phase === "won" || game.phase === "lost") return top + resultMarkup(session);
  const flying = game.phase === "flying";
  const type = flying ? game.bodies.find((body) => body.kind === "burger")?.type : waitingBurgers(game)[0];
  if (!type || (flying && !game.ready)) return top;
  const { number, episode, burgers } = LEVELS[game.levelIndex];
  const first = !flying && number === 1 && EPISODES[episode].number === 1 && game.burgers === burgers.length;
  const { name, ability } = BURGER_NAMES[type];
  return `${top}<p class="burger-order ${flying ? "is-ready" : ""}">${picture(type)}<span><strong>${say(name)}</strong><small>${say(first ? "Pull the burger back and let go." : ability)}</small></span></p>`;
}

// A dial, for the switch of the measuring fork
const DIAL_SIGN = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18a9 9 0 0 1 18 0zM12 18l4-6M6.500 14.500l1 .6M9 11.500l.6 1"/></svg>`;

export function burgerHudMarkup(windowId, soundOn, angleOn = false) {
  const session = burgerSession(windowId);
  const sound = `<button class="burger-button burger-sound ${soundOn ? "is-on" : ""}" type="button" role="switch" data-sound-option="gameSound" aria-checked="${soundOn}" aria-label="${say("Game sound")}" title="${say("Game sound")}">♪</button>`;
  const angle = `<button class="burger-button burger-sound ${angleOn ? "is-on" : ""}" type="button" role="switch" data-sound-option="gameAngle" aria-checked="${angleOn}" aria-label="${say("Measuring fork: shows the angle")}" title="${say("Measuring fork: shows the angle")}">${DIAL_SIGN}</button>`;
  if (session.screen === "title") return titleMarkup(sound, burgerGame(windowId));
  if (session.screen === "story") return storyMarkup(sound);
  if (session.screen === "kitchen") return kitchenMarkup(angle + sound, burgerGame(windowId), burgerEpisode(windowId));
  if (session.screen === "animees") return animeesMarkup(sound, burgerGame(windowId));
  if (session.screen === "episodes") return episodesMarkup(sound, burgerGame(windowId));
  return session.screen === "levels" ? levelsMarkup(sound, burgerEpisode(windowId)) : playMarkup(session, (session.demo ? "" : angle) + sound);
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
