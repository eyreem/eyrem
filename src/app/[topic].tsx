import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { GoBack } from '@/features/home/GoBack';
import { TopicPage } from '@/features/home/TopicPage';
import { isTopicId, TOPICS } from '@/features/home/topics';

/** The topics that are not built yet. A topic gets its own file here when its feature is built. */
export default function TopicScreen() {
  const { topic } = useLocalSearchParams();
  const { palette } = useLook();

  if (!isTopicId(topic)) return <GoBack to="/" />;
  const { name, blurb, pose } = TOPICS[topic];

  return (
    <TopicPage title={name} subtitle={blurb} pose={pose}>
      <View style={[styles.note, { borderColor: palette.line }]}>
        <Text variant="heading">I’m still learning this one.</Text>
        <Text color="soft">There is nothing to use here yet. It comes in a next version.</Text>
      </View>
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  note: { gap: 4, marginHorizontal: 20, paddingTop: 20, borderTopWidth: 1 },
});
