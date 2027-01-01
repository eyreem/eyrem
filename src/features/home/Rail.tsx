import Svg from 'react-native-svg';

import { Line } from '@/design/ink';

import { RAIL_HEIGHT } from './layout';

const SIDE = 14;

/** The rail that the threads are tied to, drawn with a hand that shakes a little. */
export function Rail({ width }: { width: number }) {
  const middle = RAIL_HEIGHT / 2;
  return (
    <Svg width={width} height={RAIL_HEIGHT} aria-hidden>
      <Line
        d={`M${SIDE} ${middle + 1}Q${width / 2} ${middle - 5} ${width - SIDE} ${middle}`}
        color="stem"
        width={3.5}
      />
    </Svg>
  );
}
