import { useMemo, useState } from "react";
import { Box, Divider, IconButton, Stack, Typography } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { usePickerAdapter } from "../context/LocalizationProvider";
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
    sx,
    className,
    classes,
    slots,
    slotProps,
  } = props;

  const [uncontrolledValue, setUncontrolledValue] =
    useState<DateRange<TDate>>(defaultValue);
  const value = controlledValue ?? uncontrolledValue;
  const [start, end] = value;

  const [baseMonth, setBaseMonth] = useState<TDate>(() => {
    const anchor = start && adapter.isValid(start) ? start : adapter.date()!;
    return adapter.startOfMonth(anchor);
  });
  const [hoverDay, setHoverDay] = useState<TDate | null>(null);

  const commit = (next: DateRange<TDate>) => {
    if (readOnly || disabled) return;
    if (controlledValue === undefined) setUncontrolledValue(next);
    onChange?.(next);
  };

  const handleDayClick = (day: TDate) => {
    if (!start || (start && end)) {
      commit([day, null]);
      return;
    }
    if (adapter.isBefore(adapter.startOfDay(day), adapter.startOfDay(start))) {
      commit([day, start]);
    } else {
      commit([start, day]);
    }
  };

  const effectiveEnd =
    end ??
    (start &&
    hoverDay &&
    !adapter.isBefore(adapter.startOfDay(hoverDay), adapter.startOfDay(start))
      ? hoverDay
      : null);

  const weekdays = adapter.getWeekdays("narrow");
  const today = adapter.date()!;
  const DaySlot = slots?.day ?? PickersDay;

  const monthsToRender = useMemo(
    () =>
      Array.from({ length: calendars }, (_, i) =>
        adapter.addMonths(baseMonth, i)
      ),
    [adapter, baseMonth, calendars]
  );

  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      divider={<Divider orientation="vertical" flexItem />}
      className={joinPickerClasses(
        pickersClasses.rangeCalendar,
        classes?.rangeCalendar,
        className
      )}
      sx={{ userSelect: "none", maxWidth: "100%", ...sx }}
    >
      {monthsToRender.map((monthDate, mIdx) => {
        const monthStart = adapter.startOfMonth(monthDate);
        const gridStart = adapter.startOfWeek(monthStart);
        const daysInMonth = adapter.getDaysInMonth(monthStart);
        const offset = adapter.getDayOfWeek(monthStart);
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
                  aria-label={localeText.previousMonth}
                  onClick={() => setBaseMonth((m) => adapter.addMonths(m, -1))}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
              ) : (
                <Box sx={{ width: 28 }} />
              )}

              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {adapter.format(monthDate, "MMMM YYYY")}
              </Typography>

              {mIdx === monthsToRender.length - 1 ? (
                <IconButton
                  size="small"
                  aria-label={localeText.nextMonth}
                  onClick={() => setBaseMonth((m) => adapter.addMonths(m, 1))}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              ) : (
                <Box sx={{ width: 28 }} />
              )}
            </Stack>

            <Stack
              direction="row"
              sx={{ mb: 0.5, justifyContent: "space-around" }}
            >
              {weekdays.map((wd, idx) => (
                <Box key={idx} sx={{ width: 36, textAlign: "center" }}>
                  <Typography variant="caption" color="text.secondary">
                    {wd}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Stack spacing={0.25}>
              {weeks.map((week, wIdx) => (
                <Stack
                  key={wIdx}
                  direction="row"
                  sx={{ justifyContent: "space-around" }}
                >
                  {week.map((day, dIdx) => {
                    const outside = !adapter.isSameMonth(day, monthDate);
                    if (outside && !showDaysOutsideCurrentMonth) {
                      return <Box key={dIdx} sx={{ width: 36, height: 36 }} />;
                    }
                    const err = validateDate(adapter, day, {
                      minDate,
                      maxDate,
                      disablePast,
                      disableFuture,
                      shouldDisableDate,
                    });
                    const isStart = Boolean(
                      start && adapter.isSameDay(day, start)
                    );
                    const isEnd = Boolean(
                      effectiveEnd && adapter.isSameDay(day, effectiveEnd)
                    );
                    const inRange = Boolean(
                      start &&
                        effectiveEnd &&
                        !adapter.isBefore(
                          adapter.startOfDay(day),
                          adapter.startOfDay(start)
                        ) &&
                        !adapter.isAfter(
                          adapter.startOfDay(day),
                          adapter.startOfDay(effectiveEnd)
                        )
                    );

                    return (
                      <DaySlot
                        key={dIdx}
                        day={day}
                        label={String(adapter.getDate(day))}
                        selected={isStart || Boolean(end && adapter.isSameDay(day, end))}
                        isRangeStart={isStart}
                        isRangeEnd={isEnd}
                        inRange={inRange}
                        today={adapter.isSameDay(day, today)}
                        outsideCurrentMonth={outside}
                        disabled={disabled || Boolean(err)}
                        classes={classes}
                        onClick={handleDayClick}
                        onMouseEnter={(d: TDate) => setHoverDay(d)}
                        {...slotProps?.day}
                      />
                    );
                  })}
                </Stack>
              ))}
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
}
