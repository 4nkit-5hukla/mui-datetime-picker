import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Box, Divider, IconButton, Stack, Typography } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { resolveDayGridKeyAction } from "../engine/calendarKeyboard";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type { DateRange, DateRangeCalendarProps } from "../engine/types";
import { validateDate } from "../engine/validation";
import { PickersDay } from "./PickersDay";

export function DateRangeCalendar<TDate = any>(
  inProps: DateRangeCalendarProps<TDate>
) {
  const props = useThemeProps({
    props: inProps,
    name: "MuiDateRangeCalendar",
  });
  const { adapter, localeText } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const {
    value: controlledValue,
    defaultValue = [null, null],
    onChange,
    onMonthChange,
    rangePosition: controlledRangePosition,
    defaultRangePosition = "start",
    onRangePositionChange,
    calendars = 2,
    minDate,
    maxDate,
    disablePast,
    disableFuture,
    shouldDisableDate,
    showDaysOutsideCurrentMonth = false,
    displayWeekNumber = false,
    readOnly = false,
    disabled = false,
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

  const [uncontrolledValue, setUncontrolledValue] =
    useState<DateRange<TDate>>(defaultValue);
  const value = controlledValue ?? uncontrolledValue;
  const [start, end] = value;

  const [uncontrolledRangePosition, setUncontrolledRangePosition] =
    useState<"start" | "end">(defaultRangePosition);
  const activePosition =
    controlledRangePosition ?? uncontrolledRangePosition;

  const updateRangePosition = (nextPos: "start" | "end") => {
    if (controlledRangePosition === undefined) {
      setUncontrolledRangePosition(nextPos);
    }
    onRangePositionChange?.(nextPos);
  };

  const [baseMonth, setBaseMonth] = useState<TDate>(() => {
    const anchor = start && adapter.isValid(start) ? start : adapter.date()!;
    return adapter.startOfMonth(anchor);
  });
  const [hoverDay, setHoverDay] = useState<TDate | null>(null);

  const changeBaseMonth = (delta: number) => {
    const next = adapter.startOfMonth(adapter.addMonths(baseMonth, delta));
    setBaseMonth(next);
    onMonthChange?.(next);
  };

  const commit = (next: DateRange<TDate>) => {
    if (readOnly || disabled) return;
    if (controlledValue === undefined) setUncontrolledValue(next);
    onChange?.(next);
  };

  const handleDayClick = (day: TDate) => {
    const dayStart = adapter.startOfDay(day);
    if (activePosition === "start") {
      if (
        end &&
        adapter.isValid(end) &&
        !adapter.isAfter(dayStart, adapter.startOfDay(end))
      ) {
        commit([day, end]);
      } else {
        commit([day, null]);
      }
      updateRangePosition("end");
      return;
    }

    if (
      start &&
      adapter.isValid(start) &&
      !adapter.isBefore(dayStart, adapter.startOfDay(start))
    ) {
      commit([start, day]);
      updateRangePosition("start");
    } else {
      commit([day, null]);
      updateRangePosition("end");
    }
  };

  const validStart =
    start && adapter.isValid(start) ? adapter.startOfDay(start) : null;
  const validEnd =
    end && adapter.isValid(end) ? adapter.startOfDay(end) : null;
  const [rangeStartDay, rangeEndDay] =
    validStart && validEnd && adapter.isAfter(validStart, validEnd)
      ? [validEnd, validStart]
      : [validStart, validEnd];

  const headerIdPrefix = useId();
  const rootRangeRef = useRef<HTMLDivElement | null>(null);
  const [focusedDay, setFocusedDay] = useState<TDate | null>(null);
  const pendingFocusDateRef = useRef<string | null>(null);

  const weekdays = adapter.getWeekdays("narrow");
  const longWeekdays = adapter.getWeekdays("long");
  const weekStart = adapter.getWeekStart?.() ?? 0;
  const today = adapter.date()!;
  const DaySlot = slots?.day ?? PickersDay;

  const isDayDisabled = (day: TDate): boolean =>
    disabled ||
    Boolean(
      validateDate(adapter, day, {
        minDate,
        maxDate,
        disablePast,
        disableFuture,
        shouldDisableDate: shouldDisableDate
          ? (d) => shouldDisableDate(d, activePosition)
          : undefined,
      })
    );

  const minBoundMonth = useMemo(() => {
    const candidates: TDate[] = [];
    if (minDate && adapter.isValid(minDate)) {
      candidates.push(adapter.startOfMonth(minDate));
    }
    if (disablePast) candidates.push(adapter.startOfMonth(today));
    if (candidates.length === 0) return null;
    return candidates.reduce((a, b) => (adapter.isAfter(b, a) ? b : a));
  }, [adapter, minDate, disablePast, today]);

  const maxBoundMonth = useMemo(() => {
    const candidates: TDate[] = [];
    if (maxDate && adapter.isValid(maxDate)) {
      candidates.push(adapter.startOfMonth(maxDate));
    }
    if (disableFuture) candidates.push(adapter.startOfMonth(today));
    if (candidates.length === 0) return null;
    return candidates.reduce((a, b) => (adapter.isBefore(b, a) ? b : a));
  }, [adapter, maxDate, disableFuture, today]);

  const monthsToRender = useMemo(
    () =>
      Array.from({ length: calendars }, (_, i) =>
        adapter.addMonths(baseMonth, i)
      ),
    [adapter, baseMonth, calendars]
  );

  const firstMonth = monthsToRender[0] ?? baseMonth;
  const lastMonth = monthsToRender[monthsToRender.length - 1] ?? baseMonth;
  const isPrevDisabled =
    disabled ||
    Boolean(
      minBoundMonth &&
        !adapter.isAfter(adapter.startOfMonth(firstMonth), minBoundMonth)
    );
  const isNextDisabled =
    disabled ||
    Boolean(
      maxBoundMonth &&
        !adapter.isBefore(adapter.startOfMonth(lastMonth), maxBoundMonth)
    );

  useEffect(() => {
    const pendingKey = pendingFocusDateRef.current;
    if (!pendingKey || !rootRangeRef.current) return;
    const btn = rootRangeRef.current.querySelector<HTMLElement>(
      `[data-date="${pendingKey}"]`
    );
    if (btn) {
      pendingFocusDateRef.current = null;
      btn.focus();
    }
  }, [baseMonth, focusedDay]);

  const tabbableDayKey = (() => {
    const inRenderedMonths = (d: TDate) =>
      monthsToRender.some((m) => adapter.isSameMonth(d, m));

    if (focusedDay && inRenderedMonths(focusedDay) && !isDayDisabled(focusedDay)) {
      return adapter.format(focusedDay, "YYYY-MM-DD");
    }
    if (start && adapter.isValid(start) && inRenderedMonths(start) && !isDayDisabled(start)) {
      return adapter.format(start, "YYYY-MM-DD");
    }
    if (inRenderedMonths(today) && !isDayDisabled(today)) {
      return adapter.format(today, "YYYY-MM-DD");
    }
    for (const mDate of monthsToRender) {
      const days = adapter.getDaysInMonth(mDate);
      const startM = adapter.startOfMonth(mDate);
      for (let i = 0; i < days; i++) {
        const candidate = adapter.addDays(startM, i);
        if (!isDayDisabled(candidate)) {
          return adapter.format(candidate, "YYYY-MM-DD");
        }
      }
    }
    return null;
  })();

  const validHover =
    !disabled &&
    !readOnly &&
    hoverDay &&
    adapter.isValid(hoverDay) &&
    !isDayDisabled(hoverDay)
      ? adapter.startOfDay(hoverDay)
      : null;

  let previewRangeStart: TDate | null = null;
  let previewRangeEnd: TDate | null = null;
  if (validHover) {
    if (activePosition === "start") {
      if (validEnd && !adapter.isAfter(validHover, validEnd)) {
        previewRangeStart = validHover;
        previewRangeEnd = validEnd;
      } else {
        previewRangeStart = validHover;
        previewRangeEnd = validHover;
      }
    } else if (validStart && !adapter.isBefore(validHover, validStart)) {
      previewRangeStart = validStart;
      previewRangeEnd = validHover;
    } else {
      previewRangeStart = validHover;
      previewRangeEnd = validHover;
    }
  }

  return (
    <Stack
      ref={rootRangeRef}
      {...htmlProps}
      onMouseLeave={(e) => {
        setHoverDay(null);
        htmlProps.onMouseLeave?.(e);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHoverDay(null);
        }
        htmlProps.onBlur?.(e);
      }}
      direction={{ xs: "column", sm: "row" }}
      divider={<Divider orientation="vertical" flexItem />}
      className={joinPickerClasses(
        pickersClasses.rangeCalendar,
        classes?.rangeCalendar,
        className
      )}
      sx={[
        { userSelect: "none", maxWidth: "100%" },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {monthsToRender.map((monthDate, mIdx) => {
        const monthStart = adapter.startOfMonth(monthDate);
        const gridStart = adapter.startOfWeek(monthStart);
        const daysInMonth = adapter.getDaysInMonth(monthStart);
        const offset =
          (adapter.getDayOfWeek(monthStart) - weekStart + 7) % 7;
        const totalWeeks = Math.ceil((offset + daysInMonth) / 7);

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

        return (
          <Box
            key={mIdx}
            sx={{
              width: "100%",
              maxWidth: displayWeekNumber ? 320 : 296,
              p: 1.5,
            }}
          >
            <Stack
              direction="row"
              className={joinPickerClasses(
                pickersClasses.calendarHeader,
                classes?.calendarHeader
              )}
              sx={{
                mb: 1,
                px: 0.5,
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {mIdx === 0 ? (
                <IconButton
                  size="small"
                  color="default"
                  aria-label={localeText.previousMonth}
                  disabled={isPrevDisabled}
                  onClick={() => changeBaseMonth(-1)}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
              ) : (
                <Box sx={{ width: 28 }} />
              )}

              <Typography
                id={`${headerIdPrefix}-month-${mIdx}`}
                variant="subtitle2"
                sx={{ fontWeight: 600 }}
              >
                {adapter.format(monthDate, "MMMM YYYY")}
              </Typography>

              {mIdx === monthsToRender.length - 1 ? (
                <IconButton
                  size="small"
                  color="default"
                  aria-label={localeText.nextMonth}
                  disabled={isNextDisabled}
                  onClick={() => changeBaseMonth(1)}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              ) : (
                <Box sx={{ width: 28 }} />
              )}
            </Stack>

            <Box
              role="grid"
              aria-labelledby={`${headerIdPrefix}-month-${mIdx}`}
              onMouseLeave={() => setHoverDay(null)}
              className={joinPickerClasses(
                pickersClasses.dayCalendar,
                "MuiDayCalendar-root",
                classes?.dayCalendar
              )}
            >
              <Stack
                role="row"
                direction="row"
                sx={{ mb: 0.5, justifyContent: "space-around" }}
              >
                {weekdays.map((wd, idx) => (
                  <Box
                    key={idx}
                    role="columnheader"
                    aria-label={longWeekdays[idx] ?? wd}
                    className={joinPickerClasses(
                      pickersClasses.weekDayLabel,
                      classes?.weekDayLabel
                    )}
                    sx={{ width: 36, textAlign: "center" }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      {wd}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Stack
                role="rowgroup"
                spacing={0.25}
                className={joinPickerClasses(
                  pickersClasses.monthContainer,
                  "MuiDayCalendar-monthContainer",
                  classes?.monthContainer
                )}
              >
                {weeks.map((week, wIdx) => (
                  <Stack
                    key={wIdx}
                    role="row"
                    direction="row"
                    sx={{ justifyContent: "space-around" }}
                  >
                    {week.map((day, dIdx) => {
                      const outside = !adapter.isSameMonth(day, monthDate);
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
                      const dayStart = adapter.startOfDay(day);
                      const isStart = Boolean(
                        validStart && adapter.isSameDay(dayStart, validStart)
                      );
                      const isEnd = Boolean(
                        validEnd && adapter.isSameDay(dayStart, validEnd)
                      );
                      const inRange = Boolean(
                        rangeStartDay &&
                          rangeEndDay &&
                          !adapter.isBefore(dayStart, rangeStartDay) &&
                          !adapter.isAfter(dayStart, rangeEndDay)
                      );
                      const isPreviewing = Boolean(
                        previewRangeStart &&
                          previewRangeEnd &&
                          !adapter.isBefore(dayStart, previewRangeStart) &&
                          !adapter.isAfter(dayStart, previewRangeEnd)
                      );
                      const isPreviewStart = Boolean(
                        previewRangeStart &&
                          adapter.isSameDay(dayStart, previewRangeStart)
                      );
                      const isPreviewEnd = Boolean(
                        previewRangeEnd &&
                          adapter.isSameDay(dayStart, previewRangeEnd)
                      );
                      const isStartOfWeek = dIdx === 0;
                      const isEndOfWeek = dIdx === week.length - 1;
                      const dayNum = adapter.getDate(day);
                      const isFirstDayOfMonth = dayNum === 1;
                      const isLastDayOfMonth =
                        dayNum === adapter.getDaysInMonth(day);
                      const isHighlightStart = Boolean(
                        inRange &&
                          (isStart || isStartOfWeek || isFirstDayOfMonth)
                      );
                      const isHighlightEnd = Boolean(
                        inRange && (isEnd || isEndOfWeek || isLastDayOfMonth)
                      );
                      const isPreviewBandStart = Boolean(
                        isPreviewing &&
                          (isPreviewStart || isStartOfWeek || isFirstDayOfMonth)
                      );
                      const isPreviewBandEnd = Boolean(
                        isPreviewing &&
                          (isPreviewEnd || isEndOfWeek || isLastDayOfMonth)
                      );
                      const dateKey = adapter.format(day, "YYYY-MM-DD");
                      const isTabTarget =
                        !outside && !dayDisabled && dateKey === tabbableDayKey;

                      return (
                        <DaySlot
                          key={dIdx}
                          day={day}
                          label={String(adapter.getDate(day))}
                          selected={isStart || isEnd}
                          isRangeStart={isStart}
                          isRangeEnd={isEnd}
                          inRange={inRange}
                          isHighlightStart={isHighlightStart}
                          isHighlightEnd={isHighlightEnd}
                          isPreviewing={isPreviewing}
                          isPreviewStart={isPreviewStart}
                          isPreviewEnd={isPreviewEnd}
                          isPreviewBandStart={isPreviewBandStart}
                          isPreviewBandEnd={isPreviewBandEnd}
                          today={adapter.isSameDay(day, today)}
                          outsideCurrentMonth={outside}
                          disabled={dayDisabled}
                          tabIndex={isTabTarget ? 0 : -1}
                          dataDate={outside ? undefined : dateKey}
                          classes={classes}
                          onFocus={() => setFocusedDay(day)}
                          onClick={(d: TDate) => {
                            setFocusedDay(d);
                            handleDayClick(d);
                          }}
                          onMouseEnter={(d: TDate) => setHoverDay(d)}
                          onKeyDown={(
                            e: React.KeyboardEvent<HTMLButtonElement>
                          ) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              if (!dayDisabled) {
                                setFocusedDay(day);
                                handleDayClick(day);
                              }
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
                            if (res.monthDelta === -1 && isPrevDisabled) return;
                            if (res.monthDelta === 1 && isNextDisabled) return;

                            if (res.nextDay) {
                              const nextKey = adapter.format(
                                res.nextDay,
                                "YYYY-MM-DD"
                              );
                              setFocusedDay(res.nextDay);
                              pendingFocusDateRef.current = nextKey;
                              const visible = monthsToRender.some((m) =>
                                adapter.isSameMonth(res.nextDay!, m)
                              );
                              if (!visible) {
                                const targetBase = adapter.startOfMonth(
                                  res.nextDay
                                );
                                setBaseMonth(targetBase);
                                onMonthChange?.(targetBase);
                              } else {
                                rootRangeRef.current
                                  ?.querySelector<HTMLElement>(
                                    `[data-date="${nextKey}"]`
                                  )
                                  ?.focus();
                              }
                            } else if (res.monthDelta) {
                              changeBaseMonth(res.monthDelta);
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
          </Box>
        );
      })}
    </Stack>
  );
}
