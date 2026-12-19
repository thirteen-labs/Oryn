import { version } from 'expo/package.json';
import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { useColorScheme, useTheme, type SpacingTokens } from '@/theme';

function makeStyles(spacing: SpacingTokens) {
  return StyleSheet.create({
    container: {
      padding: spacing.xl,
      alignItems: 'center',
      gap: spacing.sm,
    },
    versionText: {
      textAlign: 'center',
    },
    badgeImage: {
      width: 123,
      aspectRatio: 123 / 24,
    },
  });
}

export function WebBadge() {
  const scheme = useColorScheme();
  const tokens = useTheme();
  const styles = makeStyles(tokens.spacing);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="code" themeColor="textSecondary" style={styles.versionText}>
        v{version}
      </ThemedText>
      <Image
        source={
          scheme === 'dark'
            ? require('@/assets/images/expo-badge-white.png')
            : require('@/assets/images/expo-badge.png')
        }
        style={styles.badgeImage}
      />
    </ThemedView>
  );
}
