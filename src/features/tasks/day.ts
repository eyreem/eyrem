/**
 * A day on the calendar where the phone is, such as '2027-01-04'. It has no hour and no time zone,
 * so it stays the same day when the phone travels. Written this way, days also sort as text.
 */
export type Day = string;

/** A month on the calendar, such as '2027-01'. */
export type Month = string;

const DAYS_IN_WEEK = 7;
/** A month of 31 days that starts on a Sunday touches six weeks. */
const LONGEST_MONTH_WEEKS = 6;

const pad = (value: number) => String(value).padStart(2, '0');

/** The day it is on the phone at this moment. */
export function dayOf(moment: Date): Day {
  return `${moment.getFullYear()}-${pad(moment.getMonth() + 1)}-${pad(moment.getDate())}`;
}

// Days are counted in UTC, where every day has 24 hours. On a phone's own clock some have 23 or 25.
const toUtc = (day: Day) => new Date(`${day}T00:00:00Z`);

export function addDays(day: Day, count: number): Day {
  const date = toUtc(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export const monthOf = (day: Day): Month => day.slice(0, 7);

export function addMonths(month: Month, count: number): Month {
  const date = toUtc(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

/** 0 for a Monday, 6 for a Sunday. */
const placeInWeek = (day: Day) => (toUtc(day).getUTCDay() + 6) % DAYS_IN_WEEK;

/** The weeks of a month, from Monday to Sunday. Places before and after the month are null. */
export function weeksOf(month: Month): (Day | null)[][] {
  const first = `${month}-01`;
  const placesBefore = placeInWeek(first);

  const places = Array.from({ length: LONGEST_MONTH_WEEKS * DAYS_IN_WEEK }, (_, place) => {
    const day = addDays(first, place - placesBefore);
    return monthOf(day) === month ? day : null;
  });
  const weeks = Array.from({ length: LONGEST_MONTH_WEEKS }, (_, week) =>
    places.slice(week * DAYS_IN_WEEK, (week + 1) * DAYS_IN_WEEK),
  );
  return weeks.filter((week) => week.some((day) => day !== null));
}

function write(day: Day, format: Intl.DateTimeFormatOptions): string {
  return toUtc(day).toLocaleDateString('en-GB', { ...format, timeZone: 'UTC' });
}

export function monthLabel(month: Month): string {
  return write(`${month}-01`, { month: 'long', year: 'numeric' });
}

/** The whole date, for screen readers. */
export function longLabel(day: Day): string {
  return write(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** The seven days, from Monday to Sunday, around a day. */
export function weekOf(day: Day): Day[] {
  const monday = addDays(day, -placeInWeek(day));
  return Array.from({ length: DAYS_IN_WEEK }, (_, place) => addDays(monday, place));
}

/** The short name of a day of the week, such as "Fri". */
export const weekdayLabel = (day: Day): string => write(day, { weekday: 'short' });

/** A day as the title of a page: "Today", "Tomorrow", "Wednesday". */
export function dayName(day: Day, today: Day): string {
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  if (day === addDays(today, -1)) return 'Yesterday';
  return write(day, { weekday: 'long' });
}

/** What the title does not say: "Friday 1 January", or "20 January" under "Wednesday". */
export function dateLine(day: Day, today: Day): string {
  const near = day >= addDays(today, -1) && day <= addDays(today, 1);
  return write(day, {
    ...(near && { weekday: 'long' }),
    day: 'numeric',
    month: 'long',
    ...(!sameYear(day, today) && { year: 'numeric' }),
  }).replace(',', '');
}

/** A day in two short words, so that a column of them stays straight: "Sat 2", "21 Feb". */
export function shortLabel(day: Day, today: Day): string {
  if (day === today) return 'Today';
  const near = day > addDays(today, -DAYS_IN_WEEK) && day < addDays(today, DAYS_IN_WEEK);
  if (near) return `${weekdayLabel(day)} ${dateNumber(day)}`;
  return write(day, {
    day: 'numeric',
    month: 'short',
    ...(!sameYear(day, today) && { year: 'numeric' }),
  });
}

/** The day of the month, without a zero in front. */
export const dateNumber = (day: Day): string => String(Number(day.slice(-2)));

const sameYear = (a: Day, b: Day) => a.slice(0, 4) === b.slice(0, 4);
