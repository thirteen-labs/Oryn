import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import {
  THEME_DEFINITIONS,
  THEME_MODES,
  useSetThemeMode,
  useTheme,
  useThemeMode,
} from '@/theme';

import { SETTINGS_COPY } from './content';

type ThemeSelectorProps = {
  disabled?: boolean;
  onError: (message: string) => void;
};

export function ThemeSelector({ disabled = false, onError }: ThemeSelectorProps) {
  const tokens = useTheme();
  const mode = useThemeMode();
  const setThemeMode = useSetThemeMode();
  const [pending, setPending] = useState(false);

  const styles = StyleSheet.create({
    list: {
      gap: tokens.spacing.sm,
    },
    option: {
      minHeight: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surfaceElevated,
      paddingHorizontal: tokens.spacing.md,
      paddingVertical: tokens.spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
    },
    optionSelected: {
      borderColor: tokens.accentStrong,
      backgroundColor: tokens.surface,
    },
    pressed: {
      opacity: 0.8,
    },
    name: {
      color: tokens.textPrimary,
      fontWeight: '700',
      flexShrink: 1,
    },
    selected: {
      color: tokens.textSecondary,
      flexShrink: 1,
    },
  });

  const handleSelect = async (next: (typeof THEME_MODES)[number]) => {
    if (pending || disabled || next === mode) return;
    setPending(true);
    try {
      await setThemeMode(next);
    } catch {
      onError(SETTINGS_COPY.appearance.error);
    } finally {
      setPending(false);
    }
  };

  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {THEME_MODES.map((option) => {
        const selected = option === mode;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={THEME_DEFINITIONS[option].name}
            accessibilityState={{ selected, disabled: pending || disabled }}
            disabled={pending || disabled}
            onPress={() => void handleSelect(option)}
            style={({ pressed }) => [
              styles.option,
              selected && styles.optionSelected,
              pressed && !pending && styles.pressed,
            ]}>
            <ThemedText style={styles.name}>{THEME_DEFINITIONS[option].name}</ThemedText>
            {selected && (
              <ThemedText type="small" style={styles.selected}>
                {SETTINGS_COPY.appearance.selected}
              </ThemedText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
