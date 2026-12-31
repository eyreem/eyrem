import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import type { Seat } from './seat';

type Event = 'poke' | 'drop' | 'cheer';

/**
 * What last made the robot hop, and how many times it did so far. The person can poke or drop it.
 * A screen makes it cheer, when something good is done.
 */
export type Play = { last: 'none' | Event; count: number };

type RobotContextValue = {
  seat: Seat | null;
  sitAt: (seat: Seat) => void;
  crazy: boolean;
  toggleCrazy: () => void;
  play: Play;
  playWith: (how: Event) => void;
};

const RobotContext = createContext<RobotContextValue | null>(null);

/** One robot lives above all the screens. Screens tell it where to sit and hear how it is doing. */
export function RobotProvider({ children }: { children: ReactNode }) {
  const [seat, sitAt] = useState<Seat | null>(null);
  const [crazy, setCrazy] = useState(false);
  const [play, setPlay] = useState<Play>({ last: 'none', count: 0 });

  const toggleCrazy = useCallback(() => setCrazy((on) => !on), []);
  const playWith = useCallback(
    (how: Event) => setPlay(({ count }) => ({ last: how, count: count + 1 })),
    [],
  );

  const value = useMemo(
    () => ({ seat, sitAt, crazy, toggleCrazy, play, playWith }),
    [seat, crazy, toggleCrazy, play, playWith],
  );

  return <RobotContext value={value}>{children}</RobotContext>;
}

export function useRobot(): RobotContextValue {
  const value = use(RobotContext);
  if (!value) throw new Error('useRobot needs a RobotProvider above it');
  return value;
}
