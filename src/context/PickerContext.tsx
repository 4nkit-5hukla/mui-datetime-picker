import type React from "react";
import { createContext, useContext } from "react";

export interface PickerContextValue<TValue = any> {
  open: boolean;
  setOpen: (nextOpen: boolean | ((prev: boolean) => boolean)) => void;
  disabled: boolean;
  readOnly: boolean;
  rootRef: React.RefObject<HTMLDivElement>;
  value?: TValue;
  fieldFormat?: string;
  variant?: "desktop" | "mobile";
  label?: React.ReactNode;
  name?: string;
}

export const PickerContext = createContext<PickerContextValue | null>(null);

/**
 * Exposes the active picker's open state, root anchor ref, disabled/readOnly flags,
 * and current value/format to custom `slots.field` components (matching `@mui/x-date-pickers/hooks`).
 */
export function usePickerContext<TValue = any>(): PickerContextValue<TValue> {
  const ctx = useContext(PickerContext);
  if (!ctx) {
    throw new Error(
      "mui-datetime-picker: `usePickerContext()` must be called inside a picker component (e.g. a `slots.field` element)."
    );
  }
  return ctx as PickerContextValue<TValue>;
}
