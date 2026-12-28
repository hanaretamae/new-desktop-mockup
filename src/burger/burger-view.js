// Draws Sloppy Burger and turns pointer and keys into shots. The rules are in
// burger.js. The stage is a <sloppy-burger data-window="…"> element, which
// paints itself wherever it is put, so thumbnails and copies show the game
// as it stands.
import { BUBBLE_SECONDS, liftedWhere, POKE_SECONDS, RICE_LIFT, RICE_SECONDS, drawBody, drawBottle, drawBurger, drawHold, drawLand, drawLines, drawNoodle, drawPot, PLACES, drawRice, drawSteam, drawString, drawTitle, drawWind, paintFor, riceTime, shape, SWING_SECONDS, titleFigure, titleFigureAt, titleTilt, titleWhere } from "./burger-art.js";
import { VIEW, homeOf, lookAt, moveCamera, throughCamera } from "./burger-camera.js";
import { isNewTo, STORIES, storyLength } from "./burger-scenes.js";
import { MELT_SECONDS, drawMelt, drawStory, stillTime } from "./burger-story.js";
import { blinks, burgerMood, createFeelings, faceFor, feel, foeMood, gaze, hasFace, isMoved, nameOf, pullOf, seedOf } from "./burger-faces.js";
import { MOVE_NAMES, drawMoves, runMoves, startMove } from "./burger-moves.js";
import { WALKTHROUGH } from "./burger-kitchen.js";
import { OPENED, PRESSED, STACK_MS, WRAP_MS, logoLayers, logoMove } from "./burger-logo.js";
import { bossHealth, BURGERS, EPISODES, FINALE_AT, LEVELS, episodesOf, SLING, STICKY, WORLD, clampPull, createGame, flightPath, hasMovers, FOES, keepBest, landIndex, launch, nextLevel, placeOf, readBest, starsFor, stepGame, storedBest, tiltOf, useAbility, waitingBurgers } from "./burger.js";

const REST = { dx: 0, dy: 0 };
const AIM = { dx: -86, dy: 34 }; // where the keyboard starts to aim
const TOUCH_RADIUS = 64;
// The measuring fork holds the band at half degrees, so that a shot is the one its dial says.
const degreesOf = ({ dx, dy }) => Math.round((Math.atan2(dy, -dx) * 360) / Math.PI) / 2;
export function measuredPull(pull) {
  const way = (degreesOf(pull) * Math.PI) / 180;
  const length = Math.hypot(pull.dx, pull.dy);
  return { dx: -Math.cos(way) * length, dy: Math.sin(way) * length };
}
// Switched on before the first shot of a level, its wheels and spatulas go back to where they began.
export function measureBurgers() {
  for (const [windowId, session] of sessions) {
    const { game } = session;
    if (options.angle() && session.screen === "play" && !session.demo && game.phase === "aim" && game.burgers === LEVELS[game.levelIndex].burgers.length) session.game = createGame(game.levelIndex);
    paint(windowId);
  }
}
const KEY_TURN = 0.035;
const MEASURED_TURN = Math.PI / 360;
// How long the last result stays before the game goes back to the stages.
const RESULT_MS = 6000;
const PERFECT_MS = 8600;
// The fireworks for three stars, in seconds from the first one
const SHOTS = [0, 0.45, 0.8, 1.6, 1.62, 1.64, 2.5, 3, 3.4, 4.1, 4.5, 5, 5.05, 5.1];
// How long the sign with the name of a level's master is up
export const BOSS_SECONDS = 3.2;
const sessions = new Map();
const stages = new Set();
// `gameOf`: which of the games a window has, by the name in EPISODES
let options = { gameOf: () => "sloppy", reduced: () => false, angle: () => false, onChange: () => {}, onSound: () => {} };

// Kept over reloads, for all windows: which movies have been seen, in which episodes the secret was found, and
// the best result of each level
const STORAGE_KEY = "new-desktop-mockup/burger-v1";
let progress = loadProgress();
let best = readBest(progress.best);

function loadProgress() {
  let stored = null;
  try {
    stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Then it is a first start.
  }
  // `true` is from when there was only the first movie, `secret` from when there was only one.
  const seen = stored?.seen === true ? [0] : stored?.seen;
  // `found` once named the secret episodes, of one level each: that is the one of the first episode.
  const found = Array.isArray(stored?.found) ? stored.found : stored?.secret === true ? [2] : [];
  return { seen: Array.isArray(seen) ? seen : [], found: found.map((episode) => ({ 2: 0, 5: 3 })[episode] ?? episode), best: stored?.best };
}

function saveProgress(change) {
  progress = { ...progress, ...change };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // It is found again just as easily.
  }
}

export const isLevelOpen = (index) => !LEVELS[index].secret || progress.found.includes(LEVELS[index].from);
export const isEpisodeOpen = (episode) => Boolean(EPISODES[episode]) && LEVELS.some((level, index) => level.episode === episode && isLevelOpen(index));
// How a level is cleared with the fewest burgers: for each its angle and the frame in which it uses its ability (0: never)
export const shotsOf = (index) => WALKTHROUGH[LEVELS[index].name];
// The one after a level, or null at the end of an episode and before a secret nobody has found
export function nextOpenLevel(index) {
  const next = nextLevel(index);
  return next !== null && isLevelOpen(next) ? next : null;
}
// The levels of an episode, each with its place among all of them
export const levelsOf = (episode) => LEVELS.flatMap((level, index) => (level.episode === episode ? [{ level, index }] : []));
// Which episode the list of levels shows
export const burgerEpisode = (windowId) => burgerSession(windowId).episode;
export const burgerGame = (windowId) => options.gameOf(windowId);

// Before the levels of an episode comes its movie, once.
export function showBurgerEpisode(windowId, episode) {
  if (!isEpisodeOpen(episode)) return;
  burgerSession(windowId).episode = episode;
  showBurgerScreen(windowId, STORIES[episode] && !progress.seen.includes(episode) ? "story" : "levels");
}

// "Play!": the first time it goes right into the game, with the movie of the first episode and then
// its first level. After that it leads to the list of the episodes.
export function playBurger(windowId) {
  const game = options.gameOf(windowId);
  if (!isNewTo(game, progress.seen, best)) return showBurgerScreen(windowId, "episodes");
  [burgerSession(windowId).episode] = episodesOf(game);
  showBurgerScreen(windowId, "story");
  burgerSession(windowId).begins = true;
}

// screen: "title", "story" (the movie of an episode), "episodes" and "levels" (choose one), "kitchen" (how each level is
// cleared), "animees" (all movies) or "play".
function createSession(levelIndex, screen = "play", episode = LEVELS[levelIndex].episode) {
  const game = createGame(levelIndex);
  return { screen, episode, game, pull: { ...REST }, aiming: false, drops: [], stains: [], labels: [], blasts: [], sparks: [], moves: [], show: null, demo: null, cinema: null, jiggle: 0, shake: 0, twang: null, pokes: {}, logo: 0, found: -9, camera: homeOf(game.wide), stay: false, clock: 0, record: false, feelings: createFeelings(), beat: 0, shut: false, frame: 0, last: 0 };
}

export function burgerSession(windowId) {
  if (!sessions.has(windowId)) sessions.set(windowId, createSession(0, "title", episodesOf(options.gameOf(windowId))[0]));
  return sessions.get(windowId);
}

export function startBurgerLevel(windowId, levelIndex, melting = false) {
  window.cancelAnimationFrame(burgerSession(windowId).frame);
  const session = { ...createSession(levelIndex), melting };
  sessions.set(windowId, session);
  if (LEVELS[levelIndex].boss) {
    options.onSound(windowId, "boss");
    // He stamps as he comes.
    if (!options.reduced()) session.shake = 0.9;
  }
  paint(windowId);
  run(windowId);
  options.onChange(windowId);
}

// A level plays itself, as its entry in the Kitchen says. Nothing of it counts.
export function startBurgerDemo(windowId, levelIndex) {
  startBurgerLevel(windowId, levelIndex);
  burgerSession(windowId).demo = { shots: shotsOf(levelIndex), shot: 0, frame: 0, settled: 0, wait: LEVELS[levelIndex].boss && !options.reduced() ? 1.6 : 0.7, aim: 0, left: 0 };
  run(windowId);
  options.onChange(windowId);
}

// The walkthrough at the page of an episode
export function showBurgerKitchen(windowId, episode) {
  burgerSession(windowId).episode = episode;
  showBurgerScreen(windowId, "kitchen");
}

// Movies on demand: one, or with `all` that one and all that follow it
export function showBurgerMovie(windowId, episode, all = false) {
  if (!STORIES[episode]) return;
  burgerSession(windowId).episode = episode;
  showBurgerScreen(windowId, "story");
  burgerSession(windowId).cinema = { all };
}
// The movies of a game, by their episodes
export const moviesOf = (game) => episodesOf(game).filter((episode) => STORIES[episode]);

// `melting`: the end of the movie still runs off over the screen.
export function showBurgerScreen(windowId, screen, melting = false) {
  const before = burgerSession(windowId);
  // In the cinema the next movie follows, or the programme is shown again.
  if (before.cinema && screen === "levels") {
    const movies = moviesOf(options.gameOf(windowId));
    const next = before.cinema.over && before.cinema.all ? movies[movies.indexOf(before.episode) + 1] : undefined;
    if (next !== undefined) return showBurgerMovie(windowId, next, true);
    screen = "animees";
  }
  // The movie that somebody new sees goes over into the first level, also when it is skipped.
  if (before.begins && screen === "levels") return startBurgerLevel(windowId, LEVELS.findIndex(({ episode }) => episode === before.episode), melting);
  window.cancelAnimationFrame(before.frame);
  sessions.set(windowId, { ...createSession(0, screen, before.episode), melting });
  if (screen === "story") saveProgress({ seen: [...new Set([...progress.seen, before.episode])] });
  paint(windowId);
  run(windowId);
  options.onChange(windowId);
}

export function burgerBest() {
  return best;
}

export function forgetBurgerBest() {
  best = readBest(null);
  saveProgress({ seen: [], found: [], best: {} });
}

// A level has just been won. After the last one of an episode the game returns to the
// episodes by itself.
function finishLevel(windowId, session) {
  const { game } = session;
  const { score } = best[game.levelIndex];
  session.record = score > 0 && game.score > score;
  best = keepBest(best, game.levelIndex, { stars: starsFor(game), score: game.score });
  saveProgress({ best: storedBest(best) });
  const perfect = starsFor(game) === 3;
  if (!options.reduced()) {
    rainConfetti(session);
    // The first rocket bursts right with the third star.
    if (perfect) session.show = { age: RISE - FINALE_AT, shots: 0 };
  }
  if (nextOpenLevel(game.levelIndex) !== null) return;
  window.setTimeout(() => {
    if (sessions.get(windowId) === session) showBurgerScreen(windowId, "episodes");
  }, perfect ? PERFECT_MS : RESULT_MS);
}

function findSecret(windowId, session) {
  if (session.demo || progress.found.includes(session.episode)) return;
  saveProgress({ found: [...progress.found, session.episode] });
  session.found = session.clock;
  options.onChange(windowId);
}

// Forgets the games of windows that no longer exist.
export function keepBurgerSessions(exists) {
  for (const [windowId, session] of sessions) {
    if (exists(windowId)) continue;
    window.cancelAnimationFrame(session.frame);
    sessions.delete(windowId);
  }
}

function paint(windowId) {
  for (const stage of stages) if (stage.dataset.window === windowId) stage.paint();
}

// A burger flies, or what it has hit still moves while the next one waits.
const isBusy = (game) => game.phase === "flying" || (game.phase === "aim" && game.awake);

// Pots steam, spatulas swing and the title hops also while nobody shoots.
function isLively({ screen, game, clock, melting, demo }) {
  if (demo && game.phase !== "won" && game.phase !== "lost") return true;
  if (melting && clock < MELT_SECONDS) return true;
  if (screen === "story") return true;
  if (options.reduced()) return false;
  return screen === "title" || (screen === "play" && game.phase === "aim" && ((LEVELS[game.levelIndex].boss && clock < BOSS_SECONDS) || hasMovers(game) || game.steam.length > 0 || game.wind.length > 0 || game.bodies.some((body) => body.belt) || game.prize));
}

// In the frames of the search that found the shots, so that they end as they did there. While the band is pulled the
// level stands still.
// While a burger flies, time goes a little slower for the whole stage. Its path stays the same, and so does what it does.
export const FLIGHT_PACE = 0.85;
const paceOf = ({ game, pace = 1 }, seconds) => (game.bodies.some((body) => body.airborne) ? FLIGHT_PACE : Math.min(1, pace + seconds * 0.6));
const FRAME = 1 / 60;
const PULL_SECONDS = 1.1;
const HOLD_SECONDS = 0.35;
export const shotPull = (degrees) => ({ dx: -Math.cos((degrees * Math.PI) / 180) * SLING.reach, dy: Math.sin((degrees * Math.PI) / 180) * SLING.reach });

// With the measuring fork spatulas and wheels wait for the shot, and what still sways or rolls is held after as long
// as in the Kitchen, so that the shot meets the same.
const SETTLE_SECONDS = 5;
function measuredStep(session, seconds) {
  const { game } = session;
  if (game.phase !== "aim") session.settled = 0;
  if (!isBusy(game)) return;
  const step = game.phase === "aim" ? Math.min(seconds, SETTLE_SECONDS - (session.settled ?? 0)) : seconds;
  if (step <= 0) return;
  if (game.phase === "aim") session.settled = (session.settled ?? 0) + step;
  stepGame(game, step);
}

function playDemo(windowId, session, seconds) {
  const { demo, game } = session;
  demo.left += seconds;
  while (demo.left >= FRAME) {
    demo.left -= FRAME;
    const [degrees, abilityAt] = demo.shots[demo.shot] ?? [0, 0];
    if (game.phase === "flying") {
      if (abilityAt && demo.frame === abilityAt) useAbility(game);
      stepGame(game, FRAME);
      demo.frame += 1;
      demo.settled = 0;
      if (game.phase !== "flying") {
        demo.shot += 1;
        demo.wait = 0.5;
      }
    } else if (game.phase !== "aim") return;
    else if (game.awake && demo.settled < SETTLE_SECONDS / FRAME) {
      stepGame(game, FRAME);
      demo.settled += 1;
    } else if (demo.wait > 0) demo.wait -= FRAME;
    else if (demo.shot < demo.shots.length) {
      demo.aim += FRAME;
      const way = Math.min(1, demo.aim / PULL_SECONDS);
      const pull = shotPull(degrees);
      const far = way * way * (3 - 2 * way);
      session.pull = { dx: pull.dx * far, dy: pull.dy * far };
      if (demo.aim < PULL_SECONDS + HOLD_SECONDS) continue;
      Object.assign(demo, { aim: 0, frame: 0 });
      session.pull = { ...REST };
      if (!launch(game, pull.dx, pull.dy)) return;
      session.twang = { ...pull, age: 0 };
      options.onSound(windowId, "shoot");
    } else return;
  }
}

function run(windowId) {
  const session = sessions.get(windowId);
  if (!session || session.frame) return;
  session.last = 0;
  const frame = (now) => {
    session.frame = 0;
    if (sessions.get(windowId) !== session || ![...stages].some((stage) => stage.dataset.window === windowId)) return;
    const seconds = session.last ? Math.min(0.05, (now - session.last) / 1000) : 1 / 60;
    session.last = now;
    const { game } = session;
    const state = () => `${game.phase}/${game.score}/${game.burgers}/${game.ready}`;
    const before = state();
    session.clock += seconds;
    if (session.screen === "story" && session.clock >= storyLength(session.episode)) {
      if (session.cinema) session.cinema.over = true;
      return showBurgerScreen(windowId, "levels", !options.reduced());
    }
    session.pace = paceOf(session, seconds);
    if (session.demo) playDemo(windowId, session, seconds * session.pace);
    else if (options.angle() && session.screen === "play") measuredStep(session, seconds * session.pace);
    else if (isBusy(game) || isLively(session)) stepGame(game, seconds * session.pace);
    if (session.screen === "play") feel(session.feelings, game, seconds);
    for (const event of game.events.splice(0)) {
      addEffects(session, event);
      options.onSound(windowId, event.type === "break" ? event.kind : event.type);
      if (["bounce", "toast"].includes(event.type)) session.jiggle = 0.6;
      if (event.type === "quake") session.shake = 0.4;
      if (event.type === "press" && !options.reduced()) session.shake = 0.22;
      if (event.type === "salvo" && !options.reduced()) session.shake = 0.3;
      if (event.type === "prize") findSecret(windowId, session);
    }
    moveEffects(session, seconds);
    if (session.screen === "play") followFar(session, seconds);
    if (session.show) playShow(windowId, session, seconds);
    paint(windowId);
    if (game.phase === "won" && !before.startsWith("won") && !session.demo) finishLevel(windowId, session);
    if (["won", "lost"].includes(game.phase) && !before.startsWith(game.phase)) options.onSound(windowId, game.phase === "won" ? `won${starsFor(game)}` : "lost");
    if (before !== state()) options.onChange(windowId);
    if (isBusy(game) || isLively(session) || session.drops.length || session.labels.length || session.blasts.length || session.sparks.length || session.moves.length || session.show || isMoved(session.feelings) || session.jiggle > 0 || session.shake > 0 || session.twang || session.camera.still === false) session.frame = window.requestAnimationFrame(frame);
  };
  session.frame = window.requestAnimationFrame(frame);
}

// While nothing else moves only a blink now and then is painted, not every frame.
const BEAT = 1300;
const BLINK = 130;
const winks = new Map();

function wink(windowId) {
  if (winks.has(windowId)) return;
  const tick = (shut) => winks.set(windowId, window.setTimeout(() => {
    const session = sessions.get(windowId);
    if (!session || ![...stages].some((stage) => stage.dataset.window === windowId)) return winks.delete(windowId);
    const wanted = session.screen === "play" && !options.reduced() && !document.hidden;
    if (shut) session.beat += 1;
    session.shut = shut && wanted;
    if (wanted && !session.frame) paint(windowId);
    tick(!shut);
  }, shut ? BEAT - BLINK : BLINK));
  tick(true);
}

// How someone looks: the mood, where the eyes go, and whether they are shut just now
function lookOf(session, who, mood, target) {
  const { beat, shut, game } = session;
  const calm = ["calm", "nervous", "ready"].includes(mood);
  return { clock: game.clock, face: faceFor(mood, nameOf(who), { ...(target && { gaze: gaze(who, target) }), ...(calm && shut && blinks(seedOf(who), beat) && { eyes: "shut" }) }) };
}

// The camera waits while the band is pulled: the pointer has to keep its place.
function followFar(session, seconds) {
  const { game, pull, camera } = session;
  const aims = game.phase === "aim" && (session.aiming || pull.dx || pull.dy);
  if (session.aiming) return;
  const calm = options.reduced();
  session.camera = moveCamera(camera, lookAt(game, { free: !aims && !session.stay, near: camera.near, calm }), seconds, calm);
}

// ---------- Fun on the title ----------

const POKE_SOUNDS = { classic: "spill", cheese: "string", chicken: "flap", big: "flop", fish: "bubble", laap: "sneeze", saioua: "coil", mok: "wrap", jee: "wave", niao: "stick", phet: "spicy", shrimp: "tilt", poon: "noodle", corn: "salvo", durian: "stink" };
const POKE_DROPS = { classic: "spill", cheese: "string", chicken: "flap", fish: "bubble", laap: "sneeze", saioua: "coil", mok: "wrap", jee: "wave", phet: "spicy", shrimp: "tilt", poon: "noodle", corn: "salvo", durian: "stink" };
// What some of them do comes to its end only after a while.
const POKE_ENDS = {
  big: { after: POKE_SECONDS / 2, type: "quake", radius: 420 },
  niao: { after: RICE_SECONDS, type: "press", radius: 200, up: RICE_LIFT },
  fish: { after: BUBBLE_SECONDS, type: "pop", at: (clock, where) => liftedWhere(BUBBLE_SECONDS, clock, where) },
  poon: { after: SWING_SECONDS, type: "letgo" },
};

// The part of the title that a picture of this size shows, where the foes march
function titlePart(width, height) {
  const { scale, x } = stageView(width, height);
  return { span: [-x / scale, (width - x) / scale], still: options.reduced() };
}

function pokeFigure(windowId, name, where) {
  const session = burgerSession(windowId);
  if (session.clock - (session.pokes[name] ?? -9) < (["niao", "fish", "poon", "shrimp"].includes(name) ? riceTime(name) : 0.25)) return;
  const poked = session.clock;
  session.pokes[name] = poked;
  options.onSound(windowId, POKE_SOUNDS[name] || name);
  const { x, y, r } = titleFigure(name, poked, where);
  // What it does goes along with it.
  const now = () => (name === "fish" ? liftedWhere(session.clock - poked, poked, where) : titleWhere(name, session.clock - poked, session.clock, where));
  const who = { springs: 1, get x() { return now().x; }, get y() { return now().y; } };
  if (POKE_DROPS[name]) addEffects(session, { type: POKE_DROPS[name], x, y: y - r * 0.4, radius: 160, side: 1 }, who);
  else if (name === "chili") addEffects(session, { type: "blast", x, y, radius: 110 });
  else if (!POKE_ENDS[name]) addEffects(session, { type: "break", kind: name, x, y });
  if (POKE_ENDS[name]) {
    const { after, type, radius, up = 0, at } = POKE_ENDS[name];
    window.setTimeout(() => {
      if (sessions.get(windowId) !== session) return;
      options.onSound(windowId, type);
      addEffects(session, at ? { type, ...at(poked, where) } : { type, x, y: type === "quake" ? WORLD.ground + 14 : y - up, radius });
      run(windowId);
    }, after * 1000);
  }
  run(windowId);
}

// Squeezed, the word loses sauce to both sides, where it stands on the stage. An opened leaf loses bits.
function squirt(windowId, session, word, type) {
  const stage = [...stages].find((other) => other.dataset.window === windowId && other.clientWidth);
  if (!stage || !word.isConnected || sessions.get(windowId) !== session) return;
  const [box, of] = [word.getBoundingClientRect(), stage.getBoundingClientRect()];
  const zoom = of.width / stage.clientWidth;
  const { scale, x, y } = stageView(stage.clientWidth, stage.clientHeight);
  for (const side of [-0.3, 0.3]) addEffects(session, { type, x: ((box.left + box.width * (0.5 + side) - of.left) / zoom - x) / scale, y: ((box.bottom - box.height * 0.2 - of.top) / zoom - y) / scale });
  run(windowId);
}

const LOGO_SOUNDS = { sloppy: { sloppy: "logo", burger: "stack" }, laos: { sloppy: "paddle", burger: "parcel", laos: "laos" } };

// The words of the logo each have a trick of their own (burger-logo.js); every fifth time it rains
// lettuce.
export function pokeBurgerLogo(windowId, word) {
  const session = burgerSession(windowId);
  session.logo += 1;
  const party = session.logo % 5 === 0;
  const name = word.dataset.burgerLogo;
  const game = options.gameOf(windowId);
  options.onSound(windowId, party ? "prize" : LOGO_SOUNDS[game][name]);
  if (options.reduced()) return;
  for (const layer of word.querySelectorAll("b")) layer.remove();
  const letters = [...word.querySelectorAll("i")];
  const em = parseFloat(getComputedStyle(word).fontSize);
  letters.forEach((letter, index) => {
    for (const old of letter.getAnimations()) old.cancel();
    const { frames, timing } = logoMove(name, index, ((letter.offsetParent === word ? 0 : word.offsetLeft) + word.offsetWidth / 2 - letter.offsetLeft - letter.offsetWidth / 2) / em, game);
    letter.animate(frames, timing);
  });
  for (const { style, frames, timing } of logoLayers(name, game)) {
    const layer = word.appendChild(document.createElement("b"));
    Object.assign(layer.style, style);
    layer.animate(frames, timing).finished.then(() => layer.remove(), () => {});
  }
  if (name === "burger") {
    const laos = game === "laos";
    window.setTimeout(() => squirt(windowId, session, word, laos ? "wrap" : "spill"), laos ? WRAP_MS * OPENED : STACK_MS * PRESSED);
  }
  if (party) rainConfetti(session);
  run(windowId);
}

// ---------- Sauce, crumbs and points ----------

const SAUCE = ["#d8321f", "#f2b01e"];
const CRUMBS = { kheua: "#dcebc0", lime: "#c9ec5a", phet: "#ff5a36", papaya: "#9fd05a", jackfruit: "#ffd84a", bamboo: "#b9c958", basket: "#e0bd76", lantern: "#ffd45e", garlic: "#f6eef2", pumpkin: "#ff9a2e", wafer: "#d9a155", cheese: "#ffc93c", pickle: "#7fb23a", onion: "#e7b4e0", chili: "#ff5a36", eggplant: "#7a45b5", crate: "#eab878", barrel: "#c98444", corn: "#ffd23c", popcorn: "#fff3cf", balloon: "#d8324a", durian: "#cfd46a", soda: "#ffffff", ice: "#dff4fc" };
const PUFFS = { sneeze: ["#f4e3b2", "#ffffff", "#c99a4e"], coil: ["#b0482a", "#7fcb45", "#ffd08a"], tied: ["#86cc58", "#f0d998"], press: ["#fffdf2", "#fff3cf"], wrap: ["#5fae3f", "#86cc58", "#e6cf8a"], wave: ["#8fe0e0", "#ffffff", "#3fb6b8"], stick: ["#ffffff", "#fff8e0"], spicy: ["#ff5a36", "#ffb52e"], string: ["#ffc928", "#fff0a0"], flap: ["#ffffff", "#f6bd5c"], flop: ["#ffffff"], quake: ["#fffaf2", "#e9b9b0", "#d9a155"], prize: ["#ffe066", "#ffffff", "#ffb300"], gone: ["#ffffff", "#f3e6cf"], bubble: ["#bfeaff", "#ffffff"], pop: ["#bfeaff", "#ffffff"], toast: ["#e8b76d", "#ffffff"], snap: ["#f3e2bd"], tilt: ["#ff8f6b", "#cdeff4", "#ffffff"], noodle: ["#fffaf0", "#f0762e", "#7fcb45"], letgo: ["#fffaf0", "#f6cd70"], salvo: ["#ffffff", "#ffe9b0", "#ffd23c"], stink: ["#cfd46a", "#e8ec9a"], ride: ["#f6cd70", "#e2bd74"] };
const CONFETTI = ["#ff5a36", "#ffc928", "#7fcb45", "#fff3cf", "#e48bd3", "#58c3e6"];

// Lettuce, sesame and the rest of the kitchen, from the sky
function rainConfetti(session) {
  for (let index = 0; index < 110; index += 1) {
    session.drops.push({
      x: VIEW.left + Math.random() * (VIEW.right + session.game.wide - VIEW.left),
      y: -20 - Math.random() * 420,
      vx: (Math.random() - 0.5) * 60,
      vy: 120 + Math.random() * 110,
      r: 4 + Math.random() * 5,
      color: CONFETTI[index % CONFETTI.length],
      life: 6,
      paper: Math.random() * 6,
    });
  }
}

const SPARKS = [["#ffe066", "#ffffff"], ["#ff5a36", "#ffd08a"], ["#58c3e6", "#ffffff"], ["#7fcb45", "#fff3a0"], ["#e48bd3", "#ffe0f6"]];
const RISE = 0.34; // as long as the whistle in its sound

// Where the sky ends: high above the stage in a tall window
function skyTop(windowId) {
  const stage = [...stages].find((other) => other.dataset.window === windowId && other.clientWidth);
  if (!stage) return 0;
  const { scale, y } = throughCamera(stageView(stage.clientWidth, stage.clientHeight), homeOf(burgerSession(windowId).game.wide));
  return -y / scale;
}

function playShow(windowId, session, seconds) {
  const { show } = session;
  show.age += seconds;
  while (show.shots < SHOTS.length && show.age >= SHOTS[show.shots]) {
    const x = WORLD.width * (0.08 + ((show.shots * 0.382) % 0.84));
    const y = skyTop(windowId) * 0.8 + 60 + ((show.shots * 97) % 190);
    const [vx, vy] = [(Math.random() - 0.5) * 60, (y - WORLD.ground) / RISE];
    session.sparks.push({ x: x - vx * RISE, y: WORLD.ground, vx, vy, life: RISE, long: RISE, color: "#fff3b8", burst: SPARKS[show.shots % SPARKS.length] });
    options.onSound(windowId, "firework");
    show.shots += 1;
    if (show.shots % 5 === 0) rainConfetti(session);
  }
  if (show.shots >= SHOTS.length) session.show = null;
}

// Two rings, one within the other, and some glitter
function burst(session, { x, y, burst: [outer, inner] }) {
  for (let index = 0; index < 72; index += 1) {
    const ring = index % 3;
    const angle = (index / 72) * Math.PI * 2 + ring;
    const force = [520, 340, 190][ring] * (0.92 + Math.random() * 0.16);
    const long = 0.9 + Math.random() * 0.7;
    session.sparks.push({ x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force, life: long, long, color: ring === 1 ? inner : outer });
  }
}

function moveSparks(session, seconds) {
  for (const spark of session.sparks) {
    spark.x += spark.vx * seconds;
    spark.y += spark.vy * seconds;
    spark.life -= seconds;
    if (spark.burst) {
      if (spark.life <= 0) burst(session, spark);
      continue;
    }
    spark.vx *= 1 - 1.9 * seconds;
    spark.vy = spark.vy * (1 - 1.9 * seconds) + 130 * seconds;
  }
  session.sparks = session.sparks.filter((spark) => spark.life > 0);
}

function drawSparks(ctx, sparks) {
  ctx.lineCap = "round";
  for (const { x, y, vx, vy, life, long, color, burst: rising } of sparks) {
    ctx.globalAlpha = rising ? 1 : Math.min(1, (life / long) * 1.8);
    ctx.strokeStyle = color;
    ctx.lineWidth = rising ? 6 : 4.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - vx * 0.07, y - vy * 0.07);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Whom a picture of an ability follows: the one it has caught, or else the burger
const FOLLOWS = { flap: "burger", string: "burger", flop: "burger", coil: "burger", letgo: "burger", bubble: "bubble", wrap: "wrapped" };
function addMove(session, event, who) {
  const burger = session.game.bodies.find((body) => body.thrown);
  const caught = ["bubble", "wrap"].includes(event.type) && session.game.bodies.find((body) => Math.hypot(body.x - event.x, body.y - event.y) < 30 && (body.bubble > 0 || body.wrapped !== undefined));
  session.moves.push(startMove(event, caught ? burger : event, who ?? (FOLLOWS[event.type] === "burger" ? burger : caught) ?? null));
}

function addEffects(session, event, who = null) {
  const calm = options.reduced();
  if (!calm && MOVE_NAMES.includes(event.type)) addMove(session, event, who);
  const throwDrops = (count, colors, speed) => {
    for (let index = 0; index < (calm ? 0 : count); index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const force = speed * (0.3 + Math.random() * 0.7);
      session.drops.push({
        x: event.x,
        y: event.y,
        vx: Math.cos(angle) * force,
        vy: Math.sin(angle) * force - 90,
        r: 2 + Math.random() * 4,
        color: colors[index % colors.length],
        life: 0.7 + Math.random() * 0.5,
        sauce: colors === SAUCE,
      });
    }
  };
  if (event.type === "break" || event.type === "peel") {
    throwDrops(FOES.includes(event.kind) ? 18 : 11, [CRUMBS[event.kind]], 260);
    if (event.wrapped) throwDrops(20, PUFFS.wrap, 280);
    if (event.points) session.labels.push({ x: event.x, y: event.y, text: String(event.points), age: 0 });
  } else if (event.type === "blast") {
    if (!calm) session.blasts.push({ ...event, age: 0 });
  } else if (PUFFS[event.type]) {
    throwDrops({ quake: 34, prize: 40, sneeze: 60, wave: 24, stick: 18, press: 90, tied: 14, spicy: 22 }[event.type] || 12, PUFFS[event.type], { quake: 380, press: 460, sneeze: 420, spicy: 280 }[event.type] ?? 190);
    // Spray along the whole wave
    if (event.type === "wave") for (let x = 0; x < (calm ? 0 : event.radius); x += 9) session.drops.push({ x: event.x + x, y: WORLD.ground - 6, vx: 150, vy: -330 * (1 - (x / event.radius) * 0.6) * (0.6 + Math.random() * 0.4), r: 3 + Math.random() * 5, color: PUFFS.wave[Math.floor(x / 9) % 3], life: 0.9 });
    if (event.type === "press" && !calm) {
      session.blasts.push({ ...event, age: 0, colors: ["#f1c766", "#fffdf2"] });
      for (const drop of session.drops.slice(-90)) drop.grain = true;
    }
    if (event.type === "quake" && !calm) session.blasts.push({ ...event, age: 0, flat: true });
  } else if (event.type === "gong" || event.type === "bell") {
    for (const radius of calm ? [] : [70, 120]) session.blasts.push({ ...event, radius, age: 0, ring: true, colors: ["#ffe28a", "#ffffff"] });
  } else if (event.type !== "bounce") {
    throwDrops(event.type === "spill" ? 46 : 9, SAUCE, event.type === "spill" ? 330 : 200);
    if (event.type === "splat" && event.y > WORLD.ground - 6) addStain(session, event.x, 7, SAUCE[0]);
  }
}

function addStain(session, x, r, color) {
  session.stains.push({ x, r, color });
  if (session.stains.length > 40) session.stains.shift();
}

function moveEffects(session, seconds) {
  for (const drop of session.drops) {
    if (drop.paper === undefined) drop.vy += 900 * seconds;
    else drop.x += Math.sin(session.clock * 4 + drop.paper) * 50 * seconds;
    drop.x += drop.vx * seconds;
    drop.y += drop.vy * seconds;
    drop.life -= seconds;
    if (drop.y > WORLD.ground) {
      if (drop.sauce) addStain(session, drop.x, drop.r, drop.color);
      drop.life = 0;
    }
  }
  session.drops = session.drops.filter((drop) => drop.life > 0);
  for (const blast of session.blasts) blast.age += seconds;
  session.blasts = session.blasts.filter((blast) => blast.age < 0.38);
  moveSparks(session, seconds);
  session.moves = runMoves(session.moves, seconds * (session.pace ?? 1));
  session.jiggle = Math.max(0, session.jiggle - seconds);
  session.shake = Math.max(0, session.shake - seconds);
  if (session.twang && (session.twang.age += seconds) > 0.9) session.twang = null;
  for (const label of session.labels) label.age += seconds;
  session.labels = session.labels.filter((label) => label.age < 0.9);
}

// ---------- Drawing ----------

// How far the fork is bent: with the pull, and swinging back after the shot.
function forkBend({ pull, twang }) {
  if (!twang) return { x: pull.dx * 0.3, y: pull.dy * 0.16 };
  const swing = Math.cos(twang.age * 42) * Math.exp(-twang.age * 5.5) * 0.3;
  return { x: twang.dx * swing, y: twang.dy * swing * 0.5 };
}

const MELT_OUT = { sloppy: "sauce", laos: "jaew" };
const FORKS = { sloppy: ["#4d5a66", "#dfe7ee"], laos: ["#46561a", "#b4c558"] };
const tine = (side, bend) => ({ x: SLING.x + side * 24 + bend.x, y: SLING.y - 8 + bend.y + Math.abs(bend.x) * 0.12 });

function drawFork(ctx, bend, [dark, light]) {
  const neck = { x: SLING.x + bend.x * 0.34, y: SLING.y + 52 + bend.y * 0.2 };
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [color, width] of [[dark, 13], [light, 8]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(SLING.x, WORLD.ground);
    ctx.quadraticCurveTo(SLING.x, (WORLD.ground + neck.y) / 2, neck.x, neck.y);
    for (const side of [-1, 1]) {
      const tip = tine(side, bend);
      ctx.moveTo(neck.x, neck.y);
      ctx.bezierCurveTo(neck.x + side * 22, neck.y, SLING.x + side * 25 + bend.x * 0.5, SLING.y + 34, tip.x, tip.y);
    }
    ctx.stroke();
  }
}

function drawBand(ctx, side, pull, bend) {
  const tip = tine(side, bend);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y + 6);
  ctx.lineTo(SLING.x + pull.dx - 12, SLING.y + pull.dy + 4);
  ctx.strokeStyle = side < 0 ? "#8f2018" : "#c23a2c";
  // The further it is stretched, the thinner it gets.
  ctx.lineWidth = 8 - (Math.hypot(pull.dx, pull.dy) / SLING.reach) * 3.2;
  ctx.lineCap = "round";
  ctx.stroke();
}

// Empty again, it whips to and fro.
function drawLooseBand(ctx, twang, bend) {
  const [left, right] = [tine(-1, bend), tine(1, bend)];
  const swing = twang ? Math.cos(twang.age * 30) * Math.exp(-twang.age * 5) * -0.8 : 0;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y + 6);
  ctx.quadraticCurveTo(SLING.x + (twang?.dx ?? 0) * swing, SLING.y + 20 + (twang?.dy ?? 0) * swing, right.x, right.y + 6);
  ctx.strokeStyle = "#c23a2c";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.stroke();
}

function drawBlast(ctx, { x, y, radius, age, flat, ring, colors: [outer, inner] = ["#ff9a2e", "#ffffff"] }) {
  const way = Math.min(1, age / 0.38);
  const r = radius * (1 - (1 - way) ** 3);
  ctx.globalAlpha = 1 - way;
  if (!flat && !ring) shape(ctx, "#fff3b8", () => ctx.arc(x, y, r * 0.8, 0, 7), null);
  for (const [color, width] of [[outer, 16], [inner, 5]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, flat ? r * 0.16 : r, 0, 0, 7);
    ctx.strokeStyle = color;
    ctx.lineWidth = width * (1 - way * 0.7);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function moodOf({ screen, game, episode }) {
  const { secret, boss } = LEVELS[game.levelIndex];
  return screen === "levels" && EPISODES[episode].secret ? "night" : screen !== "play" ? "day" : secret ? "night" : boss ? "dusk" : "day";
}

// How much the master of the level can still take, over his head
function drawBossHealth(ctx, game) {
  const left = bossHealth(game);
  const body = left && game.bodies.find((other) => other.boss);
  if (!body) return;
  const width = 104;
  const x = body.x - width / 2;
  const y = body.y - body.r * 2.05 - 12;
  shape(ctx, "#fff6df", () => ctx.roundRect(x - 3, y - 3, width + 6, 16, 8), "#3a1d12", 3);
  shape(ctx, "#5a2a1c", () => ctx.roundRect(x, y, width, 10, 5), null);
  shape(ctx, left > 0.35 ? "#f25a3e" : "#ffb300", () => ctx.roundRect(x, y, Math.max(10, width * left), 10, 5), null);
}

// The measuring fork: of brass, with a dial that says which way the band is pulled. Only for those who switch it on.
const GAUGES = { sloppy: ["#6e4312", "#ffd569"], laos: ["#5c2414", "#e8b04c"] };
const DIAL = { r: SLING.reach + 26, from: -15, to: 90 };
function drawGauge(ctx, pull, bend, [dark, light]) {
  const at = (degrees, r) => [SLING.x - Math.cos((degrees * Math.PI) / 180) * r, SLING.y + Math.sin((degrees * Math.PI) / 180) * r];
  const arc = () => ctx.arc(SLING.x, SLING.y, DIAL.r, Math.PI - (DIAL.from * Math.PI) / 180, Math.PI - (DIAL.to * Math.PI) / 180, true);
  ctx.lineCap = "round";
  for (const [color, width] of [[dark, 21], [light, 16], ["#fff6df", 11]]) {
    ctx.beginPath();
    arc();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.lineCap = "butt";
  for (let degrees = DIAL.from; degrees <= DIAL.to; degrees += 5) {
    const long = degrees % 15 === 0;
    ctx.beginPath();
    ctx.moveTo(...at(degrees, DIAL.r + 5));
    ctx.lineTo(...at(degrees, DIAL.r - (long ? 5 : 0)));
    ctx.strokeStyle = long ? "#b3203a" : dark;
    ctx.lineWidth = long ? 2.4 : 1.2;
    ctx.stroke();
  }
  ctx.font = '800 12px "Trebuchet MS", "Noto Sans JP", sans-serif';
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  for (const degrees of [0, 30, 60, 90]) {
    const [x, y] = at(degrees, DIAL.r + 20);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3.4;
    ctx.strokeText(String(degrees), x, y + 4);
    ctx.fillStyle = "#fff6df";
    ctx.fillText(String(degrees), x, y + 4);
  }
  if (!pull.dx && !pull.dy) return;
  // The hand reaches over the dial.
  const [x, y] = at((Math.atan2(pull.dy, -pull.dx) * 180) / Math.PI, DIAL.r + 9);
  for (const [color, width] of [[dark, 6], ["#ff5a36", 3]]) {
    ctx.beginPath();
    ctx.moveTo(SLING.x + bend.x, SLING.y + bend.y);
    ctx.lineTo(x, y);
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
// Notches on its handle, and the bolt that holds the dial
function drawNotches(ctx, bend, [dark, light]) {
  const neck = { x: SLING.x + bend.x * 0.34, y: SLING.y + 52 + bend.y * 0.2 };
  for (let notch = 0; notch < 8; notch += 1) shape(ctx, dark, () => ctx.rect(SLING.x + (neck.x - SLING.x) * (1 - notch / 8) - 3.5, neck.y + 22 + notch * 12, notch % 2 ? 4 : 7, 1.8), null);
  shape(ctx, light, () => ctx.arc(neck.x, neck.y, 9, 0, 7), dark, 3);
  shape(ctx, "#fff6df", () => ctx.rect(neck.x - 5, neck.y - 1.2, 10, 2.4), null);
}

// The same in figures
function drawAngle(ctx, pull) {
  const { dx, dy } = pull;
  const text = `${degreesOf(pull)}°`.replace("-", "−");
  ctx.font = '900 19px "Trebuchet MS", "Noto Sans JP", sans-serif';
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#3a1d12";
  ctx.fillStyle = "#fff3b8";
  const [x, y] = [SLING.x + dx * 0.5 - 4, SLING.y + dy * 0.5 - 44];
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

function drawStage(canvas, session) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const { clientWidth: width, clientHeight: height } = canvas;
  if (!width || !height) return;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  drawScene(canvas.getContext("2d"), session, viewOf(session, width, height), ratio, width, height);
}

// How far the picture turns when the table tips
const HEEL = 0.075;
const QUEUE_ROOM = 218;

function drawScene(ctx, session, view, ratio, width, height) {
  ctx.setTransform(view.scale * ratio, 0, 0, view.scale * ratio, view.x * ratio, view.y * ratio);
  const area = [-view.x / view.scale, -view.y / view.scale, (width - view.x) / view.scale, (height - view.y) / view.scale];
  const { game, pull } = session;
  const { game: which } = EPISODES[session.episode];
  paintFor(which);
  if (session.screen === "story") {
    drawStory(ctx, session.episode, options.reduced() ? stillTime(session.episode, session.clock) : session.clock, ...area);
    return;
  }
  const scene = ["title", "episodes", "kitchen", "animees"].includes(session.screen) ? episodesOf(which)[0] : session.episode;
  const setting = session.screen === "play" ? placeOf(LEVELS[game.levelIndex]) : EPISODES[scene].place;
  // The ship heels over: all of it, with a margin around the picture.
  const tipped = session.screen === "play" ? tiltOf(game) : session.screen === "title" ? titleTilt(session.clock - (session.pokes.shrimp ?? -9)) : 0;
  const heel = options.reduced() ? 0 : tipped * HEEL;
  if (heel) {
    ctx.translate(WORLD.width / 2, WORLD.ground);
    ctx.rotate(heel);
    ctx.translate(-WORLD.width / 2, -WORLD.ground);
    const margin = Math.max(area[2] - area[0], area[3] - area[1]) * Math.sin(HEEL);
    for (const side of [0, 1, 2, 3]) area[side] += side < 2 ? -margin : margin;
  }
  PLACES[setting](ctx, ...area, moodOf(session), session.screen === "play" ? landIndex(LEVELS[game.levelIndex]) : 0);
  if (session.screen === "play") drawLand(ctx, game.outlines, setting, moodOf(session));
  if (session.screen === "title") drawMoves(ctx, session.moves, "back");
  if (session.screen === "title") drawTitle(ctx, session.clock, session.pokes, which, titlePart(width, height));
  if (session.screen !== "play") {
    drawEffects(ctx, session);
    if (session.melting) drawMelt(ctx, 1 + session.clock / MELT_SECONDS, area, MELT_OUT[which]);
    return;
  }
  if (session.shake) ctx.translate(Math.sin(session.shake * 90) * session.shake * 16, Math.cos(session.shake * 70) * session.shake * 12);
  for (const stain of session.stains) shape(ctx, stain.color, () => ctx.ellipse(stain.x, WORLD.ground + 5, stain.r * 1.9, stain.r * 0.7, 0, 0, 7), null);
  for (const steam of game.steam) drawSteam(ctx, steam, game.clock);
  for (const wind of game.wind) drawWind(ctx, wind, game.clock);
  // The burgers still to come wait beside the fork.
  const queue = waitingBurgers(game);
  const [next] = game.phase === "aim" ? queue.splice(0, 1) : [];
  let place = SLING.x - 44;
  const tension = pullOf(pull);
  const flying = game.bodies.find((body) => body.thrown);
  // All eyes are on the burger, and its own on the foes.
  const seat = flying || { x: SLING.x + pull.dx, y: SLING.y + pull.dy };
  const [foe] = game.bodies.filter(({ kind }) => FOES.includes(kind)).sort((one, other) => Math.hypot(one.x - seat.x, one.y - seat.y) - Math.hypot(other.x - seat.x, other.y - seat.y));
  // Many of them close up, so that the last one does not stand in the slope behind.
  const sizes = queue.map((type) => BURGERS[type].r * 0.76);
  const step = Math.min(1, QUEUE_ROOM / sizes.reduce((sum, r) => sum + 2 * r + 4, 0));
  for (const type of queue) {
    const r = BURGERS[type].r * 0.76;
    place -= (r + 2) * step;
    const waiting = { type, x: place, y: WORLD.ground - r };
    drawBurger(ctx, type, place, WORLD.ground - r, r, 0, lookOf(session, waiting, burgerMood("queue", game, session.feelings, tension), seat));
    place -= (r + 2) * step;
  }
  if (game.prize) (which === "laos" ? drawPot : drawBottle)(ctx, game.prize.x, game.prize.y + Math.sin(session.clock * 1.7) * 5, game.prize.r, session.clock);
  const bend = forkBend(session);
  // The Kitchen always shows the angle, in its pictures and while it plays; elsewhere it has to be switched on.
  const gauge = session.still || Boolean(session.demo) || options.angle();
  if (gauge) drawGauge(ctx, game.phase === "aim" ? pull : REST, bend, GAUGES[which]);
  if (game.phase === "aim") {
    if (pull.dx || pull.dy) {
      flightPath(pull, undefined, undefined, game.wide).forEach((point, index) => shape(ctx, `rgb(255 255 255 / ${0.95 - index * 0.055})`, () => ctx.arc(point.x, point.y, 5 - index * 0.22, 0, 7), "rgb(58 29 18 / 0.35)", 1));
    }
    drawBand(ctx, 1, pull, bend);
  }
  drawFork(ctx, bend, (gauge ? GAUGES : FORKS)[which]);
  if (gauge) drawNotches(ctx, bend, GAUGES[which]);
  if (game.phase === "aim") {
    drawBurger(ctx, next, seat.x, seat.y, BURGERS[next].r, 0, lookOf(session, { type: next, ...seat }, burgerMood("fork", game, session.feelings, tension), foe));
    drawBand(ctx, -1, pull, bend);
  } else drawLooseBand(ctx, session.twang, bend);
  if (gauge && game.phase === "aim" && (pull.dx || pull.dy)) drawAngle(ctx, pull);
  drawMoves(ctx, session.moves, "back");
  const caught = game.string && [game.string.from, game.string.to].map((id) => game.bodies.find((body) => body.id === id));
  if (game.rice) drawRice(ctx, game, STICKY.radius);
  if (caught?.every(Boolean)) drawString(ctx, ...caught, game.string.left);
  drawLines(ctx, LEVELS[game.levelIndex].bodies);
  if (game.noodle) drawNoodle(ctx, game, game.clock);
  for (const body of game.bodies) drawHold(ctx, body);
  // What stands behind first
  for (const body of [...game.bodies].sort((one, other) => Boolean(other.move) - Boolean(one.move))) {
    const look = hasFace(body) && lookOf(session, body, body.thrown ? burgerMood(body, game, session.feelings) : foeMood(body, game, session.feelings, tension), body.thrown ? foe : seat);
    drawBody(ctx, body, look || { jiggle: session.jiggle, clock: game.clock });
  }
  drawBossHealth(ctx, game);
  // Night falls for the fireworks.
  if (!session.demo && starsFor(game) === 3) {
    ctx.fillStyle = "rgb(16 10 48 / 0.72)";
    ctx.fillRect(area[0], area[1], area[2] - area[0], area[3] - area[1]);
  }
  drawEffects(ctx, session);
  if (session.melting) drawMelt(ctx, 1 + session.clock / MELT_SECONDS, area, MELT_OUT[which]);
}

function drawEffects(ctx, session) {
  drawMoves(ctx, session.moves, "front");
  drawSparks(ctx, session.sparks);
  for (const blast of session.blasts) drawBlast(ctx, blast);
  for (const drop of session.drops) {
    if (drop.grain) shape(ctx, drop.color, () => ctx.ellipse(drop.x, drop.y, drop.r * 1.5, drop.r * 0.75, Math.atan2(drop.vy, drop.vx), 0, 7), "#b89a5c", 0.9);
    else if (drop.paper === undefined) shape(ctx, drop.color, () => ctx.arc(drop.x, drop.y, drop.r, 0, 7), null);
    else shape(ctx, drop.color, () => ctx.ellipse(drop.x, drop.y, drop.r, Math.max(0.6, drop.r * Math.abs(Math.sin(session.clock * 5 + drop.paper))), drop.paper, 0, 7), null);
  }
  ctx.textAlign = "center";
  ctx.font = '900 20px "Trebuchet MS", "Noto Sans JP", sans-serif';
  for (const label of session.labels) {
    ctx.globalAlpha = Math.min(1, (0.9 - label.age) * 3);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#3a1d12";
    ctx.fillStyle = "#ffffff";
    ctx.strokeText(label.text, label.x, label.y - 20 - label.age * 34);
    ctx.fillText(label.text, label.x, label.y - 20 - label.age * 34);
    ctx.globalAlpha = 1;
  }
}

// The whole stage always fits; what is left over shows more sky and cloth.
function stageView(width, height) {
  const scale = Math.min(width / WORLD.width, height / WORLD.height);
  return { scale, x: (width - WORLD.width * scale) / 2, y: (height - WORLD.height * scale) * 0.6 };
}

// Only a level is seen through the camera; titles and movies fill the stage as they are.
const viewOf = (session, width, height) => session.screen === "play" ? throughCamera(stageView(width, height), session.camera) : stageView(width, height);

// ---------- The element ----------

class SloppyBurger extends HTMLElement {
  connectedCallback() {
    this.canvas = this.querySelector("canvas") || this.appendChild(document.createElement("canvas"));
    stages.add(this);
    this.resize = new ResizeObserver(() => this.paint());
    this.resize.observe(this);
    this.paint();
    const session = burgerSession(this.dataset.window);
    if (isBusy(session.game) || isLively(session)) run(this.dataset.window);
    wink(this.dataset.window);
    if (this.listening) return;
    this.listening = true;
    this.addEventListener("pointerdown", this.press);
    this.addEventListener("pointermove", this.drag);
    this.addEventListener("pointerup", this.release);
    this.addEventListener("pointercancel", this.cancel);
    this.addEventListener("keydown", this.key);
  }

  disconnectedCallback() {
    stages.delete(this);
    this.resize.disconnect();
  }

  get session() {
    return burgerSession(this.dataset.window);
  }

  paint() {
    drawStage(this.canvas, this.session);
  }

  worldPoint(event) {
    const box = this.getBoundingClientRect();
    const view = viewOf(this.session, box.width, box.height);
    return { x: (event.clientX - box.left - view.x) / view.scale, y: (event.clientY - box.top - view.y) / view.scale };
  }

  get part() {
    const { width, height } = this.getBoundingClientRect();
    return titlePart(width, height);
  }

  figureAt(x, y) {
    return titleFigureAt(x, y, options.gameOf(this.dataset.window), this.session.clock, this.part);
  }

  press(event) {
    const { session } = this;
    if (event.button !== 0) return;
    if (session.screen === "title") {
      const { x, y } = this.worldPoint(event);
      const name = this.figureAt(x, y);
      if (name) pokeFigure(this.dataset.window, name, this.part);
      return;
    }
    if (session.screen !== "play" || session.demo) return;
    if (session.game.phase === "flying") {
      this.act();
      return;
    }
    this.comeBack();
    const point = this.worldPoint(event);
    if (session.game.phase !== "aim" || Math.hypot(point.x - SLING.x - session.pull.dx, point.y - SLING.y - session.pull.dy) > TOUCH_RADIUS) return;
    session.aiming = true;
    session.grip = { x: point.x - session.pull.dx, y: point.y - session.pull.dy };
    this.setPointerCapture(event.pointerId);
  }

  drag(event) {
    const { session } = this;
    if (session.screen === "title") {
      const { x, y } = this.worldPoint(event);
      this.classList.toggle("is-on-figure", Boolean(this.figureAt(x, y)));
      return;
    }
    this.classList.remove("is-on-figure");
    if (!session.aiming) return;
    const point = this.worldPoint(event);
    session.twang = null;
    session.pull = this.held(clampPull(point.x - session.grip.x, point.y - session.grip.y));
    this.creak();
    paint(this.dataset.window);
  }

  held(pull) {
    return options.angle() ? measuredPull(pull) : pull;
  }

  release() {
    if (!this.session.aiming) return;
    this.session.aiming = false;
    this.shoot();
  }

  cancel() {
    this.session.aiming = false;
    this.session.pull = { ...REST };
    paint(this.dataset.window);
  }

  key(event) {
    const { session } = this;
    if (session.screen !== "play" || session.demo || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (session.game.phase === "flying") this.act();
      else if (session.pull.dx || session.pull.dy) this.shoot();
      return;
    }
    const turn = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const power = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if ((!turn && !power) || session.game.phase !== "aim") return;
    event.preventDefault();
    this.comeBack();
    const pull = session.pull.dx || session.pull.dy ? session.pull : AIM;
    const angle = Math.atan2(pull.dy, pull.dx) + (turn || 0) * (options.angle() ? MEASURED_TURN : KEY_TURN);
    const length = Math.max(20, Math.hypot(pull.dx, pull.dy) + (power || 0) * 4);
    session.pull = this.held(clampPull(Math.cos(angle) * length, Math.sin(angle) * length));
    this.creak();
    paint(this.dataset.window);
  }

  // From a foe far away back to the fork, for the next shot
  comeBack() {
    const { session } = this;
    if (session.game.phase !== "aim" || !session.camera.near) return;
    session.stay = true;
    run(this.dataset.window);
  }

  // The band creaks every few steps it is pulled or let back.
  creak() {
    const { session } = this;
    const notch = Math.round(Math.hypot(session.pull.dx, session.pull.dy) / 14);
    if (notch !== session.notch) options.onSound(this.dataset.window, "stretch");
    session.notch = notch;
  }

  shoot() {
    const { session } = this;
    const shot = launch(session.game, session.pull.dx, session.pull.dy);
    if (shot) session.twang = { ...session.pull, age: 0 };
    session.stay = false;
    session.pull = { ...REST };
    if (!shot) {
      paint(this.dataset.window);
      return;
    }
    options.onSound(this.dataset.window, "shoot");
    options.onChange(this.dataset.window);
    run(this.dataset.window);
  }

  act() {
    const { game } = this.session;
    if (useAbility(game)) options.onChange(this.dataset.window);
  }
}

// ---------- Pictures of the Kitchen and of the cinema ----------

const PICTURE = { width: 640, height: 360 };
const pictures = new Map();
const waiting = [];

// One in each frame: many at once would hold everything up.
function drawWaiting() {
  const next = waiting.shift();
  if (!next) return;
  if (next.isConnected) next.show();
  window.requestAnimationFrame(drawWaiting);
}

const settle = (game) => {
  for (let frame = 0; frame < 300 && game.phase === "aim" && game.awake; frame += 1) stepGame(game, FRAME);
};

// The level before shot `number` of its entry, with the way the burger will fly and where to click
function drawShot(ctx, index, number) {
  const session = { ...createSession(index), still: true };
  const { game } = session;
  const shots = shotsOf(index);
  const fly = ([degrees, abilityAt], seen = () => {}) => {
    const { dx, dy } = shotPull(degrees);
    launch(game, dx, dy);
    for (let frame = 0; frame < 1000 && game.phase === "flying"; frame += 1) {
      if (abilityAt && frame === abilityAt) useAbility(game);
      seen(game.bodies.find((body) => body.thrown), frame, abilityAt && frame === abilityAt);
      stepGame(game, FRAME);
    }
  };
  for (const shot of shots.slice(0, number)) {
    fly(shot);
    settle(game);
  }
  game.events = [];
  session.pull = shotPull(shots[number][0]);
  // Of a longer table all is shown, and the marks on it stay as large as elsewhere.
  const stage = stageView(PICTURE.width, PICTURE.height);
  const camera = homeOf(game.wide);
  const large = game.wide ? 1 / camera.zoom : 1;
  drawScene(ctx, session, game.wide ? throughCamera(stage, camera) : stage, 1, PICTURE.width, PICTURE.height);
  const way = [];
  let click = null;
  let over = 0;
  fly(shots[number], (burger, frame, used) => {
    if (!burger || over > 30) return;
    if (used) click = { x: burger.x, y: burger.y };
    if (!burger.airborne) over += 1;
    if (frame % 4 === 0) way.push({ x: burger.x, y: burger.y });
  });
  ctx.lineCap = "round";
  way.forEach(({ x, y }, index) => shape(ctx, index / way.length > 0.8 ? "#ffd34a" : "#ffffff", () => ctx.arc(x, y, 5 * large, 0, 7), "#3a1d12", 1.8 * large));
  if (!click) return;
  // A finger presses here.
  for (const [r, width, color] of [[24, 9, "#3a1d12"], [24, 5, "#ff5a36"]]) {
    ctx.beginPath();
    ctx.arc(click.x, click.y, r * large, 0, 7);
    for (let ray = 0; ray < 8; ray += 1) {
      const turn = (ray / 8) * Math.PI * 2;
      ctx.moveTo(click.x + Math.cos(turn) * 31 * large, click.y + Math.sin(turn) * 31 * large);
      ctx.lineTo(click.x + Math.cos(turn) * 39 * large, click.y + Math.sin(turn) * 39 * large);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width * large;
    ctx.stroke();
  }
}

// A moment of the movie that shows what it is about
function drawPoster(ctx, episode) {
  const view = stageView(PICTURE.width, PICTURE.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
  paintFor(EPISODES[episode].game);
  drawStory(ctx, episode, stillTime(episode, STORIES[episode][4] - 0.1), 0, 0, WORLD.width, WORLD.height);
}

// <burger-shot data-level data-shot> and <burger-poster data-episode> draw themselves once and are kept.
class BurgerPicture extends HTMLElement {
  connectedCallback() {
    if (pictures.has(this.name)) return this.show();
    waiting.push(this);
    if (waiting.length === 1) window.requestAnimationFrame(drawWaiting);
  }

  get name() {
    return Object.values(this.dataset).join("/");
  }

  show() {
    if (!pictures.has(this.name)) {
      const drawn = document.createElement("canvas");
      Object.assign(drawn, PICTURE);
      this.draw(drawn.getContext("2d"));
      pictures.set(this.name, drawn);
    }
    const canvas = Object.assign(document.createElement("canvas"), PICTURE);
    canvas.getContext("2d").drawImage(pictures.get(this.name), 0, 0);
    this.replaceChildren(canvas);
  }
}
class BurgerShot extends BurgerPicture {
  draw(ctx) {
    drawShot(ctx, Number(this.dataset.level), Number(this.dataset.shot));
  }
}
class BurgerPoster extends BurgerPicture {
  draw(ctx) {
    drawPoster(ctx, Number(this.dataset.episode));
  }
}

export function installBurger(settings) {
  options = settings;
  window.customElements.define("burger-shot", BurgerShot);
  window.customElements.define("burger-poster", BurgerPoster);
  window.customElements.define("sloppy-burger", SloppyBurger);
}
