import { useState } from "react";
import { IconButton, InputAdornment, Stack, TextField, Typography } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import ClearIcon from "@mui/icons-material/Clear";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type {
  BaseFieldProps,
  DateRange,
  DateTimeValidationError,
  DateValidationError,
  RangeValidationError,
  TimeValidationError,
} from "../engine/types";
import {
  validateDate,
  validateDateRange,
  validateDateTime,
  validateTime,
} from "../engine/validation";
import { SegmentedField } from "./SegmentedField";

function useFieldValue<TValue>(
  controlled: TValue | undefined,
  defaultVal: TValue
): [TValue, (v: TValue) => void] {
  const [uncontrolled, setUncontrolled] = useState<TValue>(defaultVal);
  const isControlled = controlled !== undefined;
  return [
    isControlled ? controlled : uncontrolled,
    (next) => {
      if (!isControlled) setUncontrolled(next);
    },
  ];
}

export function DateField<TDate = any>(
  inProps: BaseFieldProps<TDate, TDate | null, DateValidationError>
) {
  const props = useThemeProps({ props: inProps, name: "MuiDateField" });
  const { adapter } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const [val, setVal] = useFieldValue<TDate | null>(
    props.value,
    props.defaultValue ?? null
  );
  const fmt = props.format ?? "MM/DD/YYYY";
  const err = validateDate(adapter, val, props);

  return (
    <SegmentedField
      {...props}
      adapter={adapter}
      value={val}
      effectiveFormat={fmt}
      validationError={err}
      onChange={(next) => {
        setVal(next);
        const nextErr = validateDate(adapter, next, props);
        if (nextErr !== err) props.onError?.(nextErr, next);
        props.onChange?.(next, { validationError: nextErr });
      }}
    />
  );
}

export function TimeField<TDate = any>(
  inProps: BaseFieldProps<TDate, TDate | null, TimeValidationError>
) {
  const props = useThemeProps({ props: inProps, name: "MuiTimeField" });
  const { adapter } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const is12h = props.ampm ?? adapter.is12HourCycleInCurrentLocale();
  const [val, setVal] = useFieldValue<TDate | null>(
    props.value,
    props.defaultValue ?? null
  );
  const fmt = props.format ?? (is12h ? "hh:mm A" : "HH:mm");
  const err = validateTime(adapter, val, props);

  return (
    <SegmentedField
      {...props}
      adapter={adapter}
      value={val}
      effectiveFormat={fmt}
      validationError={err}
      onChange={(next) => {
        setVal(next);
        const nextErr = validateTime(adapter, next, props);
        if (nextErr !== err) props.onError?.(nextErr, next);
        props.onChange?.(next, { validationError: nextErr });
      }}
    />
  );
}

export function DateTimeField<TDate = any>(
  inProps: BaseFieldProps<TDate, TDate | null, DateTimeValidationError>
) {
  const props = useThemeProps({ props: inProps, name: "MuiDateTimeField" });
  const { adapter } = usePickerAdapter<TDate>({
    adapter: props.adapter,
    dateAdapter: props.dateAdapter,
    locale: props.locale,
    timezone: props.timezone,
  });

  const is12h = props.ampm ?? adapter.is12HourCycleInCurrentLocale();
  const [val, setVal] = useFieldValue<TDate | null>(
    props.value,
    props.defaultValue ?? null
  );
  const fmt = props.format ?? (is12h ? "MM/DD/YYYY hh:mm A" : "MM/DD/YYYY HH:mm");
  const err = validateDateTime(adapter, val, props);

  return (
    <SegmentedField
      {...props}
      adapter={adapter}
      value={val}
      effectiveFormat={fmt}
      validationError={err}
      onChange={(next) => {
        setVal(next);
        const nextErr = validateDateTime(adapter, next, props);
        if (nextErr !== err) props.onError?.(nextErr, next);
        props.onChange?.(next, { validationError: nextErr });
      }}
    />
  );
}

export interface MultiInputRangeFieldProps<TDate = any, TError = any>
  extends BaseFieldProps<TDate, DateRange<TDate>, RangeValidationError<TError>> {
  mode?: "date" | "time" | "dateTime";
  endAdornment?: React.ReactNode;
  onInputFocus?: () => void;
}

function makeMultiRangeField(
  themeName: string,
  defaultMode: "date" | "time" | "dateTime"
) {
  return function MultiRangeField<TDate = any>(
    inProps: MultiInputRangeFieldProps<TDate>
  ) {
    const props = useThemeProps({ props: inProps, name: themeName as any });
    const { adapter, localeText } = usePickerAdapter<TDate>({
      adapter: props.adapter,
      dateAdapter: props.dateAdapter,
      locale: props.locale,
      timezone: props.timezone,
    });

    const is12h = props.ampm ?? adapter.is12HourCycleInCurrentLocale();
    const mode = props.mode ?? defaultMode;
    const fmt =
      props.format ??
      (mode === "date"
        ? "MM/DD/YYYY"
        : mode === "time"
          ? is12h
            ? "hh:mm A"
            : "HH:mm"
          : is12h
            ? "MM/DD/YYYY hh:mm A"
            : "MM/DD/YYYY HH:mm");

    const [range, setRange] = useFieldValue<DateRange<TDate>>(
      props.value,
      props.defaultValue ?? [null, null]
    );
    const [startErr, endErr] = validateDateRange(adapter, range, props);

    const update = (next: DateRange<TDate>) => {
      setRange(next);
      const nextErr = validateDateRange(adapter, next, props);
      props.onChange?.(next, { validationError: nextErr });
    };

    return (
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        className={joinPickerClasses(
          pickersClasses.rangeField,
          props.classes?.rangeField,
          props.className
        )}
        sx={{ alignItems: { xs: "stretch", sm: "center" } }}
      >
        <SegmentedField<TDate, any>
          {...(props as any)}
          className={undefined}
          label={props.label ? `${props.label} (${localeText.start})` : localeText.start}
          adapter={adapter}
          value={range[0]}
          effectiveFormat={fmt}
          validationError={startErr}
          onChange={(nextStart) => update([nextStart, range[1]])}
        />
        <Typography
          color="text.secondary"
          sx={{ display: { xs: "none", sm: "block" } }}
        >
          –
        </Typography>
        <SegmentedField<TDate, any>
          {...(props as any)}
          className={undefined}
          label={props.label ? `${props.label} (${localeText.end})` : localeText.end}
          adapter={adapter}
          value={range[1]}
          effectiveFormat={fmt}
          validationError={endErr}
          endAdornment={props.endAdornment}
          onChange={(nextEnd) => update([range[0], nextEnd])}
        />
      </Stack>
    );
  };
}

function makeSingleRangeField(
  themeName: string,
  defaultMode: "date" | "time" | "dateTime"
) {
  return function SingleRangeField<TDate = any>(
    inProps: MultiInputRangeFieldProps<TDate>
  ) {
    const props = useThemeProps({ props: inProps, name: themeName as any });
    const { adapter } = usePickerAdapter<TDate>({
      adapter: props.adapter,
      dateAdapter: props.dateAdapter,
      locale: props.locale,
      timezone: props.timezone,
    });

    const is12h = props.ampm ?? adapter.is12HourCycleInCurrentLocale();
    const mode = props.mode ?? defaultMode;
    const fmt =
      props.format ??
      (mode === "date"
        ? "MM/DD/YYYY"
        : mode === "time"
          ? is12h
            ? "hh:mm A"
            : "HH:mm"
          : is12h
            ? "MM/DD/YYYY hh:mm A"
            : "MM/DD/YYYY HH:mm");

    const [range, setRange] = useFieldValue<DateRange<TDate>>(
      props.value,
      props.defaultValue ?? [null, null]
    );
    const [draft, setDraft] = useState<string | null>(null);
    const [startErr, endErr] = validateDateRange(adapter, range, props);

    const formatted =
      draft !== null
        ? draft
        : range[0] || range[1]
          ? `${range[0] && adapter.isValid(range[0]) ? adapter.format(range[0], fmt) : fmt} – ${
              range[1] && adapter.isValid(range[1]) ? adapter.format(range[1], fmt) : fmt
            }`
          : "";

    const TextFieldSlot = (props.slots?.textField ?? TextField) as any;
    const textFieldSlotProps = props.slotProps?.textField ?? {};
    const showClear = props.clearable && Boolean(range[0] || range[1]);

    return (
      <TextFieldSlot
        label={props.label}
        disabled={props.disabled}
        required={props.required}
        fullWidth={props.fullWidth}
        size={props.size}
        variant={props.variant}
        color={props.color}
        placeholder={props.placeholder ?? `${fmt} – ${fmt}`}
        helperText={props.helperText}
        error={Boolean(props.error ?? (startErr || endErr))}
        sx={props.sx}
        className={joinPickerClasses(
          pickersClasses.field,
          pickersClasses.rangeField,
          props.classes?.field,
          props.classes?.rangeField,
          props.className
        )}
        value={formatted}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const text = e.target.value;
          setDraft(text);
          if (!text.trim()) {
            const empty: DateRange<TDate> = [null, null];
            setRange(empty);
            props.onChange?.(empty, { validationError: [null, null] });
            return;
          }
          const parts = text.split(/\s*[–-]\s*/);
          if (parts.length === 2) {
            const s = adapter.parse(parts[0], fmt);
            const en = adapter.parse(parts[1], fmt);
            if (s && en && adapter.isValid(s) && adapter.isValid(en)) {
              setDraft(null);
              const next: DateRange<TDate> = [s, en];
              setRange(next);
              props.onChange?.(next, {
                validationError: validateDateRange(adapter, next, props),
              });
            }
          }
        }}
        onBlur={() => setDraft(null)}
        {...textFieldSlotProps}
        slotProps={{
          ...(textFieldSlotProps.slotProps ?? {}),
          input: {
            readOnly: props.readOnly,
            ...(textFieldSlotProps.slotProps?.input ?? {}),
            endAdornment:
              showClear || props.endAdornment ? (
                <InputAdornment position="end">
                  {showClear && (
                    <IconButton
                      size="small"
                      color="default"
                      aria-label="Clear"
                      className={joinPickerClasses(
                        pickersClasses.clearButton,
                        props.classes?.clearButton
                      )}
                      onClick={() => {
                        setDraft(null);
                        const empty: DateRange<TDate> = [null, null];
                        setRange(empty);
                        props.onClear?.();
                        props.onChange?.(empty, { validationError: [null, null] });
                      }}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  )}
                  {props.endAdornment}
                </InputAdornment>
              ) : undefined,
          },
        }}
      />
    );
  };
}

export const MultiInputDateRangeField = makeMultiRangeField(
  "MuiMultiInputDateRangeField",
  "date"
);
export const SingleInputDateRangeField = makeSingleRangeField(
  "MuiSingleInputDateRangeField",
  "date"
);
export const MultiInputTimeRangeField = makeMultiRangeField(
  "MuiMultiInputTimeRangeField",
  "time"
);
export const SingleInputTimeRangeField = makeSingleRangeField(
  "MuiSingleInputTimeRangeField",
  "time"
);
export const MultiInputDateTimeRangeField = makeMultiRangeField(
  "MuiMultiInputDateTimeRangeField",
  "dateTime"
);
export const SingleInputDateTimeRangeField = makeSingleRangeField(
  "MuiSingleInputDateTimeRangeField",
  "dateTime"
);
