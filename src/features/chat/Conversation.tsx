import { Fragment, memo, useEffect, useRef, type ComponentRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/design/Button';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { dateLine, dayName, type Day } from '../tasks/day';
import type { Said } from './conversation';

/** This close to the end, the page follows the new words. */
const NEAR_END = 60;
const CORNER = 15;

type Props = {
  messages: Said[];
  /** The answer on its way. */
  answer: string;
  today: Day;
  earlier: Day | null;
  onEarlier: () => void;
};

/** Everything that was said, the last words at the bottom. */
export function Conversation({ messages, answer, today, earlier, onEarlier }: Props) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const atEnd = useRef(true);
  const top = useRef(0);
  const height = useRef(0);
  const visible = useRef(0);
  /** Set while an earlier day is added above, so that what is being read does not move. */
  const fromEnd = useRef<number>(null);

  function follow() {
    if (atEnd.current) scroll.current?.scrollToEnd({ animated: false });
  }

  // Whoever writes wants to see the answer, even after reading something old.
  const lastQuestion = messages.findLast(({ role }) => role === 'user')?.id;
  useEffect(() => {
    atEnd.current = true;
    scroll.current?.scrollToEnd({ animated: false });
  }, [lastQuestion]);

  function look({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
    top.current = contentOffset.y;
    // New words or the keyboard changed a height: it is not the person who moved.
    const sameWords = Math.abs(contentSize.height - height.current) < 1;
    const samePlace = Math.abs(layoutMeasurement.height - visible.current) < 1;
    if (!sameWords || !samePlace) return;
    atEnd.current = contentSize.height - contentOffset.y - layoutMeasurement.height < NEAR_END;
  }

  return (
    <ScrollView
      ref={scroll}
      onLayout={({ nativeEvent }) => {
        visible.current = nativeEvent.layout.height;
        follow();
      }}
      onContentSizeChange={(_width, next) => {
        height.current = next;
        if (fromEnd.current !== null) {
          scroll.current?.scrollTo({ y: next - fromEnd.current, animated: false });
          fromEnd.current = null;
        } else {
          follow();
        }
      }}
      onScroll={look}
      scrollEventThrottle={32}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.page}
    >
      {earlier && (
        <Button
          quiet
          label={`Show ${dayName(earlier, today)}, ${dateLine(earlier, today)}`}
          onPress={() => {
            fromEnd.current = height.current - top.current;
            onEarlier();
          }}
        />
      )}
      {messages.map((message, index) => (
        <Fragment key={message.id}>
          {message.day !== messages[index - 1]?.day && <DayLine day={message.day} today={today} />}
          <Words {...message} />
        </Fragment>
      ))}
      {messages.at(-1)?.day !== today && (
        <>
          <DayLine day={today} today={today} />
          <Opening />
        </>
      )}
      {answer !== '' && <Words id={0} role="assistant" text={answer} />}
    </ScrollView>
  );
}

function DayLine({ day, today }: { day: Day; today: Day }) {
  return (
    <Text variant="small" color="soft" role="heading" style={styles.day}>
      {dayName(day, today)}, {dateLine(day, today)}
    </Text>
  );
}

/** What Eyrem says before anything was said. */
function Opening() {
  return (
    <View style={styles.opening}>
      <Text variant="title">What’s on your mind?</Text>
      <Text variant="spoken">
        I can talk, explain and write for you. I can’t touch your tasks, notes or emails yet. Each
        day we start again from zero.
      </Text>
    </View>
  );
}

/** Kept as it is while the answer under it grows. */
const Words = memo(function Words({ id, role, text }: Pick<Said, 'id' | 'role' | 'text'>) {
  if (role === 'user') return <Sheet text={text} turned={id % 2 === 0} />;
  return (
    <Text variant="spoken" selectable aria-label={`Eyrem: ${text}`}>
      {text}
    </Text>
  );
});

/** The words of the person, on a paper like the notes. */
function Sheet({ text, turned }: { text: string; turned: boolean }) {
  const { palette } = useLook();

  return (
    <View
      style={[
        styles.sheet,
        { backgroundColor: palette.page, borderColor: palette.outline },
        turned ? styles.turnedLeft : styles.turnedRight,
      ]}
    >
      <Text color="outline" selectable aria-label={`You: ${text}`}>
        {text}
      </Text>
      <Svg width={CORNER + 2} height={CORNER + 2} style={styles.corner} aria-hidden>
        <Path d={`M0 0H${CORNER + 2}V${CORNER + 2}Z`} fill={palette.canvas} />
        <Path
          d={`M1 1V${CORNER}H${CORNER + 1}Z`}
          fill={palette.accent}
          stroke={palette.outline}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  // Few words stay close to Eyrem, at the bottom.
  page: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    gap: 18,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  day: { textAlign: 'center' },
  opening: { gap: 6 },
  sheet: {
    alignSelf: 'flex-end',
    maxWidth: '86%',
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 24,
    borderWidth: 2.4,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 3,
  },
  turnedLeft: { transform: [{ rotate: '-0.7deg' }] },
  turnedRight: { transform: [{ rotate: '0.6deg' }] },
  corner: { position: 'absolute', top: -2.4, right: -2.4 },
});
