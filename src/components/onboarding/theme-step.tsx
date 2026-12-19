import { Pressable, StyleSheet, View } from 'react-native';
import { PaletteIcon } from '@solar-icons/react-native/outline/palette';

import { ThemedText } from '@/components/themed-text';
import {
  resolveTheme,
  THEME_DEFINITIONS,
  THEME_MODES,
  useColorScheme,
  useTheme,
  type ThemeMode,
  type ThemeTokens,
} from '@/theme';

import { PrimaryButton } from './buttons';
import { ONBOARDING_COPY } from './content';
import { StepShell } from './step-shell';

type ThemeStepProps = {
  candidate: ThemeMode;
  onChange: (mode: ThemeMode) => void;
  onBack: () => void;
  onFinish: () => void;
  saving: boolean;
  error: boolean;
  note: string | null;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    body: {
      color: tokens.textSecondary,
    },
    note: {
      color: tokens.textSecondary,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: tokens.spacing.md,
    },
    swatchButton: {
      minWidth: 44,
      minHeight: 44,
      alignItems: 'center',
      gap: tokens.spacing.xs,
      paddingVertical: tokens.spacing.xs,
      paddingHorizontal: tokens.spacing.xs,
      borderRadius: tokens.radii.medium,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    swatchSelected: {
      borderColor: tokens.accentStrong,
    },
    swatch: {
      width: 52,
      height: 52,
      borderRadius: tokens.radii.pill,
      borderWidth: 1,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchName: {
      color: tokens.textPrimary,
      textAlign: 'center',
      maxWidth: 92,
    },
    swatchMeta: {
      color: tokens.textSecondary,
      textAlign: 'center',
    },
    previewLabel: {
      color: tokens.textSecondary,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
    error: {
      color: tokens.danger,
    },
  });
}

export function ThemeStep({
  candidate,
  onChange,
  onBack,
  onFinish,
  saving,
  error,
  note,
}: ThemeStepProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const osScheme = useColorScheme();
  const copy = ONBOARDING_COPY.theme;
  const preview = resolveTheme(candidate, osScheme ?? null);

  const previewCard = StyleSheet.create({
    card: {
      backgroundColor: preview.background,
      borderRadius: preview.radii.large,
      borderWidth: 1,
      borderColor: preview.border,
      padding: preview.spacing.lg,
      gap: preview.spacing.xs,
    },
    label: {
      color: preview.textSecondary,
      fontSize: preview.typography.caption.fontSize,
      fontWeight: '700',
      letterSpacing: preview.typography.caption.letterSpacing,
      textTransform: 'uppercase',
    },
    title: {
      color: preview.textPrimary,
      fontFamily: preview.typography.heading.fontFamily,
      fontSize: preview.typography.heading.fontSize,
      fontWeight: preview.typography.heading.fontWeight,
      lineHeight: preview.typography.heading.lineHeight,
    },
    body: {
      color: preview.textSecondary,
      fontSize: preview.typography.body.fontSize,
      lineHeight: preview.typography.body.lineHeight,
    },
    accentBar: {
      height: 6,
      width: 56,
      borderRadius: preview.radii.pill,
      backgroundColor: preview.accentStrong,
      marginTop: preview.spacing.sm,
    },
  });

  return (
    <StepShell step={6} title={copy.title} onBack={onBack}>
      <ThemedText type="default" style={styles.body}>
        {copy.body}
      </ThemedText>

      {note && (
        <ThemedText type="small" style={styles.note} accessibilityLiveRegion="polite">
          {note}
        </ThemedText>
      )}

      <View style={styles.swatches} accessibilityRole="radiogroup">
        {THEME_MODES.map((mode) => {
          const definition = THEME_DEFINITIONS[mode];
          const resolved = resolveTheme(mode, osScheme ?? null);
          const selected = candidate === mode;
          return (
            <Pressable
              key={mode}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={
                mode === 'system' ? `${definition.name}. ${copy.systemHint}` : definition.name
              }
              onPress={() => onChange(mode)}
              style={({ pressed }) => [
                styles.swatchButton,
                selected && styles.swatchSelected,
                pressed && { opacity: 0.8 },
              ]}>
              <View
                style={[
                  styles.swatch,
                  {
                    backgroundColor: resolved.background,
                    borderColor: resolved.border,
                  },
                ]}>
                <PaletteIcon size={20} color={resolved.accentStrong} />
              </View>
              <ThemedText type="small" style={styles.swatchName}>
                {definition.name}
              </ThemedText>
              {selected && (
                <ThemedText type="small" style={styles.swatchMeta}>
                  {copy.selected}
                </ThemedText>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={previewCard.card}>
        <ThemedText style={previewCard.label}>{copy.sampleLabel}</ThemedText>
        <ThemedText style={previewCard.title}>{copy.sampleTitle}</ThemedText>
        <ThemedText style={previewCard.body}>{copy.sampleBody}</ThemedText>
        <View style={previewCard.accentBar} />
      </View>

      {error && (
        <ThemedText type="small" style={styles.error} accessibilityLiveRegion="polite">
          {copy.error}
        </ThemedText>
      )}

      <PrimaryButton
        label={saving ? copy.saving : error ? copy.retry : copy.finish}
        onPress={onFinish}
        disabled={saving}
      />
    </StepShell>
  );
}
