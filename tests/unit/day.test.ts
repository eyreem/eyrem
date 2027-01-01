import {
  addDays,
  addMonths,
  dateLine,
  dayName,
  dayOf,
  monthLabel,
  shortLabel,
  weekOf,
  weeksOf,
} from '@/features/tasks/day';

it('reads the day from the clock of the phone', () => {
  expect(dayOf(new Date(2027, 0, 4, 0, 0))).toBe('2027-01-04');
  expect(dayOf(new Date(2027, 0, 4, 23, 59))).toBe('2027-01-04');
});

it.each([
  ['2026-12-31', 1, '2027-01-01'],
  ['2028-02-28', 1, '2028-02-29'],
  ['2027-03-01', -1, '2027-02-28'],
  // Clocks change on these days in many countries.
  ['2027-03-28', 1, '2027-03-29'],
  ['2027-10-31', 1, '2027-11-01'],
])('adds days to %s', (day, count, expected) => {
  expect(addDays(day, count)).toBe(expected);
});

it('moves from month to month, across years', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(addMonths('2027-01', -1)).toBe('2026-12');
  expect(monthLabel('2027-01')).toBe('January 2027');
});

describe('the weeks of a month', () => {
  it('start on Monday, with empty places around the month', () => {
    const weeks = weeksOf('2027-01');

    expect(weeks[0]).toEqual([null, null, null, null, '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(weeks.at(-1)?.at(-1)).toBe('2027-01-31');
  });

  it.each([
    ['2027-02', 4, 28],
    ['2028-02', 5, 29],
    ['2027-08', 6, 31],
  ])('of %s hold every day once', (month, weekCount, dayCount) => {
    const weeks = weeksOf(month);

    expect(weeks).toHaveLength(weekCount);
    expect(new Set(weeks.flat().filter(Boolean)).size).toBe(dayCount);
  });
});

it.each(['2026-12-28', '2026-12-31', '2027-01-03'])('finds the week around %s', (day) => {
  const week = weekOf(day);

  expect(week).toHaveLength(7);
  expect(week[0]).toBe('2026-12-28');
  expect(week[6]).toBe('2027-01-03');
});

it.each([
  ['2026-12-30', 'Yesterday', 'Wednesday 30 December', 'Wed 30'],
  ['2026-12-31', 'Today', 'Thursday 31 December', 'Today'],
  ['2027-01-01', 'Tomorrow', 'Friday 1 January 2027', 'Fri 1'],
  ['2027-01-06', 'Wednesday', '6 January 2027', 'Wed 6'],
  ['2027-01-07', 'Thursday', '7 January 2027', '7 Jan 2027'],
  ['2026-12-25', 'Friday', '25 December', 'Fri 25'],
  ['2026-12-24', 'Thursday', '24 December', '24 Dec'],
])('says %s as a person would', (day, name, line, short) => {
  const today = '2026-12-31';
  expect(dayName(day, today)).toBe(name);
  expect(dateLine(day, today)).toBe(line);
  expect(shortLabel(day, today)).toBe(short);
});
