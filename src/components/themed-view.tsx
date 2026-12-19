import { View, type ViewProps } from 'react-native';

import { useTheme, type SemanticColorToken } from '@/theme';

export type ThemedViewProps = ViewProps & {
  type?: SemanticColorToken;
};

export function ThemedView({ style, type = 'background', ...rest }: ThemedViewProps) {
  const tokens = useTheme();
  return <View style={[{ backgroundColor: tokens[type] }, style]} {...rest} />;
}
