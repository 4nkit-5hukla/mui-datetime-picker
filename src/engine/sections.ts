import type { FieldSection, FieldSectionType, PickerAdapter } from "./types";

const TOKEN_META: Record<
  string,
  {
    type: FieldSectionType;
    placeholder: string;
    contentType: "digit" | "letter";
    maxLength: number;
  }
> = {
  YYYY: { type: "year", placeholder: "YYYY", contentType: "digit", maxLength: 4 },
  YY: { type: "year", placeholder: "YY", contentType: "digit", maxLength: 2 },
  MMMM: { type: "month", placeholder: "MMMM", contentType: "letter", maxLength: 12 },
  MMM: { type: "month", placeholder: "MMM", contentType: "letter", maxLength: 3 },
  MM: { type: "month", placeholder: "MM", contentType: "digit", maxLength: 2 },
  M: { type: "month", placeholder: "MM", contentType: "digit", maxLength: 2 },
  DD: { type: "day", placeholder: "DD", contentType: "digit", maxLength: 2 },
  D: { type: "day", placeholder: "DD", contentType: "digit", maxLength: 2 },
  HH: { type: "hours", placeholder: "hh", contentType: "digit", maxLength: 2 },
  H: { type: "hours", placeholder: "hh", contentType: "digit", maxLength: 2 },
  hh: { type: "hours", placeholder: "hh", contentType: "digit", maxLength: 2 },
  h: { type: "hours", placeholder: "hh", contentType: "digit", maxLength: 2 },
  mm: { type: "minutes", placeholder: "mm", contentType: "digit", maxLength: 2 },
  m: { type: "minutes", placeholder: "mm", contentType: "digit", maxLength: 2 },
  ss: { type: "seconds", placeholder: "ss", contentType: "digit", maxLength: 2 },
  s: { type: "seconds", placeholder: "ss", contentType: "digit", maxLength: 2 },
  A: { type: "meridiem", placeholder: "aa", contentType: "letter", maxLength: 2 },
  a: { type: "meridiem", placeholder: "aa", contentType: "letter", maxLength: 2 },
};

const SECTION_TOKEN_RE =
  /YYYY|YY|MMMM|MMM|MM|M|DD|D|HH|H|hh|h|mm|m|ss|s|A|a/g;

export function buildSectionsFromFormat<TDate = any>(
  adapter: PickerAdapter<TDate>,
  value: TDate | null | undefined,
  formatStr: string
): FieldSection[] {
  const hasValid = Boolean(value && adapter.isValid(value));
  const matches = Array.from(formatStr.matchAll(SECTION_TOKEN_RE));
  const sections: FieldSection[] = [];

  matches.forEach((m, idx) => {
    const token = m[0];
    const meta = TOKEN_META[token];
    if (!meta) return;
    const start = m.index ?? 0;
    const prevEnd =
      idx === 0
        ? 0
        : (matches[idx - 1].index ?? 0) + matches[idx - 1][0].length;
    const nextStart =
      idx === matches.length - 1
        ? formatStr.length
        : (matches[idx + 1].index ?? formatStr.length);

    const startSeparator = idx === 0 ? formatStr.slice(0, start) : "";
    const endSeparator = formatStr.slice(start + token.length, nextStart);
    void prevEnd;

    const formattedVal = hasValid
      ? adapter.format(value as TDate, token)
      : "";

    sections.push({
      type: meta.type,
      token,
      value: formattedVal,
      placeholder: meta.placeholder,
      startSeparator,
      endSeparator,
      contentType: meta.contentType,
      maxLength: meta.maxLength,
    });
  });

  return sections;
}

export function stepSectionValue<TDate = any>(
  adapter: PickerAdapter<TDate>,
  baseValue: TDate | null | undefined,
  section: FieldSection,
  delta: number
): TDate {
  const current =
    baseValue && adapter.isValid(baseValue) ? baseValue : adapter.date()!;

  switch (section.type) {
    case "year":
      return adapter.addYears(current, delta);
    case "month":
      return adapter.addMonths(current, delta);
    case "day":
      return adapter.addDays(current, delta);
    case "hours":
      return adapter.addHours(current, delta);
    case "minutes":
      return adapter.addMinutes(current, delta);
    case "seconds":
      return adapter.addSeconds(current, delta);
    case "meridiem": {
      const h = adapter.getHours(current);
      return adapter.setHours(current, h >= 12 ? h - 12 : h + 12);
    }
  }
}

export function applySectionNumericInput<TDate = any>(
  adapter: PickerAdapter<TDate>,
  baseValue: TDate | null | undefined,
  section: FieldSection,
  num: number
): TDate {
  const current =
    baseValue && adapter.isValid(baseValue) ? baseValue : adapter.date()!;

  switch (section.type) {
    case "year": {
      const clamped = Math.max(1900, Math.min(2100, num));
      return adapter.setYear(current, clamped);
    }
    case "month": {
      const clamped = Math.max(1, Math.min(12, num)) - 1;
      return adapter.setMonth(current, clamped);
    }
    case "day": {
      const maxD = adapter.getDaysInMonth(current);
      const clamped = Math.max(1, Math.min(maxD, num));
      return adapter.setDate(current, clamped);
    }
    case "hours": {
      const is12h = section.token === "h" || section.token === "hh";
      if (is12h) {
        const wasPm = adapter.getHours(current) >= 12;
        const h12 = Math.max(1, Math.min(12, num));
        const h24 = wasPm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
        return adapter.setHours(current, h24);
      }
      return adapter.setHours(current, Math.max(0, Math.min(23, num)));
    }
    case "minutes":
      return adapter.setMinutes(current, Math.max(0, Math.min(59, num)));
    case "seconds":
      return adapter.setSeconds(current, Math.max(0, Math.min(59, num)));
    case "meridiem":
      return current;
  }
}

export function renderSectionsText(sections: readonly FieldSection[]): string {
  return sections
    .map(
      (s) =>
        `${s.startSeparator}${s.value || s.placeholder}${s.endSeparator}`
    )
    .join("");
}
