import { greeting } from '@/features/home/greeting';

it('introduces itself first', () => {
  expect(greeting({ last: 'none', count: 0 }, false).title).toBe('Hey, I’m Eyrem.');
});

it('changes its words at each tap, then starts again', () => {
  const titles = [1, 2, 3, 4].map((count) => greeting({ last: 'poke', count }, false).title);
  expect(new Set(titles.slice(0, 3)).size).toBe(3);
  expect(titles[3]).toBe(titles[0]);
});

it('enjoys being thrown', () => {
  expect(greeting({ last: 'drop', count: 5 }, false).title).toBe('Wheee!');
});

it('is proud after a finished task', () => {
  expect(greeting({ last: 'cheer', count: 1 }, false).title).toBe('Nice work!');
});

it('speaks about the crazy mode as long as it is on', () => {
  expect(greeting({ last: 'poke', count: 2 }, true).title).toBe('Oh, it’s ON.');
});
