// Seconds at which the scenes of the movies of the Sloppy Burger games end, by episode; the secret ones have none
import { LEVELS, episodesOf } from "./burger-levels.js";

export const STORIES = [
  [4.6, 9.4, 13.6, 18, 21.4, 23.6],
  [4.8, 9.6, 14.8, 19.6, 23, 26.6],
  null,
  // Laos: the jar and the river, the night market and the khaen
  [5, 9.8, 14, 18.8, 23, 26],
  [5.6, 10, 14.6, 19.4, 23.2, 27.2],
  null,
];
export const storyLength = (story) => STORIES[story].at(-1);

// Whether somebody is new to a game: neither the movie of its first episode was seen nor a level won.
export function isNewTo(game, seen, best) {
  const episodes = episodesOf(game);
  return !seen.includes(episodes[0]) && !LEVELS.some(({ episode }, index) => episodes.includes(episode) && best[index].stars);
}
