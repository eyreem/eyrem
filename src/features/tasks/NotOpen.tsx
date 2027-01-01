import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';

import { useTasks } from './TasksProvider';

/** In place of the tasks and the plans, while they are being read or when they cannot be. */
export function NotOpen() {
  const { saved, retry } = useTasks();

  return (
    <View style={styles.message}>
      {saved === 'failed' ? (
        <>
          <Text>Your tasks could not be opened. They are still on this phone.</Text>
          <Button label="Try again" onPress={retry} />
        </>
      ) : (
        <Text color="soft">Opening your tasks…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'flex-start', gap: 12, paddingHorizontal: 20 },
});
