import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/design/Button';
import { IconButton } from '@/design/IconButton';
import { LOOKS, useLook, type Look } from '@/design/look';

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
      <IconButton
        icon={palette.dark ? 'moon' : 'sun'}
        label="Change the colours"
        onPress={() => setOpen(true)}
      />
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
            <Button
              key={choice}
              role="radio"
              label={name}
              selected={choice === look}
              onPress={() => {
                setLook(choice);
                close();
              }}
            />
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  outside: { ...StyleSheet.absoluteFill },
  menu: {
    position: 'absolute',
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderRadius: 20,
    elevation: 8,
  },
});
