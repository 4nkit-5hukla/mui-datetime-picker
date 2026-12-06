import React, { createContext, useContext, useMemo } from "react";
import { useThemeProps } from "@mui/material/styles";
import { resolveAdapter } from "../engine/adapters";
import type {
  AdapterProp,
  PickerAdapter,
  PickersLocaleText,
} from "../engine/types";

export const DEFAULT_LOCALE_TEXT: PickersLocaleText = {
  cancelButtonLabel: "Cancel",
  clearButtonLabel: "Clear",
  okButtonLabel: "OK",
  todayButtonLabel: "Today",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  start: "Start",
  end: "End",
  openDatePickerDialogue: "Choose date",
  openTimePickerDialogue: "Choose time",
  clearText: "Clear",
  datePickerToolbarTitle: "Select date",
  timePickerToolbarTitle: "Select time",
  dateTimePickerToolbarTitle: "Select date & time",
  dateRangePickerToolbarTitle: "Select date range",
};

export interface LocalizationContextValue<TDate = any> {
  adapter: PickerAdapter<TDate>;
  locale: string;
  timezone?: string;
  localeText: PickersLocaleText;
}

const LocalizationContext = createContext<LocalizationContextValue | null>(
  null
);

export interface LocalizationProviderProps<TDate = any> {
  children?: React.ReactNode;
  /** Adapter name ("dayjs" | "luxon" | "date-fns" | "moment" | "native") or custom adapter class/instance. Defaults to "dayjs". */
  adapter?: AdapterProp<TDate>;
  /** Alias for `adapter`. */
  dateAdapter?: AdapterProp<TDate>;
  /** BCP 47 locale tag (e.g. "en-US", "fr-FR", "ja-JP"). */
  locale?: string;
  /** Optional adapter locale alias. */
  adapterLocale?: string;
  /** Optional IANA timezone identifier (e.g. "UTC", "Asia/Kolkata"). */
  timezone?: string;
  /** Partial localized UI text overrides. */
  localeText?: Partial<PickersLocaleText>;
}

export function LocalizationProvider<TDate = any>(
  inProps: LocalizationProviderProps<TDate>
) {
  const props = useThemeProps({
    props: inProps,
    name: "MuiLocalizationProvider" as any,
  });

  const {
    children,
    adapter = "dayjs",
    dateAdapter,
    locale,
    adapterLocale,
    timezone,
    localeText,
  } = props;

  const effectiveLocale = locale ?? adapterLocale ?? "en-US";
  const effectiveAdapterProp = dateAdapter ?? adapter;

  const value = useMemo<LocalizationContextValue<TDate>>(
    () => ({
      adapter: resolveAdapter(effectiveAdapterProp, effectiveLocale, timezone),
      locale: effectiveLocale,
      timezone,
      localeText: { ...DEFAULT_LOCALE_TEXT, ...localeText },
    }),
    [effectiveAdapterProp, effectiveLocale, timezone, localeText]
  );

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  );
}

/**
 * Resolves the active PickerAdapter from component-level `adapter` / `dateAdapter` prop
 * or ambient `LocalizationProvider`, defaulting to `"dayjs"` when neither is supplied.
 */
export function usePickerAdapter<TDate = any>(overrides?: {
  adapter?: AdapterProp<TDate>;
  dateAdapter?: AdapterProp<TDate>;
  locale?: string;
  timezone?: string;
  localeText?: Partial<PickersLocaleText>;
}): LocalizationContextValue<TDate> {
  const ctx = useContext(LocalizationContext);
  const overrideProp = overrides?.dateAdapter ?? overrides?.adapter;
  const locale = overrides?.locale ?? ctx?.locale ?? "en-US";
  const timezone = overrides?.timezone ?? ctx?.timezone;
  const mergedLocaleText = useMemo(
    () => ({
      ...(ctx?.localeText ?? DEFAULT_LOCALE_TEXT),
      ...(overrides?.localeText ?? {}),
    }),
    [ctx?.localeText, overrides?.localeText]
  );

  return useMemo(() => {
    if (overrideProp !== undefined) {
      return {
        adapter: resolveAdapter<TDate>(overrideProp, locale, timezone),
        locale,
        timezone,
        localeText: mergedLocaleText,
      };
    }
    if (ctx) {
      if (
        (overrides?.locale && overrides.locale !== ctx.locale) ||
        (overrides?.timezone && overrides.timezone !== ctx.timezone) ||
        overrides?.localeText
      ) {
        return {
          adapter: resolveAdapter<TDate>(
            ctx.adapter.lib as AdapterProp<TDate>,
            locale,
            timezone
          ),
          locale,
          timezone,
          localeText: mergedLocaleText,
        };
      }
      return ctx;
    }
    return {
      adapter: resolveAdapter<TDate>("dayjs", locale, timezone),
      locale,
      timezone,
      localeText: mergedLocaleText,
    };
  }, [
    ctx,
    overrideProp,
    locale,
    timezone,
    mergedLocaleText,
    overrides?.locale,
    overrides?.timezone,
    overrides?.localeText,
  ]);
}
