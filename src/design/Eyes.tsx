import Svg, { G, Path } from 'react-native-svg';

import { useLook } from './look';
import { GLOW, LIGHT } from './material';

/** One happy eye, with its middle at 0, 0. The big robot has the same. */
export const HAPPY_EYE = 'M-64 30C-52-18-26-34 0-34s52 16 64 64C46 2 24-10 0-10s-46 12-64 40z';

const RATIO = 18 / 32;

/** Two small eyes. Open, they shine and need a dark face around them. Closed, they sleep. */
export function Eyes({ open, width = 30 }: { open: boolean; width?: number }) {
  const { palette } = useLook();

  return (
    <Svg width={width} height={width * RATIO} viewBox="0 0 32 18" aria-hidden>
      {open ? (
        [7, 25].map((x) => (
          <G key={x} transform={`translate(${x} 10) scale(0.11)`}>
            <Path d={HAPPY_EYE} stroke={GLOW} strokeOpacity={0.35} strokeWidth={30} />
            <Path d={HAPPY_EYE} fill={LIGHT} />
          </G>
        ))
      ) : (
        <Path
          d="M3 8.500q4 5.500 8 0M21 8.500q4 5.500 8 0"
          fill="none"
          stroke={palette.soft}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      )}
    </Svg>
  );
}
