import type {
  DateRange,
  DateTimeValidationError,
  DateValidationError,
  PickerAdapter,
  RangeValidationError,
  TimeValidationError,
  TimeView,
} from "./types";

export interface DateTimeValidationProps<TDate = any>
  extends DateValidationProps<TDate>,
    TimeValidationProps<TDate> {
  minDateTime?: TDate;
  maxDateTime?: TDate;
  timezone?: string;
}

export const VALIDATION_PROP_KEYS = [
  "minDate",
  "maxDate",
  "disablePast",
  "disableFuture",
  "shouldDisableDate",
  "shouldDisableMonth",
  "shouldDisableYear",
  "minTime",
  "maxTime",
  "minutesStep",
  "shouldDisableTime",
  "disableIgnoringDatePartForTime",
  "minDateTime",
  "maxDateTime",
  "timezone",
] as const;

/**
 * Extracts picker validation props (`@mui/x-date-pickers/validation` compatible)
 * so custom `slots.field` components can strip them before spreading onto `<TextField>`.
 */
export function extractValidationProps<TProps extends Record<string, any>>(
  props: TProps
): Partial<DateTimeValidationProps<any>> {
  const extracted: Record<string, any> = {};
  if (!props || typeof props !== "object") return extracted;
  for (const key of VALIDATION_PROP_KEYS) {
    if (key in props && props[key] !== undefined) {
      extracted[key] = props[key];
    }
  }
  return extracted;
}

/**
 * Resolves the stricter minimum date bound between `minDate` and `minDateTime`.
 */
export function getEffectiveMinDate<TDate = any>(
  adapter: PickerAdapter<TDate>,
  minDate?: TDate,
  minDateTime?: TDate
): TDate | undefined {
  const hasMinDate = Boolean(minDate && adapter.isValid(minDate));
  const hasMinDateTime = Boolean(minDateTime && adapter.isValid(minDateTime));
  if (hasMinDate && hasMinDateTime) {
    return adapter.isAfter(
      adapter.startOfDay(minDateTime!),
      adapter.startOfDay(minDate!)
    )
      ? minDateTime
      : minDate;
  }
  return hasMinDateTime ? minDateTime : minDate;
}

/**
 * Resolves the stricter maximum date bound between `maxDate` and `maxDateTime`.
 */
export function getEffectiveMaxDate<TDate = any>(
  adapter: PickerAdapter<TDate>,
  maxDate?: TDate,
  maxDateTime?: TDate
): TDate | undefined {
  const hasMaxDate = Boolean(maxDate && adapter.isValid(maxDate));
  const hasMaxDateTime = Boolean(maxDateTime && adapter.isValid(maxDateTime));
  if (hasMaxDate && hasMaxDateTime) {
    return adapter.isBefore(
      adapter.startOfDay(maxDateTime!),
      adapter.startOfDay(maxDate!)
    )
      ? maxDateTime
      : maxDate;
  }
  return hasMaxDateTime ? maxDateTime : maxDate;
}

const minutesSinceMidnight = <TDate>(
  adapter: PickerAdapter<TDate>,
  value: TDate
): number => adapter.getHours(value) * 60 + adapter.getMinutes(value);

/**
 * Resolves the effective `[minTime, maxTime]` bounds applicable to a specific calendar day,
 * taking `minDateTime` / `maxDateTime` and `minTime` / `maxTime` into account.
 */
export function getEffectiveTimeBoundsForDate<TDate = any>(
  adapter: PickerAdapter<TDate>,
  referenceDay: TDate,
  props: {
    minTime?: TDate;
    maxTime?: TDate;
    minDateTime?: TDate;
    maxDateTime?: TDate;
    disableIgnoringDatePartForTime?: boolean;
  }
): {
  minTime?: TDate;
  maxTime?: TDate;
  disableIgnoringDatePartForTime?: boolean;
} {
  let effectiveMin = props.minTime;
  let effectiveMax = props.maxTime;
  let forceFullDateCompare = Boolean(props.disableIgnoringDatePartForTime);

  if (props.minDateTime && adapter.isValid(props.minDateTime)) {
    const refDayStart = adapter.startOfDay(referenceDay);
    const minDayStart = adapter.startOfDay(props.minDateTime);
    if (adapter.isBefore(refDayStart, minDayStart)) {
      forceFullDateCompare = true;
      effectiveMin = props.minDateTime;
    } else if (adapter.isSameDay(referenceDay, props.minDateTime)) {
      if (
        !effectiveMin ||
        !adapter.isValid(effectiveMin) ||
        minutesSinceMidnight(adapter, props.minDateTime) >
          minutesSinceMidnight(adapter, effectiveMin)
      ) {
        effectiveMin = props.minDateTime;
      }
    }
  }

  if (props.maxDateTime && adapter.isValid(props.maxDateTime)) {
    const refDayStart = adapter.startOfDay(referenceDay);
    const maxDayStart = adapter.startOfDay(props.maxDateTime);
    if (adapter.isAfter(refDayStart, maxDayStart)) {
      forceFullDateCompare = true;
      effectiveMax = props.maxDateTime;
    } else if (adapter.isSameDay(referenceDay, props.maxDateTime)) {
      if (
        !effectiveMax ||
        !adapter.isValid(effectiveMax) ||
        minutesSinceMidnight(adapter, props.maxDateTime) <
          minutesSinceMidnight(adapter, effectiveMax)
      ) {
        effectiveMax = props.maxDateTime;
      }
    }
  }

  return {
    minTime: effectiveMin,
    maxTime: effectiveMax,
    disableIgnoringDatePartForTime: forceFullDateCompare,
  };
}

/**
 * Checks whether a specific clock slot (`hours` or `minutes` or `seconds`) can still yield
 * at least one valid timestamp under `minTime` / `maxTime` / `disablePast` / `disableFuture`.
 * For `"hours"`, checks `[hour:00:00 .. hour:59:59]`; for `"minutes"`, checks `[hour:minute:00 .. hour:minute:59]`.
 */
export function isClockSlotValid<TDate = any>(
  adapter: PickerAdapter<TDate>,
  candidate: TDate,
  view: TimeView,
  props: TimeValidationProps<TDate> & {
    minDateTime?: TDate;
    maxDateTime?: TDate;
  }
): boolean {
  const { minTime, maxTime, disableIgnoringDatePartForTime } =
    getEffectiveTimeBoundsForDate(adapter, candidate, props);

  const checkTimeAt = (dateToCheck: TDate): TimeValidationError =>
    validateTime(adapter, dateToCheck, {
      ...props,
      minTime,
      maxTime,
      disableIgnoringDatePartForTime,
    });

  if (view === "hours") {
    const startOfHour = adapter.setSeconds(adapter.setMinutes(candidate, 0), 0);
    const endOfHour = adapter.setSeconds(adapter.setMinutes(candidate, 59), 59);
    const errStart = checkTimeAt(startOfHour);
    const errEnd = checkTimeAt(endOfHour);
    // Custom shouldDisableTime or hours filter still applies directly
    if (
      errStart === "shouldDisableTime-hours" ||
      errEnd === "shouldDisableTime-hours"
    ) {
      return false;
    }
    const minOk =
      errEnd !== "minTime" && errEnd !== "disablePast";
    const maxOk =
      errStart !== "maxTime" && errStart !== "disableFuture";
    return minOk && maxOk;
  }

  if (view === "minutes") {
    const startOfMin = adapter.setSeconds(candidate, 0);
    const endOfMin = adapter.setSeconds(candidate, 59);
    const errStart = checkTimeAt(startOfMin);
    const errEnd = checkTimeAt(endOfMin);
    if (
      errStart === "shouldDisableTime-minutes" ||
      errEnd === "shouldDisableTime-minutes" ||
      errStart === "minutesStep"
    ) {
      return false;
    }
    const minOk =
      errEnd !== "minTime" && errEnd !== "disablePast";
    const maxOk =
      errStart !== "maxTime" && errStart !== "disableFuture";
    return minOk && maxOk;
  }

  return checkTimeAt(candidate) === null;
}

export interface DateValidationProps<TDate = any> {
  minDate?: TDate;
  maxDate?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableDate?: (day: TDate) => boolean;
  shouldDisableMonth?: (month: TDate) => boolean;
  shouldDisableYear?: (year: TDate) => boolean;
}

export interface TimeValidationProps<TDate = any> {
  minTime?: TDate;
  maxTime?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableTime?: (value: TDate, view: TimeView) => boolean;
  minutesStep?: number;
  disableIgnoringDatePartForTime?: boolean;
}

export function validateDate<TDate = any>(
  adapter: PickerAdapter<TDate>,
  value: TDate | null | undefined,
  props: DateValidationProps<TDate>
): DateValidationError {
  if (value === null || value === undefined) return null;
  if (!adapter.isValid(value)) return "invalidDate";

  const dayStart = adapter.startOfDay(value);
  const now = adapter.startOfDay(adapter.date()!);

  if (props.disablePast && adapter.isBefore(dayStart, now)) {
    return "disablePast";
  }
  if (props.disableFuture && adapter.isAfter(dayStart, now)) {
    return "disableFuture";
  }
  if (props.minDate && adapter.isValid(props.minDate)) {
    const minDay = adapter.startOfDay(props.minDate);
    if (adapter.isBefore(dayStart, minDay)) return "minDate";
  }
  if (props.maxDate && adapter.isValid(props.maxDate)) {
    const maxDay = adapter.startOfDay(props.maxDate);
    if (adapter.isAfter(dayStart, maxDay)) return "maxDate";
  }
  if (props.shouldDisableYear?.(value)) return "shouldDisableYear";
  if (props.shouldDisableMonth?.(value)) return "shouldDisableMonth";
  if (props.shouldDisableDate?.(value)) return "shouldDisableDate";

  return null;
}

const timeToSeconds = <TDate>(
  adapter: PickerAdapter<TDate>,
  value: TDate
): number =>
  adapter.getHours(value) * 3600 +
  adapter.getMinutes(value) * 60 +
  adapter.getSeconds(value);

export function validateTime<TDate = any>(
  adapter: PickerAdapter<TDate>,
  value: TDate | null | undefined,
  props: TimeValidationProps<TDate>
): TimeValidationError {
  if (value === null || value === undefined) return null;
  if (!adapter.isValid(value)) return "invalidDate";

  const now = adapter.date()!;
  const ignoreDate = !props.disableIgnoringDatePartForTime;

  const isBeforeBound = (bound: TDate): boolean =>
    ignoreDate
      ? timeToSeconds(adapter, value) < timeToSeconds(adapter, bound)
      : adapter.isBefore(value, bound);

  const isAfterBound = (bound: TDate): boolean =>
    ignoreDate
      ? timeToSeconds(adapter, value) > timeToSeconds(adapter, bound)
      : adapter.isAfter(value, bound);

  if (props.disablePast && isBeforeBound(now)) return "disablePast";
  if (props.disableFuture && isAfterBound(now)) return "disableFuture";
  if (props.minTime && adapter.isValid(props.minTime) && isBeforeBound(props.minTime)) {
    return "minTime";
  }
  if (props.maxTime && adapter.isValid(props.maxTime) && isAfterBound(props.maxTime)) {
    return "maxTime";
  }
  if (
    props.minutesStep &&
    props.minutesStep > 1 &&
    adapter.getMinutes(value) % props.minutesStep !== 0
  ) {
    return "minutesStep";
  }
  if (props.shouldDisableTime) {
    if (props.shouldDisableTime(value, "hours")) return "shouldDisableTime-hours";
    if (props.shouldDisableTime(value, "minutes")) return "shouldDisableTime-minutes";
    if (props.shouldDisableTime(value, "seconds")) return "shouldDisableTime-seconds";
  }

  return null;
}

export function validateDateTime<TDate = any>(
  adapter: PickerAdapter<TDate>,
  value: TDate | null | undefined,
  props: DateTimeValidationProps<TDate>
): DateTimeValidationError {
  if (value === null || value === undefined) return null;
  if (!adapter.isValid(value)) return "invalidDate";

  const effectiveMinDate = getEffectiveMinDate(
    adapter,
    props.minDate,
    props.minDateTime
  );
  const effectiveMaxDate = getEffectiveMaxDate(
    adapter,
    props.maxDate,
    props.maxDateTime
  );

  const dateErr = validateDate(adapter, value, {
    ...props,
    minDate: effectiveMinDate,
    maxDate: effectiveMaxDate,
  });
  if (dateErr) return dateErr;

  if (
    props.minDateTime &&
    adapter.isValid(props.minDateTime) &&
    adapter.isSameDay(value, props.minDateTime) &&
    timeToSeconds(adapter, value) < timeToSeconds(adapter, props.minDateTime)
  ) {
    return "minDate";
  }

  if (
    props.maxDateTime &&
    adapter.isValid(props.maxDateTime) &&
    adapter.isSameDay(value, props.maxDateTime) &&
    timeToSeconds(adapter, value) > timeToSeconds(adapter, props.maxDateTime)
  ) {
    return "maxDate";
  }

  return validateTime(adapter, value, props);
}

export function validateDateRange<TDate = any>(
  adapter: PickerAdapter<TDate>,
  value: DateRange<TDate>,
  props: Omit<DateValidationProps<TDate>, "shouldDisableDate"> & {
    shouldDisableDate?:
      | ((day: TDate) => boolean)
      | ((day: TDate, position: "start" | "end") => boolean);
  }
): RangeValidationError<DateValidationError> {
  const [start, end] = value;
  const startProps: DateValidationProps<TDate> = {
    ...props,
    shouldDisableDate: props.shouldDisableDate
      ? (day) => (props.shouldDisableDate as any)(day, "start")
      : undefined,
  };
  const endProps: DateValidationProps<TDate> = {
    ...props,
    shouldDisableDate: props.shouldDisableDate
      ? (day) => (props.shouldDisableDate as any)(day, "end")
      : undefined,
  };
  const startErr = validateDate(adapter, start, startProps);
  let endErr = validateDate(adapter, end, endProps);
  if (
    !endErr &&
    start &&
    end &&
    adapter.isValid(start) &&
    adapter.isValid(end) &&
    adapter.isBefore(adapter.startOfDay(end), adapter.startOfDay(start))
  ) {
    endErr = "invalidDate";
  }
  return [startErr, endErr];
}
