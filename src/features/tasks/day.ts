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

/** The weeks of a month, from Monday to Sunday. Places before and after the month are null. */
export function weeksOf(month: Month): (Day | null)[][] {
  const first = `${month}-01`;
  const placesBefore = (toUtc(first).getUTCDay() + 6) % DAYS_IN_WEEK;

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

/** The way a person says a day: "Tomorrow", "Monday", "4 Jan". */
export function dayLabel(day: Day, today: Day): string {
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  if (day === addDays(today, -1)) return 'Yesterday';
  if (day > today && day < addDays(today, DAYS_IN_WEEK)) return write(day, { weekday: 'long' });

  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return write(day, { day: 'numeric', month: 'short', ...(!sameYear && { year: 'numeric' }) });
}
