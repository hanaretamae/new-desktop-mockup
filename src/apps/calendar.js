// Month arithmetic of the clock popup's calendar. Dates are local days as
// { year, month (0–11), day }.

const toDay = (date) => ({ year: date.getFullYear(), month: date.getMonth(), day: date.getDate() });

export const dayKey = ({ year, month, day }) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

// Always six weeks, so that a calendar keeps its height; from Sunday, or from
// Monday with `weekStart` 1.
export function monthDays(year, month, weekStart = 0) {
  const before = (new Date(year, month, 1).getDay() - weekStart + 7) % 7;
  return Array.from({ length: 42 }, (_, index) => toDay(new Date(year, month, 1 - before + index)));
}

export function addDays(day, count) {
  return toDay(new Date(day.year, day.month, day.day + count));
}

// The same day in another month, or that month's last day.
export function addMonths(day, count) {
  const last = new Date(day.year, day.month + count + 1, 0);
  return { year: last.getFullYear(), month: last.getMonth(), day: Math.min(day.day, last.getDate()) };
}
