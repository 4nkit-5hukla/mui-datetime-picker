import { useState } from "react";
import { Box, IconButton } from "@mui/material";
import { useThemeProps } from "@mui/material/styles";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { usePickerAdapter } from "../context/LocalizationProvider";
import { joinPickerClasses, pickersClasses } from "../engine/classes";
import type { TimePickerProps, TimeValidationError } from "../engine/types";
import { validateTime } from "../engine/validation";
import { MultiSectionDigitalClock } from "./DigitalClock";
import { PickerShell, type PickerDisplayMode } from "./PickerShell";
import { SegmentedField } from "./SegmentedField";
import { TimeClock } from "./TimeClock";

function createTimePicker(
  themeName: string,
  displayMode: PickerDisplayMode
) {
  return function TimePickerImpl<TDate = any>(
    inProps: TimePickerProps<TDate>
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
      format = is12h ? "hh:mm A" : "HH:mm",
      disableOpenPicker = false,
      desktopModeMediaQuery,
      open: controlledOpen,
      defaultOpen,
      onOpen,
      onClose,
      views = ["hours", "minutes"],
      openTo = "hours",
      view,
      onViewChange,
      minTime,
      maxTime,
      disablePast,
      disableFuture,
      shouldDisableTime,
      minutesStep,
      timeSteps,
      orientation,
      slots,
      slotProps,
      disabled = false,
      readOnly = false,
    } = props;

    const [uncontrolledValue, setUncontrolledValue] = useState<TDate | null>(
      defaultValue
    );
    const value =
      controlledValue !== undefined ? controlledValue : uncontrolledValue;
    const [openState, setOpenState] = useState(defaultOpen ?? false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : openState;
    const [draftValue, setDraftValue] = useState<TDate | null>(value);

    const err = validateTime(adapter, value, props);

    const commit = (next: TDate | null, accept = false) => {
      if (controlledValue === undefined) setUncontrolledValue(next);
      const nextErr: TimeValidationError = validateTime(adapter, next, props);
      if (nextErr !== err) onError?.(nextErr, next);
      onChange?.(next, { validationError: nextErr });
      if (accept) onAccept?.(next);
    };

    const OpenIcon = slots?.openPickerIcon ?? AccessTimeIcon;
    const toolbarVal =
      draftValue && adapter.isValid(draftValue)
        ? adapter.format(draftValue, format)
        : "";

    const useDigitalDesktop = displayMode === "desktop";

    return (
      <PickerShell<TDate | null>
        mode={displayMode}
        desktopModeMediaQuery={desktopModeMediaQuery}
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
          const now = adapter.date();
          setDraftValue(now);
          commit(now, true);
        }}
        defaultActions={
          displayMode === "desktop" ? ["accept"] : ["cancel", "accept"]
        }
        toolbarTitle={localeText.timePickerToolbarTitle}
        toolbarValue={toolbarVal}
        orientation={orientation}
        className={props.className}
        classes={props.classes}
        slots={slots}
        slotProps={slotProps}
        localeText={localeText}
        onShortcutSelect={(shortcutVal) => {
          setDraftValue(shortcutVal);
          commit(shortcutVal, true);
        }}
        renderField={({ anchorRef, openPicker }) => (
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
              onChange={(next) => commit(next)}
              endAdornment={
                !disableOpenPicker ? (
                  <IconButton
                    size="small"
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
        )}
      >
        {useDigitalDesktop ? (
          <MultiSectionDigitalClock
            value={value}
            onChange={(next) => {
              setDraftValue(next);
              commit(next);
            }}
            views={views}
            ampm={is12h}
            timeSteps={timeSteps}
            minTime={minTime}
            maxTime={maxTime}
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
        ) : (
          <TimeClock
            value={displayMode === "mobile" ? draftValue : value}
            onChange={(next) => {
              setDraftValue(next);
              if (displayMode !== "mobile") commit(next);
            }}
            views={views}
            openTo={openTo}
            view={view}
            onViewChange={onViewChange}
            ampm={is12h}
            minutesStep={minutesStep}
            minTime={minTime}
            maxTime={maxTime}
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
      </PickerShell>
    );
  };
}

export const TimePicker = createTimePicker("MuiTimePicker", "responsive");
export const DesktopTimePicker = createTimePicker(
  "MuiDesktopTimePicker",
  "desktop"
);
export const MobileTimePicker = createTimePicker(
  "MuiMobileTimePicker",
  "mobile"
);
export const StaticTimePicker = createTimePicker(
  "MuiStaticTimePicker",
  "static"
);
