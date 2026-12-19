import { Pressable, StyleSheet, View } from 'react-native';
import { ClockCircleIcon } from '@solar-icons/react-native/outline/clock-circle';
import { SettingsIcon } from '@solar-icons/react-native/outline/settings';

import { ThemedText } from '@/components/themed-text';
import { useTheme, type ThemeTokens } from '@/theme';

import { DASHBOARD_COPY, MASTER_VALUES } from './content';

type DashboardHeaderProps = {
  dateText: string;
  lifePath: number | null;
  onHistory: () => void;
  onSettings: () => void;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    container: {
      gap: tokens.spacing.sm,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
    },
    date: {
      color: tokens.textSecondary,
      flexShrink: 1,
    },
    actions: {
      flexDirection: 'row',
      gap: tokens.spacing.sm,
    },
    iconButton: {
      width: 44,
      height: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.75,
    },
    lifePathRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.sm,
    },
    lifePathLabel: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
    lifePathValue: {
      color: tokens.accentStrong,
    },
    lifePathMaster: {
      color: tokens.textSecondary,
      fontWeight: '700',
    },
  });
}

export function DashboardHeader({
  dateText,
  lifePath,
  onHistory,
  onSettings,
}: DashboardHeaderProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const isMaster = lifePath !== null && MASTER_VALUES.includes(lifePath);

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <ThemedText type="small" style={styles.date}>
          {dateText}
        </ThemedText>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={DASHBOARD_COPY.history}
            accessibilityHint={DASHBOARD_COPY.historyHint}
            onPress={onHistory}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <ClockCircleIcon size={22} color={tokens.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={DASHBOARD_COPY.settings}
            accessibilityHint={DASHBOARD_COPY.settingsHint}
            onPress={onSettings}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <SettingsIcon size={22} color={tokens.textPrimary} />
          </Pressable>
        </View>
      </View>

      {lifePath !== null && (
        <View
          style={styles.lifePathRow}
          accessible
          accessibilityLabel={DASHBOARD_COPY.lifePathLabel(lifePath, isMaster)}>
          <ThemedText type="small" style={styles.lifePathLabel}>
            {DASHBOARD_COPY.lifePath}
          </ThemedText>
          <ThemedText type="subtitle" style={styles.lifePathValue}>
            {String(lifePath)}
          </ThemedText>
          {isMaster && (
            <ThemedText type="smallBold" style={styles.lifePathMaster}>
              {DASHBOARD_COPY.master}
            </ThemedText>
          )}
        </View>
      )}
    </View>
  );
}
