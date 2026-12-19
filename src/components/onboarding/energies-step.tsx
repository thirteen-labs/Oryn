import { StyleSheet, View } from 'react-native';
import { CalendarIcon } from '@solar-icons/react-native/outline/calendar';
import { GlobeIcon } from '@solar-icons/react-native/outline/globe';
import { UserIcon } from '@solar-icons/react-native/outline/user';

import { ThemedText } from '@/components/themed-text';
import { ENERGY_DEFINITIONS } from '@/core/numerology/energyDefinitions';
import { useTheme, type ThemeTokens } from '@/theme';

import { PrimaryButton } from './buttons';
import { ONBOARDING_COPY } from './content';
import { StepShell } from './step-shell';

type EnergiesStepProps = {
  onBack: () => void;
  onContinue: () => void;
};

const LAYER_ICONS = [CalendarIcon, GlobeIcon, UserIcon];

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    body: {
      color: tokens.textSecondary,
    },
    card: {
      backgroundColor: tokens.surface,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      padding: tokens.spacing.md,
      gap: tokens.spacing.sm,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens.spacing.sm,
    },
    cardLabel: {
      color: tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    theme: {
      color: tokens.accentStrong,
    },
    meaning: {
      color: tokens.textSecondary,
    },
    list: {
      gap: tokens.spacing.md,
    },
  });
}

export function EnergiesStep({ onBack, onContinue }: EnergiesStepProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const copy = ONBOARDING_COPY.energies;

  return (
    <StepShell step={2} title={copy.title} onBack={onBack}>
      <View style={styles.list}>
        <ThemedText type="default" style={styles.body}>
          {copy.body}
        </ThemedText>
        {copy.cards.map((card, index) => {
          const Icon = LAYER_ICONS[index];
          const definition = ENERGY_DEFINITIONS[card.sampleValue];
          return (
            <View key={card.label} style={styles.card}>
              <View style={styles.cardHeader}>
                <Icon size={22} color={tokens.accentStrong} />
                <ThemedText style={styles.cardLabel}>{card.label}</ThemedText>
              </View>
              <ThemedText type="default" style={styles.theme}>
                {definition.theme}
              </ThemedText>
              <ThemedText type="small" style={styles.meaning}>
                {definition.meaning}
              </ThemedText>
            </View>
          );
        })}
      </View>
      <PrimaryButton label={copy.continue} onPress={onContinue} />
    </StepShell>
  );
}
