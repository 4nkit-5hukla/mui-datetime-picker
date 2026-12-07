import type React from "react";
import { Box, ButtonBase, alpha, useTheme } from "@mui/material";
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
  isHighlightStart?: boolean;
  isHighlightEnd?: boolean;
  isPreviewing?: boolean;
  isPreviewStart?: boolean;
  isPreviewEnd?: boolean;
  isPreviewBandStart?: boolean;
  isPreviewBandEnd?: boolean;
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
  [key: string]: any;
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
  isHighlightStart,
  isHighlightEnd,
  isPreviewing = false,
  isPreviewStart = false,
  isPreviewEnd = false,
  isPreviewBandStart,
  isPreviewBandEnd,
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
  ...other
}: PickersDayProps<TDate>) {
  const theme = useTheme();
  const isEndCap = selected || isRangeStart || isRangeEnd;
  const highlightStart = Boolean(inRange && (isHighlightStart ?? isRangeStart));
  const highlightEnd = Boolean(inRange && (isHighlightEnd ?? isRangeEnd));
  const previewStartCap = Boolean(
    isPreviewing && (isPreviewBandStart ?? isPreviewStart)
  );
  const previewEndCap = Boolean(
    isPreviewing && (isPreviewBandEnd ?? isPreviewEnd)
  );
  const showBandWrapper = inRange || isPreviewing;

  const buttonNode = (
    <ButtonBase
      {...other}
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
        isPreviewing && pickersClasses.dayPreview,
        isPreviewing && classes?.dayPreview,
        isPreviewStart && pickersClasses.dayPreviewStart,
        isPreviewStart && classes?.dayPreviewStart,
        isPreviewEnd && pickersClasses.dayPreviewEnd,
        isPreviewEnd && classes?.dayPreviewEnd,
        className
      )}
      sx={{
        position: "relative",
        zIndex: 1,
        width: 36,
        height: 36,
        fontSize: "0.8125rem",
        fontWeight: isEndCap ? 600 : 400,
        borderRadius: "50%",
        color: isEndCap
          ? theme.palette.primary.contrastText
          : disabled
            ? theme.palette.text.disabled
            : outsideCurrentMonth
              ? theme.palette.text.secondary
              : theme.palette.text.primary,
        bgcolor: isEndCap
          ? theme.palette.primary.main
          : isHovered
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

  if (!showBandWrapper) {
    return buttonNode;
  }

  const rangeBg = alpha(theme.palette.primary.main, 0.14);
  const previewBorder = `1px dashed ${theme.palette.divider}`;

  return (
    <Box
      className={joinPickerClasses(
        "MuiDateRangePickerDay-root",
        inRange && "MuiDateRangePickerDay-rangeIntervalDayHighlight",
        highlightStart && "MuiDateRangePickerDay-rangeIntervalDayHighlightStart",
        highlightEnd && "MuiDateRangePickerDay-rangeIntervalDayHighlightEnd",
        isPreviewing && "MuiDateRangePickerDay-rangeIntervalPreview",
        previewStartCap && "MuiDateRangePickerDay-rangeIntervalDayPreviewStart",
        previewEndCap && "MuiDateRangePickerDay-rangeIntervalDayPreviewEnd"
      )}
      sx={{
        position: "relative",
        display: "inline-flex",
        width: 36,
        height: 36,
        bgcolor: inRange ? rangeBg : "transparent",
        borderTopLeftRadius: highlightStart ? "50%" : 0,
        borderBottomLeftRadius: highlightStart ? "50%" : 0,
        borderTopRightRadius: highlightEnd ? "50%" : 0,
        borderBottomRightRadius: highlightEnd ? "50%" : 0,
      }}
    >
      {isPreviewing && (
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            boxSizing: "border-box",
            borderTop: previewBorder,
            borderBottom: previewBorder,
            borderLeft: previewStartCap ? previewBorder : "none",
            borderRight: previewEndCap ? previewBorder : "none",
            borderTopLeftRadius: previewStartCap ? "50%" : 0,
            borderBottomLeftRadius: previewStartCap ? "50%" : 0,
            borderTopRightRadius: previewEndCap ? "50%" : 0,
            borderBottomRightRadius: previewEndCap ? "50%" : 0,
          }}
        />
      )}
      {buttonNode}
    </Box>
  );
}
