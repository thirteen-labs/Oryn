import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

function makeStyles() {
  return StyleSheet.create({
    base: {
      minHeight: 48,
      minWidth: 44,
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.85,
    },
  });
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const tokens = useTheme();
  const styles = makeStyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: disabled ? tokens.disabled : tokens.accentStrong },
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <ThemedText
        style={{
          color: disabled ? tokens.background : tokens.onAccent,
          fontWeight: '700',
          fontSize: 16,
        }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const tokens = useTheme();
  const styles = makeStyles();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: tokens.surface,
          borderWidth: 1,
          borderColor: tokens.border,
        },
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <ThemedText style={{ color: tokens.textPrimary, fontWeight: '700', fontSize: 16 }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}
