import type React from "react";
import { ButtonBase, alpha, useTheme } from "@mui/material";
import {
  joinPickerClasses,
  pickersClasses,
  type PickersClasses,
} from "../engine/classes";

export interface PickersDayProps<TDate = any> {
  day: TDate;
  label: string;
  selected?: boolean;
  today?: boolean;
  outsideCurrentMonth?: boolean;
  disabled?: boolean;
  inRange?: boolean;
  isRangeStart?: boolean;
  isRangeEnd?: boolean;
  isHovered?: boolean;
  tabIndex?: number;
  role?: string;
  dataDate?: string;
  onClick?: (day: TDate) => void;
  onMouseEnter?: (day: TDate) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLButtonElement>) => void;
  className?: string;
  classes?: Partial<PickersClasses>;
  sx?: Record<string, any>;
}

export function PickersDay<TDate = any>({
  day,
  label,
  selected = false,
  today = false,
  outsideCurrentMonth = false,
  disabled = false,
  inRange = false,
  isRangeStart = false,
  isRangeEnd = false,
  isHovered = false,
  tabIndex,
  role = "gridcell",
  dataDate,
  onClick,
  onMouseEnter,
  onKeyDown,
  onFocus,
  className,
  classes,
  sx,
}: PickersDayProps<TDate>) {
  const theme = useTheme();
  const isEndCap = selected || isRangeStart || isRangeEnd;

  return (
    <ButtonBase
      role={role}
      tabIndex={tabIndex}
      disabled={disabled}
      data-date={dataDate}
      onClick={() => onClick?.(day)}
      onMouseEnter={() => onMouseEnter?.(day)}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      aria-selected={isEndCap}
      aria-disabled={disabled || undefined}
      aria-current={today ? "date" : undefined}
      className={joinPickerClasses(
        pickersClasses.day,
        classes?.day,
        isEndCap && pickersClasses.daySelected,
        isEndCap && classes?.daySelected,
        today && pickersClasses.dayToday,
        today && classes?.dayToday,
        outsideCurrentMonth && pickersClasses.dayOutsideMonth,
        outsideCurrentMonth && classes?.dayOutsideMonth,
        disabled && pickersClasses.dayDisabled,
        disabled && classes?.dayDisabled,
        inRange && pickersClasses.dayInRange,
        inRange && classes?.dayInRange,
        isRangeStart && pickersClasses.dayRangeStart,
        isRangeStart && classes?.dayRangeStart,
        isRangeEnd && pickersClasses.dayRangeEnd,
        isRangeEnd && classes?.dayRangeEnd,
        className
      )}
      sx={{
        width: 36,
        height: 36,
        fontSize: "0.8125rem",
        fontWeight: isEndCap ? 600 : 400,
        borderRadius:
          isRangeStart && !isRangeEnd
            ? "50% 0 0 50%"
            : isRangeEnd && !isRangeStart
              ? "0 50% 50% 0"
              : inRange && !isEndCap
                ? 0
                : "50%",
        color: isEndCap
          ? theme.palette.primary.contrastText
          : disabled
            ? theme.palette.text.disabled
            : outsideCurrentMonth
              ? theme.palette.text.secondary
              : theme.palette.text.primary,
        bgcolor: isEndCap
          ? theme.palette.primary.main
          : inRange || isHovered
            ? alpha(theme.palette.primary.main, 0.14)
            : "transparent",
        border:
          today && !isEndCap
            ? `1px solid ${theme.palette.text.secondary}`
            : "1px solid transparent",
        opacity: outsideCurrentMonth && !isEndCap ? 0.55 : 1,
        transition: "background-color 120ms ease",
        "&:hover": {
          bgcolor: isEndCap
            ? theme.palette.primary.dark
            : alpha(theme.palette.primary.main, 0.12),
        },
        ...sx,
      }}
    >
      {label}
    </ButtonBase>
  );
}
