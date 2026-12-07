import { useState } from "react";
import { Box, IconButton } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type { DatePickerProps, DateValidationError } from "../engine/types";
import { validateDate } from "../engine/validation";
import {
  resolveDefaultOpenTo,
  resolveDefaultPickerFormat,
  resolveToolbarDateFormat,
} from "../engine/viewsFormat";
import { DateCalendar } from "./DateCalendar";
import { PickerShell, type PickerDisplayMode } from "./PickerShell";
import { renderCustomFieldSlot } from "./renderFieldSlot";
import { SegmentedField } from "./SegmentedField";

function createDatePicker(
  themeName: string,
  displayMode: PickerDisplayMode
) {
  return function DatePickerImpl<TDate = any>(
    inProps: DatePickerProps<TDate>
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
      defaultValue = null,
      onChange,
      onAccept,
      onError,
      format: propFormat,
      closeOnSelect = displayMode !== "mobile" && displayMode !== "static",
      disableOpenPicker = false,
      desktopModeMediaQuery,
      displayStaticWrapperAs = "mobile",
      open: controlledOpen,
      defaultOpen,
      onOpen,
      onClose,
      views = ["year", "day"],
      openTo: propOpenTo,
      view,
      onViewChange,
      onMonthChange,
      onYearChange,
      minDate,
      maxDate,
      disablePast,
      disableFuture,
      shouldDisableDate,
      shouldDisableMonth,
      shouldDisableYear,
      showDaysOutsideCurrentMonth,
      displayWeekNumber,
      fixedWeekNumber,
      yearsOrder,
      monthsPerRow,
      yearsPerRow,
      orientation,
      slots,
      slotProps,
      disabled = false,
      readOnly = false,
    } = props;

    const format = resolveDefaultPickerFormat("date", views, false, propFormat);
    const openTo = resolveDefaultOpenTo(views, propOpenTo);

    const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
      defaultValue
    );
    const value =
      controlledValue !== undefined ? controlledValue : uncontrolledValue;
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : openState;
    const [draftValue, setDraftValue] = useState<TDate | null>(value);

    const err = validateDate(adapter, value, props);

    const commit = (next: TDate | null, accept = false) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      const nextErr: DateValidationError = validateDate(adapter, next, props);
      if (nextErr !== err) onError?.(nextErr, next);
      onChange?.(next, { validationError: nextErr });
      if (accept) onAccept?.(next);
    };

    const OpenIcon = slots?.openPickerIcon ?? CalendarTodayIcon;
    const toolbarFormat = resolveToolbarDateFormat(views);
    const toolbarVal =
      draftValue && adapter.isValid(draftValue)
        ? adapter.format(draftValue, toolbarFormat)
        : "";

    return (
      <PickerShell<TDate | null>
        mode={displayMode}
        desktopModeMediaQuery={desktopModeMediaQuery}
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
          setDraftValue(null);
          commit(null);
        }}
        onSetToday={() => {
          const today = adapter.date();
          setDraftValue(today);
          commit(today, true);
        }}
        toolbarTitle={localeText.datePickerToolbarTitle}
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
        {({ isMobile }) => (
          <DateCalendar
            value={isMobile ? draftValue : value}
            onChange={(picked, selectionState) => {
              setDraftValue(picked);
              if (!isMobile) {
                const shouldClose =
                  closeOnSelect && selectionState !== "partial";
                commit(picked, shouldClose);
                if (shouldClose) {
                  if (controlledOpen === undefined) setOpenState(false);
                  onClose?.();
                }
              }
            }}
            views={views}
            openTo={openTo}
            view={view}
            onViewChange={onViewChange}
            onMonthChange={onMonthChange}
            onYearChange={onYearChange}
            minDate={minDate}
            maxDate={maxDate}
            disablePast={disablePast}
            disableFuture={disableFuture}
            shouldDisableDate={shouldDisableDate}
            shouldDisableMonth={shouldDisableMonth}
            shouldDisableYear={shouldDisableYear}
            showDaysOutsideCurrentMonth={showDaysOutsideCurrentMonth}
            displayWeekNumber={displayWeekNumber}
            fixedWeekNumber={fixedWeekNumber}
            yearsOrder={yearsOrder}
            monthsPerRow={monthsPerRow}
            yearsPerRow={yearsPerRow}
            disabled={disabled}
            readOnly={readOnly}
            adapter={props.adapter}
            dateAdapter={props.dateAdapter}
            locale={props.locale}
            timezone={props.timezone}
            classes={props.classes}
            slots={slots}
            slotProps={slotProps}
          />
        )}
      </PickerShell>
    );
  };
}

export const DatePicker = createDatePicker("MuiDatePicker", "responsive");
export const DesktopDatePicker = createDatePicker(
  "MuiDesktopDatePicker",
  "desktop"
);
export const MobileDatePicker = createDatePicker(
  "MuiMobileDatePicker",
  "mobile"
);
export const StaticDatePicker = createDatePicker(
  "MuiStaticDatePicker",
  "static"
);
