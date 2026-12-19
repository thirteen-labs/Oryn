import { StyleSheet, View } from 'react-native';
import { CalendarIcon } from '@solar-icons/react-native/outline/calendar';
import { GlobeIcon } from '@solar-icons/react-native/outline/globe';
import { UserIcon } from '@solar-icons/react-native/outline/user';

import { MASTER_VALUES, type EnergyKind } from '@/components/dashboard/content';
import { ThemedText } from '@/components/themed-text';
import type { EnergyResult } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { ENERGY_DETAIL_COPY } from './content';

type FocusedBlockProps = {
  kind: EnergyKind;
  energy: EnergyResult;
  reflectionPrompt: string;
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
    layerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.xs,
    },
    layer: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
    label: {
      color: tokens.textPrimary,
    },
    valueRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: tokens.spacing.sm,
      flexWrap: 'wrap',
    },
    value: {
      color: tokens.textPrimary,
      fontSize: 44,
      lineHeight: 52,
    },
    master: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    root: {
      color: tokens.textSecondary,
    },
    calculation: {
      color: tokens.textSecondary,
    },
    theme: {
      color: tokens.accentStrong,
      fontWeight: '700',
    },
    meaning: {
      color: tokens.textPrimary,
    },
    prompt: {
      color: tokens.textPrimary,
    },
  });
}

function kindIcon(kind: EnergyKind, color: string) {
  if (kind === 'dayEnergy') return <CalendarIcon size={20} color={color} />;
  if (kind === 'universalEnergy') return <GlobeIcon size={20} color={color} />;
  return <UserIcon size={20} color={color} />;
}

export function FocusedBlock({ kind, energy, reflectionPrompt }: FocusedBlockProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const isMaster = MASTER_VALUES.includes(energy.value);

  return (
    <View style={styles.card}>
      <View style={styles.layerRow}>
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          {kindIcon(kind, tokens.accentStrong)}
        </View>
        <ThemedText type="small" style={styles.layer}>
          {ENERGY_DETAIL_COPY.layers[kind]}
        </ThemedText>
      </View>

      <ThemedText accessibilityRole="header" type="subtitle" style={styles.label}>
        {energy.label}
      </ThemedText>

      <View style={styles.valueRow}>
        <ThemedText type="title" style={styles.value}>
          {String(energy.value)}
        </ThemedText>
        {isMaster && (
          <ThemedText type="smallBold" style={styles.master}>
            {ENERGY_DETAIL_COPY.master}
          </ThemedText>
        )}
        {isMaster && (
          <ThemedText type="default" style={styles.root}>
            {`${energy.value}/${energy.rootNumber}`}
          </ThemedText>
        )}
      </View>

      <ThemedText type="default" style={styles.calculation}>
        {energy.calculation}
      </ThemedText>

      <ThemedText type="default" style={styles.theme}>
        {energy.canonicalTheme}
      </ThemedText>

      <ThemedText type="default" style={styles.meaning}>
        {energy.contextualMeaning}
      </ThemedText>

      {reflectionPrompt.trim().length > 0 && (
        <ThemedText type="default" style={styles.prompt}>
          {reflectionPrompt}
        </ThemedText>
      )}
    </View>
  );
}
