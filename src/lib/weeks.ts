/**
 * Week runs Friday (day 0 of week) through Thursday (day 6 of week).
 * All date operations use plain YYYY-MM-DD strings to avoid timezone issues.
 */

/** Parse a YYYY-MM-DD string into year, month, day components */
function parseDateStr(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.split("-").map(Number);
  return { year: y, month: m, day: d };
}

/** Create a Date object at noon UTC to avoid DST issues */
function toUTCNoon(dateStr: string): Date {
  const { year, month, day } = parseDateStr(dateStr);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

/** Format a Date to YYYY-MM-DD */
function formatDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Add days to a date string */
function addDays(dateStr: string, days: number): string {
  const d = toUTCNoon(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return formatDate(d);
}

/**
 * Get the Friday that starts the week containing the given date.
 * Week: Fri=0, Sat=1, Sun=2, Mon=3, Tue=4, Wed=5, Thu=6
 * JS getUTCDay(): Sun=0, Mon=1, Tue=2, Wed=3, Thu=4, Fri=5, Sat=6
 */
export function getWeekStartFriday(dateStr: string): string {
  const d = toUTCNoon(dateStr);
  const jsDay = d.getUTCDay(); // 0=Sun..6=Sat
  // Map JS day to offset from Friday:
  // Fri(5)->0, Sat(6)->1, Sun(0)->2, Mon(1)->3, Tue(2)->4, Wed(3)->5, Thu(4)->6
  const offsetFromFriday = (jsDay - 5 + 7) % 7;
  return addDays(dateStr, -offsetFromFriday);
}

/** List 7 dates starting from a Friday */
export function listWeekDates(weekStartFriday: string): string[] {
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(weekStartFriday, i));
  }
  return dates;
}

/** Get the week range { start: Friday, end: Thursday } for a date */
export function computeWeekRange(dateStr: string): { start: string; end: string } {
  const start = getWeekStartFriday(dateStr);
  const end = addDays(start, 6);
  return { start, end };
}

/** Get today's date as YYYY-MM-DD in local timezone */
export function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const DAY_NAMES_SHORT = ["sön", "mån", "tis", "ons", "tor", "fre", "lör"];
const MONTH_NAMES_SHORT = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

export function getDayName(dateStr: string): string {
  const d = toUTCNoon(dateStr);
  return DAY_NAMES_SHORT[d.getUTCDay()];
}

export function getDayOfMonth(dateStr: string): number {
  return parseDateStr(dateStr).day;
}

export function formatWeekHeader(start: string, end: string): string {
  const s = toUTCNoon(start);
  const e = toUTCNoon(end);
  const sDay = s.getUTCDate();
  const sMonth = MONTH_NAMES_SHORT[s.getUTCMonth()];
  const eDay = e.getUTCDate();
  const eMonth = MONTH_NAMES_SHORT[e.getUTCMonth()];
  return `fre ${sDay} ${sMonth} – tor ${eDay} ${eMonth}`;
}
