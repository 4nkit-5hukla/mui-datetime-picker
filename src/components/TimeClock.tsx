import type React from "react";
import { useId, useRef, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type { TimeClockProps, TimeView } from "../engine/types";
import {
  getEffectiveTimeBoundsForDate,
  isClockSlotValid,
} from "../engine/validation";

const CLOCK_SIZE = 220;
const CLOCK_CENTER = CLOCK_SIZE / 2;
const OUTER_RADIUS = 84;
const INNER_RADIUS = 56;

export function TimeClock<TDate = any>(inProps: TimeClockProps<TDate>) {
  const props = useThemeProps({ props: inProps, name: "MuiTimeClock" });
  const theme = useTheme();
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
    openTo = "hours",
    view: controlledView,
    onViewChange,
    ampm: propAmpm,
    minutesStep = 1,
    minTime,
    maxTime,
    minDateTime,
    maxDateTime,
    disablePast,
    disableFuture,
    shouldDisableTime,
    readOnly = false,
    disabled = false,
    showViewSwitcher = true,
    className,
    classes,
    sx,
  } = props;

  const is12h = propAmpm ?? adapter.is12HourCycleInCurrentLocale();
  const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
    defaultValue
  );
  const value = controlledValue !== undefined ? controlledValue : uncontrolledValue;
  const activeDate: TDate =
    value && adapter.isValid(value) ? value : (adapter.date() as TDate);

  const [uncontrolledView, setUncontrolledView] = useState<TimeView>(openTo);
  const activeView = controlledView ?? uncontrolledView;
  const setView = (next: TimeView) => {
    if (!controlledView) setUncontrolledView(next);
    onViewChange?.(next);
  };

  const clockId = useId();
  const dialRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hours24 = adapter.getHours(activeDate);
  const minutes = adapter.getMinutes(activeDate);
  const seconds = adapter.getSeconds(activeDate);
  const isPm = hours24 >= 12;

  const displayedHour = is12h ? hours24 % 12 || 12 : hours24;
  const activeOptionId =
    activeView === "hours"
      ? `${clockId}-hours-${displayedHour}`
      : activeView === "minutes"
        ? minutes % 5 === 0
          ? `${clockId}-minutes-${minutes}`
          : undefined
        : seconds % 5 === 0
          ? `${clockId}-seconds-${seconds}`
          : undefined;

  const commit = (next: TDate, advance = false) => {
    if (readOnly || disabled) return;
    if (controlledValue === undefined) setUncontrolledValue(next);
    onChange?.(next);
    if (advance) {
      const idx = views.indexOf(activeView);
      if (idx >= 0 && idx < views.length - 1) {
        setView(views[idx + 1]);
      }
    }
  };

  const applyTimeUnit = (val: number): TDate =>
    activeView === "hours"
      ? adapter.setHours(activeDate, val)
      : activeView === "minutes"
        ? adapter.setMinutes(activeDate, val)
        : adapter.setSeconds(activeDate, val);

  const isUnitValid = (val: number): boolean =>
    isClockSlotValid(adapter, applyTimeUnit(val), activeView, {
      minTime,
      maxTime,
      minDateTime,
      maxDateTime,
      disablePast,
      disableFuture,
      shouldDisableTime,
      minutesStep,
    });

  const handleDialKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (readOnly || disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      commit(activeDate, true);
      return;
    }

    const max = activeView === "hours" ? 24 : 60;
    const step =
      activeView === "minutes" ? Math.max(1, minutesStep) : 1;
    const cur =
      activeView === "hours"
        ? hours24
        : activeView === "minutes"
          ? minutes
          : seconds;

    const findStepped = (startVal: number, dir: 1 | -1): number | null => {
      const limit = Math.ceil(max / step);
      let val = ((startVal % max) + max) % max;
      for (let i = 0; i < limit; i++) {
        if (isUnitValid(val)) return val;
        val = ((val + dir * step) % max + max) % max;
      }
      return null;
    };

    const findBoundary = (fromStart: boolean): number | null => {
      const candidates: number[] = [];
      for (let v = 0; v < max; v += step) candidates.push(v);
      if (!fromStart) candidates.reverse();
      return candidates.find((v) => isUnitValid(v)) ?? null;
    };

    let nextVal: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      nextVal = findStepped(cur + step, 1);
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      nextVal = findStepped(cur - step, -1);
    } else if (e.key === "PageUp") {
      const jump = activeView === "hours" ? 5 : Math.max(5, step);
      nextVal = findStepped(cur + jump, 1);
    } else if (e.key === "PageDown") {
      const jump = activeView === "hours" ? 5 : Math.max(5, step);
      nextVal = findStepped(cur - jump, -1);
    } else if (e.key === "Home") {
      nextVal = findBoundary(true);
    } else if (e.key === "End") {
      nextVal = findBoundary(false);
    } else {
      return;
    }

    e.preventDefault();
    if (nextVal !== null) {
      commit(applyTimeUnit(nextVal), false);
    }
  };

  const handlePointer = (
    clientX: number,
    clientY: number,
    isCommit = false
  ) => {
    if (readOnly || disabled || !dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const dx = clientX - (rect.left + CLOCK_CENTER);
    const dy = clientY - (rect.top + CLOCK_CENTER);
    const dist = Math.hypot(dx, dy);
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;

    let next: TDate = activeDate;
    if (activeView === "hours") {
      let step = Math.round(angle / 30) % 12;
      if (is12h) {
        const h12 = step === 0 ? 12 : step;
        const h24 = isPm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
        next = adapter.setHours(activeDate, h24);
      } else {
        const inner = dist < (OUTER_RADIUS + INNER_RADIUS) / 2;
        const h24 = inner ? (step === 0 ? 0 : step + 12) : step === 0 ? 12 : step;
        next = adapter.setHours(activeDate, h24 % 24);
      }
    } else if (activeView === "minutes") {
      let minVal = Math.round(angle / 6) % 60;
      if (minutesStep > 1) {
        minVal = Math.round(minVal / minutesStep) * minutesStep;
        if (minVal >= 60) minVal = 0;
      }
      next = adapter.setMinutes(activeDate, minVal);
    } else if (activeView === "seconds") {
      const secVal = Math.round(angle / 6) % 60;
      next = adapter.setSeconds(activeDate, secVal);
    }

    const valid = isClockSlotValid(adapter, next, activeView, {
      minTime,
      maxTime,
      minDateTime,
      maxDateTime,
      disablePast,
      disableFuture,
      shouldDisableTime,
      minutesStep,
    });
    if (valid) {
      let adjusted = next;
      if (activeView === "hours") {
        const bounds = getEffectiveTimeBoundsForDate(adapter, next, {
          minTime,
          maxTime,
          minDateTime,
          maxDateTime,
        });
        const nextMin =
          adapter.getHours(next) * 60 + adapter.getMinutes(next);
        if (bounds.minTime && adapter.isValid(bounds.minTime)) {
          const minMin =
            adapter.getHours(bounds.minTime) * 60 +
            adapter.getMinutes(bounds.minTime);
          if (
            adapter.getHours(next) === adapter.getHours(bounds.minTime) &&
            nextMin < minMin
          ) {
            adjusted = adapter.setMinutes(
              next,
              adapter.getMinutes(bounds.minTime)
            );
          }
        }
        if (bounds.maxTime && adapter.isValid(bounds.maxTime)) {
          const maxMin =
            adapter.getHours(bounds.maxTime) * 60 +
            adapter.getMinutes(bounds.maxTime);
          if (
            adapter.getHours(next) === adapter.getHours(bounds.maxTime) &&
            nextMin > maxMin
          ) {
            adjusted = adapter.setMinutes(
              next,
              adapter.getMinutes(bounds.maxTime)
            );
          }
        }
      }
      commit(adjusted, isCommit);
    }
  };

  // Compute hand angle & length
  let handValue = 0;
  let handRadius = OUTER_RADIUS;
  if (activeView === "hours") {
    const h12 = hours24 % 12;
    handValue = h12 * 30;
    if (!is12h && (hours24 === 0 || hours24 > 12)) {
      handRadius = INNER_RADIUS;
    }
  } else if (activeView === "minutes") {
    handValue = minutes * 6;
  } else {
    handValue = seconds * 6;
  }

  const numbers =
    activeView === "hours"
      ? is12h
        ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
        : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const inner24Numbers = [0, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

  const timeIdx = views.indexOf(activeView);

  return (
    <Box
      className={joinPickerClasses(
        pickersClasses.clock,
        classes?.clock,
        className
      )}
      sx={{ p: 2, width: "100%", maxWidth: 270, userSelect: "none", ...sx }}
    >
      {/* Digital header & view switcher */}
      <Stack
        direction="row"
        sx={{ mb: 1.5, alignItems: "center", justifyContent: "space-between" }}
      >
        <Stack direction="row" spacing={0.5} sx={{ alignItems: "baseline" }}>
          <Button
            size="small"
            variant="text"
            color="inherit"
            onClick={() => setView("hours")}
            sx={{
              minWidth: 0,
              px: 0.75,
              fontSize: "1.35rem",
              fontWeight: activeView === "hours" ? 700 : 400,
              color:
                activeView === "hours" ? "primary.main" : "text.secondary",
            }}
          >
            {String(is12h ? hours24 % 12 || 12 : hours24).padStart(2, "0")}
          </Button>
          <Typography variant="h6" color="text.secondary">
            :
          </Typography>
          <Button
            size="small"
            variant="text"
            color="inherit"
            onClick={() => setView("minutes")}
            sx={{
              minWidth: 0,
              px: 0.75,
              fontSize: "1.35rem",
              fontWeight: activeView === "minutes" ? 700 : 400,
              color:
                activeView === "minutes" ? "primary.main" : "text.secondary",
            }}
          >
            {String(minutes).padStart(2, "0")}
          </Button>
          {views.includes("seconds") && (
            <>
              <Typography variant="h6" color="text.secondary">
                :
              </Typography>
              <Button
                size="small"
                variant="text"
                color="inherit"
                onClick={() => setView("seconds")}
                sx={{
                  minWidth: 0,
                  px: 0.75,
                  fontSize: "1.35rem",
                  fontWeight: activeView === "seconds" ? 700 : 400,
                  color:
                    activeView === "seconds"
                      ? "primary.main"
                      : "text.secondary",
                }}
              >
                {String(seconds).padStart(2, "0")}
              </Button>
            </>
          )}
        </Stack>

        {is12h && (
          <Stack direction="row" spacing={0.5}>
            <Button
              size="small"
              variant={!isPm ? "contained" : "text"}
              color="primary"
              onClick={() =>
                isPm && commit(adapter.setHours(activeDate, hours24 - 12))
              }
              sx={{ minWidth: 34, px: 0.75, py: 0.25 }}
            >
              AM
            </Button>
            <Button
              size="small"
              variant={isPm ? "contained" : "text"}
              color="primary"
              onClick={() =>
                !isPm && commit(adapter.setHours(activeDate, hours24 + 12))
              }
              sx={{ minWidth: 34, px: 0.75, py: 0.25 }}
            >
              PM
            </Button>
          </Stack>
        )}
      </Stack>

      {/* Clock Dial */}
      <Box
        ref={dialRef}
        role="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-label={`Time clock ${activeView}`}
        aria-activedescendant={activeOptionId}
        className={joinPickerClasses(
          pickersClasses.clockSquareMask,
          classes?.clockSquareMask
        )}
        onKeyDown={handleDialKeyDown}
        onMouseDown={(e: React.MouseEvent) => {
          setIsDragging(true);
          handlePointer(e.clientX, e.clientY, false);
        }}
        onMouseMove={(e: React.MouseEvent) => {
          if (isDragging) handlePointer(e.clientX, e.clientY, false);
        }}
        onMouseUp={(e: React.MouseEvent) => {
          if (isDragging) {
            setIsDragging(false);
            handlePointer(e.clientX, e.clientY, true);
          }
        }}
        onTouchStart={(e: React.TouchEvent) => {
          const touch = e.touches[0];
          if (!touch) return;
          setIsDragging(true);
          handlePointer(touch.clientX, touch.clientY, false);
        }}
        onTouchMove={(e: React.TouchEvent) => {
          const touch = e.touches[0];
          if (isDragging && touch) {
            handlePointer(touch.clientX, touch.clientY, false);
          }
        }}
        onTouchEnd={(e: React.TouchEvent) => {
          if (isDragging) {
            setIsDragging(false);
            const touch = e.changedTouches[0];
            if (touch) handlePointer(touch.clientX, touch.clientY, true);
          }
        }}
        sx={{
          position: "relative",
          width: CLOCK_SIZE,
          height: CLOCK_SIZE,
          mx: "auto",
          borderRadius: "50%",
          bgcolor: alpha(theme.palette.text.primary, 0.06),
          cursor: disabled || readOnly ? "default" : "pointer",
          touchAction: "none",
          "&:focus-visible": {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 4,
          },
        }}
      >
        {/* Clock Pin */}
        <Box
          className={joinPickerClasses(
            pickersClasses.clockPin,
            classes?.clockPin
          )}
          sx={{
            position: "absolute",
            left: CLOCK_CENTER - 3,
            top: CLOCK_CENTER - 3,
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: "primary.main",
          }}
        />

        {/* Clock Hand */}
        <Box
          className={joinPickerClasses(
            pickersClasses.clockPointer,
            classes?.clockPointer
          )}
          sx={{
            position: "absolute",
            left: CLOCK_CENTER - 1,
            top: CLOCK_CENTER - handRadius,
            width: 2,
            height: handRadius,
            bgcolor: "primary.main",
            transformOrigin: "bottom center",
            transform: `rotate(${handValue}deg)`,
            pointerEvents: "none",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -14,
              left: -14,
              width: 30,
              height: 30,
              borderRadius: "50%",
              bgcolor: "primary.main",
              opacity: 0.25,
            }}
          />
        </Box>

        {/* Outer Ring Numbers */}
        {numbers.map((num, i) => {
          const rad = ((i * 30 - 90) * Math.PI) / 180;
          const x = CLOCK_CENTER + Math.cos(rad) * OUTER_RADIUS;
          const y = CLOCK_CENTER + Math.sin(rad) * OUTER_RADIUS;
          const isSelected =
            (activeView === "hours" &&
              (is12h
                ? (hours24 % 12 || 12) === num
                : (hours24 === 12 ? 12 : hours24) === num)) ||
            (activeView === "minutes" && minutes === num) ||
            (activeView === "seconds" && seconds === num);

          const candidate =
            activeView === "hours"
              ? adapter.setHours(
                  activeDate,
                  is12h
                    ? isPm
                      ? num === 12
                        ? 12
                        : num + 12
                      : num === 12
                        ? 0
                        : num
                    : num
                )
              : activeView === "minutes"
                ? adapter.setMinutes(activeDate, num)
                : adapter.setSeconds(activeDate, num);
          const slotDisabled = !isClockSlotValid(
            adapter,
            candidate,
            activeView,
            {
              minTime,
              maxTime,
              minDateTime,
              maxDateTime,
              disablePast,
              disableFuture,
              shouldDisableTime,
              minutesStep,
            }
          );

          return (
            <Typography
              key={num}
              id={`${clockId}-${activeView}-${num}`}
              role="option"
              aria-label={`${num} ${activeView}`}
              aria-selected={isSelected}
              aria-disabled={slotDisabled || undefined}
              variant="body2"
              sx={{
                position: "absolute",
                left: x - 14,
                top: y - 14,
                width: 28,
                height: 28,
                lineHeight: "28px",
                textAlign: "center",
                borderRadius: "50%",
                fontWeight: isSelected ? 700 : 400,
                bgcolor: isSelected ? "primary.main" : "transparent",
                color: isSelected
                  ? "primary.contrastText"
                  : slotDisabled
                    ? "text.disabled"
                    : "text.primary",
                pointerEvents: "none",
              }}
            >
              {activeView === "hours" ? num : String(num).padStart(2, "0")}
            </Typography>
          );
        })}

        {/* Inner Ring for 24h mode */}
        {activeView === "hours" &&
          !is12h &&
          inner24Numbers.map((num, i) => {
            const rad = ((i * 30 - 90) * Math.PI) / 180;
            const x = CLOCK_CENTER + Math.cos(rad) * INNER_RADIUS;
            const y = CLOCK_CENTER + Math.sin(rad) * INNER_RADIUS;
            const isSelected = hours24 === num;
            const candidate = adapter.setHours(activeDate, num);
            const slotDisabled = !isClockSlotValid(
              adapter,
              candidate,
              "hours",
              {
                minTime,
                maxTime,
                minDateTime,
                maxDateTime,
                disablePast,
                disableFuture,
                shouldDisableTime,
                minutesStep,
              }
            );
            return (
              <Typography
                key={num}
                id={`${clockId}-hours-${num}`}
                role="option"
                aria-label={`${num} hours`}
                aria-selected={isSelected}
                aria-disabled={slotDisabled || undefined}
                variant="caption"
                sx={{
                  position: "absolute",
                  left: x - 12,
                  top: y - 12,
                  width: 24,
                  height: 24,
                  lineHeight: "24px",
                  textAlign: "center",
                  borderRadius: "50%",
                  fontWeight: isSelected ? 700 : 400,
                  bgcolor: isSelected ? "primary.main" : "transparent",
                  color: isSelected
                    ? "primary.contrastText"
                    : slotDisabled
                      ? "text.disabled"
                      : "text.secondary",
                  pointerEvents: "none",
                }}
              >
                {String(num).padStart(2, "0")}
              </Typography>
            );
          })}
      </Box>

      {/* Optional View Switcher */}
      {showViewSwitcher && views.length > 1 && (
        <Stack
          direction="row"
          spacing={2}
          sx={{ mt: 1, justifyContent: "center" }}
        >
          <IconButton
            size="small"
            color="default"
            aria-label="Previous time view"
            disabled={timeIdx <= 0}
            onClick={() => setView(views[timeIdx - 1])}
          >
            <ArrowBackIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            color="default"
            aria-label="Next time view"
            disabled={timeIdx < 0 || timeIdx >= views.length - 1}
            onClick={() => setView(views[timeIdx + 1])}
          >
            <ArrowForwardIcon fontSize="small" />
          </IconButton>
        </Stack>
      )}
    </Box>
  );
}
