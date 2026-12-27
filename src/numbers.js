// Small sums that many parts of the system need
export const clamp = (value, minimum = 0, maximum = 1) => Math.max(minimum, Math.min(maximum, value));

// From 0 to 1 without a jerk at either end
export const smooth = (value) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};
