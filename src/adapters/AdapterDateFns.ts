import { createPickerAdapter } from "../engine/adapters";
import type { PickerAdapter } from "../engine/types";

export class AdapterDateFns {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "date-fns",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate: (d) => new Date(d.getTime()),
    }) as unknown as AdapterDateFns;
  }
}

export type AdapterDateFnsType = PickerAdapter<Date>;
