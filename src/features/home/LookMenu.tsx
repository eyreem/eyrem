import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/design/Icon';
import { IconButton } from '@/design/IconButton';
import { LOOKS, useLook, type Look } from '@/design/look';
import { Text } from '@/design/Text';

import { HEADER_HEIGHT } from './layout';

const CHOICES = Object.entries(LOOKS) as [Look, string][];

/** The button in the header, and the short menu that changes the colours. */
export function LookMenu({ right }: { right: number }) {
  const { look, setLook, palette } = useLook();
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

  function close() {
    setOpen(false);
  }

  return (
    <>
      <IconButton icon="sliders" label="Change the colours" onPress={() => setOpen(true)} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel="Close" onPress={close} style={styles.outside} />
        <View
          role="radiogroup"
          aria-label="Colours"
          style={[
            styles.menu,
            { right, top: insets.top + HEADER_HEIGHT },
            { backgroundColor: palette.surface, borderColor: palette.line },
          ]}
        >
          {CHOICES.map(([choice, name]) => (
            <Pressable
              key={choice}
              role="radio"
              aria-checked={choice === look}
              onPress={() => {
                setLook(choice);
                close();
              }}
              style={[styles.choice, choice === look && { backgroundColor: palette.tint }]}
            >
              <Text variant="strong" color={choice === look ? 'accent' : 'text'}>
                {name}
              </Text>
              {choice === look && <Icon name="tick" color={palette.accent} />}
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  outside: { ...StyleSheet.absoluteFill },
  menu: { position: 'absolute', padding: 6, borderWidth: 1, borderRadius: 18, elevation: 8 },
  choice: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
});
