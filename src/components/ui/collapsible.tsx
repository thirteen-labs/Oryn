import { SymbolView } from 'expo-symbols';
import { PropsWithChildren, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme, type RadiiTokens, type SpacingTokens } from '@/theme';

function makeStyles(spacing: SpacingTokens, radii: RadiiTokens) {
  return StyleSheet.create({
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    pressedHeading: {
      opacity: 0.7,
    },
    button: {
      width: spacing.lg,
      height: spacing.lg,
      borderRadius: radii.medium,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      marginTop: spacing.md,
      borderRadius: spacing.md,
      marginLeft: spacing.lg,
      padding: spacing.lg,
    },
  });
}

export function Collapsible({ children, title }: PropsWithChildren & { title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const tokens = useTheme();
  const styles = makeStyles(tokens.spacing, tokens.radii);

  return (
    <ThemedView>
      <Pressable
        style={({ pressed }) => [styles.heading, pressed && styles.pressedHeading]}
        onPress={() => setIsOpen((value) => !value)}>
        <ThemedView type="surface" style={styles.button}>
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            size={14}
            weight="bold"
            tintColor={tokens.textPrimary}
            style={{ transform: [{ rotate: isOpen ? '-90deg' : '90deg' }] }}
          />
        </ThemedView>

        <ThemedText type="small">{title}</ThemedText>
      </Pressable>
      {isOpen && (
        <Animated.View entering={FadeIn.duration(200)}>
          <ThemedView type="surface" style={styles.content}>
            {children}
          </ThemedView>
        </Animated.View>
      )}
    </ThemedView>
  );
}
