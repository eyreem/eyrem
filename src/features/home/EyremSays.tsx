import { View } from 'react-native';

import { Text } from '@/design/Text';
import { useRobot } from '@/robot/RobotProvider';

import { greeting, type Left } from './greeting';

/** What Eyrem says. A screen reader hears it each time it changes. */
export function EyremSays({ left, titleSize }: { left: Left; titleSize?: number }) {
  const { crazy, play } = useRobot();
  const { title, subtitle } = greeting(play, crazy, new Date(), left);

  return (
    <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
      <Text
        variant="title"
        role="heading"
        style={titleSize !== undefined && { fontSize: titleSize }}
      >
        {title}
      </Text>
      <Text color="soft" numberOfLines={2}>
        {subtitle}
      </Text>
    </View>
  );
}
