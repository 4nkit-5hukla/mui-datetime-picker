/**
 * Zero-dependency Native Date & Intl formatting/parsing/calendar math engine.
 */

const pad2 = (n: number): string => String(n).padStart(2, "0");
const pad4 = (n: number): string => String(n).padStart(4, "0");

const MONDAY_START_LOCALES = new Set([
  "be",
  "bg",
  "ca",
  "cs",
  "da",
  "de",
  "el",
  "es",
  "et",
  "fi",
  "fr",
  "hr",
  "hu",
  "it",
  "lt",
  "lv",
  "nb",
  "nl",
  "nn",
  "no",
  "pl",
  "pt",
  "pt-br",
  "ro",
  "ru",
  "sk",
  "sl",
  "sr",
  "sv",
  "tr",
  "uk",
  "vi",
  "zh",
  "zh-cn",
  "zh-hk",
  "zh-tw",
  "en-gb",
  "en-in",
  "en-au",
]);

const SATURDAY_START_LOCALES = new Set(["ar", "fa"]);

/**
 * Normalizes dayjs-style lowercase locale codes (e.g. `"zh-cn"`, `"pt-br"`)
 * into valid BCP-47 tags accepted by `Intl.DateTimeFormat` / `Intl.Locale`.
 */
export function normalizeIntlLocale(locale = "en-US"): string {
  const cleaned = String(locale || "en-US").trim().replace(/_/g, "-");
  if (!cleaned) return "en-US";
  const parts = cleaned.split("-");
  const candidate =
    parts.length === 2
      ? `${parts[0].toLowerCase()}-${parts[1].length === 2 ? parts[1].toUpperCase() : parts[1]}`
      : parts[0].toLowerCase();
  try {
    new Intl.DateTimeFormat(candidate);
    return candidate;
  } catch {
    try {
      new Intl.DateTimeFormat(parts[0].toLowerCase());
      return parts[0].toLowerCase();
    } catch {
      return "en-US";
    }
  }
}

/**
 * Resolves the first day of the week (`0` = Sunday .. `6` = Saturday)
 * from dayjs locale metadata (`weekStart` / `localeData().firstDayOfWeek()`),
 * `Intl.Locale.getWeekInfo()`, or standard CLDR defaults.
 */
export function getFirstDayOfWeek(
  locale = "en-US",
  dayjsModule?: any
): number {
  const lower = String(locale || "en-US").trim().toLowerCase().replace(/_/g, "-");
  const base = lower.split("-")[0];

  if (dayjsModule) {
    const lsEntry = dayjsModule.Ls?.[lower] ?? dayjsModule.Ls?.[base];
    if (lsEntry && typeof lsEntry.weekStart === "number") {
      return ((lsEntry.weekStart % 7) + 7) % 7;
    }
    try {
      const sample = dayjsModule();
      const locSample =
        typeof sample?.locale === "function" ? sample.locale(lower) : sample;
      const firstDay = locSample?.localeData?.()?.firstDayOfWeek?.();
      if (typeof firstDay === "number" && !Number.isNaN(firstDay)) {
        return ((firstDay % 7) + 7) % 7;
      }
    } catch {
      // ignore optional localeData errors
    }
  }

  const intlTag = normalizeIntlLocale(lower);
  try {
    const locObj = new (Intl as any).Locale(intlTag);
    const weekInfo =
      typeof locObj.getWeekInfo === "function"
        ? locObj.getWeekInfo()
        : locObj.weekInfo;
    if (weekInfo && typeof weekInfo.firstDay === "number") {
      // Intl weekInfo uses 1=Mon..7=Sun
      return weekInfo.firstDay === 7 ? 0 : weekInfo.firstDay % 7;
    }
  } catch {
    // Fallback below if Intl.Locale weekInfo is unavailable
  }

  if (MONDAY_START_LOCALES.has(lower) || MONDAY_START_LOCALES.has(base)) {
    return 1;
  }
  if (SATURDAY_START_LOCALES.has(lower) || SATURDAY_START_LOCALES.has(base)) {
    return 6;
  }
  return 0;
}

export function getMonthNames(
  locale = "en-US",
  style: "short" | "long" = "long"
): string[] {
  const fmt = new Intl.DateTimeFormat(normalizeIntlLocale(locale), {
    month: style,
  });
  return Array.from({ length: 12 }, (_, m) =>
    fmt.format(new Date(2024, m, 15))
  );
}

export function getWeekdayNames(
  locale = "en-US",
  style: "narrow" | "short" | "long" = "narrow",
  weekStart = 0
): string[] {
  const fmt = new Intl.DateTimeFormat(normalizeIntlLocale(locale), {
    weekday: style,
  });
  // 2024-01-07 is a Sunday (weekday = 0)
  return Array.from({ length: 7 }, (_, d) =>
    fmt.format(new Date(2024, 0, 7 + ((weekStart + d) % 7)))
  );
}

export function is12HourLocale(locale = "en-US"): boolean {
  const parts = new Intl.DateTimeFormat(normalizeIntlLocale(locale), {
    hour: "numeric",
  }).formatToParts(new Date(2024, 0, 1, 13, 0));
  return parts.some((p) => p.type === "dayPeriod");
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getISOWeekNumber(date: Date): number {
  const tmp = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  return Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function extractZonedParts(
  date: Date,
  timezone?: string
): {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  weekday: number;
} {
  if (!timezone) {
    return {
      year: date.getFullYear(),
      month: date.getMonth(),
      day: date.getDate(),
      hours: date.getHours(),
      minutes: date.getMinutes(),
      seconds: date.getSeconds(),
      weekday: date.getDay(),
    };
  }
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    weekday: "short",
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const hr = Number(map.hour);
  return {
    year: Number(map.year),
    month: Number(map.month) - 1,
    day: Number(map.day),
    hours: hr === 24 ? 0 : hr,
    minutes: Number(map.minute),
    seconds: Number(map.second),
    weekday: weekdayMap[map.weekday] ?? date.getDay(),
  };
}

const TOKEN_REGEX =
  /YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|HH|H|hh|h|mm|m|ss|s|A|a/g;

export function formatWithTokens(
  date: Date,
  formatStr: string,
  locale = "en-US",
  timezone?: string
): string {
  if (Number.isNaN(date.getTime())) return "";
  const resolvedLocale = normalizeIntlLocale(locale);
  const p = extractZonedParts(date, timezone);
  const h12 = p.hours % 12 || 12;
  const ampm = p.hours >= 12 ? "PM" : "AM";

  return formatStr.replace(TOKEN_REGEX, (token) => {
    switch (token) {
      case "YYYY":
        return pad4(p.year);
      case "YY":
        return pad2(p.year % 100);
      case "MMMM":
        return getMonthNames(resolvedLocale, "long")[p.month] ?? "";
      case "MMM":
        return getMonthNames(resolvedLocale, "short")[p.month] ?? "";
      case "MM":
        return pad2(p.month + 1);
      case "M":
        return String(p.month + 1);
      case "DD":
        return pad2(p.day);
      case "D":
        return String(p.day);
      case "dddd":
        return getWeekdayNames(resolvedLocale, "long")[p.weekday] ?? "";
      case "ddd":
        return getWeekdayNames(resolvedLocale, "short")[p.weekday] ?? "";
      case "HH":
        return pad2(p.hours);
      case "H":
        return String(p.hours);
      case "hh":
        return pad2(h12);
      case "h":
        return String(h12);
      case "mm":
        return pad2(p.minutes);
      case "m":
        return String(p.minutes);
      case "ss":
        return pad2(p.seconds);
      case "s":
        return String(p.seconds);
      case "A":
        return ampm;
      case "a":
        return ampm.toLowerCase();
      default:
        return token;
    }
  });
}

export function parseWithTokens(
  text: string,
  formatStr: string,
  locale = "en-US"
): Date | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const tokens: string[] = [];
  let regexPattern = "^";
  let lastIndex = 0;

  for (const match of formatStr.matchAll(TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      regexPattern += formatStr
        .slice(lastIndex, idx)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }
    const tok = match[0];
    tokens.push(tok);
    switch (tok) {
      case "YYYY":
        regexPattern += "(\\d{4})";
        break;
      case "YY":
        regexPattern += "(\\d{2})";
        break;
      case "MMMM":
      case "MMM":
      case "dddd":
      case "ddd":
        regexPattern += "([\\p{L}]+)";
        break;
      case "MM":
      case "DD":
      case "HH":
      case "hh":
      case "mm":
      case "ss":
        regexPattern += "(\\d{1,2})";
        break;
      case "M":
      case "D":
      case "H":
      case "h":
      case "m":
      case "s":
        regexPattern += "(\\d{1,2})";
        break;
      case "A":
      case "a":
        regexPattern += "(AM|PM|am|pm)";
        break;
      default:
        regexPattern += "(.+)";
    }
    lastIndex = idx + tok.length;
  }

  if (lastIndex < formatStr.length) {
    regexPattern += formatStr
      .slice(lastIndex)
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  regexPattern += "$";

  const re = new RegExp(regexPattern, "u");
  const m = trimmed.match(re);
  if (!m) {
    const iso = Date.parse(trimmed);
    return Number.isNaN(iso) ? null : new Date(iso);
  }

  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  let day = now.getDate();
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  let meridiem: "AM" | "PM" | null = null;
  let is12h = false;

  const longMonths = getMonthNames(locale, "long").map((s) => s.toLowerCase());
  const shortMonths = getMonthNames(locale, "short").map((s) => s.toLowerCase());

  tokens.forEach((tok, i) => {
    const raw = m[i + 1];
    switch (tok) {
      case "YYYY":
        year = Number(raw);
        break;
      case "YY":
        year = 2000 + Number(raw);
        break;
      case "MMMM": {
        const idx = longMonths.indexOf(raw.toLowerCase());
        if (idx >= 0) month = idx;
        break;
      }
      case "MMM": {
        const idx = shortMonths.indexOf(raw.toLowerCase());
        if (idx >= 0) month = idx;
        break;
      }
      case "MM":
      case "M":
        month = Number(raw) - 1;
        break;
      case "DD":
      case "D":
        day = Number(raw);
        break;
      case "HH":
      case "H":
        hours = Number(raw);
        break;
      case "hh":
      case "h":
        hours = Number(raw);
        is12h = true;
        break;
      case "mm":
      case "m":
        minutes = Number(raw);
        break;
      case "ss":
      case "s":
        seconds = Number(raw);
        break;
      case "A":
      case "a":
        meridiem = raw.toUpperCase() === "PM" ? "PM" : "AM";
        break;
    }
  });

  if (is12h && meridiem) {
    if (meridiem === "PM" && hours < 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
  }

  if (month < 0 || month > 11 || day < 1 || day > getDaysInMonth(year, month)) {
    return null;
  }
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) {
    return null;
  }

  const out = new Date(year, month, day, hours, minutes, seconds, 0);
  return Number.isNaN(out.getTime()) ? null : out;
}
