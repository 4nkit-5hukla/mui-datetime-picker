import type React from "react";
import type { SxProps, TextFieldProps, Theme } from "@mui/material";
import type { PickersClasses } from "./classes";
export type { PickersClasses };

export type AdapterName = "dayjs" | "luxon" | "date-fns" | "moment" | "native";

export interface PickerAdapter<TDate = any> {
  lib: string;
  locale?: string;
  timezone?: string;
  is12HourCycleInCurrentLocale: () => boolean;
  date: (value?: any) => TDate | null;
  toJsDate: (value: TDate) => Date;
  fromJsDate: (date: Date, reference?: TDate | null) => TDate;
  isValid: (value: any) => boolean;
  isNull: (value: any) => boolean;
  format: (value: TDate, formatStr: string) => string;
  parse: (text: string, formatStr: string) => TDate | null;
  getYear: (value: TDate) => number;
  getMonth: (value: TDate) => number;
  getDate: (value: TDate) => number;
  getHours: (value: TDate) => number;
  getMinutes: (value: TDate) => number;
  getSeconds: (value: TDate) => number;
  getDayOfWeek: (value: TDate) => number; // 0 = Sun .. 6 = Sat
  setYear: (value: TDate, year: number) => TDate;
  setMonth: (value: TDate, month: number) => TDate;
  setDate: (value: TDate, day: number) => TDate;
  setHours: (value: TDate, hours: number) => TDate;
  setMinutes: (value: TDate, minutes: number) => TDate;
  setSeconds: (value: TDate, seconds: number) => TDate;
  addYears: (value: TDate, amount: number) => TDate;
  addMonths: (value: TDate, amount: number) => TDate;
  addDays: (value: TDate, amount: number) => TDate;
  addHours: (value: TDate, amount: number) => TDate;
  addMinutes: (value: TDate, amount: number) => TDate;
  addSeconds: (value: TDate, amount: number) => TDate;
  startOfMonth: (value: TDate) => TDate;
  endOfMonth: (value: TDate) => TDate;
  startOfWeek: (value: TDate) => TDate;
  startOfDay: (value: TDate) => TDate;
  endOfDay: (value: TDate) => TDate;
  isSameDay: (a: TDate, b: TDate) => boolean;
  isSameMonth: (a: TDate, b: TDate) => boolean;
  isSameYear: (a: TDate, b: TDate) => boolean;
  isBefore: (a: TDate, b: TDate) => boolean;
  isAfter: (a: TDate, b: TDate) => boolean;
  getDaysInMonth: (value: TDate) => number;
  getWeekNumber: (value: TDate) => number;
  getWeekStart?: () => number;
  getWeekdays: (style?: "narrow" | "short" | "long") => string[];
  getMonthNames: (style?: "short" | "long") => string[];
}

export type AdapterClass<TDate = any> = new (options?: {
  locale?: string;
  instance?: any;
}) => PickerAdapter<TDate>;

export type AdapterProp<TDate = any> =
  | AdapterName
  | PickerAdapter<TDate>
  | AdapterClass<TDate>;

export type DateRange<TDate = any> = [TDate | null, TDate | null];

export type DateView = "year" | "month" | "day";
export type TimeView = "hours" | "minutes" | "seconds" | "meridiem";
export type DateOrTimeView = DateView | TimeView;

export type DateValidationError =
  | "invalidDate"
  | "disablePast"
  | "disableFuture"
  | "minDate"
  | "maxDate"
  | "shouldDisableDate"
  | "shouldDisableMonth"
  | "shouldDisableYear"
  | null;

export type TimeValidationError =
  | "invalidDate"
  | "disablePast"
  | "disableFuture"
  | "minTime"
  | "maxTime"
  | "shouldDisableTime-hours"
  | "shouldDisableTime-minutes"
  | "shouldDisableTime-seconds"
  | "minutesStep"
  | null;

export type DateTimeValidationError =
  | DateValidationError
  | TimeValidationError;

export type RangeValidationError<TError = DateTimeValidationError> = [
  TError,
  TError,
];

export type FieldSectionType =
  | "year"
  | "month"
  | "day"
  | "hours"
  | "minutes"
  | "seconds"
  | "meridiem";

export interface FieldSection {
  type: FieldSectionType;
  token: string;
  value: string;
  placeholder: string;
  startSeparator: string;
  endSeparator: string;
  contentType: "digit" | "letter";
  maxLength: number;
}

export interface PickersLocaleText {
  cancelButtonLabel: string;
  clearButtonLabel: string;
  okButtonLabel: string;
  todayButtonLabel: string;
  previousMonth: string;
  nextMonth: string;
  start: string;
  end: string;
  openDatePickerDialogue: string;
  openTimePickerDialogue: string;
  clearText: string;
  datePickerToolbarTitle: string;
  timePickerToolbarTitle: string;
  dateTimePickerToolbarTitle: string;
  dateRangePickerToolbarTitle: string;
}

export type PickersActionBarAction = "clear" | "cancel" | "accept" | "today";

export interface PickersShortcutsItem<TValue = any> {
  label: string;
  getValue: (params: { isValid: (value: TValue) => boolean }) => TValue;
}

export interface PickerChangeContext<TError = any> {
  validationError: TError;
}

export interface PickerSlots {
  textField?: React.ElementType;
  field?: React.ElementType;
  layout?: React.ElementType;
  toolbar?: React.ElementType | null;
  actionBar?: React.ElementType | null;
  shortcuts?: React.ElementType | null;
  day?: React.ElementType;
  openPickerIcon?: React.ElementType;
  clearIcon?: React.ElementType;
  leftArrowIcon?: React.ElementType;
  rightArrowIcon?: React.ElementType;
}

export interface PickerSlotProps {
  textField?: Partial<TextFieldProps> & Record<string, any>;
  field?: Record<string, any>;
  layout?: Record<string, any>;
  toolbar?: { hidden?: boolean } & Record<string, any>;
  tabs?: { hidden?: boolean } & Record<string, any>;
  actionBar?: { actions?: PickersActionBarAction[] } & Record<string, any>;
  shortcuts?: {
    items?: PickersShortcutsItem<any>[];
    position?: "left" | "right" | "top" | "bottom";
  } & Record<string, any>;
  day?: Record<string, any>;
  popper?: Record<string, any>;
  dialog?: Record<string, any>;
}

export interface BaseAdapterProps<TDate = any> {
  /** Adapter name ("dayjs" | "luxon" | "date-fns" | "moment" | "native") or custom adapter instance/class. Defaults to "dayjs". */
  adapter?: AdapterProp<TDate>;
  /** Alias for `adapter` for drop-in compatibility. */
  dateAdapter?: AdapterProp<TDate>;
  /** BCP 47 locale tag (e.g. "en-US", "fr-FR", "de-DE"). */
  locale?: string;
  /** Optional IANA timezone identifier (e.g. "UTC", "America/New_York"). */
  timezone?: string;
  /** Optional localized button/toolbar label overrides without needing LocalizationProvider. */
  localeText?: Partial<PickersLocaleText>;
}

export interface BaseFieldProps<TDate = any, TValue = TDate | null, TError = any>
  extends BaseAdapterProps<TDate> {
  value?: TValue;
  defaultValue?: TValue;
  onChange?: (value: TValue, context: PickerChangeContext<TError>) => void;
  onError?: (error: TError, value: TValue) => void;
  format?: string;
  label?: React.ReactNode;
  name?: string;
  id?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  clearable?: boolean;
  onClear?: () => void;
  helperText?: React.ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  size?: TextFieldProps["size"];
  variant?: TextFieldProps["variant"];
  color?: TextFieldProps["color"];
  placeholder?: string;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
  slots?: PickerSlots;
  slotProps?: PickerSlotProps;
  /** Validation props */
  minDate?: TDate;
  maxDate?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableDate?: (day: TDate) => boolean;
  shouldDisableMonth?: (month: TDate) => boolean;
  shouldDisableYear?: (year: TDate) => boolean;
  minTime?: TDate;
  maxTime?: TDate;
  minDateTime?: TDate;
  maxDateTime?: TDate;
  shouldDisableTime?: (value: TDate, view: TimeView) => boolean;
  minutesStep?: number;
  disableIgnoringDatePartForTime?: boolean;
  ampm?: boolean;
}

export interface BasePickerProps<TDate = any, TValue = TDate | null, TError = any>
  extends BaseFieldProps<TDate, TValue, TError> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  onAccept?: (value: TValue) => void;
  closeOnSelect?: boolean;
  disableOpenPicker?: boolean;
  desktopModeMediaQuery?: string;
  displayStaticWrapperAs?: "desktop" | "mobile";
  referenceDate?: TDate;
  reduceAnimations?: boolean;
  showDaysOutsideCurrentMonth?: boolean;
  displayWeekNumber?: boolean;
  fixedWeekNumber?: number;
  yearsOrder?: "asc" | "desc";
  monthsPerRow?: 3 | 4;
  yearsPerRow?: 3 | 4;
  orientation?: "portrait" | "landscape";
  onMonthChange?: (month: TDate) => void;
  onYearChange?: (year: TDate) => void;
}

export interface DatePickerProps<TDate = any>
  extends BasePickerProps<TDate, TDate | null, DateValidationError> {
  views?: readonly DateView[];
  openTo?: DateView;
  view?: DateView;
  onViewChange?: (view: DateView) => void;
}

export interface TimePickerProps<TDate = any>
  extends BasePickerProps<TDate, TDate | null, TimeValidationError> {
  views?: readonly TimeView[];
  openTo?: TimeView;
  view?: TimeView;
  onViewChange?: (view: TimeView) => void;
  timeSteps?: { hours?: number; minutes?: number; seconds?: number };
  skipDisabled?: boolean;
  ampmInClock?: boolean;
}

export interface DateTimePickerProps<TDate = any>
  extends BasePickerProps<TDate, TDate | null, DateTimeValidationError> {
  views?: readonly DateOrTimeView[];
  openTo?: DateOrTimeView;
  view?: DateOrTimeView;
  onViewChange?: (view: DateOrTimeView) => void;
  timeSteps?: { hours?: number; minutes?: number; seconds?: number };
  ampmInClock?: boolean;
}

export interface DateRangePickerProps<TDate = any>
  extends Omit<
    BasePickerProps<
      TDate,
      DateRange<TDate>,
      RangeValidationError<DateValidationError>
    >,
    "shouldDisableDate"
  > {
  calendars?: 1 | 2;
  localeText?: Partial<PickersLocaleText>;
  fieldType?: "single-input" | "multi-input";
  rangePosition?: "start" | "end";
  defaultRangePosition?: "start" | "end";
  onRangePositionChange?: (position: "start" | "end") => void;
  shouldDisableDate?: (day: TDate, position: "start" | "end") => boolean;
}

export interface TimeRangePickerProps<TDate = any>
  extends BasePickerProps<
    TDate,
    DateRange<TDate>,
    RangeValidationError<TimeValidationError>
  > {
  localeText?: Partial<PickersLocaleText>;
  fieldType?: "single-input" | "multi-input";
  views?: readonly TimeView[];
}

export interface DateTimeRangePickerProps<TDate = any>
  extends Omit<
    BasePickerProps<
      TDate,
      DateRange<TDate>,
      RangeValidationError<DateTimeValidationError>
    >,
    "shouldDisableDate"
  > {
  calendars?: 1 | 2;
  localeText?: Partial<PickersLocaleText>;
  fieldType?: "single-input" | "multi-input";
  rangePosition?: "start" | "end";
  defaultRangePosition?: "start" | "end";
  onRangePositionChange?: (position: "start" | "end") => void;
  shouldDisableDate?: (day: TDate, position: "start" | "end") => boolean;
}

export interface DateCalendarProps<TDate = any>
  extends BaseAdapterProps<TDate>,
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      "defaultValue" | "onChange"
    > {
  value?: TDate | null;
  defaultValue?: TDate | null;
  onChange?: (
    value: TDate | null,
    selectionState?: "partial" | "shallow" | "finish"
  ) => void;
  onMonthChange?: (month: TDate) => void;
  onYearChange?: (year: TDate) => void;
  referenceDate?: TDate;
  views?: readonly DateView[];
  openTo?: DateView;
  view?: DateView;
  onViewChange?: (view: DateView) => void;
  minDate?: TDate;
  maxDate?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableDate?: (day: TDate) => boolean;
  shouldDisableMonth?: (month: TDate) => boolean;
  shouldDisableYear?: (year: TDate) => boolean;
  showDaysOutsideCurrentMonth?: boolean;
  displayWeekNumber?: boolean;
  fixedWeekNumber?: number;
  yearsOrder?: "asc" | "desc";
  monthsPerRow?: 3 | 4;
  yearsPerRow?: 3 | 4;
  readOnly?: boolean;
  disabled?: boolean;
  loading?: boolean;
  reduceAnimations?: boolean;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
  slots?: PickerSlots;
  slotProps?: PickerSlotProps;
}

export interface DateRangeCalendarProps<TDate = any>
  extends BaseAdapterProps<TDate>,
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      "defaultValue" | "onChange"
    > {
  value?: DateRange<TDate>;
  defaultValue?: DateRange<TDate>;
  onChange?: (value: DateRange<TDate>) => void;
  onMonthChange?: (month: TDate) => void;
  rangePosition?: "start" | "end";
  defaultRangePosition?: "start" | "end";
  onRangePositionChange?: (position: "start" | "end") => void;
  calendars?: 1 | 2;
  minDate?: TDate;
  maxDate?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableDate?: (day: TDate, position: "start" | "end") => boolean;
  showDaysOutsideCurrentMonth?: boolean;
  displayWeekNumber?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
  slots?: PickerSlots;
  slotProps?: PickerSlotProps;
}

export interface TimeClockProps<TDate = any> extends BaseAdapterProps<TDate> {
  value?: TDate | null;
  defaultValue?: TDate | null;
  onChange?: (value: TDate | null) => void;
  views?: readonly TimeView[];
  openTo?: TimeView;
  view?: TimeView;
  onViewChange?: (view: TimeView) => void;
  ampm?: boolean;
  ampmInClock?: boolean;
  minutesStep?: number;
  minTime?: TDate;
  maxTime?: TDate;
  minDateTime?: TDate;
  maxDateTime?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableTime?: (value: TDate, view: TimeView) => boolean;
  readOnly?: boolean;
  disabled?: boolean;
  showViewSwitcher?: boolean;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
}

export interface DigitalClockProps<TDate = any>
  extends BaseAdapterProps<TDate> {
  value?: TDate | null;
  defaultValue?: TDate | null;
  onChange?: (value: TDate | null) => void;
  ampm?: boolean;
  timeStep?: number;
  minTime?: TDate;
  maxTime?: TDate;
  minDateTime?: TDate;
  maxDateTime?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableTime?: (value: TDate, view: TimeView) => boolean;
  skipDisabled?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
}

export interface MultiSectionDigitalClockProps<TDate = any>
  extends BaseAdapterProps<TDate> {
  value?: TDate | null;
  defaultValue?: TDate | null;
  onChange?: (value: TDate | null) => void;
  views?: readonly TimeView[];
  ampm?: boolean;
  timeSteps?: { hours?: number; minutes?: number; seconds?: number };
  minTime?: TDate;
  maxTime?: TDate;
  minDateTime?: TDate;
  maxDateTime?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableTime?: (value: TDate, view: TimeView) => boolean;
  skipDisabled?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
}

// MUI Theme Augmentation for createTheme({ components: { MuiDatePicker: { defaultProps: ... } } })
declare module "@mui/material/styles" {
  interface Components<Theme = unknown> {
    MuiLocalizationProvider?: { defaultProps?: Record<string, any> };
    MuiDatePicker?: { defaultProps?: Partial<DatePickerProps> };
    MuiDesktopDatePicker?: { defaultProps?: Partial<DatePickerProps> };
    MuiMobileDatePicker?: { defaultProps?: Partial<DatePickerProps> };
    MuiStaticDatePicker?: { defaultProps?: Partial<DatePickerProps> };
    MuiTimePicker?: { defaultProps?: Partial<TimePickerProps> };
    MuiDesktopTimePicker?: { defaultProps?: Partial<TimePickerProps> };
    MuiMobileTimePicker?: { defaultProps?: Partial<TimePickerProps> };
    MuiStaticTimePicker?: { defaultProps?: Partial<TimePickerProps> };
    MuiDateTimePicker?: { defaultProps?: Partial<DateTimePickerProps> };
    MuiDesktopDateTimePicker?: { defaultProps?: Partial<DateTimePickerProps> };
    MuiMobileDateTimePicker?: { defaultProps?: Partial<DateTimePickerProps> };
    MuiStaticDateTimePicker?: { defaultProps?: Partial<DateTimePickerProps> };
    MuiDateRangePicker?: { defaultProps?: Partial<DateRangePickerProps> };
    MuiDesktopDateRangePicker?: { defaultProps?: Partial<DateRangePickerProps> };
    MuiMobileDateRangePicker?: { defaultProps?: Partial<DateRangePickerProps> };
    MuiStaticDateRangePicker?: { defaultProps?: Partial<DateRangePickerProps> };
    MuiTimeRangePicker?: { defaultProps?: Partial<TimeRangePickerProps> };
    MuiDateTimeRangePicker?: { defaultProps?: Partial<DateTimeRangePickerProps> };
    MuiDateField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiTimeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiDateTimeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiSingleInputDateRangeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiMultiInputDateRangeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiSingleInputTimeRangeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiMultiInputTimeRangeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiSingleInputDateTimeRangeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiMultiInputDateTimeRangeField?: { defaultProps?: Partial<BaseFieldProps> };
    MuiDateCalendar?: { defaultProps?: Partial<DateCalendarProps>; styleOverrides?: Record<string, any> };
    MuiDateRangeCalendar?: { defaultProps?: Partial<DateRangeCalendarProps> };
    MuiTimeClock?: { defaultProps?: Partial<TimeClockProps> };
    MuiDigitalClock?: { defaultProps?: Partial<DigitalClockProps> };
    MuiMultiSectionDigitalClock?: { defaultProps?: Partial<MultiSectionDigitalClockProps> };
  }
}
