import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Button } from '@/design/Button';
import { useLook } from '@/design/look';
import { useLoop } from '@/design/motion';
import { Text } from '@/design/Text';
import { PlayfulEyrem } from '@/robot/PlayfulEyrem';

import { timeOf } from '../tasks/time';
import { nextFreeMoment, type Said } from './conversation';
import type { ChatState } from './useChat';

const EYREM_WIDTH = 108;
const THOUGHT_MS = 1_500;
/** The bubbles of a thought, from the head to the words above: where, and how large. */
const BUBBLES = [
  { left: 100, top: 20, size: 6 },
  { left: 110, top: 8, size: 9 },
  { left: 124, top: -8, size: 13 },
];

type Props = {
  state: ChatState;
  /** The last thing that was said, if any. */
  last: Said | undefined;
  onRetry: () => void;
};

/** Eyrem, over the field. What it says about itself has one place, so nothing moves. */
export function EyremSide({ state, last, onRetry }: Props) {
  const doing = state === 'thinking' || state === 'talking' ? state : null;

  return (
    <View style={styles.side}>
      <PlayfulEyrem pose="waiting" width={EYREM_WIDTH} doing={doing} />
      {state === 'thinking' && <Thought />}
      <View style={styles.aside}>
        <View accessibilityLiveRegion="polite">
          <Text variant="small" color="soft">
            {wordsFor(state, last)}
          </Text>
        </View>
        {!doing && last?.role === 'user' && <Button label="Try again" onPress={onRetry} />}
      </View>
    </View>
  );
}

/** Bubbles that come out one after the other, as in a comic. */
function Thought() {
  const progress = useLoop(THOUGHT_MS);
  return BUBBLES.map((bubble, index) => (
    <Bubble key={index} {...bubble} index={index} progress={progress} />
  ));
}

type BubbleProps = (typeof BUBBLES)[number] & { index: number; progress: SharedValue<number> };

function Bubble({ left, top, size, index, progress }: BubbleProps) {
  const { palette } = useLook();
  const style = useAnimatedStyle(() => {
    // Its turn comes a little after the one before. Without movement, all of them are there.
    const turn = (progress.get() - index * 0.16 + 1) % 1;
    const there = 0.5 + 0.5 * Math.cos(turn * 2 * Math.PI);
    return { opacity: 0.25 + 0.75 * there, transform: [{ scale: 0.7 + 0.3 * there }] };
  });

  return (
    <Animated.View
      aria-hidden
      style={[
        styles.bubble,
        { left, top, width: size, height: size, borderRadius: size / 2 },
        { backgroundColor: palette.accent },
        style,
      ]}
    />
  );
}

function wordsFor(state: ChatState, last: Said | undefined): string {
  switch (state) {
    case 'quiet':
      if (last?.role === 'user') return 'I did not answer this.';
      if (last?.ended === 'cut') return 'That was long. Ask me to go on.';
      return last?.ended === 'stopped' ? 'Okay, I stopped.' : 'I’m listening.';
    case 'thinking':
      return 'Let me think…';
    case 'talking':
      return '';
    case 'offline':
      return 'I can’t reach the server. Is the internet on?';
    case 'lost':
      return 'I lost my words on the way.';
    case 'not saved':
      return 'This phone could not save that. Is it full?';
    case 'used_up':
      return `We talked a lot today. I can answer again at ${timeOf(nextFreeMoment(new Date()))}.`;
    case 'unauthorized':
    case 'invalid':
    case 'repeated':
    case 'unavailable':
      return 'I can’t think right now. Give me a minute.';
  }
}

const styles = StyleSheet.create({
  side: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  bubble: { position: 'absolute' },
  aside: { flex: 1, alignItems: 'flex-start', gap: 4, paddingBottom: 12 },
});
