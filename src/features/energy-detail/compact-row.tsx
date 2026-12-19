import { Pressable, StyleSheet, View } from 'react-native';
import { CalendarIcon } from '@solar-icons/react-native/outline/calendar';
import { GlobeIcon } from '@solar-icons/react-native/outline/globe';
import { UserIcon } from '@solar-icons/react-native/outline/user';

import { MASTER_VALUES, type EnergyKind } from '@/components/dashboard/content';
import { ThemedText } from '@/components/themed-text';
import type { EnergyResult } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { ENERGY_DETAIL_COPY } from './content';

type CompactRowProps = {
  kind: EnergyKind;
  energy: EnergyResult;
  onPress: () => void;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    row: {
      minHeight: 44,
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.md,
      gap: tokens.spacing.xs,
    },
    pressed: {
      opacity: 0.8,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.xs,
      flexWrap: 'wrap',
    },
    label: {
      color: tokens.textPrimary,
      fontWeight: '700',
    },
    value: {
      color: tokens.accentStrong,
      fontWeight: '700',
      fontSize: 20,
    },
    master: {
      color: tokens.textSecondary,
      fontWeight: '700',
    },
    theme: {
      color: tokens.textSecondary,
    },
  });
}

function kindIcon(kind: EnergyKind, color: string) {
  if (kind === 'dayEnergy') return <CalendarIcon size={18} color={color} />;
  if (kind === 'universalEnergy') return <GlobeIcon size={18} color={color} />;
  return <UserIcon size={18} color={color} />;
}

export function CompactRow({ kind, energy, onPress }: CompactRowProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const isMaster = MASTER_VALUES.includes(energy.value);
  const label = ENERGY_DETAIL_COPY.rowLabel(
    energy.label,
    energy.value,
    isMaster,
    energy.canonicalTheme
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={ENERGY_DETAIL_COPY.rowHint(energy.label)}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.header}>
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          {kindIcon(kind, tokens.accentStrong)}
        </View>
        <ThemedText type="smallBold" style={styles.label}>
          {energy.label}
        </ThemedText>
        <ThemedText style={styles.value}>{String(energy.value)}</ThemedText>
        {isMaster && (
          <ThemedText type="smallBold" style={styles.master}>
            {ENERGY_DETAIL_COPY.master}
          </ThemedText>
        )}
      </View>
      <ThemedText type="small" style={styles.theme}>
        {energy.canonicalTheme}
      </ThemedText>
    </Pressable>
  );
}
