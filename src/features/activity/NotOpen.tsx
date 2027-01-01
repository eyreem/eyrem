import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';

type Props = {
  what: 'tasks' | 'notes' | 'changes' | 'messages';
  state: 'loading' | 'failed';
  onRetry: () => void;
};

/** In place of what the phone holds, while it is being read or when it cannot be. */
export function NotOpen({ what, state, onRetry }: Props) {
  return (
    <View style={styles.message}>
      {state === 'failed' ? (
        <>
          <Text>Your {what} could not be opened. They are still on this phone.</Text>
          <Button label="Try again" onPress={onRetry} />
        </>
      ) : (
        <Text color="soft">Opening your {what}…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'flex-start', gap: 12, paddingHorizontal: 20 },
});
