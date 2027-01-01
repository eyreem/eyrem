import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { useKeyboardOpen } from '@/design/screen';
import { Text } from '@/design/Text';

import { NoticeBar } from '../activity/NoticeBar';
import { useTasks } from './TasksProvider';

const PLACES = [
  { name: 'Plans', href: '/plans', icon: 'folder' },
  { name: 'Tasks', href: '/tasks', icon: 'done' },
] as const;

type Props = {
  at: (typeof PLACES)[number]['name'];
  /** While something is being changed, its form takes all the room. */
  changing: boolean;
  /** The form of the screen. */
  children: ReactNode;
};

/** The bottom of a screen: what was just saved, the form, and the way between plans and tasks. */
export function Foot({ at, changing, children }: Props) {
  const { palette } = useLook();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const typing = useKeyboardOpen();
  const { notice, undo, redo, forgetNotice } = useTasks();

  return (
    <>
      {/* No Undo during a change: it could take away what is being changed. */}
      <NoticeBar
        notice={changing && typeof notice !== 'string' ? null : notice}
        onUndo={undo}
        onRedo={redo}
      />
      {children}
      {changing || typing ? (
        <View style={{ height: insets.bottom + 12 }} />
      ) : (
        <View
          role="tablist"
          style={[styles.bar, { borderColor: palette.line, paddingBottom: insets.bottom + 4 }]}
        >
          {PLACES.map(({ name, href, icon }) => {
            const color = name === at ? 'accent' : 'soft';
            return (
              <Pressable
                key={name}
                role="tab"
                aria-selected={name === at}
                aria-label={name}
                onPress={() => {
                  forgetNotice();
                  router.dismissTo(href);
                }}
                style={styles.place}
              >
                <Icon name={icon} color={palette[color]} size={24} />
                <Text variant="small" color={color} maxFontSizeMultiplier={1.4}>
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', marginTop: 12, paddingTop: 4, borderTopWidth: 1 },
  place: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
});
