import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SQUEEZE = { mass: 1, damping: 14, stiffness: 320 };

type Props = Omit<PressableProps, 'style' | 'onPressIn' | 'onPressOut'> & {
  style?: StyleProp<ViewStyle>;
};

/** Something to press that gives way under the finger, then takes its shape back. */
export function SoftPressable({ style, ...rest }: Props) {
  const squeeze = useSharedValue(0);
  const squeezeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 + 0.04 * squeeze.get() }, { scaleY: 1 - 0.1 * squeeze.get() }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={() => squeeze.set(withSpring(1, SQUEEZE))}
      onPressOut={() => squeeze.set(withSpring(0, SQUEEZE))}
      style={[style, squeezeStyle]}
    />
  );
}
