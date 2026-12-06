import type {
  DateRange,
  DateTimeValidationError,
  DateValidationError,
  PickerAdapter,
  RangeValidationError,
  TimeValidationError,
  TimeView,
} from "./types";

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
  props: DateValidationProps<TDate> & TimeValidationProps<TDate>
): DateTimeValidationError {
  const dateErr = validateDate(adapter, value, props);
  if (dateErr) return dateErr;
  return validateTime(adapter, value, props);
}

export function validateDateRange<TDate = any>(
  adapter: PickerAdapter<TDate>,
  value: DateRange<TDate>,
  props: DateValidationProps<TDate>
): RangeValidationError<DateValidationError> {
  const [start, end] = value;
  const startErr = validateDate(adapter, start, props);
  let endErr = validateDate(adapter, end, props);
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
