import type React from "react";
import { Box } from "@mui/material";
import { VALIDATION_PROP_KEYS } from "../engine/validation";

const FORWARDED_FIELD_UI_KEYS = [
  "label",
  "name",
  "id",
  "disabled",
  "readOnly",
  "required",
  "autoFocus",
  "helperText",
  "error",
  "fullWidth",
  "size",
  "variant",
  "color",
  "placeholder",
  "className",
  "sx",
] as const;

/**
 * Picks TextField/form props and picker validation props to forward into a custom
 * `slots.field` component (matching MUI X's field slot contract while omitting
 * picker-shell/popup props that would leak onto DOM nodes).
 */
export function buildCustomFieldProps(
  pickerProps: Record<string, any>,
  slotFieldProps?: Record<string, any>
): Record<string, any> {
  const out: Record<string, any> = {};
  for (const key of FORWARDED_FIELD_UI_KEYS) {
    if (pickerProps[key] !== undefined) out[key] = pickerProps[key];
  }
  for (const key of VALIDATION_PROP_KEYS) {
    if (pickerProps[key] !== undefined) out[key] = pickerProps[key];
  }
  if (slotFieldProps) {
    Object.assign(out, slotFieldProps);
  }
  return out;
}

export function renderCustomFieldSlot(
  FieldSlot: React.ElementType,
  anchorRef: React.RefObject<HTMLDivElement | null>,
  pickerProps: Record<string, any>,
  slotFieldProps?: Record<string, any>
): React.ReactNode {
  const forwarded = buildCustomFieldProps(pickerProps, slotFieldProps);
  return (
    <Box
      component="span"
      ref={(el: HTMLDivElement | null) => {
        if (el && !anchorRef.current) {
          (
            anchorRef as React.MutableRefObject<HTMLDivElement | null>
          ).current = el;
        }
      }}
      sx={{
        display: "inline-flex",
        width: pickerProps.fullWidth ? "100%" : undefined,
      }}
    >
      <FieldSlot {...forwarded} />
    </Box>
  );
}
