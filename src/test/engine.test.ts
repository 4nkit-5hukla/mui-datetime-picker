import dayjs from "dayjs";
import { DateTime } from "luxon";
import moment from "moment";
import { describe, expect, it } from "vitest";
import { AdapterDateFns } from "../adapters/AdapterDateFns";
import { AdapterDayjs } from "../adapters/AdapterDayjs";
import { AdapterLuxon } from "../adapters/AdapterLuxon";
import { AdapterMoment } from "../adapters/AdapterMoment";
import { AdapterNative } from "../adapters/AdapterNative";
import { DayjsCompat, resolveAdapter } from "../engine/adapters";
import { formatWithTokens, parseWithTokens } from "../engine/nativeEngine";
import {
  applySectionNumericInput,
  buildSectionsFromFormat,
  stepSectionValue,
} from "../engine/sections";
import {
  validateDate,
  validateDateRange,
  validateTime,
} from "../engine/validation";

describe("Zero-dependency Intl engine & adapters", () => {
  it("formats and parses tokens accurately", () => {
    const d = new Date(2026, 11, 6, 14, 35, 9);
    expect(formatWithTokens(d, "YYYY-MM-DD HH:mm:ss")).toBe(
      "2026-12-06 14:35:09"
    );
    expect(formatWithTokens(d, "MM/DD/YYYY hh:mm A")).toBe(
      "12/06/2026 02:35 PM"
    );

    const parsed = parseWithTokens("12/06/2026 02:35 PM", "MM/DD/YYYY hh:mm A");
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(11);
    expect(parsed?.getDate()).toBe(6);
    expect(parsed?.getHours()).toBe(14);
    expect(parsed?.getMinutes()).toBe(35);
  });

  it("defaults to dayjs adapter and returns DayjsCompat when zero-dep", () => {
    const adapter = resolveAdapter("dayjs");
    expect(adapter.lib).toBe("dayjs");
    const val = adapter.date("2026-06-15T10:30:00");
    expect(val).toBeInstanceOf(DayjsCompat);
    expect(adapter.format(val!, "YYYY-MM-DD")).toBe("2026-06-15");
    const next = adapter.addDays(val!, 5);
    expect(next).toBeInstanceOf(DayjsCompat);
    expect(next.format("YYYY-MM-DD")).toBe("2026-06-20");
  });

  it("preserves real dayjs, luxon, moment, and date-fns instances via duck-typing and subpath adapters", () => {
    // Subpath AdapterDayjs
    const dayjsAdapter = new AdapterDayjs() as any;
    const dj = dayjsAdapter.date(new Date(2026, 4, 10));
    expect(dayjs.isDayjs(dj)).toBe(true);
    expect(dayjs.isDayjs(dayjsAdapter.addDays(dj, 2))).toBe(true);

    // Subpath AdapterLuxon
    const luxonAdapter = new AdapterLuxon() as any;
    const lx = luxonAdapter.date(new Date(2026, 4, 10));
    expect(DateTime.isDateTime(lx)).toBe(true);
    expect(DateTime.isDateTime(luxonAdapter.addMonths(lx, 1))).toBe(true);

    // Subpath AdapterMoment
    const momentAdapter = new AdapterMoment() as any;
    const mo = momentAdapter.date(new Date(2026, 4, 10));
    expect(moment.isMoment(mo)).toBe(true);
    expect(moment.isMoment(momentAdapter.addYears(mo, 1))).toBe(true);

    // Subpath AdapterDateFns & AdapterNative
    const dfAdapter = new AdapterDateFns() as any;
    expect(dfAdapter.date(new Date(2026, 4, 10))).toBeInstanceOf(Date);
    const nativeAdapter = new AdapterNative() as any;
    expect(nativeAdapter.date(new Date(2026, 4, 10))).toBeInstanceOf(Date);

    // Auto-reconstruction from incoming real dayjs object on default adapter
    const defaultAdapter = resolveAdapter("dayjs");
    const realDj = dayjs("2026-03-01");
    const stepped = defaultAdapter.addDays(realDj, 4);
    expect(dayjs.isDayjs(stepped)).toBe(true);
    expect(stepped.format("YYYY-MM-DD")).toBe("2026-03-05");
  });

  it("validates dates, times, and date ranges", () => {
    const adapter = resolveAdapter("native");
    const min = new Date(2026, 5, 10);
    const max = new Date(2026, 5, 20);
    expect(
      validateDate(adapter, new Date(2026, 5, 5), { minDate: min, maxDate: max })
    ).toBe("minDate");
    expect(
      validateDate(adapter, new Date(2026, 5, 25), { minDate: min, maxDate: max })
    ).toBe("maxDate");
    expect(
      validateDate(adapter, new Date(2026, 5, 15), { minDate: min, maxDate: max })
    ).toBeNull();

    expect(
      validateTime(adapter, new Date(2026, 5, 15, 10, 7), { minutesStep: 15 })
    ).toBe("minutesStep");

    expect(
      validateDateRange(
        adapter,
        [new Date(2026, 5, 18), new Date(2026, 5, 12)],
        {}
      )
    ).toEqual([null, "invalidDate"]);
  });

  it("builds and steps segmented field sections", () => {
    const adapter = resolveAdapter("native");
    const d = new Date(2026, 2, 15, 9, 30);
    const sections = buildSectionsFromFormat(adapter, d, "MM/DD/YYYY hh:mm A");
    expect(sections.map((s) => s.type)).toEqual([
      "month",
      "day",
      "year",
      "hours",
      "minutes",
      "meridiem",
    ]);
    const incremented = stepSectionValue(adapter, d, sections[1], 3);
    expect(adapter.getDate(incremented)).toBe(18);
    const typedMonth = applySectionNumericInput(adapter, d, sections[0], 11);
    expect(adapter.getMonth(typedMonth)).toBe(10); // 0-indexed November
  });
});
