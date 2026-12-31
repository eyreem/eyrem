import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { SpaceMono_700Bold } from '@expo-google-fonts/space-mono/700Bold';
import { Text as NativeText, StyleSheet, type TextProps } from 'react-native';

import { useLook } from './look';

export const FONTS = {
  Inter_400Regular,
  Inter_600SemiBold,
  SpaceGrotesk_700Bold,
  SpaceMono_700Bold,
};

type Props = TextProps & {
  variant?: keyof typeof variants;
  color?: 'text' | 'soft' | 'accent';
};

export function Text({ variant = 'body', color = 'text', style, ...rest }: Props) {
  const { palette } = useLook();

  return <NativeText {...rest} style={[variants[variant], { color: palette[color] }, style]} />;
}

const variants = StyleSheet.create({
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 33,
    lineHeight: 40,
    letterSpacing: -1,
  },
  brand: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  body: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  strong: { fontFamily: 'Inter_600SemiBold', fontSize: 15, lineHeight: 20 },
  small: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 16 },
  label: {
    fontFamily: 'SpaceMono_700Bold',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
