import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/onboarding/buttons';
import { ThemedText } from '@/components/themed-text';
import { useTheme, type ThemeTokens } from '@/theme';

import { DASHBOARD_COPY } from './content';

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
      minHeight: tokens.spacing.xxl * 2 + tokens.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    message: {
      color: tokens.textPrimary,
      textAlign: 'center',
    },
    notice: {
      color: tokens.textSecondary,
      textAlign: 'center',
    },
    row: {
      flexDirection: 'row',
      gap: tokens.spacing.md,
    },
  });
}

export function LoadingState() {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  return (
    <View style={styles.card} accessibilityLabel={DASHBOARD_COPY.loading} accessibilityRole="progressbar">
      <ActivityIndicator color={tokens.accentStrong} />
    </View>
  );
}

type ErrorStateProps = {
  title: string;
  actionLabel: string;
  onAction: () => void;
};

export function ErrorState({ title, actionLabel, onAction }: ErrorStateProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  return (
    <View style={styles.card}>
      <ThemedText type="default" style={styles.message} accessibilityLiveRegion="polite">
        {title}
      </ThemedText>
      <PrimaryButton label={actionLabel} onPress={onAction} />
    </View>
  );
}

type UnsavedNoticeProps = {
  onRetry: () => void;
};

export function UnsavedNotice({ onRetry }: UnsavedNoticeProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  return (
    <View style={styles.row}>
      <ThemedText type="small" style={styles.notice} accessibilityLiveRegion="polite">
        {DASHBOARD_COPY.unsavedNotice}
      </ThemedText>
      <PrimaryButton label={DASHBOARD_COPY.retrySave} onPress={onRetry} />
    </View>
  );
}
