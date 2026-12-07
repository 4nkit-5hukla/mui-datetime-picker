import { useState } from "react";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import DateRangeIcon from "@mui/icons-material/DateRange";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type {
  DateRange,
  DateRangePickerProps,
  DateTimeRangePickerProps,
  TimeRangePickerProps,
} from "../engine/types";
import {
  getEffectiveMaxDate,
  getEffectiveMinDate,
  validateDateRange,
} from "../engine/validation";
import { DateRangeCalendar } from "./DateRangeCalendar";
import { MultiSectionDigitalClock } from "./DigitalClock";
import {
  MultiInputDateRangeField,
  MultiInputDateTimeRangeField,
  MultiInputTimeRangeField,
  SingleInputDateRangeField,
  SingleInputDateTimeRangeField,
  SingleInputTimeRangeField,
} from "./Fields";
import { PickerShell, type PickerDisplayMode } from "./PickerShell";
import { renderCustomFieldSlot } from "./renderFieldSlot";

function createDateRangePicker(
  themeName: string,
  displayMode: PickerDisplayMode
) {
  return function DateRangePickerImpl<TDate = any>(
    inProps: DateRangePickerProps<TDate>
  ) {
    const props = useThemeProps({ props: inProps, name: themeName as any });
    const { adapter, localeText } = usePickerAdapter<TDate>({
      adapter: props.adapter,
      dateAdapter: props.dateAdapter,
      locale: props.locale,
      timezone: props.timezone,
      localeText: props.localeText,
    });

    const {
      value: controlledValue,
      defaultValue = [null, null],
      onChange,
      onAccept,
      calendars: propCalendars,
      fieldType = "multi-input",
      closeOnSelect = displayMode === "desktop",
      displayStaticWrapperAs = "mobile",
      rangePosition,
      defaultRangePosition,
      onRangePositionChange,
      onMonthChange,
      open: controlledOpen,
      defaultOpen,
      onOpen,
      onClose,
      minDate,
      maxDate,
      disablePast,
      disableFuture,
      shouldDisableDate,
      showDaysOutsideCurrentMonth,
      displayWeekNumber,
      orientation,
      slots,
      slotProps,
      disabled = false,
      readOnly = false,
    } = props;

    const [uncontrolledValue, setUncontrolledValue] =
      useState<DateRange<TDate>>(defaultValue);
    const value = controlledValue ?? uncontrolledValue;
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : openState;
    const [draftValue, setDraftValue] = useState<DateRange<TDate>>(value);

    const commit = (next: DateRange<TDate>, accept = false) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      const nextErr = validateDateRange(adapter, next, props);
      onChange?.(next, { validationError: nextErr });
      if (accept) onAccept?.(next);
    };

    const OpenIcon = slots?.openPickerIcon ?? DateRangeIcon;
    const FieldComp =
      fieldType === "single-input"
        ? SingleInputDateRangeField
        : MultiInputDateRangeField;

    const toolbarVal = `${
      draftValue[0] && adapter.isValid(draftValue[0])
        ? adapter.format(draftValue[0], "MMM D")
        : localeText.start
    } – ${
      draftValue[1] && adapter.isValid(draftValue[1])
        ? adapter.format(draftValue[1], "MMM D")
        : localeText.end
    }`;

    return (
      <PickerShell<DateRange<TDate>>
        mode={displayMode}
        desktopModeMediaQuery={props.desktopModeMediaQuery}
        displayStaticWrapperAs={displayStaticWrapperAs}
        open={isOpen}
        onOpen={() => {
          setDraftValue(value);
          if (controlledOpen === undefined) setOpenState(true);
          onOpen?.();
        }}
        onClose={() => {
          if (controlledOpen === undefined) setOpenState(false);
          onClose?.();
        }}
        onAccept={() => commit(draftValue, true)}
        onCancel={() => setDraftValue(value)}
        onClear={() => {
          const empty: DateRange<TDate> = [null, null];
          setDraftValue(empty);
          commit(empty);
        }}
        defaultActions={
          displayMode === "desktop" ? [] : ["cancel", "accept"]
        }
        toolbarTitle={localeText.dateRangePickerToolbarTitle}
        toolbarValue={toolbarVal}
        orientation={orientation}
        disabled={disabled}
        readOnly={readOnly}
        fieldValue={value}
        fieldLabel={props.label}
        fieldName={props.name}
        sx={props.sx}
        className={props.className}
        classes={props.classes}
        slots={slots}
        slotProps={slotProps}
        localeText={localeText}
        onShortcutSelect={(range) => {
          setDraftValue(range);
          commit(range, true);
          if (closeOnSelect && controlledOpen === undefined) {
            setOpenState(false);
            onClose?.();
          }
        }}
        renderField={({ anchorRef, openPicker, isMobile }) =>
          slots?.field ? (
            renderCustomFieldSlot(
              slots.field,
              anchorRef,
              props,
              slotProps?.field
            )
          ) : (
            <Box ref={anchorRef} sx={{ display: "inline-flex", maxWidth: "100%" }}>
              <FieldComp
                {...(props as any)}
                className={undefined}
                readOnly={readOnly || isMobile}
                value={value}
                onChange={(next: DateRange<TDate>) => commit(next)}
                endAdornment={
                  !props.disableOpenPicker && !isMobile ? (
                    <IconButton
                      size="small"
                      color="default"
                      aria-label={localeText.openDatePickerDialogue}
                      className={joinPickerClasses(
                        pickersClasses.openPickerButton,
                        props.classes?.openPickerButton
                      )}
                      disabled={disabled || readOnly}
                      onClick={(e) => {
                        e.stopPropagation();
                        openPicker();
                      }}
                    >
                      <OpenIcon fontSize="small" />
                    </IconButton>
                  ) : undefined
                }
              />
            </Box>
          )
        }
      >
        {({ isMobile }) => {
          const resolvedCalendars =
            propCalendars ??
            (displayMode === "static"
              ? displayStaticWrapperAs === "desktop"
                ? 2
                : 1
              : isMobile
                ? 1
                : 2);
          return (
            <DateRangeCalendar
              value={isMobile ? draftValue : value}
              onChange={(next) => {
                setDraftValue(next);
                if (!isMobile) {
                  commit(next, Boolean(next[0] && next[1]));
                  if (closeOnSelect && next[0] && next[1]) {
                    if (controlledOpen === undefined) setOpenState(false);
                    onClose?.();
                  }
                }
              }}
              calendars={resolvedCalendars}
              rangePosition={rangePosition}
              defaultRangePosition={defaultRangePosition}
              onRangePositionChange={onRangePositionChange}
              onMonthChange={onMonthChange}
              minDate={minDate}
              maxDate={maxDate}
              disablePast={disablePast}
              disableFuture={disableFuture}
              shouldDisableDate={shouldDisableDate}
              showDaysOutsideCurrentMonth={showDaysOutsideCurrentMonth}
              displayWeekNumber={displayWeekNumber}
              disabled={disabled}
              readOnly={readOnly}
              classes={props.classes}
              adapter={props.adapter}
              dateAdapter={props.dateAdapter}
              locale={props.locale}
              timezone={props.timezone}
              slots={slots}
              slotProps={slotProps}
            />
          );
        }}
      </PickerShell>
    );
  };
}

function createTimeRangePicker(
  themeName: string,
  displayMode: PickerDisplayMode
) {
  return function TimeRangePickerImpl<TDate = any>(
    inProps: TimeRangePickerProps<TDate>
  ) {
    const props = useThemeProps({ props: inProps, name: themeName as any });
    const { adapter, localeText } = usePickerAdapter<TDate>({
      adapter: props.adapter,
      dateAdapter: props.dateAdapter,
      locale: props.locale,
      timezone: props.timezone,
      localeText: props.localeText,
    });

    const is12h = props.ampm ?? adapter.is12HourCycleInCurrentLocale();
    const {
      value: controlledValue,
      defaultValue = [null, null],
      onChange,
      onAccept,
      fieldType = "multi-input",
      displayStaticWrapperAs = "mobile",
      open: controlledOpen,
      defaultOpen,
      onOpen,
      onClose,
      views = ["hours", "minutes"],
      slots,
      slotProps,
      disabled = false,
      readOnly = false,
    } = props;

    const [uncontrolledValue, setUncontrolledValue] =
      useState<DateRange<TDate>>(defaultValue);
    const value = controlledValue ?? uncontrolledValue;
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : openState;
    const [draftValue, setDraftValue] = useState<DateRange<TDate>>(value);

    const commit = (next: DateRange<TDate>, accept = false) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      onChange?.(next, { validationError: [null, null] });
      if (accept) onAccept?.(next);
    };

    const OpenIcon = slots?.openPickerIcon ?? AccessTimeIcon;
    const FieldComp =
      fieldType === "single-input"
        ? SingleInputTimeRangeField
        : MultiInputTimeRangeField;

    return (
      <PickerShell<DateRange<TDate>>
        mode={displayMode}
        displayStaticWrapperAs={displayStaticWrapperAs}
        open={isOpen}
        onOpen={() => {
          setDraftValue(value);
          if (controlledOpen === undefined) setOpenState(true);
          onOpen?.();
        }}
        onClose={() => {
          if (controlledOpen === undefined) setOpenState(false);
          onClose?.();
        }}
        onAccept={() => commit(draftValue, true)}
        onCancel={() => setDraftValue(value)}
        onClear={() => {
          const empty: DateRange<TDate> = [null, null];
          setDraftValue(empty);
          commit(empty);
        }}
        defaultActions={["clear", "accept"]}
        toolbarTitle="Select time range"
        toolbarValue=""
        sx={props.sx}
        className={props.className}
        classes={props.classes}
        slots={slots}
        slotProps={slotProps}
        localeText={localeText}
        renderField={({ anchorRef, openPicker, isMobile }) =>
          slots?.field ? (
            renderCustomFieldSlot(
              slots.field,
              anchorRef,
              props,
              slotProps?.field
            )
          ) : (
            <Box ref={anchorRef} sx={{ display: "inline-flex", maxWidth: "100%" }}>
              <FieldComp
                {...(props as any)}
                className={undefined}
                readOnly={readOnly || isMobile}
                value={value}
                onChange={(next: DateRange<TDate>) => commit(next)}
                endAdornment={
                  !props.disableOpenPicker && !isMobile ? (
                    <IconButton
                      size="small"
                      color="default"
                      aria-label={localeText.openTimePickerDialogue}
                      className={joinPickerClasses(
                        pickersClasses.openPickerButton,
                        props.classes?.openPickerButton
                      )}
                      disabled={disabled || readOnly}
                      onClick={(e) => {
                        e.stopPropagation();
                        openPicker();
                      }}
                    >
                      <OpenIcon fontSize="small" />
                    </IconButton>
                  ) : undefined
                }
              />
            </Box>
          )
        }
      >
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ p: 1.5 }}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
              {localeText.start}
            </Typography>
            <MultiSectionDigitalClock
              value={draftValue[0]}
              onChange={(t) => {
                const next: DateRange<TDate> = [t, draftValue[1]];
                setDraftValue(next);
                if (displayMode !== "mobile") commit(next);
              }}
              views={views}
              ampm={is12h}
              classes={props.classes}
              adapter={props.adapter}
              dateAdapter={props.dateAdapter}
              locale={props.locale}
              timezone={props.timezone}
            />
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
              {localeText.end}
            </Typography>
            <MultiSectionDigitalClock
              value={draftValue[1]}
              onChange={(t) => {
                const next: DateRange<TDate> = [draftValue[0], t];
                setDraftValue(next);
                if (displayMode !== "mobile") commit(next);
              }}
              views={views}
              ampm={is12h}
              classes={props.classes}
              adapter={props.adapter}
              dateAdapter={props.dateAdapter}
              locale={props.locale}
              timezone={props.timezone}
            />
          </Box>
        </Stack>
      </PickerShell>
    );
  };
}

function createDateTimeRangePicker(
  themeName: string,
  displayMode: PickerDisplayMode
) {
  return function DateTimeRangePickerImpl<TDate = any>(
    inProps: DateTimeRangePickerProps<TDate>
  ) {
    const props = useThemeProps({ props: inProps, name: themeName as any });
    const { adapter, localeText } = usePickerAdapter<TDate>({
      adapter: props.adapter,
      dateAdapter: props.dateAdapter,
      locale: props.locale,
      timezone: props.timezone,
      localeText: props.localeText,
    });

    const is12h = props.ampm ?? adapter.is12HourCycleInCurrentLocale();
    const {
      value: controlledValue,
      defaultValue = [null, null],
      onChange,
      onAccept,
      calendars: propCalendars,
      fieldType = "multi-input",
      displayStaticWrapperAs = "mobile",
      rangePosition,
      defaultRangePosition,
      onRangePositionChange,
      onMonthChange,
      open: controlledOpen,
      defaultOpen,
      onOpen,
      onClose,
      slots,
      slotProps,
      disabled = false,
      readOnly = false,
    } = props;
    const effectiveMinDate = getEffectiveMinDate(
      adapter,
      props.minDate,
      props.minDateTime
    );
    const effectiveMaxDate = getEffectiveMaxDate(
      adapter,
      props.maxDate,
      props.maxDateTime
    );

    const [uncontrolledValue, setUncontrolledValue] =
      useState<DateRange<TDate>>(defaultValue);
    const value = controlledValue ?? uncontrolledValue;
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : openState;
    const [draftValue, setDraftValue] = useState<DateRange<TDate>>(value);

    const commit = (next: DateRange<TDate>, accept = false) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      onChange?.(next, {
        validationError: validateDateRange(adapter, next, props),
      });
      if (accept) onAccept?.(next);
    };

    const OpenIcon = slots?.openPickerIcon ?? DateRangeIcon;
    const FieldComp =
      fieldType === "single-input"
        ? SingleInputDateTimeRangeField
        : MultiInputDateTimeRangeField;

    return (
      <PickerShell<DateRange<TDate>>
        mode={displayMode}
        displayStaticWrapperAs={displayStaticWrapperAs}
        open={isOpen}
        onOpen={() => {
          setDraftValue(value);
          if (controlledOpen === undefined) setOpenState(true);
          onOpen?.();
        }}
        onClose={() => {
          if (controlledOpen === undefined) setOpenState(false);
          onClose?.();
        }}
        onAccept={() => commit(draftValue, true)}
        onCancel={() => setDraftValue(value)}
        onClear={() => {
          const empty: DateRange<TDate> = [null, null];
          setDraftValue(empty);
          commit(empty);
        }}
        defaultActions={["cancel", "accept"]}
        toolbarTitle="Select date & time range"
        toolbarValue=""
        sx={props.sx}
        className={props.className}
        classes={props.classes}
        slots={slots}
        slotProps={slotProps}
        localeText={localeText}
        renderField={({ anchorRef, openPicker, isMobile }) =>
          slots?.field ? (
            renderCustomFieldSlot(
              slots.field,
              anchorRef,
              props,
              slotProps?.field
            )
          ) : (
            <Box ref={anchorRef} sx={{ display: "inline-flex", maxWidth: "100%" }}>
              <FieldComp
                {...(props as any)}
                className={undefined}
                readOnly={readOnly || isMobile}
                value={value}
                onChange={(next: DateRange<TDate>) => commit(next)}
                endAdornment={
                  !props.disableOpenPicker && !isMobile ? (
                    <IconButton
                      size="small"
                      color="default"
                      aria-label={localeText.openDatePickerDialogue}
                      className={joinPickerClasses(
                        pickersClasses.openPickerButton,
                        props.classes?.openPickerButton
                      )}
                      disabled={disabled || readOnly}
                      onClick={(e) => {
                        e.stopPropagation();
                        openPicker();
                      }}
                    >
                      <OpenIcon fontSize="small" />
                    </IconButton>
                  ) : undefined
                }
              />
            </Box>
          )
        }
      >
        {({ isMobile }) => {
          const resolvedCalendars =
            propCalendars ??
            (displayMode === "static"
              ? displayStaticWrapperAs === "desktop"
                ? 2
                : 1
              : isMobile
                ? 1
                : 2);
          return (
            <Stack spacing={1}>
              <DateRangeCalendar
                value={draftValue}
                onChange={(next) => {
                  setDraftValue(next);
                  if (!isMobile) commit(next);
                }}
                calendars={resolvedCalendars}
                rangePosition={rangePosition}
                defaultRangePosition={defaultRangePosition}
                onRangePositionChange={onRangePositionChange}
                onMonthChange={onMonthChange}
                minDate={effectiveMinDate}
                maxDate={effectiveMaxDate}
                disablePast={props.disablePast}
                disableFuture={props.disableFuture}
                shouldDisableDate={props.shouldDisableDate}
                classes={props.classes}
                adapter={props.adapter}
                dateAdapter={props.dateAdapter}
                locale={props.locale}
                timezone={props.timezone}
              />
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={{ xs: 1.5, sm: 0 }}
                sx={{
                  pb: 1,
                  borderTop: 1,
                  borderColor: "divider",
                  pt: 1,
                  justifyContent: "space-around",
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {localeText.start}
                  </Typography>
                  <MultiSectionDigitalClock
                    value={draftValue[0]}
                    onChange={(t) => {
                      const next: DateRange<TDate> = [t, draftValue[1]];
                      setDraftValue(next);
                      if (!isMobile) commit(next);
                    }}
                    ampm={is12h}
                    minTime={props.minTime}
                    maxTime={props.maxTime}
                    minDateTime={props.minDateTime}
                    maxDateTime={props.maxDateTime}
                    classes={props.classes}
                    adapter={props.adapter}
                    dateAdapter={props.dateAdapter}
                    locale={props.locale}
                    timezone={props.timezone}
                  />
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    {localeText.end}
                  </Typography>
                  <MultiSectionDigitalClock
                    value={draftValue[1]}
                    onChange={(t) => {
                      const next: DateRange<TDate> = [draftValue[0], t];
                      setDraftValue(next);
                      if (!isMobile) commit(next);
                    }}
                    ampm={is12h}
                    minTime={props.minTime}
                    maxTime={props.maxTime}
                    minDateTime={props.minDateTime}
                    maxDateTime={props.maxDateTime}
                    classes={props.classes}
                    adapter={props.adapter}
                    dateAdapter={props.dateAdapter}
                    locale={props.locale}
                    timezone={props.timezone}
                  />
                </Box>
              </Stack>
            </Stack>
          );
        }}
      </PickerShell>
    );
  };
}

export const DateRangePicker = createDateRangePicker(
  "MuiDateRangePicker",
  "responsive"
);
export const DesktopDateRangePicker = createDateRangePicker(
  "MuiDesktopDateRangePicker",
  "desktop"
);
export const MobileDateRangePicker = createDateRangePicker(
  "MuiMobileDateRangePicker",
  "mobile"
);
export const StaticDateRangePicker = createDateRangePicker(
  "MuiStaticDateRangePicker",
  "static"
);

export const TimeRangePicker = createTimeRangePicker(
  "MuiTimeRangePicker",
  "responsive"
);
export const DesktopTimeRangePicker = createTimeRangePicker(
  "MuiDesktopTimeRangePicker",
  "desktop"
);
export const MobileTimeRangePicker = createTimeRangePicker(
  "MuiMobileTimeRangePicker",
  "mobile"
);
export const StaticTimeRangePicker = createTimeRangePicker(
  "MuiStaticTimeRangePicker",
  "static"
);

export const DateTimeRangePicker = createDateTimeRangePicker(
  "MuiDateTimeRangePicker",
  "responsive"
);
export const DesktopDateTimeRangePicker = createDateTimeRangePicker(
  "MuiDesktopDateTimeRangePicker",
  "desktop"
);
export const MobileDateTimeRangePicker = createDateTimeRangePicker(
  "MuiMobileDateTimeRangePicker",
  "mobile"
);
export const StaticDateTimeRangePicker = createDateTimeRangePicker(
  "MuiStaticDateTimeRangePicker",
  "static"
);
