// The even beat of a Sound Set: every stroke is [beat it falls on, key, strength, more].
const paced = (beat, strokes) => strokes.map(([count, ...stroke]) => [Number((count * beat).toFixed(3)), ...stroke]);

// `steady` counts in beats of so many seconds, `quick` in halves of them.
export const strokesOf = (beat) => ({
  steady: (...strokes) => paced(beat, strokes),
  quick: (...strokes) => paced(beat / 2, strokes),
});
