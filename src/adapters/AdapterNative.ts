import { createPickerAdapter } from "../engine/adapters";
import type { PickerAdapter } from "../engine/types";

export class AdapterNative {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "native",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate: (d) => new Date(d.getTime()),
    }) as unknown as AdapterNative;
  }
}

export type AdapterNativeType = PickerAdapter<Date>;
