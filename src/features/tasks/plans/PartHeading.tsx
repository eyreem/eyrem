import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { SoftPressable } from '@/design/SoftPressable';
import { Text } from '@/design/Text';

type Props = {
  name: string;
  folded: boolean;
  /** True while new tasks go to this part. */
  chosen: boolean;
  onFold: () => void;
  onChoose: () => void;
};

/** The name of a part, which folds it, and the way to add a task there. */
export function PartHeading({ name, folded, chosen, onFold, onChoose }: Props) {
  const { palette } = useLook();

  return (
    <View style={[styles.line, { borderColor: palette.line }]}>
      <Pressable
        role="button"
        aria-label={name}
        aria-expanded={!folded}
        onPress={onFold}
        style={styles.fold}
      >
        <Icon name={folded ? 'next' : 'down'} color={palette.text} />
        <Text variant="heading" style={styles.name}>
          {name}
        </Text>
      </Pressable>
      <SoftPressable
        role="button"
        aria-label={`Add to ${name}`}
        aria-selected={chosen}
        onPress={onChoose}
        style={styles.add}
      >
        <View style={[styles.circle, chosen && { backgroundColor: palette.accent }]}>
          <Icon name="plus" color={chosen ? palette.onAccent : palette.text} size={22} />
        </View>
      </SoftPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 6,
    borderTopWidth: 1,
  },
  fold: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1 },
  add: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  circle: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
  },
});
