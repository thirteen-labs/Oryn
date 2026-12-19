import { Pressable, StyleSheet, View } from 'react-native';
import { AltArrowLeftIcon } from '@solar-icons/react-native/outline/alt-arrow-left';
import { AltArrowRightIcon } from '@solar-icons/react-native/outline/alt-arrow-right';

import { ThemedText } from '@/components/themed-text';
import { LocalDate } from '@/core/numerology/index';
import { useTheme, type ThemeTokens } from '@/theme';

import { HISTORY_COPY } from './content';
import {
  daysInMonth,
  firstWeekdayIndex,
  formatMediumDate,
  formatMonthLabel,
  isAtCurrentMonth,
  isAtLowerBound,
  weekdayShortLabels,
} from './dates';

type CalendarGridProps = {
  year: number;
  month: number;
  todayYear: number;
  todayMonth: number;
  todayKey: string;
  savedSet: ReadonlySet<string>;
  invalidSet: ReadonlySet<string>;
  selectedDate: string | null;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectDate: (key: string) => void;
};

function makeStyles(tokens: ThemeTokens) {
  return StyleSheet.create({
    container: {
      gap: tokens.spacing.md,
    },
    monthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens.spacing.sm,
    },
    monthButton: {
      width: 44,
      height: 44,
      borderRadius: tokens.radii.medium,
      borderWidth: 1,
      borderColor: tokens.border,
      backgroundColor: tokens.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    monthButtonDisabled: {
      opacity: 0.4,
    },
    pressed: {
      opacity: 0.75,
    },
    monthLabel: {
      color: tokens.textPrimary,
      textAlign: 'center',
      flexShrink: 1,
    },
    weekRow: {
      flexDirection: 'row',
    },
    weekCell: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: tokens.spacing.xs,
    },
    weekday: {
      color: tokens.textSecondary,
      fontWeight: '700',
    },
    grid: {
      gap: tokens.spacing.xs,
    },
    dayCell: {
      flex: 1,
      minHeight: 48,
      minWidth: 44,
      borderRadius: tokens.radii.medium,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    dayCellToday: {
      borderColor: tokens.accentStrong,
    },
    dayCellSelected: {
      backgroundColor: tokens.surfaceElevated,
    },
    dayNumber: {
      color: tokens.textPrimary,
    },
    dayNumberMuted: {
      color: tokens.textSecondary,
    },
    markerDot: {
      width: 6,
      height: 6,
      borderRadius: tokens.radii.pill,
      backgroundColor: tokens.accentStrong,
    },
    invalidMark: {
      color: tokens.danger,
      fontWeight: '700',
    },
    blankCell: {
      flex: 1,
      minHeight: 48,
    },
  });
}

export function CalendarGrid({
  year,
  month,
  todayYear,
  todayMonth,
  todayKey,
  savedSet,
  invalidSet,
  selectedDate,
  onPreviousMonth,
  onNextMonth,
  onSelectDate,
}: CalendarGridProps) {
  const tokens = useTheme();
  const styles = makeStyles(tokens);
  const weekdays = weekdayShortLabels();
  const totalDays = daysInMonth(year, month);
  const leading = firstWeekdayIndex(year, month);
  const cells: (number | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const prevDisabled = isAtLowerBound(year, month);
  const nextDisabled = isAtCurrentMonth(year, month, todayYear, todayMonth);

  return (
    <View style={styles.container}>
      <View style={styles.monthRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HISTORY_COPY.previousMonth}
          accessibilityHint={HISTORY_COPY.previousMonthHint}
          accessibilityState={{ disabled: prevDisabled }}
          disabled={prevDisabled}
          onPress={onPreviousMonth}
          style={({ pressed }) => [
            styles.monthButton,
            prevDisabled && styles.monthButtonDisabled,
            pressed && !prevDisabled && styles.pressed,
          ]}>
          <AltArrowLeftIcon size={22} color={tokens.textPrimary} />
        </Pressable>
        <ThemedText
          accessibilityRole="header"
          type="subtitle"
          style={styles.monthLabel}>
          {formatMonthLabel(year, month)}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={HISTORY_COPY.nextMonth}
          accessibilityHint={HISTORY_COPY.nextHint}
          accessibilityState={{ disabled: nextDisabled }}
          disabled={nextDisabled}
          onPress={onNextMonth}
          style={({ pressed }) => [
            styles.monthButton,
            nextDisabled && styles.monthButtonDisabled,
            pressed && !nextDisabled && styles.pressed,
          ]}>
          <AltArrowRightIcon size={22} color={tokens.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.weekRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {weekdays.map((label) => (
          <View key={label} style={styles.weekCell}>
            <ThemedText type="small" style={styles.weekday}>
              {label}
            </ThemedText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((day, dayIndex) => {
              if (day === null) {
                return <View key={`blank-${dayIndex}`} style={styles.blankCell} />;
              }
              const key = LocalDate.formatKey({ day, month, year });
              const isToday = key === todayKey;
              const saved = savedSet.has(key);
              const invalid = saved && invalidSet.has(key);
              const selected = selectedDate === key;

              if (!saved) {
                return (
                  <View
                    key={key}
                    accessible
                    accessibilityRole="text"
                    accessibilityLabel={
                      isToday ? HISTORY_COPY.todayCellLabel(String(day)) : String(day)
                    }
                    style={[styles.dayCell, isToday && styles.dayCellToday]}>
                    <ThemedText type="default" style={styles.dayNumber}>
                      {day}
                    </ThemedText>
                  </View>
                );
              }

              const dateText = formatMediumDate(key);
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    invalid
                      ? HISTORY_COPY.invalidCellLabel(dateText)
                      : HISTORY_COPY.savedCellLabel(dateText)
                  }
                  accessibilityHint={HISTORY_COPY.savedCellHint}
                  accessibilityState={{ selected }}
                  onPress={() => onSelectDate(key)}
                  style={({ pressed }) => [
                    styles.dayCell,
                    isToday && styles.dayCellToday,
                    selected && styles.dayCellSelected,
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText type="default" style={styles.dayNumber}>
                    {day}
                  </ThemedText>
                  {invalid ? (
                    <ThemedText type="small" style={styles.invalidMark}>
                      !
                    </ThemedText>
                  ) : (
                    <View style={styles.markerDot} />
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
