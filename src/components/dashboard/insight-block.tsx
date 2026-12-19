import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { DailyReading } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { DASHBOARD_COPY } from './content';

type InsightBlockProps = {
  insight: DailyReading['combinedInsight'];
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      gap: tokens.spacing.md,
    },
    title: {
      color: tokens.textPrimary,
    },
    summary: {
      color: tokens.textPrimary,
    },
    section: {
      gap: tokens.spacing.xs,
    },
    label: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
    prompt: {
      color: tokens.textPrimary,
    },
    affirmation: {
      color: tokens.accentStrong,
    },
  });
}

export function InsightBlock({ insight }: InsightBlockProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);

  return (
    <View style={styles.card}>
      <ThemedText accessibilityRole="header" type="subtitle" style={styles.title}>
        {insight.title}
      </ThemedText>
      <ThemedText type="default" style={styles.summary}>
        {insight.summary}
      </ThemedText>
      {insight.reflectionPrompt.trim().length > 0 && (
        <View style={styles.section}>
          <ThemedText type="small" style={styles.label}>
            {DASHBOARD_COPY.reflectionLabel}
          </ThemedText>
          <ThemedText type="default" style={styles.prompt}>
            {insight.reflectionPrompt}
          </ThemedText>
        </View>
      )}
      {insight.affirmation.trim().length > 0 && (
        <View style={styles.section}>
          <ThemedText type="small" style={styles.label}>
            {DASHBOARD_COPY.affirmationLabel}
          </ThemedText>
          <ThemedText type="default" style={styles.affirmation}>
            {insight.affirmation}
          </ThemedText>
        </View>
      )}
    </View>
  );
}
