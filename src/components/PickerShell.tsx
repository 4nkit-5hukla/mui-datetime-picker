import type React from "react";
import { useRef, useState } from "react";
import { Box, Dialog, Popover, useMediaQuery, type SxProps, type Theme } from "@mui/material";
import { PickerContext } from "../context/PickerContext";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type {
  PickersActionBarAction,
  PickersClasses,
  PickerSlotProps,
  PickerSlots,
  PickersLocaleText,
} from "../engine/types";
import {
  PickersActionBar,
  PickersLayout,
  PickersShortcuts,
  PickersToolbar,
} from "./PickersChrome";

export type PickerDisplayMode = "responsive" | "desktop" | "mobile" | "static";

export interface PickerShellProps<TValue = any> {
  mode: PickerDisplayMode;
  desktopModeMediaQuery?: string;
  displayStaticWrapperAs?: "desktop" | "mobile";
  open?: boolean;
  defaultOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  onAccept?: () => void;
  onCancel?: () => void;
  onClear?: () => void;
  onSetToday?: () => void;
  toolbarTitle: string;
  toolbarValue: string;
  showToolbar?: boolean;
  defaultActions?: PickersActionBarAction[];
  orientation?: "portrait" | "landscape";
  disabled?: boolean;
  readOnly?: boolean;
  fieldValue?: TValue;
  fieldFormat?: string;
  fieldLabel?: React.ReactNode;
  fieldName?: string;
  sx?: SxProps<Theme>;
  className?: string;
  classes?: Partial<PickersClasses>;
  slots?: PickerSlots;
  slotProps?: PickerSlotProps;
  localeText: PickersLocaleText;
  onShortcutSelect?: (value: TValue) => void;
  renderField: (params: {
    anchorRef: React.RefObject<HTMLDivElement | null>;
    openPicker: () => void;
    isMobile: boolean;
  }) => React.ReactNode;
  children: React.ReactNode | ((params: { isMobile: boolean; effectiveMode: "desktop" | "mobile" | "static" }) => React.ReactNode);
}

export function PickerShell<TValue = any>({
  mode,
  desktopModeMediaQuery = "(pointer: fine)",
  displayStaticWrapperAs = "mobile",
  open: controlledOpen,
  defaultOpen = false,
  onOpen,
  onClose,
  onAccept,
  onCancel,
  onClear,
  onSetToday,
  toolbarTitle,
  toolbarValue,
  showToolbar,
  defaultActions,
  orientation = "portrait",
  disabled = false,
  readOnly = false,
  fieldValue,
  fieldFormat,
  fieldLabel,
  fieldName,
  sx,
  className,
  classes,
  slots,
  slotProps,
  localeText,
  onShortcutSelect,
  renderField,
  children,
}: PickerShellProps<TValue>) {
  const hasMatchMedia =
    typeof window !== "undefined" && typeof window.matchMedia === "function";
  const isDesktopMedia = useMediaQuery(desktopModeMediaQuery, {
    noSsr: true,
    defaultMatches: !hasMatchMedia,
  });
  const effectiveMode: "desktop" | "mobile" | "static" =
    mode === "responsive" ? (isDesktopMedia ? "desktop" : "mobile") : mode;
  const isMobile = effectiveMode === "mobile";

  const anchorRef = useRef<HTMLDivElement | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const openPicker = () => {
    if (controlledOpen === undefined) setUncontrolledOpen(true);
    onOpen?.();
  };

  const closePicker = () => {
    if (controlledOpen === undefined) setUncontrolledOpen(false);
    onClose?.();
  };

  const setOpen = (nextOpen: boolean | ((prev: boolean) => boolean)) => {
    const resolved =
      typeof nextOpen === "function" ? nextOpen(isOpen) : nextOpen;
    if (resolved) openPicker();
    else closePicker();
  };

  const LayoutSlot = (slots?.layout ?? PickersLayout) as React.ElementType;
  const ToolbarSlot =
    slots?.toolbar === null ? null : ((slots?.toolbar ?? PickersToolbar) as React.ElementType);
  const ActionBarSlot =
    slots?.actionBar === null
      ? null
      : ((slots?.actionBar ?? PickersActionBar) as React.ElementType);
  const ShortcutsSlot =
    slots?.shortcuts === null
      ? null
      : ((slots?.shortcuts ?? PickersShortcuts) as React.ElementType);

  const shortcutItems = slotProps?.shortcuts?.items ?? [];
  const shortcutsPosition = slotProps?.shortcuts?.position ?? "left";
  const actions =
    slotProps?.actionBar?.actions ??
    (effectiveMode === "static"
      ? displayStaticWrapperAs === "desktop"
        ? []
        : ["cancel", "accept"]
      : defaultActions ??
        (effectiveMode === "mobile" ? ["cancel", "accept"] : []));

  const shouldShowToolbar =
    (showToolbar ??
      (effectiveMode === "mobile" ||
        (effectiveMode === "static" && displayStaticWrapperAs === "mobile"))) &&
    !slotProps?.toolbar?.hidden;

  const renderedChildren =
    typeof children === "function"
      ? children({ isMobile, effectiveMode })
      : children;

  const content = (
    <LayoutSlot
      orientation={orientation}
      shortcutsPosition={shortcutsPosition}
      classes={classes}
      toolbar={
        shouldShowToolbar && ToolbarSlot ? (
          <ToolbarSlot
            title={toolbarTitle}
            formattedValue={toolbarValue}
            orientation={orientation}
            classes={classes}
            {...slotProps?.toolbar}
          />
        ) : undefined
      }
      shortcuts={
        shortcutItems.length > 0 && ShortcutsSlot && onShortcutSelect ? (
          <ShortcutsSlot
            items={shortcutItems}
            position={shortcutsPosition}
            onChange={onShortcutSelect}
            classes={classes}
            {...slotProps?.shortcuts}
          />
        ) : undefined
      }
      actionBar={
        ActionBarSlot && actions.length > 0 ? (
          <ActionBarSlot
            actions={actions}
            localeText={localeText}
            classes={classes}
            onAccept={() => {
              onAccept?.();
              if (effectiveMode !== "static") closePicker();
            }}
            onCancel={() => {
              onCancel?.();
              if (effectiveMode !== "static") closePicker();
            }}
            onClear={() => {
              onClear?.();
            }}
            onSetToday={() => {
              onSetToday?.();
            }}
            {...slotProps?.actionBar}
          />
        ) : undefined
      }
      {...slotProps?.layout}
    >
      {renderedChildren}
    </LayoutSlot>
  );

  const pickerContextValue = {
    open: isOpen,
    setOpen,
    disabled: Boolean(disabled),
    readOnly: Boolean(readOnly),
    rootRef: anchorRef,
    value: fieldValue,
    fieldFormat,
    variant: isMobile ? ("mobile" as const) : ("desktop" as const),
    label: fieldLabel,
    name: fieldName,
  };

  if (effectiveMode === "static") {
    return (
      <PickerContext.Provider value={pickerContextValue}>
        <Box
          className={joinPickerClasses(
            pickersClasses.root,
            pickersClasses.staticWrapper,
            "MuiPickerStaticWrapper-root",
            classes?.root,
            classes?.staticWrapper,
            className
          )}
          sx={[
            {
              display: "inline-block",
              maxWidth: "100%",
              bgcolor: "background.paper",
            },
            ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
          ]}
        >
          {content}
        </Box>
      </PickerContext.Provider>
    );
  }

  return (
    <PickerContext.Provider value={pickerContextValue}>
      <Box
        component="span"
        className={joinPickerClasses(pickersClasses.root, classes?.root, className)}
        sx={{ display: "inline-flex", maxWidth: "100%" }}
      >
        {renderField({ anchorRef, openPicker, isMobile })}

        {effectiveMode === "desktop" ? (
          <Popover
            open={isOpen}
            anchorEl={anchorRef.current}
            onClose={closePicker}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
            {...slotProps?.popper}
          >
            {content}
          </Popover>
        ) : (
          <Dialog
            open={isOpen}
            onClose={closePicker}
            {...slotProps?.dialog}
          >
            {content}
          </Dialog>
        )}
      </Box>
    </PickerContext.Provider>
  );
}
