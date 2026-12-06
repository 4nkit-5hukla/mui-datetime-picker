import { DateTime } from "luxon";
import { createPickerAdapter } from "../engine/adapters";
import type { PickerAdapter } from "../engine/types";

export class AdapterLuxon {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "luxon",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate: (d) => DateTime.fromJSDate(d),
    }) as unknown as AdapterLuxon;
  }
}

export type AdapterLuxonType = PickerAdapter<DateTime>;
