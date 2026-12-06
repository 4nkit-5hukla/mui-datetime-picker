import type React from "react";
import { useRef, useState } from "react";
import { Box, Dialog, Paper, Popover, useMediaQuery } from "@mui/material";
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
  className?: string;
  classes?: Partial<PickersClasses>;
  slots?: PickerSlots;
  slotProps?: PickerSlotProps;
  localeText: PickersLocaleText;
  onShortcutSelect?: (value: TValue) => void;
  renderField: (params: {
    anchorRef: React.Ref<HTMLDivElement>;
    openPicker: () => void;
  }) => React.ReactNode;
  children: React.ReactNode;
}

export function PickerShell<TValue = any>({
  mode,
  desktopModeMediaQuery = "(pointer: fine)",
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
  className,
  classes,
  slots,
  slotProps,
  localeText,
  onShortcutSelect,
  renderField,
  children,
}: PickerShellProps<TValue>) {
  const isDesktop = useMediaQuery(desktopModeMediaQuery, { noSsr: true });
  const effectiveMode =
    mode === "responsive" ? (isDesktop ? "desktop" : "mobile") : mode;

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
    defaultActions ??
    (effectiveMode === "mobile"
      ? ["cancel", "accept"]
      : effectiveMode === "static"
        ? ["clear", "today", "accept"]
        : []);

  const shouldShowToolbar =
    (showToolbar ?? (effectiveMode === "mobile" || effectiveMode === "static")) &&
    !slotProps?.toolbar?.hidden;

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
      {children}
    </LayoutSlot>
  );

  if (effectiveMode === "static") {
    return (
      <Paper
        elevation={2}
        className={joinPickerClasses(pickersClasses.root, classes?.root, className)}
        sx={{
          display: "inline-block",
          maxWidth: "100%",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        {content}
      </Paper>
    );
  }

  return (
    <Box
      component="span"
      className={joinPickerClasses(pickersClasses.root, classes?.root, className)}
      sx={{ display: "inline-flex", maxWidth: "100%" }}
    >
      {renderField({ anchorRef, openPicker })}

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
  );
}
