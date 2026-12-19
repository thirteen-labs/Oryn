import type { EnergyKind } from '@/components/dashboard/content';

/** Fixed strings owned by spec 0008. No snapshot content lives here. */
export const ENERGY_DETAIL_COPY = {
  loading: 'Loading reading',
  missing: 'No reading is saved for this date.',
  corrupt: 'This reading could not be read.',
  readError: 'The reading could not be loaded.',
  retry: 'Retry',
  back: 'Go back',
  master: 'Master',
  layers: {
    dayEnergy: 'Day layer',
    universalEnergy: 'Universal layer',
    personalDayEnergy: 'Personal layer',
  } satisfies Record<EnergyKind, string>,
  rowHint: (label: string) => `Open the ${label} detail view`,
  rowLabel: (label: string, value: number, isMaster: boolean, theme: string) =>
    `${label}, ${value}${isMaster ? ` ${ENERGY_DETAIL_COPY.master}` : ''}, ${theme}`,
  showing: (label: string) => `Showing ${label}`,
} as const;
