import dayjs from "dayjs";
import "dayjs/locale/fr";
import "dayjs/locale/zh-cn";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { TextField } from "@mui/material";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdapterDayjs } from "../adapters/AdapterDayjs";
import {
  DateCalendar,
  DateField,
  DatePicker,
  DateRangeCalendar,
  DateRangePicker,
  DateTimePicker,
  DesktopDateTimePicker,
  DigitalClock,
  LocalizationProvider,
  MobileDatePicker,
  MobileDateTimePicker,
  MobileTimePicker,
  MultiSectionDigitalClock,
  StaticDatePicker,
  StaticDateRangePicker,
  TimeClock,
  TimeField,
  TimePicker,
  extractValidationProps,
  getPickersUtilityClass,
  pickersClasses,
  usePickerContext,
} from "../index";
import { usePickerContext as usePickerContextSubpath } from "../hooks";
import { extractValidationProps as extractValidationSubpath } from "../validation";

describe("mui-datetime-picker components", () => {
  it("renders DateField with Dayjs default adapter and supports ArrowUp stepping", () => {
    const onChange = vi.fn();
    render(
      <DateField
        label="Start Date"
        defaultValue={dayjs("2026-06-15")}
        onChange={onChange}
      />
    );

    const input = screen.getByLabelText("Start Date") as HTMLInputElement;
    expect(input.value).toBe("06/15/2026");

    input.setSelectionRange(0, 0);
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0][0];
    expect(dayjs.isDayjs(updated)).toBe(true);
    expect(updated.format("YYYY-MM-DD")).toBe("2026-07-15");
  });

  it("renders TimeField and switches meridiem on P key", () => {
    const onChange = vi.fn();
    render(
      <TimeField
        label="Alarm"
        ampm
        defaultValue={dayjs("2026-06-15T09:15:00")}
        onChange={onChange}
      />
    );
    const input = screen.getByLabelText("Alarm") as HTMLInputElement;
    expect(input.value).toBe("09:15 AM");
    input.setSelectionRange(6, 8);
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "p" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].format("HH:mm")).toBe("21:15");
  });

  it("inherits theme MuiTextField defaultProps and component-specific defaultProps", () => {
    const theme = createTheme({
      components: {
        MuiTextField: {
          defaultProps: {
            variant: "filled",
            size: "small",
          },
        },
        MuiDatePicker: {
          defaultProps: {
            label: "Themed Date",
          },
        },
      },
    });

    const { container } = render(
      <ThemeProvider theme={theme}>
        <DatePicker />
      </ThemeProvider>
    );

    expect(screen.getByLabelText("Themed Date")).toBeInTheDocument();
    expect(container.querySelector(".MuiFilledInput-root")).not.toBeNull();
    expect(container.querySelector(".MuiInputBase-sizeSmall")).not.toBeNull();
  });

  it("allows full customization via slots.textField and slotProps.textField", () => {
    render(
      <DatePicker
        label="Custom Field"
        slots={{
          textField: (props: any) => (
            <TextField {...props} data-testid="custom-tf" />
          ),
        }}
        slotProps={{
          textField: {
            helperText: "Pick any weekday",
          },
        }}
      />
    );

    expect(screen.getByTestId("custom-tf")).toBeInTheDocument();
    expect(screen.getByText("Pick any weekday")).toBeInTheDocument();
  });

  it("opens DatePicker calendar popover and selects a day", () => {
    const onChange = vi.fn();
    render(
      <LocalizationProvider adapter="dayjs">
        <DatePicker
          label="Appointment"
          defaultValue={dayjs("2026-06-10")}
          onChange={onChange}
        />
      </LocalizationProvider>
    );

    fireEvent.click(screen.getByLabelText("Choose date"));
    fireEvent.click(screen.getByRole("button", { name: "20" }));
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-06-20");
  });

  it("renders StaticDatePicker, DateCalendar, TimeClock, DigitalClock, MultiSectionDigitalClock, DateTimePicker, TimePicker, and DateRangePicker", () => {
    render(
      <div>
        <StaticDatePicker defaultValue={dayjs("2026-06-10")} />
        <DateCalendar defaultValue={dayjs("2026-06-10")} />
        <TimeClock defaultValue={dayjs("2026-06-10T10:30:00")} />
        <DigitalClock defaultValue={dayjs("2026-06-10T10:30:00")} />
        <MultiSectionDigitalClock defaultValue={dayjs("2026-06-10T10:30:00")} />
        <TimePicker label="Time" />
        <DateTimePicker label="Date & Time" />
        <DateRangePicker label="Trip" />
      </div>
    );

    expect(screen.getByLabelText("Time")).toBeInTheDocument();
    expect(screen.getByLabelText("Date & Time")).toBeInTheDocument();
    expect(screen.getByLabelText("Trip (Start)")).toBeInTheDocument();
    expect(screen.getByLabelText("Trip (End)")).toBeInTheDocument();
  });

  it("works directly with per-component adapter prop without LocalizationProvider", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        adapter="luxon"
        locale="fr-FR"
        label="Direct Adapter"
        defaultValue={new Date(2026, 5, 10)}
        onChange={onChange}
      />
    );
    expect(screen.getByLabelText("Direct Adapter")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Choose date"));
    fireEvent.click(screen.getByRole("button", { name: "18" }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("applies MU-NI utility classes, custom classes overrides, and renders in dark theme", () => {
    const darkTheme = createTheme({ palette: { mode: "dark" } });
    const { container } = render(
      <ThemeProvider theme={darkTheme}>
        <div>
          <DatePicker
            label="Styled Picker"
            classes={{
              root: "custom-picker-root",
              field: "custom-picker-field",
              openPickerButton: "custom-open-btn",
            }}
          />
          <StaticDatePicker
            defaultValue={dayjs("2026-06-15")}
            slotProps={{ toolbar: { hidden: true } }}
            classes={{
              layout: "custom-layout",
              calendar: "custom-calendar",
              day: "custom-day",
            }}
          />
          <TimeClock
            defaultValue={dayjs("2026-06-15T09:30:00")}
            classes={{ clock: "custom-clock" }}
          />
        </div>
      </ThemeProvider>
    );

    expect(getPickersUtilityClass("root")).toBe("MU-NI-root");
    expect(pickersClasses.calendar).toBe("MU-NI-calendar");
    expect(container.querySelector(".MU-NI-root.custom-picker-root")).not.toBeNull();
    expect(container.querySelector(".MU-NI-field.custom-picker-field")).not.toBeNull();
    expect(container.querySelector(".MU-NI-openPickerButton.custom-open-btn")).not.toBeNull();
    expect(container.querySelector(".MU-NI-layout.custom-layout")).not.toBeNull();
    expect(container.querySelector(".MU-NI-toolbar")).toBeNull();
    expect(container.querySelector(".MU-NI-calendar.custom-calendar")).not.toBeNull();
    expect(container.querySelector(".MU-NI-day.custom-day")).not.toBeNull();
    expect(container.querySelector(".MU-NI-clock.custom-clock")).not.toBeNull();
  });

  it("renders slots.field with usePickerContext() and extractValidationProps() without leaking validation props", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onChange = vi.fn();

    function CustomPickerTextField({ text, ...props }: any) {
      const picker = usePickerContext();
      const valProps = extractValidationProps(props);
      const cleanProps = Object.fromEntries(
        Object.entries(props).filter(([k]) => !(k in valProps))
      );
      return (
        <TextField
          {...cleanProps}
          ref={picker.rootRef}
          value={text}
          disabled={picker.disabled}
          onClick={() => !picker.disabled && !picker.readOnly && picker.setOpen(true)}
          slotProps={{ input: { readOnly: true } }}
        />
      );
    }

    render(
      <MobileDatePicker
        label="Custom Mobile Slot"
        minDate={dayjs("2026-06-05")}
        disablePast={false}
        defaultValue={dayjs("2026-06-10")}
        onChange={onChange}
        slots={{ field: CustomPickerTextField }}
        slotProps={{
          field: { text: "10 Jun 2026" },
        }}
      />
    );

    expect(usePickerContextSubpath).toBe(usePickerContext);
    expect(extractValidationSubpath).toBe(extractValidationProps);

    const input = screen.getByLabelText("Custom Mobile Slot") as HTMLInputElement;
    expect(input.value).toBe("10 Jun 2026");
    expect(input.readOnly).toBe(true);

    // Clicking opens the dialog; day click waits until OK/accept
    fireEvent.click(input);
    fireEvent.click(screen.getByRole("button", { name: "18" }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-06-18");
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("renders Mobile* pickers read-only without open button, opens on click or Enter/Space, and commits only on OK", () => {
    const onDateChange = vi.fn();
    const onTimeChange = vi.fn();
    const onDtChange = vi.fn();

    render(
      <div>
        <MobileDatePicker
          label="Mobile Date"
          defaultValue={dayjs("2026-06-10")}
          onChange={onDateChange}
        />
        <MobileTimePicker
          label="Mobile Time"
          defaultValue={dayjs("2026-06-10T09:15:00")}
          onChange={onTimeChange}
        />
        <MobileDateTimePicker
          label="Mobile DateTime"
          defaultValue={dayjs("2026-06-10T09:15:00")}
          onChange={onDtChange}
        />
      </div>
    );

    // No open-picker icon button on mobile variants
    expect(screen.queryByLabelText("Choose date")).toBeNull();
    expect(screen.queryByLabelText("Choose time")).toBeNull();

    const dateInput = screen.getByLabelText("Mobile Date") as HTMLInputElement;
    expect(dateInput.readOnly).toBe(true);

    // Segment typing does nothing on mobile read-only field
    fireEvent.focus(dateInput);
    fireEvent.keyDown(dateInput, { key: "ArrowUp" });
    expect(onDateChange).not.toHaveBeenCalled();

    // Pressing Enter opens dialog; picking day does not emit onChange until OK
    fireEvent.keyDown(dateInput, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "22" }));
    expect(onDateChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(onDateChange).toHaveBeenCalledTimes(1);
    expect(onDateChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-06-22");

    // Pressing Space on MobileTimePicker opens dialog
    const timeInput = screen.getByLabelText("Mobile Time") as HTMLInputElement;
    expect(timeInput.readOnly).toBe(true);
    fireEvent.keyDown(timeInput, { key: " " });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("enforces minDateTime / maxDateTime on calendar days and clock slots in DateTimePicker", () => {
    const onChange = vi.fn();
    render(
      <DesktopDateTimePicker
        label="Bounded DateTime"
        value={dayjs("2026-06-10T15:00:00")}
        minDateTime={dayjs("2026-06-10T14:30:00")}
        maxDateTime={dayjs("2026-06-12T16:00:00")}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByLabelText("Choose date"));
    const dayBtns = Array.from(document.querySelectorAll("button.MU-NI-day"));
    const findDay = (label: string) =>
      dayBtns.find((b) => b.textContent === label) as HTMLButtonElement;

    // June 9 is disabled, June 10 & 11 enabled, June 13 is disabled
    expect(findDay("9")).toBeDisabled();
    expect(findDay("10")).not.toBeDisabled();
    expect(findDay("13")).toBeDisabled();

    // Hours before 14 on June 10 are disabled in MultiSectionDigitalClock
    const hoursList = screen.getByLabelText("Hours");
    const h01 = Array.from(hoursList.querySelectorAll('[role="button"]')).find(
      (el) => el.textContent === "01"
    );
    expect(h01).toHaveAttribute("aria-disabled", "true");
  });

  it("supports displayStaticWrapperAs='desktop' | 'mobile' without Paper wrapper", () => {
    const { container, rerender } = render(
      <StaticDateRangePicker
        displayStaticWrapperAs="mobile"
        defaultValue={[dayjs("2026-06-10"), dayjs("2026-06-12")]}
      />
    );

    // Static pickers do not render Paper elevation=2
    expect(container.querySelector(".MuiPaper-elevation2")).toBeNull();
    // "mobile" static: 1 calendar, toolbar shown, Cancel & OK action buttons
    expect(container.querySelectorAll(".MU-NI-calendarHeader")).toHaveLength(1);
    expect(container.querySelector(".MU-NI-toolbar")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "OK" })).toBeInTheDocument();

    rerender(
      <StaticDateRangePicker
        displayStaticWrapperAs="desktop"
        defaultValue={[dayjs("2026-06-10"), dayjs("2026-06-12")]}
      />
    );

    // "desktop" static: 2 calendars, no toolbar, no action bar
    expect(container.querySelectorAll(".MU-NI-calendarHeader")).toHaveLength(2);
    expect(container.querySelector(".MU-NI-toolbar")).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
    expect(screen.queryByRole("button", { name: "OK" })).toBeNull();
  });

  it("implements MUI X rangePosition click semantics and 2-arg shouldDisableDate(day, position)", () => {
    const onChange = vi.fn();
    const onPosChange = vi.fn();

    const { rerender } = render(
      <DateRangeCalendar
        calendars={1}
        defaultValue={[dayjs("2026-06-10"), dayjs("2026-06-15")]}
        onChange={onChange}
        onRangePositionChange={onPosChange}
      />
    );

    // Initial position is "start"; picking June 12 (<= June 15) keeps end -> [June 12, June 15], position -> "end"
    fireEvent.click(screen.getByRole("button", { name: "12" }));
    expect(onChange.mock.calls[0][0][0].format("YYYY-MM-DD")).toBe("2026-06-12");
    expect(onChange.mock.calls[0][0][1].format("YYYY-MM-DD")).toBe("2026-06-15");
    expect(onPosChange).toHaveBeenLastCalledWith("end");

    // Picking at "end" with a day BEFORE start (June 5 < June 12) resets to [June 5, null] and keeps position="end"
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    expect(onChange.mock.calls[1][0][0].format("YYYY-MM-DD")).toBe("2026-06-05");
    expect(onChange.mock.calls[1][0][1]).toBeNull();
    expect(onPosChange).toHaveBeenLastCalledWith("end");

    // Test shouldDisableDate(day, position) re-evaluates as position flips
    rerender(
      <DateRangeCalendar
        key="two-arg-disable"
        calendars={1}
        value={[dayjs("2026-06-05"), null]}
        shouldDisableDate={(day, pos) =>
          pos === "end" && day.date() - 5 >= 10
        }
      />
    );
    // At position "start", June 20 is enabled
    expect(screen.getByRole("button", { name: "20" })).not.toBeDisabled();
    // Click June 5 to advance position -> "end"
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    // At position "end", June 20 (>= 5 + 10) becomes disabled
    expect(screen.getByRole("button", { name: "20" })).toBeDisabled();
  });

  it("supports DateCalendar onMonthChange, onYearChange, min/max arrow disabling, aria-label, and MuiDayCalendar-* classes", () => {
    const onMonthChange = vi.fn();
    const onYearChange = vi.fn();
    const { container, rerender } = render(
      <DateCalendar
        aria-label="Booking calendar"
        referenceDate={dayjs("2026-06-15")}
        minDate={dayjs("2026-06-01")}
        maxDate={dayjs("2026-07-31")}
        onMonthChange={onMonthChange}
        onYearChange={onYearChange}
      />
    );

    const root = screen.getByLabelText("Booking calendar");
    expect(root).toBeInTheDocument();
    expect(container.querySelector(".MuiDayCalendar-root")).not.toBeNull();
    expect(
      container.querySelector(".MuiDayCalendar-monthContainer")
    ).not.toBeNull();

    const prevBtn = screen.getByLabelText("Previous month");
    const nextBtn = screen.getByLabelText("Next month");
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    fireEvent.click(nextBtn);
    expect(onMonthChange).toHaveBeenCalledTimes(1);
    expect(onMonthChange.mock.calls[0][0].format("YYYY-MM")).toBe("2026-07");
    expect(screen.getByLabelText("Next month")).toBeDisabled();
    expect(screen.getByLabelText("Previous month")).not.toBeDisabled();

    // Switching to year view across a multi-year range and selecting 2027 fires onYearChange
    rerender(
      <DateCalendar
        key="multi-year"
        referenceDate={dayjs("2026-06-15")}
        maxDate={dayjs("2028-12-31")}
        onYearChange={onYearChange}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /2026/ }));
    fireEvent.click(screen.getByRole("button", { name: "2027" }));
    expect(onYearChange).toHaveBeenCalled();
  });

  it("derives views-based defaults and emits onChange when picking year in views=['year','month']", () => {
    const onChange = vi.fn();
    render(
      <DatePicker
        label="Billing Month"
        views={["year", "month"]}
        openTo="year"
        defaultValue={dayjs("2026-06-01")}
        onChange={onChange}
      />
    );

    const input = screen.getByLabelText("Billing Month") as HTMLInputElement;
    expect(input.value).toBe("June 2026");

    fireEvent.click(screen.getByLabelText("Choose date"));
    // Click year 2025 -> emits onChange AND advances to month view without closing popover
    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].format("YYYY")).toBe("2025");

    // Month view is now visible inside the still-open popover
    const augBtn = screen.getByRole("button", { name: /Aug/i });
    expect(augBtn).toBeInTheDocument();
    fireEvent.click(augBtn);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls[1][0].format("YYYY-MM")).toBe("2025-08");
  });

  it("respects dayjs global locale and adapterLocale weekStart on DateCalendar via AdapterDayjs", () => {
    const prev = dayjs.locale();
    try {
      dayjs.locale("fr");
      const { container } = render(
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateCalendar referenceDate={dayjs("2026-06-15")} />
        </LocalizationProvider>
      );

      // In French locale week starts on Monday ("L") and ends on Sunday ("D")
      const headerRow = container.querySelector(".MuiDayCalendar-root > div");
      expect(headerRow?.textContent?.startsWith("L")).toBe(true);
    } finally {
      dayjs.locale(prev);
    }
  });
});
