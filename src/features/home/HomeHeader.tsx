import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { HEADER_HEIGHT } from './layout';
import { LookMenu } from './LookMenu';

const SIDE = 20;

export function HomeHeader({ column }: { column: { left: number; width: number } }) {
  const { palette } = useLook();
  const insets = useSafeAreaInsets();
  const side = column.left + SIDE;

  return (
    <View style={[styles.header, { marginTop: insets.top, paddingHorizontal: side }]}>
      <View style={styles.brand}>
        <View
          style={[styles.logo, { backgroundColor: palette.surface, borderColor: palette.line }]}
        >
          <Icon name="planet" color={palette.accent} />
        </View>
        <Text variant="brand" maxFontSizeMultiplier={1.4}>
          Eyrem
        </Text>
      </View>
      <LookMenu right={side} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 11,
  },
});
