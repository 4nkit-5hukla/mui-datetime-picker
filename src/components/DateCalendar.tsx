import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { usePickerAdapter } from "../context/LocalizationProvider";
import {
  findNextGridOptionIndex,
  resolveDayGridKeyAction,
} from "../engine/calendarKeyboard";
import {
  joinPickerClasses,
  pickersClasses,
  type PickersClasses,
} from "../engine/classes";
import type { DateCalendarProps, DateView } from "../engine/types";
import { validateDate } from "../engine/validation";
import { resolveDefaultOpenTo } from "../engine/viewsFormat";
import { PickersDay } from "./PickersDay";

export interface YearCalendarProps<TDate = any> {
  value?: TDate | null;
  onChange?: (value: TDate) => void;
  minDate?: TDate;
  maxDate?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableYear?: (year: TDate) => boolean;
  yearsOrder?: "asc" | "desc";
  yearsPerRow?: 3 | 4;
  adapter?: DateCalendarProps<TDate>["adapter"];
  dateAdapter?: DateCalendarProps<TDate>["dateAdapter"];
  locale?: string;
  classes?: Partial<PickersClasses>;
}

export function YearCalendar<TDate = any>(inProps: YearCalendarProps<TDate>) {
  const { adapter } = usePickerAdapter<TDate>({
    adapter: inProps.adapter,
    dateAdapter: inProps.dateAdapter,
    locale: inProps.locale,
  });

  const {
    value,
    onChange,
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    shouldDisableYear,
    yearsOrder = "asc",
    yearsPerRow = 3,
  } = inProps;

  const base = value && adapter.isValid(value) ? value : adapter.date()!;
  const startYear = minDate ? adapter.getYear(minDate) : 1900;
  const endYear = maxDate ? adapter.getYear(maxDate) : 2099;
  const nowYear = adapter.getYear(adapter.date()!);

  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = startYear; y <= endYear; y++) arr.push(y);
    return yearsOrder === "desc" ? arr.reverse() : arr;
  }, [startYear, endYear, yearsOrder]);

  const isYearDisabledAt = (idx: number): boolean => {
    const y = years[idx];
    if (y === undefined) return true;
    const candidate = adapter.setYear(base, y);
    return (
      Boolean(disablePast && y < nowYear) ||
      Boolean(disableFuture && y > nowYear) ||
      Boolean(shouldDisableYear?.(candidate))
    );
  };

  const defaultFocusedIdx = (() => {
    if (value && adapter.isValid(value)) {
      const selIdx = years.indexOf(adapter.getYear(value));
      if (selIdx >= 0 && !isYearDisabledAt(selIdx)) return selIdx;
    }
    const nowIdx = years.indexOf(nowYear);
    if (nowIdx >= 0 && !isYearDisabledAt(nowIdx)) return nowIdx;
    const first = years.findIndex((_, idx) => !isYearDisabledAt(idx));
    return first >= 0 ? first : 0;
  })();

  const [focusedIdx, setFocusedIdx] = useState(defaultFocusedIdx);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabTargetIdx = !isYearDisabledAt(focusedIdx)
    ? focusedIdx
    : defaultFocusedIdx;

  return (
    <Box
      className={joinPickerClasses(
        pickersClasses.yearCalendar,
        inProps.classes?.yearCalendar
      )}
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${yearsPerRow}, 1fr)`,
        gap: 1,
        p: 2,
        maxHeight: 280,
        overflowY: "auto",
      }}
    >
      {years.map((y, idx) => {
        const candidate = adapter.setYear(base, y);
        const disabled = isYearDisabledAt(idx);
        const selected = Boolean(value && adapter.getYear(value) === y);

        return (
          <Button
            key={y}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            tabIndex={idx === tabTargetIdx ? 0 : -1}
            size="small"
            disabled={disabled}
            variant={selected ? "contained" : "text"}
            color={selected ? "primary" : "inherit"}
            onFocus={() => setFocusedIdx(idx)}
            onClick={() => onChange?.(candidate)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                if (!disabled) onChange?.(candidate);
                return;
              }
              const nextIdx = findNextGridOptionIndex(
                e.key,
                idx,
                yearsPerRow,
                years.length,
                isYearDisabledAt
              );
              if (nextIdx !== null) {
                e.preventDefault();
                setFocusedIdx(nextIdx);
                buttonRefs.current[nextIdx]?.focus();
              }
            }}
            sx={{ borderRadius: 4, minWidth: 0 }}
          >
            {y}
          </Button>
        );
      })}
    </Box>
  );
}

export interface MonthCalendarProps<TDate = any> {
  value?: TDate | null;
  onChange?: (value: TDate) => void;
  minDate?: TDate;
  maxDate?: TDate;
  disablePast?: boolean;
  disableFuture?: boolean;
  shouldDisableMonth?: (month: TDate) => boolean;
  monthsPerRow?: 3 | 4;
  adapter?: DateCalendarProps<TDate>["adapter"];
  dateAdapter?: DateCalendarProps<TDate>["dateAdapter"];
  locale?: string;
  classes?: Partial<PickersClasses>;
}

export function MonthCalendar<TDate = any>(inProps: MonthCalendarProps<TDate>) {
  const { adapter } = usePickerAdapter<TDate>({
    adapter: inProps.adapter,
    dateAdapter: inProps.dateAdapter,
    locale: inProps.locale,
  });

  const {
    value,
    onChange,
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    shouldDisableMonth,
    monthsPerRow = 3,
  } = inProps;

  const base = value && adapter.isValid(value) ? value : adapter.date()!;
  const monthNames = adapter.getMonthNames("short");
  const now = adapter.date()!;

  const isMonthDisabledAt = (idx: number): boolean => {
    const candidate = adapter.startOfMonth(adapter.setMonth(base, idx));
    return (
      Boolean(
        disablePast &&
          adapter.isBefore(
            adapter.endOfMonth(candidate),
            adapter.startOfMonth(now)
          )
      ) ||
      Boolean(
        disableFuture && adapter.isAfter(candidate, adapter.endOfMonth(now))
      ) ||
      Boolean(
        minDate &&
          adapter.isBefore(
            adapter.endOfMonth(candidate),
            adapter.startOfMonth(minDate)
          )
      ) ||
      Boolean(
        maxDate && adapter.isAfter(candidate, adapter.endOfMonth(maxDate))
      ) ||
      Boolean(shouldDisableMonth?.(candidate))
    );
  };

  const defaultFocusedIdx = (() => {
    if (value && adapter.isValid(value)) {
      const mIdx = adapter.getMonth(value);
      if (!isMonthDisabledAt(mIdx)) return mIdx;
    }
    const nowM = adapter.getMonth(now);
    if (!isMonthDisabledAt(nowM)) return nowM;
    const first = monthNames.findIndex((_, idx) => !isMonthDisabledAt(idx));
    return first >= 0 ? first : 0;
  })();

  const [focusedIdx, setFocusedIdx] = useState(defaultFocusedIdx);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabTargetIdx = !isMonthDisabledAt(focusedIdx)
    ? focusedIdx
    : defaultFocusedIdx;

  return (
    <Box
      className={joinPickerClasses(
        pickersClasses.monthCalendar,
        inProps.classes?.monthCalendar
      )}
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${monthsPerRow}, 1fr)`,
        gap: 1,
        p: 2,
      }}
    >
      {monthNames.map((name, idx) => {
        const candidate = adapter.startOfMonth(adapter.setMonth(base, idx));
        const disabled = isMonthDisabledAt(idx);

        const selected = Boolean(
          value &&
            adapter.getYear(value) === adapter.getYear(candidate) &&
            adapter.getMonth(value) === idx
        );

        return (
          <Button
            key={name}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            tabIndex={idx === tabTargetIdx ? 0 : -1}
            size="small"
            disabled={disabled}
            variant={selected ? "contained" : "text"}
            color={selected ? "primary" : "inherit"}
            onFocus={() => setFocusedIdx(idx)}
            onClick={() => onChange?.(adapter.setMonth(base, idx))}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                if (!disabled) onChange?.(adapter.setMonth(base, idx));
                return;
              }
              const nextIdx = findNextGridOptionIndex(
                e.key,
                idx,
                monthsPerRow,
                monthNames.length,
                isMonthDisabledAt
              );
              if (nextIdx !== null) {
                e.preventDefault();
                setFocusedIdx(nextIdx);
                buttonRefs.current[nextIdx]?.focus();
              }
            }}
            sx={{ borderRadius: 4, minWidth: 0 }}
          >
            {name}
          </Button>
        );
      })}
    </Box>
  );
}

export function DateCalendar<TDate = any>(inProps: DateCalendarProps<TDate>) {
  const props = useThemeProps({ props: inProps, name: "MuiDateCalendar" });
  const { adapter, localeText } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const {
    value: controlledValue,
    defaultValue = null,
    onChange,
    onMonthChange,
    onYearChange,
    referenceDate,
    views = ["year", "day"],
    openTo: propOpenTo,
    view: controlledView,
    onViewChange,
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    shouldDisableDate,
    shouldDisableMonth,
    shouldDisableYear,
    showDaysOutsideCurrentMonth = false,
    displayWeekNumber = false,
    fixedWeekNumber,
    yearsOrder = "asc",
    monthsPerRow = 3,
    yearsPerRow = 3,
    readOnly = false,
    disabled = false,
    loading = false,
    reduceAnimations: _reduceAnimations,
    adapter: _adapterProp,
    dateAdapter: _dateAdapterProp,
    locale: _localeProp,
    timezone: _timezoneProp,
    localeText: _localeTextProp,
    sx,
    className,
    classes,
    slots,
    slotProps,
    ...htmlProps
  } = props;

  const openTo = resolveDefaultOpenTo(views, propOpenTo);
  const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
    defaultValue
  );
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;

  const initialAnchor =
    value && adapter.isValid(value)
      ? value
      : referenceDate && adapter.isValid(referenceDate)
        ? referenceDate
        : adapter.date()!;

  const [visibleMonth, setVisibleMonth] = useState<TDate>(() =>
    adapter.startOfMonth(initialAnchor)
  );
  const lastExternalMonthKeyRef = useRef<string>(
    adapter.format(initialAnchor, "YYYY-MM")
  );
  useEffect(() => {
    const ext =
      value && adapter.isValid(value)
        ? value
        : referenceDate && adapter.isValid(referenceDate)
          ? referenceDate
          : null;
    if (!ext) return;
    const key = adapter.format(ext, "YYYY-MM");
    if (key !== lastExternalMonthKeyRef.current) {
      lastExternalMonthKeyRef.current = key;
      setVisibleMonth(adapter.startOfMonth(ext));
    }
  }, [adapter, value, referenceDate]);

  const [uncontrolledView, setUncontrolledView] = useState<DateView>(openTo);
  const activeView = controlledView ?? uncontrolledView;

  const setView = (next: DateView) => {
    if (!controlledView) setUncontrolledView(next);
    onViewChange?.(next);
  };

  const changeVisibleMonth = (next: TDate, notifyYear = false) => {
    const normalized = adapter.startOfMonth(next);
    setVisibleMonth(normalized);
    onMonthChange?.(normalized);
    if (notifyYear || !adapter.isSameYear(normalized, visibleMonth)) {
      onYearChange?.(normalized);
    }
  };

  const commitValue = (
    next: TDate,
    selectionState: "partial" | "shallow" | "finish" = "finish"
  ) => {
    if (readOnly || disabled) return;
    if (controlledValue === undefined) setUncontrolledValue(next);
    onChange?.(next, selectionState);
  };

  const headerLabelId = useId();
  const dayGridRef = useRef<HTMLDivElement | null>(null);
  const [focusedDay, setFocusedDay] = useState<TDate | null>(null);
  const pendingFocusDateRef = useRef<string | null>(null);

  const weekdays = adapter.getWeekdays("narrow");
  const longWeekdays = adapter.getWeekdays("long");
  const weekStart = adapter.getWeekStart?.() ?? 0;
  const today = adapter.date()!;
  const DaySlot = slots?.day ?? PickersDay;
  const LeftArrow = slots?.leftArrowIcon ?? ChevronLeftIcon;
  const RightArrow = slots?.rightArrowIcon ?? ChevronRightIcon;

  const isDayDisabled = (day: TDate): boolean =>
    disabled ||
    Boolean(
      validateDate(adapter, day, {
        minDate,
        maxDate,
        disablePast,
        disableFuture,
        shouldDisableDate,
      })
    );

  useEffect(() => {
    const pendingKey = pendingFocusDateRef.current;
    if (!pendingKey || !dayGridRef.current) return;
    const btn = dayGridRef.current.querySelector<HTMLElement>(
      `[data-date="${pendingKey}"]`
    );
    if (btn) {
      pendingFocusDateRef.current = null;
      btn.focus();
    }
  }, [visibleMonth, focusedDay, activeView]);

  const selectPickedDay = (picked: TDate) => {
    const base = value && adapter.isValid(value) ? value : picked;
    const merged = adapter.setDate(
      adapter.setMonth(
        adapter.setYear(base, adapter.getYear(picked)),
        adapter.getMonth(picked)
      ),
      adapter.getDate(picked)
    );
    setFocusedDay(picked);
    commitValue(merged);
  };

  const minBoundMonth = useMemo(() => {
    const candidates: TDate[] = [];
    if (minDate && adapter.isValid(minDate)) {
      candidates.push(adapter.startOfMonth(minDate));
    }
    if (disablePast) {
      candidates.push(adapter.startOfMonth(today));
    }
    if (candidates.length === 0) return null;
    return candidates.reduce((a, b) => (adapter.isAfter(b, a) ? b : a));
  }, [adapter, minDate, disablePast, today]);

  const maxBoundMonth = useMemo(() => {
    const candidates: TDate[] = [];
    if (maxDate && adapter.isValid(maxDate)) {
      candidates.push(adapter.startOfMonth(maxDate));
    }
    if (disableFuture) {
      candidates.push(adapter.startOfMonth(today));
    }
    if (candidates.length === 0) return null;
    return candidates.reduce((a, b) => (adapter.isBefore(b, a) ? b : a));
  }, [adapter, maxDate, disableFuture, today]);

  const isPrevMonthDisabled =
    disabled ||
    Boolean(
      minBoundMonth &&
        !adapter.isAfter(adapter.startOfMonth(visibleMonth), minBoundMonth)
    );
  const isNextMonthDisabled =
    disabled ||
    Boolean(
      maxBoundMonth &&
        !adapter.isBefore(adapter.startOfMonth(visibleMonth), maxBoundMonth)
    );

  const calendarWeeks = useMemo(() => {
    const monthStart = adapter.startOfMonth(visibleMonth);
    const gridStart = adapter.startOfWeek(monthStart);
    const daysInMonth = adapter.getDaysInMonth(monthStart);
    const startOffset =
      (adapter.getDayOfWeek(monthStart) - weekStart + 7) % 7;
    const totalWeeks =
      fixedWeekNumber ?? Math.ceil((startOffset + daysInMonth) / 7);

    const weeks: TDate[][] = [];
    let cursor = gridStart;
    for (let w = 0; w < totalWeeks; w++) {
      const row: TDate[] = [];
      for (let d = 0; d < 7; d++) {
        row.push(cursor);
        cursor = adapter.addDays(cursor, 1);
      }
      weeks.push(row);
    }
    return weeks;
  }, [adapter, visibleMonth, fixedWeekNumber, weekStart]);

  const monthLabel = adapter.format(visibleMonth, "MMMM YYYY");

  const tabbableDayKey = (() => {
    const candidatesInMonth = calendarWeeks
      .flat()
      .filter((d) => adapter.isSameMonth(d, visibleMonth) && !isDayDisabled(d));
    if (
      focusedDay &&
      adapter.isSameMonth(focusedDay, visibleMonth) &&
      !isDayDisabled(focusedDay)
    ) {
      return adapter.format(focusedDay, "YYYY-MM-DD");
    }
    if (
      value &&
      adapter.isValid(value) &&
      adapter.isSameMonth(value, visibleMonth) &&
      !isDayDisabled(value)
    ) {
      return adapter.format(value, "YYYY-MM-DD");
    }
    if (adapter.isSameMonth(today, visibleMonth) && !isDayDisabled(today)) {
      return adapter.format(today, "YYYY-MM-DD");
    }
    return candidatesInMonth[0]
      ? adapter.format(candidatesInMonth[0], "YYYY-MM-DD")
      : null;
  })();

  const handleHeaderViewToggle = () => {
    if (views.length <= 1) return;
    if (views.length === 2) {
      setView(activeView === views[0] ? views[1] : views[0]);
      return;
    }
    setView(activeView === views[0] ? views[1] : views[0]);
  };

  return (
    <Box
      {...htmlProps}
      className={joinPickerClasses(
        pickersClasses.calendar,
        classes?.calendar,
        className
      )}
      sx={[
        {
          width: "100%",
          maxWidth: displayWeekNumber ? 336 : 310,
          userSelect: "none",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {/* Header */}
      <Stack
        direction="row"
        className={joinPickerClasses(
          pickersClasses.calendarHeader,
          classes?.calendarHeader
        )}
        sx={{
          px: 2,
          pt: 1.5,
          pb: 1,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Button
          id={headerLabelId}
          size="small"
          variant="text"
          color="inherit"
          endIcon={views.length > 1 ? <ArrowDropDownIcon /> : undefined}
          disabled={disabled}
          onClick={handleHeaderViewToggle}
          sx={{ fontWeight: 600, textTransform: "none", fontSize: "0.95rem" }}
        >
          {monthLabel}
        </Button>

        {activeView === "day" && (
          <Stack direction="row" spacing={0.5}>
            <IconButton
              size="small"
              color="default"
              aria-label={localeText.previousMonth}
              disabled={isPrevMonthDisabled}
              onClick={() =>
                changeVisibleMonth(adapter.addMonths(visibleMonth, -1))
              }
            >
              <LeftArrow fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="default"
              aria-label={localeText.nextMonth}
              disabled={isNextMonthDisabled}
              onClick={() =>
                changeVisibleMonth(adapter.addMonths(visibleMonth, 1))
              }
            >
              <RightArrow fontSize="small" />
            </IconButton>
          </Stack>
        )}
      </Stack>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={28} />
        </Box>
      ) : activeView === "year" ? (
        <YearCalendar
          value={value ?? visibleMonth}
          minDate={minDate}
          maxDate={maxDate}
          disablePast={disablePast}
          disableFuture={disableFuture}
          shouldDisableYear={shouldDisableYear}
          yearsOrder={yearsOrder}
          yearsPerRow={yearsPerRow}
          adapter={props.adapter}
          dateAdapter={props.dateAdapter}
          locale={props.locale}
          onChange={(nextYear) => {
            changeVisibleMonth(nextYear, true);
            if (views.includes("month")) {
              if (!views.includes("day")) {
                commitValue(nextYear, "partial");
              }
              setView("month");
            } else if (views.includes("day")) {
              setView("day");
            } else {
              commitValue(nextYear, "finish");
            }
          }}
        />
      ) : activeView === "month" ? (
        <MonthCalendar
          value={value ?? visibleMonth}
          minDate={minDate}
          maxDate={maxDate}
          disablePast={disablePast}
          disableFuture={disableFuture}
          shouldDisableMonth={shouldDisableMonth}
          monthsPerRow={monthsPerRow}
          adapter={props.adapter}
          dateAdapter={props.dateAdapter}
          locale={props.locale}
          onChange={(nextMonth) => {
            changeVisibleMonth(nextMonth);
            if (views.includes("day")) {
              setView("day");
            } else {
              commitValue(nextMonth, "finish");
            }
          }}
        />
      ) : (
        <Box
          ref={dayGridRef}
          role="grid"
          aria-labelledby={headerLabelId}
          className={joinPickerClasses(
            pickersClasses.dayCalendar,
            "MuiDayCalendar-root",
            classes?.dayCalendar
          )}
          sx={{ px: 1.5, pb: 1.5 }}
        >
          {/* Weekday labels */}
          <Stack
            role="row"
            direction="row"
            sx={{
              mb: 0.5,
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            {displayWeekNumber && (
              <Box
                role="columnheader"
                aria-label="Week number"
                sx={{ width: 26, textAlign: "center" }}
              >
                <Typography variant="caption" color="text.secondary">
                  #
                </Typography>
              </Box>
            )}
            {weekdays.map((wd, idx) => (
              <Box
                key={`${wd}-${idx}`}
                role="columnheader"
                aria-label={longWeekdays[idx] ?? wd}
                className={joinPickerClasses(
                  pickersClasses.weekDayLabel,
                  classes?.weekDayLabel
                )}
                sx={{ width: 36, textAlign: "center" }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 500 }}
                >
                  {wd}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* Weeks */}
          <Stack
            role="rowgroup"
            spacing={0.25}
            className={joinPickerClasses(
              pickersClasses.monthContainer,
              "MuiDayCalendar-monthContainer",
              classes?.monthContainer
            )}
          >
            {calendarWeeks.map((week, wIdx) => (
              <Stack
                key={wIdx}
                role="row"
                direction="row"
                sx={{ alignItems: "center", justifyContent: "space-around" }}
              >
                {displayWeekNumber && (
                  <Box
                    role="rowheader"
                    sx={{ width: 26, textAlign: "center" }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {adapter.getWeekNumber(week[0])}
                    </Typography>
                  </Box>
                )}
                {week.map((day, dIdx) => {
                  const outside = !adapter.isSameMonth(day, visibleMonth);
                  if (outside && !showDaysOutsideCurrentMonth) {
                    return (
                      <Box
                        key={dIdx}
                        aria-hidden="true"
                        sx={{ width: 36, height: 36 }}
                      />
                    );
                  }
                  const dayDisabled = isDayDisabled(day);
                  const isSelected = Boolean(
                    value && adapter.isValid(value) && adapter.isSameDay(day, value)
                  );
                  const isToday = adapter.isSameDay(day, today);
                  const dateKey = adapter.format(day, "YYYY-MM-DD");
                  const isTabTarget = !dayDisabled && dateKey === tabbableDayKey;

                  return (
                    <DaySlot
                      key={dIdx}
                      day={day}
                      label={String(adapter.getDate(day))}
                      selected={isSelected}
                      today={isToday}
                      outsideCurrentMonth={outside}
                      disabled={dayDisabled}
                      tabIndex={isTabTarget ? 0 : -1}
                      dataDate={dateKey}
                      classes={classes}
                      onFocus={() => setFocusedDay(day)}
                      onClick={selectPickedDay}
                      onKeyDown={(e: React.KeyboardEvent<HTMLButtonElement>) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          if (!dayDisabled) selectPickedDay(day);
                          return;
                        }
                        const res = resolveDayGridKeyAction(
                          e.key,
                          day,
                          adapter,
                          isDayDisabled
                        );
                        if (!res.handled) return;
                        e.preventDefault();

                        if (res.monthDelta === -1 && isPrevMonthDisabled) return;
                        if (res.monthDelta === 1 && isNextMonthDisabled) return;

                        if (res.nextDay) {
                          const nextKey = adapter.format(
                            res.nextDay,
                            "YYYY-MM-DD"
                          );
                          setFocusedDay(res.nextDay);
                          pendingFocusDateRef.current = nextKey;
                          if (!adapter.isSameMonth(res.nextDay, visibleMonth)) {
                            changeVisibleMonth(res.nextDay);
                          } else {
                            dayGridRef.current
                              ?.querySelector<HTMLElement>(
                                `[data-date="${nextKey}"]`
                              )
                              ?.focus();
                          }
                        } else if (res.monthDelta) {
                          const targetMonth = adapter.addMonths(
                            visibleMonth,
                            res.monthDelta
                          );
                          changeVisibleMonth(targetMonth);
                        }
                      }}
                      {...slotProps?.day}
                    />
                  );
                })}
              </Stack>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
