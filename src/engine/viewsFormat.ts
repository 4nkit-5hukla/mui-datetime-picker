import type { DateOrTimeView } from "./types";

/**
 * Resolves the initial `openTo` view when the user did not specify one explicitly,
 * falling back to `"day"` if present or the last view in `views`.
 */
export function resolveDefaultOpenTo<TView extends DateOrTimeView>(
  views: readonly TView[],
  openTo?: TView
): TView {
  if (openTo && views.includes(openTo)) return openTo;
  if (openTo) return openTo;
  if (views.includes("day" as TView)) return "day" as TView;
  if (views.includes("hours" as TView)) return "hours" as TView;
  return views[views.length - 1] ?? ("day" as TView);
}

/**
 * Derives the default field format string from `views` and 12/24h preference when
 * no explicit `format` prop is supplied (matching MUI X views-driven defaults).
 */
export function resolveDefaultPickerFormat(
  kind: "date" | "time" | "dateTime",
  views: readonly DateOrTimeView[] | undefined,
  is12h: boolean,
  explicitFormat?: string
): string {
  if (explicitFormat) return explicitFormat;

  const hasYear = views?.includes("year") ?? false;
  const hasMonth = views?.includes("month") ?? false;
  const hasDay = views?.includes("day") ?? false;
  const hasHours = views?.includes("hours") ?? false;
  const hasMinutes = views?.includes("minutes") ?? false;
  const hasSeconds = views?.includes("seconds") ?? false;

  const dateFmt = (() => {
    if (!views || hasDay) return "MM/DD/YYYY";
    if (hasYear && hasMonth) return "MMMM YYYY";
    if (hasMonth) return "MMMM";
    if (hasYear) return "YYYY";
    return "MM/DD/YYYY";
  })();

  const timeFmt = (() => {
    if (hasSeconds) return is12h ? "hh:mm:ss A" : "HH:mm:ss";
    if (views && hasHours && !hasMinutes && !hasSeconds) {
      return is12h ? "hh A" : "HH";
    }
    return is12h ? "hh:mm A" : "HH:mm";
  })();

  if (kind === "date") return dateFmt;
  if (kind === "time") return timeFmt;
  return `${dateFmt} ${timeFmt}`;
}

/**
 * Resolves the formatted date token string used in the picker toolbar from `views`
 * (matching MUI X `resolveDateFormat(..., isInToolbar = true)`).
 */
export function resolveToolbarDateFormat(
  views?: readonly DateOrTimeView[]
): string {
  if (!views || views.length === 0) return "ddd, MMM D";
  const hasYear = views.includes("year");
  const hasMonth = views.includes("month");
  const hasDay = views.includes("day");

  if (hasYear && !hasMonth && !hasDay) return "YYYY";
  if (hasMonth && !hasYear && !hasDay) return "MMMM";
  if (hasYear && hasMonth && !hasDay) return "MMMM YYYY";
  if (hasMonth && hasDay && !hasYear) return "MMMM D";
  return "ddd, MMM D";
}
