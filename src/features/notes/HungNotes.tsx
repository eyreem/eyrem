import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg from 'react-native-svg';

import { Line, Shape } from '@/design/ink';
import { columnOf, useScreenSize } from '@/design/screen';
import { Text } from '@/design/Text';
import { Hanging } from '@/features/home/Hanging';
import { RAIL_HEIGHT } from '@/features/home/layout';
import { Rail } from '@/features/home/Rail';

import { titleOf, type Note } from './note';

const PAPER_WIDTH = 124;
/** With larger letters the paper grows, but two of them must still fit side by side. */
const LARGEST_GROWTH = 1.25;
const TITLE_LINES = 3;
const LINE_HEIGHT = 20;
const PADDING = 14;
const CORNER = 16;

/** Each thread has its own length and pace. After five notes they start again. */
const threadOf = (index: number) => 22 + ((index * 24) % 40);
const swingOf = (index: number) => 5_200 + ((index * 1_400) % 3_500);

type Props = { notes: Note[]; onOpen: (note: Note) => void };

/** The notes that must be seen, hung from a rail. With many of them, they slide along it. */
export function HungNotes({ notes, onOpen }: Props) {
  const { width } = columnOf(useScreenSize().width);
  const { fontScale } = useWindowDimensions();
  const paper = {
    width: PAPER_WIDTH * Math.min(LARGEST_GROWTH, fontScale),
    height: TITLE_LINES * LINE_HEIGHT * fontScale + 2 * PADDING,
  };

  return (
    <View>
      <Rail width={width} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.slide}
        contentContainerStyle={styles.papers}
      >
        {notes.map((note, index) => (
          <Hanging
            key={note.id}
            label={`${titleOf(note.text)}, hung at the top`}
            width={paper.width}
            thread={threadOf(index)}
            swingMs={swingOf(index)}
            onPress={() => onOpen(note)}
          >
            <Paper {...paper} title={titleOf(note.text)} />
          </Hanging>
        ))}
      </ScrollView>
    </View>
  );
}

function Paper({ width, height, title }: { width: number; height: number; title: string }) {
  const [right, bottom] = [width - 3, height - 3];

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} style={styles.sheet} aria-hidden>
        <Shape
          d={`M3 5L${right - CORNER} 3 ${right} ${3 + CORNER} ${right - 1} ${bottom} 5 ${bottom - 1}Z`}
          fill="page"
          width={3}
        />
        <Shape
          d={`M${right - CORNER} 3L${right - CORNER} ${4 + CORNER} ${right} ${3 + CORNER}Z`}
          fill="accent"
          width={3}
        />
        <Line d={`M${width / 2 - 5} 8h10`} width={4} />
      </Svg>
      <View style={styles.words}>
        <Text variant="strong" color="outline" numberOfLines={TITLE_LINES} style={styles.title}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // The threads are tied in the middle of the rail.
  slide: { marginTop: -RAIL_HEIGHT / 2 },
  papers: { gap: 14, paddingHorizontal: 20, paddingBottom: 10 },
  sheet: { position: 'absolute' },
  // Around the title and not inside it: a browser writes one more line in a text's own padding.
  words: { padding: PADDING, paddingRight: CORNER + 4 },
  title: { fontSize: 15, lineHeight: LINE_HEIGHT },
});
