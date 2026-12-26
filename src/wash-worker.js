// Works out the light of the Wash wallpaper away from the page (wash-light.js). Gets { id, layer, tone,
// width, height, top, bottom }, answers with the dots of these rows.
import { washLight } from "./wash-light.js";

self.onmessage = ({ data: { id, tone, width, height, ...part } }) => {
  const dots = washLight(tone, width, height, part);
  self.postMessage({ id, dots }, [dots.buffer]);
};
