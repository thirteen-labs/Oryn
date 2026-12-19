import { Platform, Text, type TextProps } from 'react-native';

import { useTheme, type SemanticColorToken, type TypographyTokens } from '@/theme';

export type TextVariant =
  | 'default'
  | 'title'
  | 'small'
  | 'smallBold'
  | 'subtitle'
  | 'link'
  | 'linkPrimary'
  | 'code';

export type ThemedTextProps = TextProps & {
  type?: TextVariant;
  themeColor?: SemanticColorToken;
};

function variantStyle(
  variant: TextVariant,
  typography: Record<string, TypographyTokens>
) {
  const caption = typography.caption;
  switch (variant) {
    case 'title':
      return typography.display;
    case 'subtitle':
      return typography.heading;
    case 'default':
      return typography.body;
    case 'smallBold':
      return { ...caption, fontWeight: '700' as const };
    case 'link':
    case 'linkPrimary':
      return { ...caption, lineHeight: 20 };
    case 'code':
      return {
        ...caption,
        fontFamily: Platform.select({ ios: 'ui-monospace', default: 'monospace' }),
        fontWeight: Platform.select({ android: '700' as const, default: caption.fontWeight }),
      };
    case 'small':
    default:
      return caption;
  }
}

export function ThemedText({
  style,
  type = 'default',
  themeColor,
  ...rest
}: ThemedTextProps) {
  const tokens = useTheme();
  const color = tokens[themeColor ?? 'textPrimary'];
  const variant = type === 'linkPrimary' ? { ...variantStyle(type, tokens.typography), color: tokens.accent } : variantStyle(type, tokens.typography);

  return <Text style={[{ ...variant, color }, style]} {...rest} />;
}
