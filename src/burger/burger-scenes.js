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
  // The third episodes: what thaws in the deep freeze, and the gong above the clouds
  [4.8, 10, 14.2, 18.8, 22.4, 25.8],
  [5, 9.8, 14.2, 18.8, 22.8, 26.2],
  // The fourth ones: popcorn over the picnic, and the pot that flies away
  [4.9, 9.6, 13.8, 18.4, 22.2, 25.6],
  [5, 9.6, 14, 18.6, 22.4, 25.8],
];
export const storyLength = (story) => STORIES[story].at(-1);

// Whether somebody is new to a game: neither the movie of its first episode was seen nor a level won.
export function isNewTo(game, seen, best) {
  const episodes = episodesOf(game);
  return !seen.includes(episodes[0]) && !LEVELS.some(({ episode }, index) => episodes.includes(episode) && best[index].stars);
}
