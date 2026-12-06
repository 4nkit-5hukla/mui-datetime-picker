import moment from "moment";
import { createPickerAdapter } from "../engine/adapters";
import type { PickerAdapter } from "../engine/types";

export class AdapterMoment {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "moment",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate: (d) => moment(d),
    }) as unknown as AdapterMoment;
  }
}

export type AdapterMomentType = PickerAdapter<moment.Moment>;
