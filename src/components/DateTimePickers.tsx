import { useState } from "react";
import { Box, IconButton, Stack, Tab, Tabs } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import EventIcon from "@mui/icons-material/Event";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type {
  DateOrTimeView,
  DateTimePickerProps,
  DateTimeValidationError,
} from "../engine/types";
import {
  getEffectiveMaxDate,
  getEffectiveMinDate,
  validateDateTime,
} from "../engine/validation";
import { resolveDefaultPickerFormat } from "../engine/viewsFormat";
import { DateCalendar } from "./DateCalendar";
import { MultiSectionDigitalClock } from "./DigitalClock";
import { PickerShell, type PickerDisplayMode } from "./PickerShell";
import { renderCustomFieldSlot } from "./renderFieldSlot";
import { SegmentedField } from "./SegmentedField";
import { TimeClock } from "./TimeClock";

function createDateTimePicker(
  themeName: string,
  displayMode: PickerDisplayMode
) {
  return function DateTimePickerImpl<TDate = any>(
    inProps: DateTimePickerProps<TDate>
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
      defaultValue = null,
      onChange,
      onAccept,
      onError,
      format: propFormat,
      disableOpenPicker = false,
      desktopModeMediaQuery,
      displayStaticWrapperAs = "mobile",
      open: controlledOpen,
      defaultOpen,
      onOpen,
      onClose,
      views = ["year", "day", "hours", "minutes"],
      minDate,
      maxDate,
      minDateTime,
      maxDateTime,
      disablePast,
      disableFuture,
      shouldDisableDate,
      shouldDisableMonth,
      shouldDisableYear,
      minTime,
      maxTime,
      shouldDisableTime,
      minutesStep,
      timeSteps,
      onMonthChange,
      onYearChange,
      orientation,
      slots,
      slotProps,
      disabled = false,
      readOnly = false,
    } = props;

    const format = resolveDefaultPickerFormat(
      "dateTime",
      views,
      is12h,
      propFormat
    );
    const effectiveMinDate = getEffectiveMinDate(adapter, minDate, minDateTime);
    const effectiveMaxDate = getEffectiveMaxDate(adapter, maxDate, maxDateTime);

    const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
      defaultValue
    );
    const value =
      controlledValue !== undefined ? controlledValue : uncontrolledValue;
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : openState;
    const [draftValue, setDraftValue] = useState<TDate | null>(value);
    const [activeTab, setActiveTab] = useState<"date" | "time">("date");

    const err = validateDateTime(adapter, value, props);

    const commit = (next: TDate | null, accept = false) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      const nextErr: DateTimeValidationError = validateDateTime(
        adapter,
        next,
        props
      );
      if (nextErr !== err) onError?.(nextErr, next);
      onChange?.(next, { validationError: nextErr });
      if (accept) onAccept?.(next);
    };

    const OpenIcon = slots?.openPickerIcon ?? EventIcon;
    const toolbarVal =
      draftValue && adapter.isValid(draftValue)
        ? adapter.format(draftValue, format)
        : "";

    const mergeDatePart = (
      current: TDate | null,
      pickedDate: TDate | null
    ): TDate | null => {
      if (!pickedDate) return null;
      const base = current && adapter.isValid(current) ? current : pickedDate;
      return adapter.setDate(
        adapter.setMonth(
          adapter.setYear(base, adapter.getYear(pickedDate)),
          adapter.getMonth(pickedDate)
        ),
        adapter.getDate(pickedDate)
      );
    };

    const mergeTimePart = (
      current: TDate | null,
      pickedTime: TDate | null
    ): TDate | null => {
      if (!pickedTime) return null;
      const base = current && adapter.isValid(current) ? current : pickedTime;
      return adapter.setSeconds(
        adapter.setMinutes(
          adapter.setHours(base, adapter.getHours(pickedTime)),
          adapter.getMinutes(pickedTime)
        ),
        adapter.getSeconds(pickedTime)
      );
    };

    return (
      <PickerShell<TDate | null>
        mode={displayMode}
        desktopModeMediaQuery={desktopModeMediaQuery}
        displayStaticWrapperAs={displayStaticWrapperAs}
        open={isOpen}
        onOpen={() => {
          setDraftValue(value);
          setActiveTab("date");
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
          setDraftValue(null);
          commit(null);
        }}
        onSetToday={() => {
          const now = adapter.date();
          setDraftValue(now);
          commit(now, true);
        }}
        defaultActions={
          displayMode === "desktop" ? ["accept"] : ["cancel", "accept"]
        }
        toolbarTitle={localeText.dateTimePickerToolbarTitle}
        toolbarValue={toolbarVal}
        orientation={orientation}
        disabled={disabled}
        readOnly={readOnly}
        fieldValue={value}
        fieldFormat={format}
        fieldLabel={props.label}
        fieldName={props.name}
        sx={props.sx}
        className={props.className}
        classes={props.classes}
        slots={slots}
        slotProps={slotProps}
        localeText={localeText}
        onShortcutSelect={(shortcutVal) => {
          setDraftValue(shortcutVal);
          commit(shortcutVal, true);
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
            <Box
              ref={anchorRef}
              sx={{
                display: "inline-flex",
                width: props.fullWidth ? "100%" : undefined,
              }}
            >
              <SegmentedField
                {...props}
                className={undefined}
                adapter={adapter}
                value={value}
                effectiveFormat={format}
                validationError={err}
                mobileReadOnly={isMobile}
                onOpenPicker={openPicker}
                onChange={(next) => commit(next)}
                endAdornment={
                  !disableOpenPicker && !isMobile ? (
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
        {({ isMobile }) =>
          isMobile ? (
            <Box>
              {!slotProps?.tabs?.hidden && (
                <Tabs
                  value={activeTab}
                  onChange={(_, v) => setActiveTab(v)}
                  variant="fullWidth"
                  textColor="primary"
                  indicatorColor="primary"
                  className={joinPickerClasses(
                    pickersClasses.tabs,
                    props.classes?.tabs
                  )}
                >
                  <Tab
                    value="date"
                    icon={<CalendarTodayIcon fontSize="small" />}
                    aria-label="Date view"
                  />
                  <Tab
                    value="time"
                    icon={<AccessTimeIcon fontSize="small" />}
                    aria-label="Time view"
                  />
                </Tabs>
              )}
              {activeTab === "date" ? (
                <DateCalendar
                  value={draftValue}
                  onChange={(d) => {
                    const next = mergeDatePart(draftValue, d);
                    setDraftValue(next);
                    setActiveTab("time");
                  }}
                  onMonthChange={onMonthChange}
                  onYearChange={onYearChange}
                  minDate={effectiveMinDate}
                  maxDate={effectiveMaxDate}
                  disablePast={disablePast}
                  disableFuture={disableFuture}
                  shouldDisableDate={shouldDisableDate}
                  shouldDisableMonth={shouldDisableMonth}
                  shouldDisableYear={shouldDisableYear}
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
              ) : (
                <TimeClock
                  value={draftValue}
                  onChange={(t) => setDraftValue(mergeTimePart(draftValue, t))}
                  ampm={is12h}
                  minutesStep={minutesStep}
                  minTime={minTime}
                  maxTime={maxTime}
                  minDateTime={minDateTime}
                  maxDateTime={maxDateTime}
                  disablePast={disablePast}
                  disableFuture={disableFuture}
                  shouldDisableTime={shouldDisableTime}
                  disabled={disabled}
                  readOnly={readOnly}
                  classes={props.classes}
                  adapter={props.adapter}
                  dateAdapter={props.dateAdapter}
                  locale={props.locale}
                  timezone={props.timezone}
                />
              )}
            </Box>
          ) : (
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{ alignItems: "flex-start" }}
            >
              <DateCalendar
                value={displayMode === "static" ? draftValue : value}
                onChange={(d) => {
                  const base = displayMode === "static" ? draftValue : value;
                  const next = mergeDatePart(base, d);
                  setDraftValue(next);
                  if (displayMode !== "static") commit(next);
                }}
                onMonthChange={onMonthChange}
                onYearChange={onYearChange}
                minDate={effectiveMinDate}
                maxDate={effectiveMaxDate}
                disablePast={disablePast}
                disableFuture={disableFuture}
                shouldDisableDate={shouldDisableDate}
                shouldDisableMonth={shouldDisableMonth}
                shouldDisableYear={shouldDisableYear}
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
              <MultiSectionDigitalClock
                value={displayMode === "static" ? draftValue : value}
                onChange={(t) => {
                  const base = displayMode === "static" ? draftValue : value;
                  const next = mergeTimePart(base, t);
                  setDraftValue(next);
                  if (displayMode !== "static") commit(next);
                }}
                ampm={is12h}
                timeSteps={timeSteps}
                minTime={minTime}
                maxTime={maxTime}
                minDateTime={minDateTime}
                maxDateTime={maxDateTime}
                disablePast={disablePast}
                disableFuture={disableFuture}
                shouldDisableTime={shouldDisableTime}
                disabled={disabled}
                readOnly={readOnly}
                classes={props.classes}
                adapter={props.adapter}
                dateAdapter={props.dateAdapter}
                locale={props.locale}
                timezone={props.timezone}
                sx={{ pt: 1.5 }}
              />
            </Stack>
          )
        }
      </PickerShell>
    );
  };
}

export const DateTimePicker = createDateTimePicker(
  "MuiDateTimePicker",
  "responsive"
);
export const DesktopDateTimePicker = createDateTimePicker(
  "MuiDesktopDateTimePicker",
  "desktop"
);
export const MobileDateTimePicker = createDateTimePicker(
  "MuiMobileDateTimePicker",
  "mobile"
);
export const StaticDateTimePicker = createDateTimePicker(
  "MuiStaticDateTimePicker",
  "static"
);

export type { DateOrTimeView };
