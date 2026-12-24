// Computes the sounds of instruments.js away from the page.
// Gets { name, key, rate }, answers with the same and `channels`.
import { recordingsOf } from "./cast-sound.js";
import { makeSound } from "./instruments.js";
import { loadRecordings } from "./recordings.js";

self.onmessage = async ({ data }) => {
  const [kit, name] = data.name.split(".");
  if (kit.startsWith("system")) await loadRecordings(recordingsOf(name, kit));
  const channels = makeSound(data.name, data.key, data.rate).map((channel) => channel.slice());
  self.postMessage({ ...data, channels }, channels.map((channel) => channel.buffer));
};
