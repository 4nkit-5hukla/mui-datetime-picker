import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import {
  applySectionNumericInput,
  buildSectionsFromFormat,
  renderSectionsText,
  stepSectionValue,
} from "../engine/sections";
import type {
  BaseFieldProps,
  FieldSection,
  PickerAdapter,
} from "../engine/types";

export interface SectionRange {
  start: number;
  end: number;
}

function computeSectionRanges(sections: readonly FieldSection[]): SectionRange[] {
  const ranges: SectionRange[] = [];
  let cursor = 0;
  for (const s of sections) {
    cursor += s.startSeparator.length;
    const text = s.value || s.placeholder;
    const start = cursor;
    const end = cursor + text.length;
    ranges.push({ start, end });
    cursor = end + s.endSeparator.length;
  }
  return ranges;
}

export interface SegmentedFieldInternalProps<TDate = any, TError = any>
  extends Omit<BaseFieldProps<TDate, TDate | null, TError>, "value" | "onChange"> {
  adapter: PickerAdapter<TDate>;
  value: TDate | null;
  onChange: (next: TDate | null) => void;
  effectiveFormat: string;
  validationError: TError;
  mobileReadOnly?: boolean;
  onOpenPicker?: () => void;
  endAdornment?: React.ReactNode;
  inputRef?: React.Ref<HTMLInputElement>;
}

export function SegmentedField<TDate = any, TError = any>({
  adapter,
  value,
  onChange,
  effectiveFormat,
  validationError,
  label,
  name,
  id,
  disabled = false,
  readOnly = false,
  required = false,
  autoFocus = false,
  clearable = false,
  onClear,
  helperText,
  error,
  fullWidth,
  size,
  variant,
  color,
  placeholder,
  sx,
  className,
  classes,
  slots,
  slotProps,
  mobileReadOnly = false,
  onOpenPicker,
  endAdornment,
  inputRef: externalInputRef,
}: SegmentedFieldInternalProps<TDate, TError>) {
  const innerInputRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [activeSectionIdx, setActiveSectionIdx] = useState<number | null>(null);
  const [digitBuffer, setDigitBuffer] = useState("");
  const [freeText, setFreeText] = useState<string | null>(null);

  const sections = useMemo(
    () => buildSectionsFromFormat(adapter, value, effectiveFormat),
    [adapter, value, effectiveFormat]
  );
  const ranges = useMemo(() => computeSectionRanges(sections), [sections]);

  const displayText = useMemo(() => {
    if (freeText !== null) return freeText;
    if (value && adapter.isValid(value)) {
      return adapter.format(value, effectiveFormat);
    }
    if (focused && !mobileReadOnly) {
      return renderSectionsText(sections);
    }
    return "";
  }, [freeText, value, adapter, effectiveFormat, focused, mobileReadOnly, sections]);

  // Keep DOM selection synced to activeSectionIdx while focused
  useEffect(() => {
    if (
      mobileReadOnly ||
      !focused ||
      activeSectionIdx === null ||
      !innerInputRef.current
    ) {
      return;
    }
    const range = ranges[activeSectionIdx];
    if (!range) return;
    try {
      innerInputRef.current.setSelectionRange(range.start, range.end);
    } catch {
      // Ignore selection error on detached/non-selectable inputs
    }
  }, [mobileReadOnly, focused, activeSectionIdx, ranges, displayText]);

  const selectSection = (idx: number) => {
    const clamped = Math.max(0, Math.min(sections.length - 1, idx));
    setActiveSectionIdx(clamped);
    setDigitBuffer("");
  };

  const handleFocus = () => {
    if (mobileReadOnly) return;
    setFocused(true);
    const el = innerInputRef.current;
    if (!el || sections.length === 0) return;
    const pos = el.selectionStart ?? 0;
    const found = ranges.findIndex((r) => pos >= r.start && pos <= r.end);
    selectSection(found >= 0 ? found : 0);
  };

  const handleClick = () => {
    if (mobileReadOnly) {
      if (!disabled && !readOnly) onOpenPicker?.();
      return;
    }
    handleFocus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (mobileReadOnly) {
      if (e.key === "Enter" || e.key === " " || e.code === "Space") {
        e.preventDefault();
        if (!disabled && !readOnly) onOpenPicker?.();
      }
      return;
    }
    if (readOnly || disabled || sections.length === 0) return;

    const idx = activeSectionIdx ?? 0;
    const sec = sections[idx];

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectSection(idx - 1);
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectSection(idx + 1);
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const delta = e.key === "ArrowUp" ? 1 : -1;
      const next = stepSectionValue(adapter, value, sec, delta);
      setFreeText(null);
      setDigitBuffer("");
      onChange(next);
      return;
    }
    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      setDigitBuffer("");
      setFreeText(null);
      onChange(null);
      onClear?.();
      return;
    }

    if (sec?.type === "meridiem") {
      const ch = e.key.toLowerCase();
      if (ch === "a" || ch === "p") {
        e.preventDefault();
        const cur = value && adapter.isValid(value) ? value : adapter.date()!;
        const h = adapter.getHours(cur);
        const targetH = ch === "p" ? (h < 12 ? h + 12 : h) : h >= 12 ? h - 12 : h;
        setFreeText(null);
        onChange(adapter.setHours(cur, targetH));
        return;
      }
    }

    if (/^\d$/.test(e.key) && sec?.contentType === "digit") {
      e.preventDefault();
      const nextBuf = `${digitBuffer}${e.key}`.slice(-sec.maxLength);
      const num = Number(nextBuf);
      const nextDate = applySectionNumericInput(adapter, value, sec, num);
      setFreeText(null);
      onChange(nextDate);

      if (nextBuf.length >= sec.maxLength && idx < sections.length - 1) {
        setDigitBuffer("");
        setActiveSectionIdx(idx + 1);
      } else {
        setDigitBuffer(nextBuf);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly || disabled) return;
    const nextText = e.target.value;
    setFreeText(nextText);
    if (!nextText.trim()) {
      onChange(null);
      return;
    }
    const parsed = adapter.parse(nextText, effectiveFormat);
    if (parsed && adapter.isValid(parsed)) {
      setFreeText(null);
      onChange(parsed);
    }
  };

  const TextFieldSlot = (slots?.textField ?? TextField) as React.ElementType;
  const ClearIconSlot = slots?.clearIcon ?? ClearIcon;
  const textFieldSlotProps = slotProps?.textField ?? {};

  const showClear =
    clearable && !disabled && !readOnly && Boolean(value && adapter.isValid(value));

  const combinedEndAdornment =
    showClear || endAdornment ? (
      <InputAdornment position="end">
        {showClear && (
          <IconButton
            size="small"
            color="default"
            aria-label="Clear"
            className={joinPickerClasses(
              pickersClasses.clearButton,
              classes?.clearButton
            )}
            onClick={(e) => {
              e.stopPropagation();
              setFreeText(null);
              setDigitBuffer("");
              onChange(null);
              onClear?.();
            }}
          >
            <ClearIconSlot fontSize="small" />
          </IconButton>
        )}
        {endAdornment}
      </InputAdornment>
    ) : undefined;

  const hasError = Boolean(error ?? validationError);

  return (
    <TextFieldSlot
      label={label}
      name={name}
      id={id}
      disabled={disabled}
      required={required}
      autoFocus={autoFocus}
      fullWidth={fullWidth}
      size={size}
      variant={variant}
      color={color}
      placeholder={placeholder ?? effectiveFormat}
      helperText={helperText}
      error={hasError}
      className={joinPickerClasses(
        pickersClasses.field,
        classes?.field,
        className
      )}
      sx={sx}
      value={displayText}
      onChange={handleChange}
      onFocus={handleFocus}
      onClick={handleClick}
      onBlur={() => {
        setFocused(false);
        setActiveSectionIdx(null);
        setDigitBuffer("");
        setFreeText(null);
      }}
      onKeyDown={handleKeyDown}
      inputRef={(el: HTMLInputElement | null) => {
        innerInputRef.current = el;
        if (typeof externalInputRef === "function") externalInputRef(el);
        else if (externalInputRef && typeof externalInputRef === "object") {
          (externalInputRef as React.MutableRefObject<HTMLInputElement | null>).current =
            el;
        }
      }}
      {...textFieldSlotProps}
      slotProps={{
        ...(textFieldSlotProps.slotProps ?? {}),
        input: {
          readOnly: readOnly || mobileReadOnly,
          ...(textFieldSlotProps.slotProps?.input ?? {}),
          endAdornment:
            combinedEndAdornment ??
            (textFieldSlotProps.slotProps?.input as Record<string, any> | undefined)
              ?.endAdornment,
        },
      }}
    />
  );
}
