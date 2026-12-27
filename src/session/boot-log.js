// What the console shows while the system starts and ends: Escape opens it there, as on
// other systems, and nothing on the screen says so. Always in English, like every console.
// All programs in it are made up, as the system is; none has the name of a real one. The
// first of them, Wickline, starts the others: it lights them, and puts them out at the end.
// No DOM; session-view.js draws it.
import { COMPUTER, CORES, PROCESSOR } from "../computer.js";
import { OS_NAME } from "./session.js";

const lit = (text) => ["lit", text];
const out = (text) => ["out", text];
const plain = (text) => ["", text];

// [name, what it is for], in the order in which they are lit
export const LAMPS = [
  ["Sockethand", "devices"],
  ["Pagewell", "journal"],
  ["Noonmark", "clock"],
  ["Bellrunner", "messages between programs"],
  ["Causewright", "network"],
  ["Shortreach", "wireless devices"],
  ["Overtune", "sound"],
  ["Emberkeep", "power"],
  ["Doorwarden", "users and their sessions"],
];
const named = ([name, what]) => `${name.padEnd(12)} ${what}`;

const START = [
  plain("First Light: loading Shorthorn from drive 1 ..."),
  plain("[    0.000000] Shorthorn kernel 6.0, build 4075"),
  plain("[    0.000000] options: root=shorthorn quiet"),
  plain(`[    0.214077] processor: ${PROCESSOR}, ${CORES} cores`),
  plain(`[    0.316540] memory: ${COMPUTER.memory} MB`),
  plain("[    0.598310] drive 1: solid state, 512 GB"),
  plain("[    0.871265] loamfs: volume \"shorthorn\" is clean"),
  plain("[    1.032418] handing over to Wickline"),
  plain(""),
  plain(`Welcome to ${OS_NAME}!`),
  plain(""),
  lit("volume /"),
  lit("volume /boot"),
  lit("volume /home"),
  ...LAMPS.map((lamp) => lit(named(lamp))),
  plain(""),
  lit(named(["Long Login", "sign-in screen"])),
  plain("All lamps are lit."),
];

const END = [
  out(named(["Horness", "shell"])),
  out(named(["Aurora", "windows"])),
  out(named(["Long Login", "sign-in screen"])),
  plain(""),
  ...LAMPS.toReversed().map((lamp) => out(named(lamp))),
  plain(""),
  out("volume /home"),
  out("volume /boot"),
  out("volume /"),
  plain("[ 4075.118204] loamfs: everything is written"),
  plain("[ 4075.402911] Wickline: all lamps are out"),
];

// The log of a stage and how long it takes, in ms
const LOGS = {
  boot: { takes: 4900, lines: START },
  shutdown: { takes: 6000, lines: [...END, plain("[ 4075.431377] power off")] },
  restart: { takes: 6000, lines: [...END, plain("[ 4075.431377] starting again")] },
};

export const hasLog = (stage) => Object.hasOwn(LOGS, stage);

// Some things are done at once and others take a moment, but always the same ones.
const pause = (index) => 0.35 + ((index * 7) % 5) * 0.33;

// What has happened `passed` ms after the stage began, as [mark, text]
export function logAt(stage, passed) {
  const { takes, lines } = LOGS[stage];
  const all = lines.reduce((sum, _, index) => sum + pause(index), 0);
  let time = 0;
  return lines.filter((_, index) => {
    time += (pause(index) / all) * takes;
    return time <= passed;
  });
}
