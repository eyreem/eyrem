import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/IconButton';
import { Text } from '@/design/Text';

import { CrazySwitch } from './CrazySwitch';
import { HEADER_HEIGHT } from './layout';
import { LookMenu } from './LookMenu';

export function HomeHeader({ column }: { column: { left: number; width: number } }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const side = { paddingLeft: column.left + 20, paddingRight: column.left + 8 };

  return (
    <View style={[styles.header, { marginTop: insets.top }, side]}>
      <Text variant="brand" maxFontSizeMultiplier={1.4} style={styles.brand}>
        Eyrem
      </Text>
      <IconButton icon="history" label="Activity" onPress={() => router.navigate('/activity')} />
      <CrazySwitch />
      <LookMenu right={side.paddingRight} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { height: HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  brand: { flex: 1 },
});
