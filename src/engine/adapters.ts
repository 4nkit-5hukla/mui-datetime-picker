import {
  extractZonedParts,
  formatWithTokens,
  getDaysInMonth,
  getFirstDayOfWeek,
  getISOWeekNumber,
  getMonthNames,
  getWeekdayNames,
  is12HourLocale,
  normalizeIntlLocale,
  parseWithTokens,
} from "./nativeEngine";
import type { AdapterClass, AdapterProp, PickerAdapter } from "./types";

/**
 * Lightweight Day.js-compatible object returned by zero-dependency AdapterDayjs
 * when no external `dayjs` module or reference instance is supplied.
 */
export class DayjsCompat {
  readonly $d: Date;
  readonly $isDayjsObject = true;

  constructor(date: Date = new Date()) {
    this.$d = new Date(date.getTime());
  }

  isValid(): boolean {
    return !Number.isNaN(this.$d.getTime());
  }
  toDate(): Date {
    return new Date(this.$d.getTime());
  }
  valueOf(): number {
    return this.$d.getTime();
  }
  unix(): number {
    return Math.floor(this.$d.getTime() / 1000);
  }
  toISOString(): string {
    return this.$d.toISOString();
  }
  clone(): DayjsCompat {
    return new DayjsCompat(this.$d);
  }
  format(fmt = "YYYY-MM-DDTHH:mm:ssZ"): string {
    return formatWithTokens(this.$d, fmt);
  }
  year(): number {
    return this.$d.getFullYear();
  }
  month(): number {
    return this.$d.getMonth();
  }
  date(): number {
    return this.$d.getDate();
  }
  day(): number {
    return this.$d.getDay();
  }
  hour(): number {
    return this.$d.getHours();
  }
  minute(): number {
    return this.$d.getMinutes();
  }
  second(): number {
    return this.$d.getSeconds();
  }
  add(amount: number, unit: string): DayjsCompat {
    const d = new Date(this.$d.getTime());
    const u = unit.replace(/s$/, "").toLowerCase();
    if (u === "year") d.setFullYear(d.getFullYear() + amount);
    else if (u === "month") d.setMonth(d.getMonth() + amount);
    else if (u === "day" || u === "d") d.setDate(d.getDate() + amount);
    else if (u === "week" || u === "w") d.setDate(d.getDate() + amount * 7);
    else if (u === "hour" || u === "h") d.setHours(d.getHours() + amount);
    else if (u === "minute" || u === "m") d.setMinutes(d.getMinutes() + amount);
    else if (u === "second" || u === "s") d.setSeconds(d.getSeconds() + amount);
    else if (u === "millisecond" || u === "ms")
      d.setMilliseconds(d.getMilliseconds() + amount);
    return new DayjsCompat(d);
  }
  subtract(amount: number, unit: string): DayjsCompat {
    return this.add(-amount, unit);
  }
  startOf(unit: string): DayjsCompat {
    const d = new Date(this.$d.getTime());
    const u = unit.replace(/s$/, "").toLowerCase();
    if (u === "year") return new DayjsCompat(new Date(d.getFullYear(), 0, 1, 0, 0, 0, 0));
    if (u === "month") return new DayjsCompat(new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0));
    if (u === "day") return new DayjsCompat(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0));
    return this.clone();
  }
  endOf(unit: string): DayjsCompat {
    const d = new Date(this.$d.getTime());
    const u = unit.replace(/s$/, "").toLowerCase();
    if (u === "year") return new DayjsCompat(new Date(d.getFullYear(), 11, 31, 23, 59, 59, 999));
    if (u === "month") return new DayjsCompat(new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999));
    if (u === "day") return new DayjsCompat(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999));
    return this.clone();
  }
  isBefore(other: any): boolean {
    return this.$d.getTime() < toNativeDate(other).getTime();
  }
  isAfter(other: any): boolean {
    return this.$d.getTime() > toNativeDate(other).getTime();
  }
  isSame(other: any): boolean {
    return this.$d.getTime() === toNativeDate(other).getTime();
  }
}

export function toNativeDate(value: any): Date {
  if (value instanceof Date) return new Date(value.getTime());
  if (value === null || value === undefined || value === "") return new Date(NaN);
  if (typeof value === "object") {
    if (typeof value.toJSDate === "function") return value.toJSDate();
    if (typeof value.toDate === "function") return value.toDate();
    if (value.$d instanceof Date) return new Date(value.$d.getTime());
    if (value._d instanceof Date) return new Date(value._d.getTime());
  }
  if (typeof value === "number" || typeof value === "string") {
    return new Date(value);
  }
  return new Date(NaN);
}

let registeredDayjsModule: any = null;

export function registerDayjsModule(dayjsMod: any): void {
  if (dayjsMod) {
    registeredDayjsModule = dayjsMod;
  }
}

export function getRegisteredDayjsGlobalLocale(): string | undefined {
  try {
    const loc = registeredDayjsModule?.locale?.();
    return typeof loc === "string" && loc ? loc : undefined;
  } catch {
    return undefined;
  }
}

export interface CreateAdapterOptions {
  lib: string;
  locale?: string;
  timezone?: string;
  dayjsInstance?: any;
  /** Optional library factory: `(date: Date) => TDate` */
  fromDate?: (date: Date) => any;
}

export function createPickerAdapter<TDate = any>(
  options: CreateAdapterOptions
): PickerAdapter<TDate> {
  const { lib, timezone, dayjsInstance, fromDate } = options;
  const activeDayjs = dayjsInstance ?? registeredDayjsModule;
  const rawLocale =
    options.locale ||
    (lib === "dayjs" ? activeDayjs?.locale?.() : undefined) ||
    "en-US";
  const locale = rawLocale;
  const intlLocale = normalizeIntlLocale(rawLocale);
  const weekStart = getFirstDayOfWeek(
    rawLocale,
    lib === "dayjs" ? activeDayjs : undefined
  );

  let rememberedRef: any = null;

  const wrap = (d: Date, ref?: any): TDate => {
    const sample = ref ?? rememberedRef;
    if (fromDate) return fromDate(d);
    if (sample && typeof sample === "object") {
      // Preserve incoming Luxon DateTime
      if (sample.isLuxonDateTime && typeof sample.set === "function") {
        return sample.set({
          year: d.getFullYear(),
          month: d.getMonth() + 1,
          day: d.getDate(),
          hour: d.getHours(),
          minute: d.getMinutes(),
          second: d.getSeconds(),
          millisecond: d.getMilliseconds(),
        });
      }
      // Preserve incoming Day.js or Moment instance
      if (
        (sample.$isDayjsObject || sample._isAMomentObject) &&
        typeof sample.clone === "function" &&
        typeof sample.add === "function"
      ) {
        const baseMs = toNativeDate(sample).getTime();
        if (!Number.isNaN(baseMs)) {
          return sample.add(d.getTime() - baseMs, "millisecond");
        }
      }
    }
    if (lib === "dayjs") {
      return new DayjsCompat(d) as unknown as TDate;
    }
    return new Date(d.getTime()) as unknown as TDate;
  };

  const toJs = (v: any): Date => {
    if (v && typeof v === "object" && !rememberedRef) {
      rememberedRef = v;
    }
    return toNativeDate(v);
  };

  const mutate = (v: TDate, fn: (d: Date) => void): TDate => {
    const d = toJs(v);
    if (Number.isNaN(d.getTime())) return v;
    fn(d);
    return wrap(d, v);
  };

  const adapter: PickerAdapter<TDate> = {
    lib,
    locale,
    timezone,
    is12HourCycleInCurrentLocale: () => is12HourLocale(intlLocale),
    date: (value?: any) => {
      if (value === null) return null;
      const d = value === undefined ? new Date() : toJs(value);
      return wrap(d, value);
    },
    toJsDate: (v) => toJs(v),
    fromJsDate: (d, ref) => wrap(d, ref),
    isNull: (v) => v === null || v === undefined,
    isValid: (v) => {
      if (v === null || v === undefined) return false;
      return !Number.isNaN(toJs(v).getTime());
    },
    format: (v, fmt) => formatWithTokens(toJs(v), fmt, intlLocale, timezone),
    parse: (text, fmt) => {
      const parsed = parseWithTokens(text, fmt, intlLocale);
      return parsed ? wrap(parsed) : null;
    },
    getYear: (v) => extractZonedParts(toJs(v), timezone).year,
    getMonth: (v) => extractZonedParts(toJs(v), timezone).month,
    getDate: (v) => extractZonedParts(toJs(v), timezone).day,
    getHours: (v) => extractZonedParts(toJs(v), timezone).hours,
    getMinutes: (v) => extractZonedParts(toJs(v), timezone).minutes,
    getSeconds: (v) => extractZonedParts(toJs(v), timezone).seconds,
    getDayOfWeek: (v) => extractZonedParts(toJs(v), timezone).weekday,
    setYear: (v, year) => mutate(v, (d) => d.setFullYear(year)),
    setMonth: (v, month) =>
      mutate(v, (d) => {
        const targetDay = Math.min(d.getDate(), getDaysInMonth(d.getFullYear(), month));
        d.setDate(1);
        d.setMonth(month);
        d.setDate(targetDay);
      }),
    setDate: (v, day) => mutate(v, (d) => d.setDate(day)),
    setHours: (v, hours) => mutate(v, (d) => d.setHours(hours)),
    setMinutes: (v, minutes) => mutate(v, (d) => d.setMinutes(minutes)),
    setSeconds: (v, seconds) => mutate(v, (d) => d.setSeconds(seconds)),
    addYears: (v, amount) =>
      mutate(v, (d) => d.setFullYear(d.getFullYear() + amount)),
    addMonths: (v, amount) =>
      mutate(v, (d) => {
        const origDay = d.getDate();
        d.setDate(1);
        d.setMonth(d.getMonth() + amount);
        d.setDate(Math.min(origDay, getDaysInMonth(d.getFullYear(), d.getMonth())));
      }),
    addDays: (v, amount) => mutate(v, (d) => d.setDate(d.getDate() + amount)),
    addHours: (v, amount) => mutate(v, (d) => d.setHours(d.getHours() + amount)),
    addMinutes: (v, amount) =>
      mutate(v, (d) => d.setMinutes(d.getMinutes() + amount)),
    addSeconds: (v, amount) =>
      mutate(v, (d) => d.setSeconds(d.getSeconds() + amount)),
    startOfMonth: (v) =>
      mutate(v, (d) => {
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
      }),
    endOfMonth: (v) =>
      mutate(v, (d) => {
        d.setMonth(d.getMonth() + 1, 0);
        d.setHours(23, 59, 59, 999);
      }),
    startOfWeek: (v) =>
      mutate(v, (d) => {
        const diff = (d.getDay() - weekStart + 7) % 7;
        d.setDate(d.getDate() - diff);
        d.setHours(0, 0, 0, 0);
      }),
    startOfDay: (v) => mutate(v, (d) => d.setHours(0, 0, 0, 0)),
    endOfDay: (v) => mutate(v, (d) => d.setHours(23, 59, 59, 999)),
    isSameDay: (a, b) => {
      const da = toJs(a);
      const db = toJs(b);
      return (
        da.getFullYear() === db.getFullYear() &&
        da.getMonth() === db.getMonth() &&
        da.getDate() === db.getDate()
      );
    },
    isSameMonth: (a, b) => {
      const da = toJs(a);
      const db = toJs(b);
      return (
        da.getFullYear() === db.getFullYear() &&
        da.getMonth() === db.getMonth()
      );
    },
    isSameYear: (a, b) => toJs(a).getFullYear() === toJs(b).getFullYear(),
    isBefore: (a, b) => toJs(a).getTime() < toJs(b).getTime(),
    isAfter: (a, b) => toJs(a).getTime() > toJs(b).getTime(),
    getDaysInMonth: (v) => {
      const d = toJs(v);
      return getDaysInMonth(d.getFullYear(), d.getMonth());
    },
    getWeekNumber: (v) => getISOWeekNumber(toJs(v)),
    getWeekStart: () => weekStart,
    getWeekdays: (style = "narrow") => getWeekdayNames(intlLocale, style, weekStart),
    getMonthNames: (style = "long") => getMonthNames(intlLocale, style),
  };

  return adapter;
}

export interface AdapterNative extends PickerAdapter<Date> {}
export class AdapterNative {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "native",
      locale: opts?.locale,
      timezone: opts?.timezone,
    }) as any;
  }
}

export interface AdapterDayjs extends PickerAdapter<any> {}
export class AdapterDayjs {
  constructor(opts?: { locale?: string; timezone?: string; instance?: any }) {
    const dayjsFn = opts?.instance ?? registeredDayjsModule;
    const resolvedLocale = opts?.locale || dayjsFn?.locale?.() || "en";
    return createPickerAdapter({
      lib: "dayjs",
      locale: resolvedLocale,
      timezone: opts?.timezone,
      dayjsInstance: dayjsFn,
      fromDate:
        typeof dayjsFn === "function"
          ? (d) => {
              const inst = dayjsFn(d);
              return typeof inst?.locale === "function"
                ? inst.locale(resolvedLocale)
                : inst;
            }
          : undefined,
    }) as any;
  }
}

export interface AdapterLuxon extends PickerAdapter<any> {}
export class AdapterLuxon {
  constructor(opts?: { locale?: string; timezone?: string; instance?: any }) {
    const DateTimeCls = opts?.instance;
    return createPickerAdapter({
      lib: "luxon",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate:
        DateTimeCls && typeof DateTimeCls.fromJSDate === "function"
          ? (d) => DateTimeCls.fromJSDate(d)
          : undefined,
    }) as any;
  }
}

export interface AdapterDateFns extends PickerAdapter<Date> {}
export class AdapterDateFns {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "date-fns",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate: (d) => new Date(d.getTime()),
    }) as any;
  }
}

export interface AdapterMoment extends PickerAdapter<any> {}
export class AdapterMoment {
  constructor(opts?: { locale?: string; timezone?: string; instance?: any }) {
    const momentFn = opts?.instance;
    return createPickerAdapter({
      lib: "moment",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate:
        typeof momentFn === "function" ? (d) => momentFn(d) : undefined,
    }) as any;
  }
}

export function resolveAdapter<TDate = any>(
  adapterProp: AdapterProp<TDate> = "dayjs",
  locale?: string,
  timezone?: string
): PickerAdapter<TDate> {
  if (typeof adapterProp === "function") {
    const Ctor = adapterProp as AdapterClass<TDate>;
    return new Ctor({ locale });
  }
  if (typeof adapterProp === "object" && adapterProp !== null) {
    return adapterProp;
  }
  return createPickerAdapter<TDate>({
    lib: adapterProp,
    locale,
    timezone,
  });
}
