import type { ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { useTheme, type SpacingTokens } from '@/theme';

function makeStyles(spacing: SpacingTokens) {
  return StyleSheet.create({
    stepRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    codeSnippet: {
      borderRadius: spacing.sm,
      paddingVertical: spacing.xs / 2,
      paddingHorizontal: spacing.sm,
    },
  });
}

type HintRowProps = {
  title?: string;
  hint?: ReactNode;
};

export function HintRow({ title = 'Try editing', hint = 'app/index.tsx' }: HintRowProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens.spacing);

  return (
    <View style={styles.stepRow}>
      <ThemedText type="small">{title}</ThemedText>
      <ThemedView type="surfaceElevated" style={styles.codeSnippet}>
        <ThemedText themeColor="textSecondary">{hint}</ThemedText>
      </ThemedView>
    </View>
  );
}
