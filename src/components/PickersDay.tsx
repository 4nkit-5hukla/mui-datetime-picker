import { ButtonBase, alpha, useTheme } from "@mui/material";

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
  onClick?: (day: TDate) => void;
  onMouseEnter?: (day: TDate) => void;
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
  onClick,
  onMouseEnter,
  sx,
}: PickersDayProps<TDate>) {
  const theme = useTheme();
  const isEndCap = selected || isRangeStart || isRangeEnd;

  return (
    <ButtonBase
      disabled={disabled}
      onClick={() => onClick?.(day)}
      onMouseEnter={() => onMouseEnter?.(day)}
      aria-selected={isEndCap}
      aria-current={today ? "date" : undefined}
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
