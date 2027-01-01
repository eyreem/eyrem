import { hourHasPassed, momentOf, timeOf } from '@/features/tasks/time';

const NOW = new Date(2026, 11, 31, 10, 0);

it('reads an hour on the clock of the phone', () => {
  expect(momentOf('2026-12-31', '09:05')).toEqual(new Date(2026, 11, 31, 9, 5));
});

it('writes a moment with the clock of the phone', () => {
  expect(timeOf(new Date(2026, 11, 31, 9, 5, 59))).toBe('09:05');
  expect(timeOf(new Date(2026, 11, 31, 0, 0))).toBe('00:00');
});

it.each([
  ['2026-12-31', '09:55', true],
  ['2026-12-31', '10:00', true],
  ['2026-12-31', '10:05', false],
  ['2027-01-01', '00:00', false],
  ['2026-12-30', null, false],
  [null, null, false],
])('an hour that is over: %s %s is %s', (day, time, over) => {
  expect(hourHasPassed(day, time, NOW)).toBe(over);
});
