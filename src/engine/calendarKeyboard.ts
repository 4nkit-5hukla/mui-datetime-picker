import type { PickerAdapter } from "./types";

/**
 * Steps a calendar day by `delta` days and skips disabled days up to `maxSkip` attempts
 * (in the direction of `stepDirection`). Returns `null` if no enabled day is found.
 */
export function findNextEnabledDay<TDate = any>(
  adapter: PickerAdapter<TDate>,
  startDay: TDate,
  delta: number,
  isDisabled: (day: TDate) => boolean,
  stepDirection: 1 | -1 = delta >= 0 ? 1 : -1,
  maxSkip = 45
): TDate | null {
  let candidate = adapter.addDays(startDay, delta);
  for (let i = 0; i < maxSkip; i++) {
    if (!isDisabled(candidate)) {
      return candidate;
    }
    candidate = adapter.addDays(candidate, stepDirection);
  }
  return null;
}

/**
 * Computes the next day and whether a month change occurred for a calendar grid keydown event.
 */
export function resolveDayGridKeyAction<TDate = any>(
  key: string,
  currentDay: TDate,
  adapter: PickerAdapter<TDate>,
  isDisabled: (day: TDate) => boolean
): { nextDay: TDate | null; monthDelta?: -1 | 1; handled: boolean } {
  switch (key) {
    case "ArrowLeft":
      return {
        nextDay: findNextEnabledDay(adapter, currentDay, -1, isDisabled, -1),
        handled: true,
      };
    case "ArrowRight":
      return {
        nextDay: findNextEnabledDay(adapter, currentDay, 1, isDisabled, 1),
        handled: true,
      };
    case "ArrowUp":
      return {
        nextDay: findNextEnabledDay(adapter, currentDay, -7, isDisabled, -1),
        handled: true,
      };
    case "ArrowDown":
      return {
        nextDay: findNextEnabledDay(adapter, currentDay, 7, isDisabled, 1),
        handled: true,
      };
    case "Home": {
      const weekStart = adapter.startOfWeek(currentDay);
      const nextDay = !isDisabled(weekStart)
        ? weekStart
        : findNextEnabledDay(adapter, weekStart, 1, isDisabled, 1, 7);
      return { nextDay, handled: true };
    }
    case "End": {
      const weekEnd = adapter.addDays(adapter.startOfWeek(currentDay), 6);
      const nextDay = !isDisabled(weekEnd)
        ? weekEnd
        : findNextEnabledDay(adapter, weekEnd, -1, isDisabled, -1, 7);
      return { nextDay, handled: true };
    }
    case "PageUp": {
      const prevMonthDay = adapter.addMonths(currentDay, -1);
      const nextDay = !isDisabled(prevMonthDay)
        ? prevMonthDay
        : findNextEnabledDay(adapter, prevMonthDay, 1, isDisabled, 1, 31);
      return { nextDay, monthDelta: -1, handled: true };
    }
    case "PageDown": {
      const nextMonthDay = adapter.addMonths(currentDay, 1);
      const nextDay = !isDisabled(nextMonthDay)
        ? nextMonthDay
        : findNextEnabledDay(adapter, nextMonthDay, 1, isDisabled, 1, 31);
      return { nextDay, monthDelta: 1, handled: true };
    }
    default:
      return { nextDay: null, handled: false };
  }
}

/**
 * Navigates linear/grid button lists (`MonthCalendar`, `YearCalendar`) via arrow, Home, and End keys.
 */
export function findNextGridOptionIndex(
  key: string,
  currentIndex: number,
  columns: number,
  total: number,
  isDisabledAt: (idx: number) => boolean
): number | null {
  if (total === 0) return null;

  const stepSearch = (start: number, delta: number): number | null => {
    let idx = start;
    while (idx >= 0 && idx < total) {
      if (!isDisabledAt(idx)) return idx;
      idx += delta;
    }
    return null;
  };

  switch (key) {
    case "ArrowRight":
      return stepSearch(currentIndex + 1, 1);
    case "ArrowLeft":
      return stepSearch(currentIndex - 1, -1);
    case "ArrowDown": {
      const direct = currentIndex + columns;
      if (direct < total && !isDisabledAt(direct)) return direct;
      return stepSearch(Math.min(total - 1, direct), 1);
    }
    case "ArrowUp": {
      const direct = currentIndex - columns;
      if (direct >= 0 && !isDisabledAt(direct)) return direct;
      return stepSearch(Math.max(0, direct), -1);
    }
    case "Home":
      return stepSearch(0, 1);
    case "End":
      return stepSearch(total - 1, -1);
    default:
      return null;
  }
}
