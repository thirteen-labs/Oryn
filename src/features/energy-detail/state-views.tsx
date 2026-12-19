import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/onboarding/buttons';
import { ThemedText } from '@/components/themed-text';
import { useTheme, type ThemeTokens } from '@/theme';

import { ENERGY_DETAIL_COPY } from './content';

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    loading: {
      minHeight: tokens.spacing.xxl,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: tokens.spacing.lg,
    },
    panel: {
      minHeight: tokens.spacing.xxl,
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    message: {
      color: tokens.textPrimary,
      textAlign: 'center',
    },
  });
}

export function DetailLoading() {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  return (
    <View
      style={styles.loading}
      accessibilityLabel={ENERGY_DETAIL_COPY.loading}
      accessibilityRole="progressbar">
      <ActivityIndicator color={tokens.accentStrong} />
    </View>
  );
}

type DetailMessageProps = {
  message: string;
  onRetry?: () => void;
};

export function DetailMessage({ message, onRetry }: DetailMessageProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  return (
    <View style={styles.panel}>
      <ThemedText type="default" style={styles.message} accessibilityLiveRegion="polite">
        {message}
      </ThemedText>
      {onRetry && (
        <PrimaryButton label={ENERGY_DETAIL_COPY.retry} onPress={onRetry} />
      )}
    </View>
  );
}
