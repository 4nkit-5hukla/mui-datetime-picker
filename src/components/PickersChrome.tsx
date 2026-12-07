import type React from "react";
import {
  Box,
  Button,
  Chip,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type {
  PickersActionBarAction,
  PickersClasses,
  PickersLocaleText,
  PickersShortcutsItem,
} from "../engine/types";

export interface PickersActionBarProps {
  actions?: PickersActionBarAction[];
  onAccept?: () => void;
  onCancel?: () => void;
  onClear?: () => void;
  onSetToday?: () => void;
  localeText: PickersLocaleText;
  classes?: Partial<PickersClasses>;
  className?: string;
}

export function PickersActionBar({
  actions = ["cancel", "accept"],
  onAccept,
  onCancel,
  onClear,
  onSetToday,
  localeText,
  classes,
  className,
}: PickersActionBarProps) {
  if (!actions || actions.length === 0) return null;

  return (
    <Stack
      direction="row"
      spacing={1}
      className={joinPickerClasses(
        pickersClasses.actionBar,
        classes?.actionBar,
        className
      )}
      sx={{
        px: 2,
        py: 1,
        borderTop: 1,
        borderColor: "divider",
        justifyContent: "flex-end",
      }}
    >
      {actions.map((action) => {
        if (action === "clear") {
          return (
            <Button
              key={action}
              size="small"
              variant="text"
              color="primary"
              onClick={onClear}
            >
              {localeText.clearButtonLabel}
            </Button>
          );
        }
        if (action === "today") {
          return (
            <Button
              key={action}
              size="small"
              variant="text"
              color="primary"
              onClick={onSetToday}
            >
              {localeText.todayButtonLabel}
            </Button>
          );
        }
        if (action === "cancel") {
          return (
            <Button
              key={action}
              size="small"
              variant="text"
              color="inherit"
              onClick={onCancel}
            >
              {localeText.cancelButtonLabel}
            </Button>
          );
        }
        if (action === "accept") {
          return (
            <Button
              key={action}
              size="small"
              variant="text"
              color="primary"
              onClick={onAccept}
            >
              {localeText.okButtonLabel}
            </Button>
          );
        }
        return null;
      })}
    </Stack>
  );
}

export interface PickersToolbarProps {
  title: string;
  formattedValue: string;
  orientation?: "portrait" | "landscape";
  hidden?: boolean;
  classes?: Partial<PickersClasses>;
  className?: string;
}

export function PickersToolbar({
  title,
  formattedValue,
  orientation = "portrait",
  hidden = false,
  classes,
  className,
}: PickersToolbarProps) {
  if (hidden) return null;

  return (
    <Box
      className={joinPickerClasses(
        pickersClasses.toolbar,
        classes?.toolbar,
        className
      )}
      sx={{
        px: 2.5,
        py: 2,
        bgcolor: "primary.main",
        color: "primary.contrastText",
        minWidth: orientation === "landscape" ? 180 : undefined,
      }}
    >
      <Typography variant="overline" sx={{ opacity: 0.85, display: "block" }}>
        {title}
      </Typography>
      <Typography
        variant="h6"
        noWrap
        className={joinPickerClasses(
          pickersClasses.toolbarTitle,
          classes?.toolbarTitle
        )}
        sx={{ fontWeight: 600 }}
      >
        {formattedValue || "—"}
      </Typography>
    </Box>
  );
}

export interface PickersShortcutsProps<TValue = any> {
  items: PickersShortcutsItem<TValue>[];
  position?: "left" | "right" | "top" | "bottom";
  onChange: (value: TValue) => void;
  isValid?: (value: TValue) => boolean;
  classes?: Partial<PickersClasses>;
  className?: string;
}

export function PickersShortcuts<TValue = any>({
  items,
  position = "left",
  onChange,
  isValid = () => true,
  classes,
  className,
}: PickersShortcutsProps<TValue>) {
  if (!items || items.length === 0) return null;

  if (position === "top" || position === "bottom") {
    return (
      <Stack
        direction="row"
        spacing={0.75}
        className={joinPickerClasses(
          pickersClasses.shortcuts,
          classes?.shortcuts,
          className
        )}
        sx={{
          p: 1.25,
          flexWrap: "wrap",
          borderBottom: position === "top" ? 1 : 0,
          borderTop: position === "bottom" ? 1 : 0,
          borderColor: "divider",
        }}
      >
        {items.map((item) => (
          <Chip
            key={item.label}
            label={item.label}
            size="small"
            variant="filled"
            color="default"
            clickable
            onClick={() => onChange(item.getValue({ isValid }))}
          />
        ))}
      </Stack>
    );
  }

  return (
    <List
      dense
      className={joinPickerClasses(
        pickersClasses.shortcuts,
        classes?.shortcuts,
        className
      )}
      sx={{
        minWidth: 145,
        py: 1,
        borderRight: position === "left" ? 1 : 0,
        borderLeft: position === "right" ? 1 : 0,
        borderColor: "divider",
      }}
    >
      {items.map((item) => (
        <ListItemButton
          key={item.label}
          onClick={() => onChange(item.getValue({ isValid }))}
        >
          <ListItemText
            primary={item.label}
            slotProps={{ primary: { variant: "body2" } }}
          />
        </ListItemButton>
      ))}
    </List>
  );
}

export interface PickersLayoutProps {
  toolbar?: React.ReactNode;
  shortcuts?: React.ReactNode;
  shortcutsPosition?: "left" | "right" | "top" | "bottom";
  actionBar?: React.ReactNode;
  orientation?: "portrait" | "landscape";
  classes?: Partial<PickersClasses>;
  className?: string;
  children: React.ReactNode;
}

export function PickersLayout({
  toolbar,
  shortcuts,
  shortcutsPosition = "left",
  actionBar,
  orientation = "portrait",
  classes,
  className,
  children,
}: PickersLayoutProps) {
  return (
    <Stack
      direction={orientation === "landscape" ? "row" : "column"}
      className={joinPickerClasses(
        pickersClasses.layout,
        classes?.layout,
        className
      )}
      sx={{ bgcolor: "background.paper", overflow: "hidden" }}
    >
      {toolbar}
      <Box sx={{ display: "flex", flexDirection: "column", flex: 1 }}>
        {shortcutsPosition === "top" && shortcuts}
        <Stack direction="row" sx={{ flex: 1 }}>
          {shortcutsPosition === "left" && shortcuts}
          <Box sx={{ flex: 1 }}>{children}</Box>
          {shortcutsPosition === "right" && shortcuts}
        </Stack>
        {shortcutsPosition === "bottom" && shortcuts}
        <Divider />
        {actionBar}
      </Box>
    </Stack>
  );
}
