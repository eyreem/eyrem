import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { GoHome } from '@/features/home/GoHome';
import { TopicPage, TopicTitle } from '@/features/home/TopicPage';
import { isTopicId } from '@/features/home/topics';

/** The topics that are not built yet. A topic gets its own file here when its feature is built. */
export default function TopicScreen() {
  const { topic } = useLocalSearchParams();
  const { palette } = useLook();
  const insets = useSafeAreaInsets();

  if (!isTopicId(topic)) return <GoHome />;

  return (
    <TopicPage>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        <TopicTitle topic={topic} />
        <View
          style={[styles.note, { backgroundColor: palette.tint, borderColor: palette.tintEdge }]}
        >
          <Text variant="strong">I’m still learning this one.</Text>
          <Text color="soft">There is nothing to use here yet. It comes in a next version.</Text>
        </View>
      </ScrollView>
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20 },
  note: { gap: 4, padding: 16, borderWidth: 1, borderRadius: 18 },
});
