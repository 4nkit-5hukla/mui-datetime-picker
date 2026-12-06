import dayjs from "dayjs";
import { createPickerAdapter } from "../engine/adapters";
import type { PickerAdapter } from "../engine/types";

export class AdapterDayjs {
  constructor(opts?: { locale?: string; timezone?: string }) {
    return createPickerAdapter({
      lib: "dayjs",
      locale: opts?.locale,
      timezone: opts?.timezone,
      fromDate: (d) => dayjs(d),
    }) as unknown as AdapterDayjs;
  }
}

export type AdapterDayjsType = PickerAdapter<dayjs.Dayjs>;
