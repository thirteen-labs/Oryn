export type NumerologyNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 22 | 33;

export type LocalDateParts = {
  day: number;
  month: number;
  year: number;
};

export type EnergyResult = {
  value: NumerologyNumber;
  rootNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;
  canonicalTheme: string;
  contextualMeaning: string;
  calculation: string;
};

export type DailyReading = {
  localDate: string;
  dayEnergy: EnergyResult;
  universalEnergy: EnergyResult;
  personalDayEnergy: EnergyResult;
  lifePathNumber: NumerologyNumber;
  combinedInsight: {
    title: string;
    summary: string;
    reflectionPrompt: string;
    affirmation: string;
  };
  calculationVersion: number;
  contentVersion: string;
  calculatedAt: string;
};

export type EnergyDefinitions = Record<NumerologyNumber, {
  theme: string;
  meaning: string;
}>;