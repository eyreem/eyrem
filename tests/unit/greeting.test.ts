import { greeting, type Left } from '@/features/home/greeting';
import type { Play } from '@/robot/RobotProvider';

const QUIET: Play = { last: 'none', count: 0 };
const at = (hour: number) => new Date(2027, 0, 1, hour);
const say = (play: Play, { crazy = false, hour = 9, left = null as Left } = {}) =>
  greeting(play, crazy, at(hour), left);

it.each([
  [4, 'Good evening.'],
  [5, 'Good morning.'],
  [11, 'Good morning.'],
  [12, 'Good afternoon.'],
  [18, 'Good evening.'],
])('says hello at %i o’clock: %s', (hour, title) => {
  expect(say(QUIET, { hour }).title).toBe(title);
});

it.each([
  [null, 'Pull a thread to start.'],
  [{ count: 0, next: null }, 'Nothing left today. I’ll keep you company.'],
  [{ count: 1, next: 'Call Omar' }, 'One thing left today. Next: Call Omar.'],
  [{ count: 12, next: 'Call Omar' }, '12 things left today. Next: Call Omar.'],
])('tells what is left: %j', (left, subtitle) => {
  expect(say(QUIET, { left }).subtitle).toBe(subtitle);
});

it('changes its words at each tap, then starts again', () => {
  const titles = [1, 2, 3, 4].map((count) => say({ last: 'poke', count }).title);
  expect(new Set(titles.slice(0, 3)).size).toBe(3);
  expect(titles[3]).toBe(titles[0]);
});

it('enjoys being thrown', () => {
  expect(say({ last: 'drop', count: 5 }).title).toBe('Wheee!');
});

it('is proud after a finished task, and still tells what is left', () => {
  const words = say({ last: 'cheer', count: 1 }, { left: { count: 1, next: 'Call Omar' } });
  expect(words).toEqual({
    title: 'Nice work!',
    subtitle: 'One thing left today. Next: Call Omar.',
  });
});

it('speaks about the crazy mode as long as it is on', () => {
  expect(say({ last: 'poke', count: 2 }, { crazy: true }).title).toBe('Oh, it’s ON.');
});
