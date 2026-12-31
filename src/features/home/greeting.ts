import type { Play } from '@/robot/RobotProvider';

type Greeting = { title: string; subtitle: string };

const POKED = ['Hey! That tickles.', 'Again? I like you.', 'Okay okay, enough.'] as const;

/** What the robot says on the home screen, after what the person last did with it. */
export function greeting({ last, count }: Play, crazy: boolean): Greeting {
  if (crazy) return { title: 'Oh, it’s ON.', subtitle: 'Hold on to your calendar.' };
  if (last === 'drop') return { title: 'Wheee!', subtitle: 'Can we do that again?' };
  if (last === 'cheer') return { title: 'Nice work!', subtitle: 'One less thing to carry.' };
  if (last === 'poke') {
    return {
      title: POKED[(count - 1) % POKED.length] ?? POKED[0],
      subtitle: 'Tap me again, or pick a card.',
    };
  }
  return { title: 'Hey, I’m Eyrem.', subtitle: 'Your AI sidekick for the daily chaos.' };
}
