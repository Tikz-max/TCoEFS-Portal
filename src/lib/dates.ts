const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** Last day named in text such as "30 September 2025" or "7-11 Apr 2025"; null if there is none. */
export function parseDayMonthYear(text: string): Date | null {
  const m = /(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9}),?\s+(\d{4})(?!.*\d{4})/.exec(text);
  if (m) {
    const month = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    if (month >= 0) return new Date(Date.UTC(+m[3], month, +m[1], 23, 59, 59));
  }
  const iso = /(\d{4})-(\d{2})-(\d{2})(?!.*\d{4}-)/.exec(text);
  return iso ? new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3], 23, 59, 59)) : null;
}

/** Whether every date in the text has passed. Text without a full date never counts as past. */
export function isPast(text: string, now = new Date()): boolean {
  const d = parseDayMonthYear(text);
  return d !== null && d < now;
}

/** A closing date to print, or a plain line once it has gone by. */
export const upcoming = (text: string, now = new Date()) => (isPast(text, now) ? "Next date to be announced" : text);
