import type { Play } from '@/robot/RobotProvider';

type Words = { title: string; subtitle: string };

/** What is left to do today. Null while it is not known. */
export type Left = { count: number; next: string | null } | null;

const POKED = ['Hey! That tickles.', 'Again? I like you.', 'Okay okay, enough.'] as const;
const COUNTS = ['Nothing', 'One thing', 'Two things', 'Three things', 'Four things', 'Five things'];

/** What Eyrem says on the home, after what the person last did with it. */
export function greeting({ last, count }: Play, crazy: boolean, now: Date, left: Left): Words {
  if (crazy) return { title: 'Oh, it’s ON.', subtitle: 'Hold on to your calendar.' };
  if (last === 'drop') return { title: 'Wheee!', subtitle: 'Can we do that again?' };
  if (last === 'poke') {
    return {
      title: POKED[(count - 1) % POKED.length] ?? POKED[0],
      subtitle: 'Tap me again, or pull a thread.',
    };
  }
  return { title: last === 'cheer' ? 'Nice work!' : hello(now), subtitle: dayAhead(left) };
}

function hello(now: Date): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning.';
  return hour >= 12 && hour < 18 ? 'Good afternoon.' : 'Good evening.';
}

function dayAhead(left: Left): string {
  if (!left) return 'Pull a thread to start.';
  if (!left.next) return 'Nothing left today. I’ll keep you company.';
  return `${COUNTS[left.count] ?? `${left.count} things`} left today. Next: ${left.next}.`;
}
