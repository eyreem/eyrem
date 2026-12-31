import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import type { Seat } from './seat';

/** What the person last did with the robot, and how many times they have played so far. */
export type Play = { last: 'none' | 'poke' | 'drop'; count: number };

type RobotContextValue = {
  seat: Seat | null;
  sitAt: (seat: Seat) => void;
  crazy: boolean;
  toggleCrazy: () => void;
  play: Play;
  playWith: (how: 'poke' | 'drop') => void;
};

const RobotContext = createContext<RobotContextValue | null>(null);

/** One robot lives above all the screens. Screens tell it where to sit and hear how it is doing. */
export function RobotProvider({ children }: { children: ReactNode }) {
  const [seat, sitAt] = useState<Seat | null>(null);
  const [crazy, setCrazy] = useState(false);
  const [play, setPlay] = useState<Play>({ last: 'none', count: 0 });

  const toggleCrazy = useCallback(() => setCrazy((on) => !on), []);
  const playWith = useCallback(
    (how: 'poke' | 'drop') => setPlay(({ count }) => ({ last: how, count: count + 1 })),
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
