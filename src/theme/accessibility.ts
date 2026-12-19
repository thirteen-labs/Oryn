import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';

/**
 * React Native 0.88 exposes high contrast as a platform query, not a change
 * event. We read it on mount and refresh when the app returns to foreground.
 */
export function useHighContrast(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        let value = false;
        if (Platform.OS === 'ios') {
          value = await AccessibilityInfo.isDarkerSystemColorsEnabled();
        } else if (
          Platform.OS === 'android' &&
          typeof AccessibilityInfo.isHighTextContrastEnabled === 'function'
        ) {
          value = await AccessibilityInfo.isHighTextContrastEnabled();
        }
        if (active) setEnabled(value);
      } catch {
        // Unsupported platform: keep the standard tokens.
      }
    };

    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return enabled;
}

/** Tracks the OS reduce motion setting with its native change event. */
export function useReducedMotion(): boolean {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setEnabled(value);
    });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (value) => setEnabled(value)
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return enabled;
}
