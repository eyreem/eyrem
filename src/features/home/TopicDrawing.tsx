import type { ReactNode } from 'react';
import Svg from 'react-native-svg';

import { Line, Shape } from '@/design/ink';

import type { TopicId } from './topics';

const GRID = { width: 68, height: 62 };
export const DRAWING_RATIO = GRID.height / GRID.width;

const DRAWINGS: Record<TopicId, ReactNode> = {
  gmail: (
    <>
      <Shape d="M4 12L60 8 62 50 6 52Z" />
      <Line d="M5 13L34 34 60 9M6 51L26 30M62 49L42 28" width={3.4} />
      <Shape d="M27 35a7 7 0 1 0 14 0 7 7 0 1 0-14 0Z" fill="spark" />
    </>
  ),
  messages: (
    <>
      <Shape
        d="M8 8Q34 2 58 8 64 24 58 40 46 45 34 44L20 56 20 43Q12 42 7 38 2 22 8 8Z"
        fill="accent"
      />
      <Line d="M19 24h.1M33 23h.1M47 24h.1" color="onAccent" width={6.5} />
    </>
  ),
  notes: (
    <>
      <Shape d="M10 8L50 6 60 17 60 56 12 58Z" />
      <Shape d="M50 6L50 18 60 17Z" fill="accent" />
      <Line d="M20 24L40 23M20 34L50 33M20 44L44 43" width={3.4} />
    </>
  ),
  tasks: (
    <>
      <Shape d="M10 10L56 8 58 56 12 58Z" />
      <Shape d="M24 4L42 3 43 14 25 15Z" fill="metal" />
      <Line d="M19 28l4 5 8-10M19 45l4 5 8-10M38 29L49 28M38 46L49 45" width={3.6} />
    </>
  ),
};

/** What stands for a topic on the home. Its name is always written next to it. */
export function TopicDrawing({ topic, width }: { topic: TopicId; width: number }) {
  return (
    <Svg
      width={width}
      height={width * DRAWING_RATIO}
      viewBox={`0 0 ${GRID.width} ${GRID.height}`}
      aria-hidden
    >
      {DRAWINGS[topic]}
    </Svg>
  );
}
