import { StyleSheet, View } from 'react-native';
import { SparklesIcon } from '@solar-icons/react-native/outline/sparkles';

import { ThemedText } from '@/components/themed-text';
import { ENERGY_DEFINITIONS } from '@/core/numerology/energyDefinitions';
import type { NumerologyNumber } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { PrimaryButton } from './buttons';
import { ONBOARDING_COPY } from './content';
import { StepShell } from './step-shell';

type LifePathStepProps = {
  lifePath: NumerologyNumber;
  onBack: () => void;
  onContinue: () => void;
};

const MASTER_NUMBERS: readonly number[] = [11, 22, 33];

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    body: {
      color: tokens.textSecondary,
    },
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.large,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.lg,
      alignItems: 'center',
      gap: tokens.spacing.sm,
    },
    number: {
      color: tokens.accentStrong,
      fontSize: 64,
      lineHeight: 72,
    },
    master: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    theme: {
      color: tokens.textPrimary,
      textAlign: 'center',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.xs,
    },
  });
}

export function LifePathStep({ lifePath, onBack, onContinue }: LifePathStepProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const copy = ONBOARDING_COPY.lifePath;
  const isMaster = MASTER_NUMBERS.includes(lifePath);
  const theme = ENERGY_DEFINITIONS[lifePath].theme;

  return (
    <StepShell step={4} title={copy.title} onBack={onBack}>
      <ThemedText type="default" style={styles.body}>
        {copy.body}
      </ThemedText>

      <View style={styles.card}>
        <View style={styles.row}>
          <SparklesIcon size={24} color={tokens.accentStrong} />
          <ThemedText
            type="title"
            accessibilityLabel={`Life Path ${lifePath}${isMaster ? ` ${copy.master}` : ''}`}
            style={styles.number}>
            {lifePath}
          </ThemedText>
        </View>
        {isMaster && (
          <ThemedText type="small" style={styles.master}>
            {copy.master}
          </ThemedText>
        )}
        <ThemedText type="default" style={styles.theme}>
          {theme}
        </ThemedText>
      </View>

      <PrimaryButton label={copy.continue} onPress={onContinue} />
    </StepShell>
  );
}
