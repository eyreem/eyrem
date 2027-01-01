import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { Line, Shape } from '@/design/ink';
import { useLook } from '@/design/look';
import { columnOf, useScreenSize } from '@/design/screen';
import { EYREM_BOTTOM, eyremByTitle } from '@/features/home/layout';
import { THREAD_END } from '@/robot/poses';

export const THREAD_COLUMN = 26;
const THREAD_LEFT = 20 + THREAD_COLUMN / 2;
const THREAD_WIDTH = 2;
const KNOT = 26;
/** In the middle of the first line of a row. */
const KNOT_TOP = 11;
const LOOSEN = 260;

/** How far it comes down before the first day. */
const FALL = 34;

/** The thread on its way from Eyrem's hands, above, to the side of the list. */
export function ThreadStart() {
  const { width } = columnOf(useScreenSize().width);
  const eyrem = eyremByTitle(width);
  const above = EYREM_BOTTOM + THREAD_END * eyrem.width;
  const bottom = above + FALL;

  return (
    <View style={{ height: FALL, pointerEvents: 'none' }}>
      <Svg width={width} height={bottom} style={[styles.start, { top: -above }]} aria-hidden>
        <Line
          d={`M${eyrem.left} 1C${eyrem.left - 40} ${above - 8} ${THREAD_LEFT} ${above} ${THREAD_LEFT} ${bottom}`}
          color="stem"
          width={THREAD_WIDTH}
        />
      </Svg>
    </View>
  );
}

type Props = {
  /** What is tied here: nothing next to a day, a knot for a change, a loop once it is undone. */
  tied?: 'knot' | 'loop';
  /** The thread stops here. */
  last?: boolean;
};

/** The piece of thread next to a row. All of them make one thread. */
export function Thread({ tied, last }: Props) {
  const { palette } = useLook();
  const [first] = useState(tied);

  return (
    <View style={styles.column}>
      <View
        style={[styles.thread, last && styles.short, { backgroundColor: palette.stem }]}
        aria-hidden
      />
      {tied && (
        <Animated.View
          key={tied}
          // It loosens under the eyes of the person, not when the page opens.
          {...(tied !== first && { entering: ZoomIn.duration(LOOSEN) })}
          style={[styles.knot, { backgroundColor: palette.canvas }]}
        >
          <Svg width={KNOT} height={KNOT} viewBox="0 0 26 26" aria-hidden>
            {tied === 'knot' ? (
              <>
                <Line d="M13 0V26" color="stem" width={THREAD_WIDTH} />
                <Shape
                  d="M5 13Q5 6 13 7 21 6 21 13 21 20 13 19 5 20 5 13Z"
                  fill="spark"
                  width={2}
                />
                <Line d="M8 16Q13 15 17 9" width={2} />
              </>
            ) : (
              <Line
                d="M13 0C13 9 23 8 23 14 23 20 11 20 9 14 8 9 13 15 13 26"
                color="stem"
                width={THREAD_WIDTH}
              />
            )}
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  start: { position: 'absolute', left: 0 },
  column: { width: THREAD_COLUMN, alignItems: 'center' },
  thread: { position: 'absolute', top: 0, bottom: 0, width: THREAD_WIDTH },
  short: { bottom: undefined, height: KNOT_TOP + KNOT / 2 },
  knot: { width: KNOT, height: KNOT, marginTop: KNOT_TOP },
});
