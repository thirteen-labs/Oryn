import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AltArrowLeftIcon } from '@solar-icons/react-native/outline/alt-arrow-left';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/theme';

import { ONBOARDING_COPY } from './content';

type StepShellProps = {
  step: number;
  onBack?: () => void;
  title: string;
  showTitle?: boolean;
  children: ReactNode;
};

export function StepShell({ step, onBack, title, showTitle = true, children }: StepShellProps) {
  const tokens = useTheme();
  const insets = useSafeAreaInsets();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: tokens.background,
    },
    scroll: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      paddingHorizontal: tokens.spacing.lg,
      paddingTop: tokens.spacing.md,
      paddingBottom: insets.bottom + tokens.spacing.xl,
      gap: tokens.spacing.lg,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
    },
    backButton: {
      width: 44,
      height: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.75,
    },
    stepText: {
      color: tokens.textSecondary,
    },
    spacer: {
      width: 44,
    },
    title: {
      color: tokens.textPrimary,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={ONBOARDING_COPY.shared.backLabel}
              onPress={onBack}
              hitSlop={4}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <AltArrowLeftIcon size={22} color={tokens.textPrimary} />
            </Pressable>
          ) : (
            <View style={styles.spacer} />
          )}
          <ThemedText
            type="small"
            accessibilityLabel={ONBOARDING_COPY.shared.stepLabel(step)}
            style={styles.stepText}>
            {step} / 6
          </ThemedText>
          <View style={styles.spacer} />
        </View>

        {showTitle && (
          <ThemedText
            accessibilityRole="header"
            type="subtitle"
            style={styles.title}>
            {title}
          </ThemedText>
        )}

        {children}
      </ScrollView>
    </View>
  );
}
