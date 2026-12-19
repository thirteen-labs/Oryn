import { StyleSheet, View } from 'react-native';
import { SparklesIcon } from '@solar-icons/react-native/outline/sparkles';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/theme';

import { PrimaryButton } from './buttons';
import { ONBOARDING_COPY } from './content';
import { StepShell } from './step-shell';

type BrandStepProps = {
  onBegin: () => void;
};

export function BrandStep({ onBegin }: BrandStepProps) {
  const tokens = useTheme();
  const copy = ONBOARDING_COPY.brand;

  const styles = StyleSheet.create({
    hero: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: tokens.spacing.md,
      paddingVertical: tokens.spacing.xl,
    },
    flare: {
      width: 88,
      height: 88,
      borderRadius: tokens.radii.pill,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    wordmark: {
      color: tokens.textPrimary,
      letterSpacing: 6,
      textAlign: 'center',
    },
    line: {
      color: tokens.textSecondary,
      textAlign: 'center',
      maxWidth: 320,
    },
  });

  return (
    <StepShell step={1} title={copy.accessibilityTitle} showTitle={false}>
      <View style={styles.hero}>
        <View
          style={styles.flare}
          accessible
          accessibilityRole="image"
          accessibilityLabel={copy.flareAccessibilityLabel}>
          <SparklesIcon size={44} color={tokens.accentStrong} />
        </View>
        <ThemedText
          accessibilityRole="header"
          accessibilityLabel={copy.accessibilityTitle}
          type="title"
          style={styles.wordmark}>
          {copy.wordmark}
        </ThemedText>
        <ThemedText type="default" style={styles.line}>
          {copy.line}
        </ThemedText>
      </View>
      <PrimaryButton label={copy.begin} onPress={onBegin} />
    </StepShell>
  );
}
