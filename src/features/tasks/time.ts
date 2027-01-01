import type { Day } from './day';

/** An hour on the clock where the phone is, such as '09:05'. */
export type Time = string;

const MINUTES_STEP = 5;

const pad = (value: number) => String(value).padStart(2, '0');

export const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));
export const MINUTES = Array.from({ length: 60 / MINUTES_STEP }, (_, step) =>
  pad(step * MINUTES_STEP),
);

/** The real moment of a day and an hour, with the time zone the phone has now. */
export function momentOf(day: Day, time: Time): Date {
  // Without a zone at the end, the text is read on the phone's own clock.
  return new Date(`${day}T${time}:00`);
}

/** The hour it was on the phone's clock at a moment. */
export function timeOf(moment: Date): Time {
  return `${pad(moment.getHours())}:${pad(moment.getMinutes())}`;
}

/** An hour that is over cannot ring. */
export function hourHasPassed(day: Day | null, time: Time | null, now: Date): boolean {
  return day !== null && time !== null && momentOf(day, time) <= now;
}
