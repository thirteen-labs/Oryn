import type { EnergyResult, NumerologyNumber } from './types';

/**
 * Deterministic pool index from a seed value.
 * Given a seed and pool length, returns an index in [0, length-1].
 */
function poolIndex(seed: number, length: number): number {
  // Simple deterministic mix: seed * 31 + length, modulo length
  return ((seed * 31 + length) % length + length) % length;
}

/**
 * Reflection prompt pools keyed by energy value.
 * Each entry is an invitation ("Consider...", "You might...", "An opportunity to...").
 * Never uses "will", "guarantee", "predict", or "must".
 */
const reflectionPools: Record<NumerologyNumber, readonly string[]> = {
  1: [
    'Consider what first step you could take today.',
    'An opportunity to begin something new.',
    'You might start a fresh project this morning.',
  ],
  2: [
    'Consider what connection needs your attention.',
    'An opportunity to nurture a relationship.',
    'You might reach out to someone you have not spoken to in a while.',
  ],
  3: [
    'Consider expressing an idea you have been holding.',
    'An opportunity to share and socialize.',
    'You might attend a gathering or party.',
  ],
  4: [
    'Consider what steady effort would build lasting results.',
    'An opportunity to organize and focus.',
    'You might complete a practical task that has been waiting.',
  ],
  5: [
    'Consider exploring something outside your routine.',
    'An opportunity to welcome change.',
    'You might plan a short trip or try a new experience.',
  ],
  6: [
    'Consider what your home and loved ones need from you.',
    'An opportunity to show care and support.',
    'You might prepare a meal shared with family.',
  ],
  7: [
    'Consider setting aside quiet time for study.',
    'An opportunity to reflect and read.',
    'You might research a subject that interests you.',
  ],
  8: [
    'Consider a step toward your financial goals.',
    'An opportunity to align with your resources.',
    'You might review your budget or set an intention for abundance.',
  ],
  9: [
    'Consider what you are ready to complete or release.',
    'An opportunity to settle unfinished business.',
    'You might finish a task you have been putting off.',
  ],
  11: [
    'Consider what emotional connection calls to you.',
    'An opportunity to deepen intimacy.',
    'You might notice an affection you have overlooked.',
  ],
  22: [
    'Consider laying a foundation for a long-term goal.',
    'An opportunity to build something lasting.',
    'You might take a concrete step toward a big vision.',
  ],
  33: [
    'Consider how your influence may extend further than you know.',
    'An opportunity to serve a broader purpose.',
    'You might reflect on the impact of your choices on others.',
  ],
} as const;

/**
 * Affirmation pools keyed by energy value.
 * Positive statements that never guarantee outcomes.
 */
const affirmationPools: Record<NumerologyNumber, readonly string[]> = {
  1: [
    'Steady effort builds lasting results.',
    'Your initiative plants the seed for future growth.',
    'Each small step forward compounds over time.',
  ],
  2: [
    'Your connections grow stronger when nurtured.',
    'Relationships thrive with care and cooperation.',
    'Peace comes from resolving conflict constructively.',
  ],
  3: [
    'Your creativity finds expression in many forms.',
    'Social gatherings bring joy and connection.',
    'Ideas shared freely enrich everyone.',
  ],
  4: [
    'Discipline builds lasting results.',
    'Productivity grows with focused, consistent effort.',
    'Steady work creates a solid foundation.',
  ],
  5: [
    'Change opens doors to new experiences.',
    'Travel and exploration broaden your perspective.',
    'Transformation is the path to growth.',
  ],
  6: [
    'Family and home bring stability and love.',
    'Domestic responsibilities create balance.',
    'Care for loved ones strengthens bonds.',
  ],
  7: [
    'Mental activity sharpens your mind.',
    'Research and reflection deepen understanding.',
    'Study reveals new insights.',
  ],
  8: [
    'Financial focus aligns with your resources.',
    'Career goals are within reach with consistent effort.',
    'Material resources support your aspirations.',
  ],
  9: [
    'Closure releases what no longer serves you.',
    'Completion brings a sense of peace.',
    'Settling unfinished business creates space for new beginnings.',
  ],
  11: [
    'Your emotional depth brings meaning to relationships.',
    'Love and affection enrich every connection.',
    'Sensitivity guides you toward deeper understanding.',
  ],
  22: [
    'Your vision builds tangible foundations.',
    'Long-term projects begin with a single step.',
    'Creation turns ideas into form.',
  ],
  33: [
    'Your influence extends further than you know.',
    'Authority flows from compassionate action.',
    'Broader impact comes from serving others.',
  ],
} as const;

/**
 * Merges shared themes in the three-energy summary.
 * If two or three energies share the same canonicalTheme, merges them.
 * 
 * @param parts Array of {label, theme} for the three energies in Day, Universal, Personal order
 * @returns The merged summary string
 */
function mergeSummary(
  parts: readonly { label: string; theme: string }[]
): string {
  // Count theme occurrences
  const themeCounts = new Map<string, number>();
  for (const part of parts) {
    themeCounts.set(part.theme, (themeCounts.get(part.theme) || 0) + 1);
  }

  // Find shared themes (appearing 2+ times)
  const sharedThemes = Array.from(themeCounts.entries())
    .filter(([, count]) => count >= 2)
    .map(([theme]) => theme);

  if (sharedThemes.length === 0) {
    // No shared themes: simple concatenation
    return parts.map((p) => `${p.label}: ${p.theme}`).join('. ');
  }

  // Use the first shared theme for merging
  const sharedTheme = sharedThemes[0];
  const sharedLabels = parts
    .filter((p) => p.theme === sharedTheme)
    .map((p) => p.label);
  const otherLabels = parts
    .filter((p) => p.theme !== sharedTheme)
    .map((p) => p.label);

  if (sharedLabels.length === 3) {
    return `${sharedLabels[0]}, ${sharedLabels[1]} and ${sharedLabels[2]} all emphasize ${sharedTheme}.`;
  }
  // sharedLabels.length === 2
  if (otherLabels.length === 1) {
    return `${sharedLabels[0]} and ${sharedLabels[1]} both emphasize ${sharedTheme}; ${otherLabels[0]} brings ${parts.find((p) => p.label === otherLabels[0])?.theme || otherLabels[0]}.`;
  }
  // Fallback
  return parts.map((p) => `${p.label}: ${p.theme}`).join('. ');
}

/**
 * Composes the combined insight from the three energy results.
 * Deterministic: same inputs always produce the same output.
 * 
 * @param dayEnergy The day energy result
 * @param universalEnergy The universal energy result
 * @param personalDayEnergy The personal day energy result
 * @param localDate The local date in YYYY-MM-DD format (used for deterministic pool indexing)
 * @returns The combined insight object
 */
export function composeDailyInsight(
  dayEnergy: EnergyResult,
  universalEnergy: EnergyResult,
  personalDayEnergy: EnergyResult,
  localDate: string
) {
  const parts = [
    { label: dayEnergy.label, theme: dayEnergy.canonicalTheme },
    { label: universalEnergy.label, theme: universalEnergy.canonicalTheme },
    { label: personalDayEnergy.label, theme: personalDayEnergy.canonicalTheme },
  ] as const;

  // Title
  const title = `Daily Reading for ${localDate}`;

  // Summary with merge logic
  const summary = mergeSummary(parts);

  // Reflection prompt: deterministic selection from pool based on personal day value and date
  const dayOfMonth = parseInt(localDate.slice(8, 10), 10);
  const personalValue = personalDayEnergy.value;
  const reflectionPool = reflectionPools[personalValue];
  const reflectionIdx = poolIndex(personalValue + dayOfMonth, reflectionPool.length);
  const reflectionPrompt = reflectionPool[reflectionIdx];

  // Affirmation: deterministic selection from pool
  const affirmationPool = affirmationPools[personalValue];
  const affirmationIdx = poolIndex(personalValue * 17 + dayOfMonth, affirmationPool.length);
  const affirmation = affirmationPool[affirmationIdx];

  return {
    title,
    summary,
    reflectionPrompt,
    affirmation,
  };
}