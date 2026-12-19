import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { CalendarIcon } from '@solar-icons/react-native/outline/calendar';
import { GlobeIcon } from '@solar-icons/react-native/outline/globe';
import { UserIcon } from '@solar-icons/react-native/outline/user';

import { ThemedText } from '@/components/themed-text';
import type { EnergyResult } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { DASHBOARD_COPY, MASTER_VALUES, type EnergyKind } from './content';

type EnergyCardProps = {
  kind: EnergyKind;
  energy: EnergyResult;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

function borderFor(kind: EnergyKind, tokens: ThemeTokens): string {
  switch (kind) {
    case 'dayEnergy':
      return tokens.accent;
    case 'universalEnergy':
      return tokens.accentStrong;
    case 'personalDayEnergy':
      return tokens.textSecondary;
  }
}

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 2,
      padding: tokens.spacing.md,
      gap: tokens.spacing.xs,
      minHeight: tokens.spacing.xxl * 2 + tokens.spacing.md,
    },
    pressed: {
      opacity: 0.85,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.xs,
    },
    label: {
      color: tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    value: {
      color: tokens.textPrimary,
      fontSize: 36,
      lineHeight: 42,
    },
    valueRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: tokens.spacing.xs,
      flexWrap: 'wrap',
    },
    master: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    theme: {
      color: tokens.textSecondary,
      flexShrink: 1,
    },
  });
}

export function EnergyCard({ kind, energy, onPress, style }: EnergyCardProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const isMaster = MASTER_VALUES.includes(energy.value);
  const label = `${energy.label}, ${energy.value}${isMaster ? ` ${DASHBOARD_COPY.master}` : ''}, ${energy.canonicalTheme}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={DASHBOARD_COPY.cardHint(energy.label)}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor: borderFor(kind, tokens) },
        pressed && styles.pressed,
        style,
      ]}>
      <View style={styles.header}>
        {kind === 'dayEnergy' ? (
          <CalendarIcon size={20} color={tokens.accentStrong} />
        ) : kind === 'universalEnergy' ? (
          <GlobeIcon size={20} color={tokens.accentStrong} />
        ) : (
          <UserIcon size={20} color={tokens.accentStrong} />
        )}
        <ThemedText type="smallBold" style={styles.label}>
          {energy.label}
        </ThemedText>
      </View>
      <View style={styles.valueRow}>
        <ThemedText type="title" style={styles.value}>
          {String(energy.value)}
        </ThemedText>
        {isMaster && (
          <ThemedText type="smallBold" style={styles.master}>
            {DASHBOARD_COPY.master}
          </ThemedText>
        )}
      </View>
      <ThemedText type="small" style={styles.theme}>
        {energy.canonicalTheme}
      </ThemedText>
    </Pressable>
  );
}
