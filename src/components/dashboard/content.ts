/** Fixed chrome words owned by Dashboard (spec 0004 AC-2). No snapshot text lives here. */
export const DASHBOARD_COPY = {
  lifePath: 'Life Path',
  master: 'Master',
  history: 'History',
  settings: 'Settings',
  historyHint: 'Opens past readings',
  settingsHint: 'Opens settings',
  loading: 'Loading today reading',
  errorTitle: 'Today reading could not be loaded.',
  retry: 'Try again',
  corruptTitle: 'Today reading could not be read.',
  recalculate: 'Recalculate',
  unsavedNotice: 'This reading is not saved yet.',
  retrySave: 'Try saving again',
  updatedAnnouncement: 'Today reading updated.',
  reflectionLabel: 'Reflection',
  affirmationLabel: 'Affirmation',
  cardHint: (label: string) => `Opens the ${label} detail view`,
  lifePathLabel: (number: number, isMaster: boolean) =>
    `Life Path ${number}${isMaster ? ' Master' : ''}`,
} as const;

export type EnergyKind = 'dayEnergy' | 'universalEnergy' | 'personalDayEnergy';

export const ENERGY_ORDER: readonly EnergyKind[] = [
  'dayEnergy',
  'universalEnergy',
  'personalDayEnergy',
];

export const MASTER_VALUES: readonly number[] = [11, 22, 33];
