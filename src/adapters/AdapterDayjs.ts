import dayjs from "dayjs";
import { createPickerAdapter, registerDayjsModule } from "../engine/adapters";
import type { PickerAdapter } from "../engine/types";

registerDayjsModule(dayjs);

export interface AdapterDayjs extends PickerAdapter<dayjs.Dayjs> {}

export class AdapterDayjs {
  constructor(opts?: { locale?: string; timezone?: string }) {
    registerDayjsModule(dayjs);
    const resolvedLocale = opts?.locale || dayjs.locale() || "en";
    return createPickerAdapter({
      lib: "dayjs",
      locale: resolvedLocale,
      timezone: opts?.timezone,
      dayjsInstance: dayjs,
      fromDate: (d) => dayjs(d).locale(resolvedLocale),
    }) as unknown as AdapterDayjs;
  }
}

export type AdapterDayjsType = PickerAdapter<dayjs.Dayjs>;
