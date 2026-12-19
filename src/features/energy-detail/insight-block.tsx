import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { DailyReading } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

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
    affirmation: {
      color: tokens.accentStrong,
    },
  });
}

export function DetailInsightBlock({ insight }: InsightBlockProps) {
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
      {insight.affirmation.trim().length > 0 && (
        <ThemedText type="default" style={styles.affirmation}>
          {insight.affirmation}
        </ThemedText>
      )}
    </View>
  );
}
