/**
 * Context templates used to generate contextualMeaning for each energy layer.
 */
export const CONTEXT_TEMPLATES = {
  day: 'The day carries a theme of {meaning}.',
  universal: 'The wider atmosphere is associated with {meaning}.',
  personal: 'Your personal theme invites you to reflect on {meaning}.',
} as const;

export type ContextLayer = keyof typeof CONTEXT_TEMPLATES;

/**
 * Builds a contextual meaning string by substituting {meaning} into the
 * template for the given layer.
 */
export function buildContextualMeaning(
  layer: ContextLayer,
  meaning: string
): string {
  return CONTEXT_TEMPLATES[layer].replace('{meaning}', meaning);
}