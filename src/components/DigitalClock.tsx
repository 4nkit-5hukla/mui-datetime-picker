import { useMemo, useState } from "react";
import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Stack,
} from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type {
  DigitalClockProps,
  MultiSectionDigitalClockProps,
} from "../engine/types";
import {
  getEffectiveTimeBoundsForDate,
  isClockSlotValid,
  validateTime,
} from "../engine/validation";

export function DigitalClock<TDate = any>(inProps: DigitalClockProps<TDate>) {
  const props = useThemeProps({ props: inProps, name: "MuiDigitalClock" });
  const { adapter } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const {
    value: controlledValue,
    defaultValue = null,
    onChange,
    ampm: propAmpm,
    timeStep = 30,
    minTime,
    maxTime,
    minDateTime,
    maxDateTime,
    disablePast,
    disableFuture,
    shouldDisableTime,
    skipDisabled = false,
    readOnly = false,
    disabled = false,
    className,
    classes,
    sx,
  } = props;

  const is12h = propAmpm ?? adapter.is12HourCycleInCurrentLocale();
  const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
    defaultValue
  );
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const baseDate = value && adapter.isValid(value) ? value : adapter.date()!;

  const options = useMemo(() => {
    const start = adapter.startOfDay(baseDate);
    const list: Array<{ label: string; date: TDate; isDisabled: boolean }> = [];
    for (let m = 0; m < 24 * 60; m += Math.max(1, timeStep)) {
      const candidate = adapter.addMinutes(start, m);
      const bounds = getEffectiveTimeBoundsForDate(adapter, candidate, {
        minTime,
        maxTime,
        minDateTime,
        maxDateTime,
      });
      const err = validateTime(adapter, candidate, {
        ...bounds,
        disablePast,
        disableFuture,
        shouldDisableTime,
      });
      if (skipDisabled && err) continue;
      list.push({
        label: adapter.format(candidate, is12h ? "hh:mm A" : "HH:mm"),
        date: candidate,
        isDisabled: disabled || Boolean(err),
      });
    }
    return list;
  }, [
    adapter,
    baseDate,
    timeStep,
    minTime,
    maxTime,
    minDateTime,
    maxDateTime,
    disablePast,
    disableFuture,
    shouldDisableTime,
    skipDisabled,
    is12h,
    disabled,
  ]);

  const handleSelect = (d: TDate) => {
    if (readOnly || disabled) return;
    if (controlledValue === undefined) setUncontrolledValue(d);
    onChange?.(d);
  };

  return (
    <List
      dense
      className={joinPickerClasses(
        pickersClasses.digitalClock,
        pickersClasses.digitalClockList,
        classes?.digitalClock,
        classes?.digitalClockList,
        className
      )}
      sx={{
        width: 150,
        maxHeight: 280,
        overflowY: "auto",
        py: 0.5,
        ...sx,
      }}
    >
      {options.map((opt) => {
        const selected = Boolean(
          value &&
            adapter.isValid(value) &&
            adapter.getHours(value) === adapter.getHours(opt.date) &&
            adapter.getMinutes(value) === adapter.getMinutes(opt.date)
        );
        return (
          <ListItemButton
            key={opt.label}
            selected={selected}
            disabled={opt.isDisabled}
            className={joinPickerClasses(
              pickersClasses.digitalClockItem,
              classes?.digitalClockItem
            )}
            onClick={() => handleSelect(opt.date)}
            sx={{ justifyContent: "center", textAlign: "center", borderRadius: 1, mx: 0.5 }}
          >
            <ListItemText primary={opt.label} />
          </ListItemButton>
        );
      })}
    </List>
  );
}

export function MultiSectionDigitalClock<TDate = any>(
  inProps: MultiSectionDigitalClockProps<TDate>
) {
  const props = useThemeProps({
    props: inProps,
    name: "MuiMultiSectionDigitalClock",
  });
  const { adapter } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const {
    value: controlledValue,
    defaultValue = null,
    onChange,
    views = ["hours", "minutes"],
    ampm: propAmpm,
    timeSteps = { hours: 1, minutes: 5, seconds: 5 },
    minTime,
    maxTime,
    minDateTime,
    maxDateTime,
    disablePast,
    disableFuture,
    shouldDisableTime,
    readOnly = false,
    disabled = false,
    className,
    classes,
    sx,
  } = props;

  const is12h = propAmpm ?? adapter.is12HourCycleInCurrentLocale();
  const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
    defaultValue
  );
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const current = value && adapter.isValid(value) ? value : adapter.date()!;

  const hours24 = adapter.getHours(current);
  const minutes = adapter.getMinutes(current);
  const seconds = adapter.getSeconds(current);
  const isPm = hours24 >= 12;

  const commit = (next: TDate) => {
    if (readOnly || disabled) return;
    if (controlledValue === undefined) setUncontrolledValue(next);
    onChange?.(next);
  };

  const hourStep = timeSteps.hours ?? 1;
  const minStep = timeSteps.minutes ?? 5;
  const secStep = timeSteps.seconds ?? 5;

  const hourOptions = is12h
    ? Array.from({ length: 12 }, (_, i) => i + 1).filter(
        (_, i) => i % hourStep === 0
      )
    : Array.from({ length: 24 }, (_, i) => i).filter((h) => h % hourStep === 0);

  const minuteOptions = Array.from({ length: 60 }, (_, i) => i).filter(
    (m) => m % minStep === 0
  );
  const secondOptions = Array.from({ length: 60 }, (_, i) => i).filter(
    (s) => s % secStep === 0
  );

  const colSx = {
    width: 58,
    maxHeight: 240,
    overflowY: "auto",
    py: 0.5,
  };

  return (
    <Stack
      direction="row"
      divider={<Divider orientation="vertical" flexItem />}
      className={joinPickerClasses(
        pickersClasses.multiSectionDigitalClock,
        classes?.multiSectionDigitalClock,
        className
      )}
      sx={{ ...sx }}
    >
      {views.includes("hours") && (
        <List dense sx={colSx} aria-label="Hours">
          {hourOptions.map((h) => {
            const target24 = is12h
              ? isPm
                ? h === 12
                  ? 12
                  : h + 12
                : h === 12
                  ? 0
                  : h
              : h;
            const candidate = adapter.setHours(current, target24);
            const hourValid = isClockSlotValid(adapter, candidate, "hours", {
              minTime,
              maxTime,
              minDateTime,
              maxDateTime,
              disablePast,
              disableFuture,
              shouldDisableTime,
            });
            const selected = is12h
              ? (hours24 % 12 || 12) === h
              : hours24 === h;

            return (
              <ListItemButton
                key={h}
                selected={selected}
                disabled={disabled || !hourValid}
                onClick={() => {
                  let adjusted = candidate;
                  const bounds = getEffectiveTimeBoundsForDate(
                    adapter,
                    candidate,
                    { minTime, maxTime, minDateTime, maxDateTime }
                  );
                  const curMin =
                    adapter.getHours(candidate) * 60 +
                    adapter.getMinutes(candidate);
                  if (bounds.minTime && adapter.isValid(bounds.minTime)) {
                    const minM =
                      adapter.getHours(bounds.minTime) * 60 +
                      adapter.getMinutes(bounds.minTime);
                    if (
                      adapter.getHours(candidate) ===
                        adapter.getHours(bounds.minTime) &&
                      curMin < minM
                    ) {
                      adjusted = adapter.setMinutes(
                        candidate,
                        adapter.getMinutes(bounds.minTime)
                      );
                    }
                  }
                  if (bounds.maxTime && adapter.isValid(bounds.maxTime)) {
                    const maxM =
                      adapter.getHours(bounds.maxTime) * 60 +
                      adapter.getMinutes(bounds.maxTime);
                    if (
                      adapter.getHours(candidate) ===
                        adapter.getHours(bounds.maxTime) &&
                      curMin > maxM
                    ) {
                      adjusted = adapter.setMinutes(
                        candidate,
                        adapter.getMinutes(bounds.maxTime)
                      );
                    }
                  }
                  commit(adjusted);
                }}
                sx={{ justifyContent: "center", px: 1 }}
              >
                <Box component="span" sx={{ fontSize: "0.875rem" }}>
                  {String(h).padStart(2, "0")}
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      )}

      {views.includes("minutes") && (
        <List dense sx={colSx} aria-label="Minutes">
          {minuteOptions.map((m) => {
            const candidate = adapter.setMinutes(current, m);
            const minValid = isClockSlotValid(adapter, candidate, "minutes", {
              minTime,
              maxTime,
              minDateTime,
              maxDateTime,
              disablePast,
              disableFuture,
              shouldDisableTime,
            });
            return (
              <ListItemButton
                key={m}
                selected={minutes === m}
                disabled={disabled || !minValid}
                onClick={() => commit(candidate)}
                sx={{ justifyContent: "center", px: 1 }}
              >
                <Box component="span" sx={{ fontSize: "0.875rem" }}>
                  {String(m).padStart(2, "0")}
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      )}

      {views.includes("seconds") && (
        <List dense sx={colSx} aria-label="Seconds">
          {secondOptions.map((s) => {
            const candidate = adapter.setSeconds(current, s);
            const secValid = isClockSlotValid(adapter, candidate, "seconds", {
              minTime,
              maxTime,
              minDateTime,
              maxDateTime,
              disablePast,
              disableFuture,
              shouldDisableTime,
            });
            return (
              <ListItemButton
                key={s}
                selected={seconds === s}
                disabled={disabled || !secValid}
                onClick={() => commit(candidate)}
                sx={{ justifyContent: "center", px: 1 }}
              >
                <Box component="span" sx={{ fontSize: "0.875rem" }}>
                  {String(s).padStart(2, "0")}
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      )}

      {is12h && (
        <List dense sx={colSx} aria-label="Meridiem">
          {(["AM", "PM"] as const).map((period) => {
            const selected = period === "PM" ? isPm : !isPm;
            const periodHours =
              period === "AM"
                ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
                : [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
            const periodValid = periodHours.some((h) =>
              isClockSlotValid(adapter, adapter.setHours(current, h), "hours", {
                minTime,
                maxTime,
                minDateTime,
                maxDateTime,
                disablePast,
                disableFuture,
                shouldDisableTime,
              })
            );
            return (
              <ListItemButton
                key={period}
                selected={selected}
                disabled={disabled || !periodValid}
                onClick={() => {
                  const next24 =
                    period === "PM"
                      ? hours24 < 12
                        ? hours24 + 12
                        : hours24
                      : hours24 >= 12
                        ? hours24 - 12
                        : hours24;
                  commit(adapter.setHours(current, next24));
                }}
                sx={{ justifyContent: "center", px: 1 }}
              >
                <Box component="span" sx={{ fontSize: "0.875rem" }}>
                  {period}
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      )}
    </Stack>
  );
}
