import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { IconButton } from '@/design/IconButton';
import { Text } from '@/design/Text';

export type FormTopProps = { title: string; onRemove?: () => void; onCancel: () => void };

/** What a form is doing, when it does more than add, and the way out of it. */
export function FormTop({ title, onRemove, onCancel }: FormTopProps) {
  return (
    <View style={styles.top}>
      <Text variant="strong" role="heading" style={styles.title}>
        {title}
      </Text>
      {onRemove && <Button label="Remove" onPress={onRemove} />}
      <IconButton icon="close" label="Cancel" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
});
