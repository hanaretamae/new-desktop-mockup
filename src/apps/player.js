// Matinee, the media player: films from the disk (films.js) and the soundtracks of Pulse. It is a
// picture that is drawn for the moment it shows, and a sound that goes with it. main.js gives it
// `desk`, which plays pieces and stops the music of Pulse.
import { coverUrl } from "../music/covers.js";
import { PLAYLISTS, TRACKS } from "../music/tracks.js";
import { seekBar, sidebarButton, slider, toolButton, waitRing } from "../ui/components.js";
import { pictureCard } from "../ui/picture-card.js";
import { sidebar } from "../ui/sidebar-search.js";
import { escapeText } from "../ui/text.js";
import { t } from "../i18n.js";
import { FILMS, chapterAt, stillOf, wordsAt } from "./films.js";
import { svgIcon } from "../design/icons.js";

const WHERE = { "swallows.mp4": "/media/HIRUNDO/Holiday", "demo-cut.mp4": "/media/Haybox/Team" };
const films = Object.entries(FILMS).map(([name, film]) => ({ ...film, id: name, group: "Films", path: `${WHERE[name] ?? "~/Videos"}/${name}`, track: TRACKS.find(({ title }) => title === film.sound) }));
// The first piece of every soundtrack
const pieces = PLAYLISTS.map((list, index) => ({ list, index })).filter(({ list }) => list.group === "Soundtracks").map(({ index }) => TRACKS.find(({ playlist }) => playlist === index))
  .map((track) => ({ id: `track-${TRACKS.indexOf(track)}`, group: "Music", title: track.title, length: track.duration, track }));
export const MEDIA = [...films, ...pieces];
export const mediaTime = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
export const mediaOf = (file) => MEDIA.find(({ id }) => id === file.name);

const act = (own, value) => ({ "data-own": own, ...(value !== undefined && { "data-value": value }) });
const small = (item) => (item.draw ? `<svg class="player-still" viewBox="0 0 160 100" aria-hidden="true">${stillOf(item.id)}</svg>` : `<i class="player-still is-cover" style="--cover:${coverUrl(item.track.cover)}"></i>`);

export function playerMarkup(item, { time, playing, loop, words, volume, muted }) {
  const row = (other) => sidebarButton("sidebar-row player-row", other.id, other.id === item.id, `${small(other)}<span><span>${escapeText(t(other.title))}</span><small>${mediaTime(other.length)}</small></span>`);
  const said = words && item.words ? wordsAt(item, time) : "";
  const picture = item.draw
    ? `<svg class="player-picture" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${escapeText(t(item.title))}">${item.draw(time)}</svg><p class="player-words" ${said ? "" : "hidden"}>${escapeText(said && t(said))}</p>`
    : `<div class="player-sound on-aurora"><aurora-light picture="${coverUrl(item.track.cover)}" ${playing ? "moving" : ""}></aurora-light>${pictureCard(coverUrl(item.track.cover), { className: "is-cover", swaying: playing })}</div>`;
  const chapter = item.chapters && t(item.chapters[chapterAt(item, time)][1]);
  return `<div class="content content-settings content-player">
    ${sidebar({ label: t("Media"), className: "settings-sidebar player-sidebar", groups: ["Films", "Music"].map((group) => [t(group), MEDIA.filter((other) => other.group === group).map(row)]) })}
    <div class="player-main">
      <div class="player-stage" data-own="toggle">${picture}<span class="player-wait" hidden>${waitRing()}</span><span class="player-start" ${playing ? "hidden" : ""}>${svgIcon("play")}</span></div>
      <div class="player-bar">
        <div class="player-says"><strong>${escapeText(t(item.title))}</strong><small data-chapter>${escapeText(chapter ?? item.track.subtitle)}</small></div>
        ${seekBar({ label: t("Seek position"), value: time, max: item.length, start: mediaTime(time), end: mediaTime(item.length), playing, className: "player-media-seek", attrs: { "data-own-input": "seek", step: 1 }, startAttrs: { "data-media-time": true } })}
        <div class="player-tools">
          <span>${item.chapters ? toolButton({ icon: "captions", label: t("Subtitles"), active: words, attrs: act("words") }) : ""}${toolButton({ icon: "repeat", label: t("Repeat"), active: loop, attrs: act("loop") })}</span>
          <span class="player-controls"><button class="player-btn" type="button" data-own="step" data-value="-1" aria-label="${escapeText(t(item.chapters ? "Previous chapter" : "Previous"))}">${svgIcon("skipBack")}</button><button class="player-btn player-play" type="button" data-own="toggle" aria-label="${escapeText(t(playing ? "Pause" : "Play"))}">${svgIcon(playing ? "pause" : "play")}</button><button class="player-btn" type="button" data-own="step" data-value="1" aria-label="${escapeText(t(item.chapters ? "Next chapter" : "Next"))}">${svgIcon("skipForward")}</button></span>
          <span>${toolButton({ icon: muted ? "volumeX" : "volume", label: t(muted ? "Sound on" : "Sound off"), attrs: act("mute") })}<span class="player-volume">${slider({ label: t("Volume"), value: volume, max: 100, step: 5, attrs: { "data-own-input": "volume" } })}</span>${toolButton({ icon: "fullscreen", label: t("Full screen"), attrs: act("full") })}</span>
        </div>
      </div>
    </div>
  </div>`;
}

export function createPlayer(desk) {
  const shows = new Map(); // by window: { time, playing, loop, words, volume, muted, id, piece }
  const of = (win) => shows.get(win.id) ?? shows.set(win.id, { time: 0, playing: false, loop: false, words: true, volume: 80, muted: false, places: {} }).get(win.id);
  let frame = 0;

  const itemOf = (win) => desk.entry(win, MEDIA.map((item) => ({ ...item, label: item.title })));
  // What the window shows; another film than before begins where it was left.
  const current = (win) => {
    const show = of(win);
    const item = itemOf(win);
    if (show.id !== item.id) {
      if (show.id) show.places[show.id] = show.time;
      const goesOn = show.playing;
      quiet(show);
      Object.assign(show, { id: item.id, time: show.places[item.id] ?? 0, playing: false });
      if (goesOn) begin(win, show, item);
    }
    return { show, item };
  };
  function quiet(show) {
    show.piece?.stop();
    show.piece = null;
  }
  function listen(show, item) {
    quiet(show);
    const { part, amount = 1, made } = item.track ?? {};
    show.piece = part && !show.muted && show.volume ? desk.piece(part, { from: show.time, amount: (amount * show.volume) / 100, made, own: true }) : null;
    Object.assign(show, { from: show.time, since: performance.now(), asked: performance.now() });
  }
  function begin(win, show, item) {
    if (show.time >= item.length - 0.2) show.time = 0;
    for (const [id, other] of shows) if (id !== win.id && other.playing) stop(other, id);
    desk.quietMusic();
    show.playing = true;
    listen(show, item);
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(run);
  }
  function stop(show, windowId) {
    show.playing = false;
    quiet(show);
    const root = desk.root({ id: windowId });
    if (root) controls(root, show);
  }
  const controls = (root, { playing }) => {
    const button = root.querySelector(".player-play");
    button.innerHTML = svgIcon(playing ? "pause" : "play");
    button.setAttribute("aria-label", t(playing ? "Pause" : "Play"));
    root.querySelector(".player-start").hidden = playing;
    root.querySelector(".player-main").classList.toggle("is-playing", playing);
    root.querySelector(".player-seek").classList.toggle("is-playing", playing);
    root.querySelector(".player-seek").classList.toggle("is-paused", !playing);
    root.querySelector("aurora-light")?.toggleAttribute("moving", playing);
    root.querySelector("picture-card")?.toggleAttribute("swaying", playing);
    if (!playing) root.querySelector(".player-wait").hidden = true;
  };
  // Puts the moment into the window without making it anew
  function draw(root, show, item) {
    const { time } = show;
    const picture = root.querySelector(".player-picture");
    if (picture) picture.innerHTML = item.draw(time);
    const words = root.querySelector(".player-words");
    if (words) {
      const said = show.words ? wordsAt(item, time) : "";
      words.hidden = !said;
      if (said && words.textContent !== t(said)) words.textContent = t(said);
    }
    const second = Math.floor(time);
    const range = root.querySelector("[data-own-input=seek]");
    range.closest(".player-range-wrap").style.setProperty("--seek-progress", (time / item.length).toFixed(4));
    if (root.dataset.second === String(second)) return;
    root.dataset.second = second;
    range.value = second;
    root.querySelector("[data-media-time]").textContent = mediaTime(time);
    if (item.chapters) root.querySelector("[data-chapter]").textContent = t(item.chapters[chapterAt(item, time)][1]);
  }
  function run() {
    let runs = false;
    for (const [id, show] of shows) {
      if (!show.playing) continue;
      const root = desk.root({ id });
      if (!root) { // closed, or put on a shelf
        show.playing = false;
        quiet(show);
        desk.asked();
        continue;
      }
      runs = true;
      const item = MEDIA.find((entry) => entry.id === show.id);
      // The sound knows best where it is; it may need a moment to begin.
      show.time = show.piece ? Math.max(show.from, show.piece.position()) : show.from + (performance.now() - show.since) / 1000;
      root.querySelector(".player-wait").hidden = !(show.piece && show.time === show.from && performance.now() - show.asked > 400);
      if (show.time >= item.length) {
        show.time = show.loop ? 0 : item.length;
        if (show.loop) listen(show, item);
        else {
          stop(show, id);
          desk.asked();
        }
      }
      draw(root, show, item);
    }
    frame = runs ? window.requestAnimationFrame(run) : 0;
  }
  const seek = (win, show, item, time) => {
    show.time = Math.min(item.length, Math.max(0, time));
    if (show.playing) listen(show, item);
    draw(desk.root(win), show, item);
  };

  return {
    render(win) {
      // Drawn for the search alone, the film that runs must go on.
      if (desk.peeks()) return playerMarkup(itemOf(win), { ...of(win), time: 0, playing: false });
      const { show, item } = current(win);
      return playerMarkup(item, show);
    },
    shown: (win) => itemOf(win).title,
    open(win, file) {
      desk.choose(win, file.name);
      window.setTimeout(() => {
        const { show, item } = current(win);
        const root = desk.root(win);
        if (!root || show.playing) return;
        begin(win, show, item);
        controls(root, show);
      });
    },
    act(name, value, win, root, button) {
      const { show, item } = current(win);
      if (name === "toggle") {
        if (show.playing) stop(show, win.id);
        else begin(win, show, item);
        controls(root, show);
      } else if (name === "step") {
        const step = Number(value);
        const starts = item.chapters?.map(([from]) => from) ?? [];
        // Back leads to the beginning of the chapter first.
        const goal = step > 0 ? starts.find((from) => from > show.time) : starts.findLast((from) => from < show.time - 2);
        if (goal !== undefined) seek(win, show, item, goal);
        else if (step < 0 && show.time > 2) seek(win, show, item, 0);
        else desk.choose(win, MEDIA.at((MEDIA.findIndex(({ id }) => id === item.id) + step) % MEDIA.length).id);
      } else if (name === "full") {
        const main = root.querySelector(".player-main");
        if (document.fullscreenElement) document.exitFullscreen();
        else main.requestFullscreen?.().catch(() => desk.toast(t("The browser does not allow full screen here")));
      } else if (name === "mute") {
        show.muted = !show.muted;
        button.innerHTML = svgIcon(show.muted ? "volumeX" : "volume");
        button.setAttribute("aria-label", t(show.muted ? "Sound on" : "Sound off"));
        if (show.playing) listen(show, item);
      } else {
        show[name] = !show[name];
        button.classList.toggle("is-active", show[name]);
        button.setAttribute("aria-pressed", String(show[name]));
        draw(root, show, item);
      }
    },
    input(name, value, win, root, final) {
      const { show, item } = current(win);
      if (name === "seek") return seek(win, show, item, Number(value));
      show.volume = Number(value);
      if (final && show.playing) listen(show, item);
      return undefined;
    },
    key(event, win, root) {
      const { show, item } = current(win);
      const step = { ArrowLeft: -5, ArrowRight: 5 }[event.key];
      if (step && !event.target.matches?.("input")) seek(win, show, item, show.time + step);
      else if (event.key === " " && !event.target.closest?.("button, input")) this.act("toggle", undefined, win, root);
      else if (event.key === "f") this.act("full", undefined, win, root);
      else if (event.key === "m") this.act("mute", undefined, win, root, root.querySelector("[data-own=mute]"));
      else return false;
      return true;
    },
    // The music of Pulse begins: one of them is enough.
    quiet() {
      for (const [id, show] of shows) if (show.playing) stop(show, id);
    },
    reset() {
      this.quiet();
      shows.clear();
      for (const [win] of desk.windows("player")) desk.redraw(win);
    },
  };
}
