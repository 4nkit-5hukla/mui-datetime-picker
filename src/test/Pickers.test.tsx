import dayjs from "dayjs";
import "dayjs/locale/fr";
import "dayjs/locale/zh-cn";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { TextField } from "@mui/material";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdapterDayjs } from "../adapters/AdapterDayjs";
import {
  DateCalendar,
  DateField,
  DatePicker,
  DateRangeCalendar,
  DateRangePicker,
  DateTimePicker,
  DesktopDatePicker,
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
    fireEvent.click(screen.getByRole("gridcell", { name: "20" }));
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
    fireEvent.click(screen.getByRole("gridcell", { name: "18" }));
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
    fireEvent.click(screen.getByRole("gridcell", { name: "18" }));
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
    fireEvent.click(screen.getByRole("gridcell", { name: "22" }));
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
    fireEvent.click(screen.getByRole("gridcell", { name: "12" }));
    expect(onChange.mock.calls[0][0][0].format("YYYY-MM-DD")).toBe("2026-06-12");
    expect(onChange.mock.calls[0][0][1].format("YYYY-MM-DD")).toBe("2026-06-15");
    expect(onPosChange).toHaveBeenLastCalledWith("end");

    // Picking at "end" with a day BEFORE start (June 5 < June 12) resets to [June 5, null] and keeps position="end"
    fireEvent.click(screen.getByRole("gridcell", { name: "5" }));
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
    expect(screen.getByRole("gridcell", { name: "20" })).not.toBeDisabled();
    // Click June 5 to advance position -> "end"
    fireEvent.click(screen.getByRole("gridcell", { name: "5" }));
    // At position "end", June 20 (>= 5 + 10) becomes disabled
    expect(screen.getByRole("gridcell", { name: "20" })).toBeDisabled();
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

  it("renders ARIA grid roles, columnheaders with MU-NI-weekDayLabel, and gridcell states on DateCalendar and DateRangeCalendar (#32)", () => {
    const { container } = render(
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateCalendar
          defaultValue={dayjs("2026-06-15")}
          shouldDisableDate={(d) => d.date() === 16}
        />
      </LocalizationProvider>
    );

    const grid = screen.getByRole("grid");
    const labelledBy = grid.getAttribute("aria-labelledby");
    expect(labelledBy).toBeTruthy();
    expect(document.getElementById(labelledBy!)?.textContent).toContain("June 2026");

    const columnHeaders = within(grid).getAllByRole("columnheader");
    expect(columnHeaders).toHaveLength(7);
    expect(columnHeaders[0]).toHaveClass("MU-NI-weekDayLabel");
    expect(columnHeaders[0]).toHaveAttribute("aria-label", "Sunday");
    expect(columnHeaders[1]).toHaveAttribute("aria-label", "Monday");

    expect(container.querySelectorAll('.MuiDayCalendar-monthContainer [role="row"]').length).toBeGreaterThanOrEqual(4);

    const selectedCell = screen.getByRole("gridcell", { name: "15" });
    expect(selectedCell).toHaveAttribute("aria-selected", "true");

    const disabledCell = screen.getByRole("gridcell", { name: "16" });
    expect(disabledCell).toBeDisabled();
    expect(disabledCell).toHaveAttribute("aria-disabled", "true");

    render(
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateRangeCalendar
          calendars={2}
          defaultValue={[dayjs("2026-06-10"), dayjs("2026-06-14")]}
        />
      </LocalizationProvider>
    );

    const grids = screen.getAllByRole("grid");
    expect(grids.length).toBe(3); // 1 from DateCalendar + 2 from DateRangeCalendar
    const juneRangeLabel = document.getElementById(grids[1].getAttribute("aria-labelledby")!);
    const julyRangeLabel = document.getElementById(grids[2].getAttribute("aria-labelledby")!);
    expect(juneRangeLabel?.textContent).toContain("June 2026");
    expect(julyRangeLabel?.textContent).toContain("July 2026");
  });

  it("supports roving tabIndex and keyboard navigation in DateCalendar, MonthCalendar, and YearCalendar (#33)", () => {
    const onChange = vi.fn();
    const onMonthChange = vi.fn();
    const rDay = render(
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DateCalendar
          defaultValue={dayjs("2026-06-15")}
          shouldDisableDate={(d) => d.month() === 5 && d.date() === 16}
          onChange={onChange}
          onMonthChange={onMonthChange}
        />
      </LocalizationProvider>
    );

    const day14 = screen.getByRole("gridcell", { name: "14" });
    const day15 = screen.getByRole("gridcell", { name: "15" });
    expect(day15).toHaveAttribute("tabindex", "0");
    expect(day14).toHaveAttribute("tabindex", "-1");

    day15.focus();
    // ArrowRight skips disabled June 16 and focuses June 17
    fireEvent.keyDown(day15, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "17" }));

    // ArrowLeft skips disabled June 16 back to June 15
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "15" }));

    // ArrowDown moves +1 week to June 22; ArrowUp moves back to June 15
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "22" }));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "15" }));

    // Home -> Sunday June 14; End -> Saturday June 20; Enter selects June 20
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "14" }));
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "20" }));
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-06-20");

    // PageDown -> July 2026 + fires onMonthChange; PageUp -> June 2026
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(onMonthChange).toHaveBeenCalledWith(expect.anything());
    expect(onMonthChange.mock.calls[0][0].format("YYYY-MM")).toBe("2026-07");
    expect(screen.getByText("July 2026")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "20" }));

    fireEvent.keyDown(document.activeElement!, { key: "PageUp" });
    expect(onMonthChange.mock.calls[1][0].format("YYYY-MM")).toBe("2026-06");
    expect(screen.getByText("June 2026")).toBeInTheDocument();
    rDay.unmount();

    // MonthCalendar & YearCalendar keyboard navigation
    const onMonthSelect = vi.fn();
    const rMonth = render(
      <DateCalendar
        views={["year", "month"]}
        openTo="month"
        defaultValue={dayjs("2026-06-15")}
        onChange={onMonthSelect}
      />
    );
    const junBtn = screen.getByRole("button", { name: /^Jun$/i });
    expect(junBtn).toHaveAttribute("tabindex", "0");
    junBtn.focus();
    fireEvent.keyDown(junBtn, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^Jul$/i }));
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(onMonthSelect.mock.calls[0][0].format("YYYY-MM")).toBe("2026-07");
    rMonth.unmount();

    const onYearSelect = vi.fn();
    render(
      <DateCalendar
        views={["year"]}
        openTo="year"
        defaultValue={dayjs("2026-06-15")}
        onChange={onYearSelect}
      />
    );
    const yr2026 = screen.getByRole("button", { name: "2026" });
    expect(yr2026).toHaveAttribute("tabindex", "0");
    yr2026.focus();
    fireEvent.keyDown(yr2026, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "2029" }));
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    expect(onYearSelect.mock.calls[0][0].format("YYYY")).toBe("2029");
  });

  it("supports listbox ARIA options, keyboard navigation, and touch scrubbing on TimeClock (#34)", () => {
    const onChange = vi.fn();
    render(
      <TimeClock
        defaultValue={dayjs("2026-06-15T10:30")}
        minutesStep={5}
        minTime={dayjs("2026-06-15T09:00")}
        maxTime={dayjs("2026-06-15T11:30")}
        onChange={onChange}
      />
    );

    const listbox = screen.getByRole("listbox");
    expect(listbox).toHaveAttribute("tabindex", "0");

    const opt10 = screen.getByRole("option", { name: "10 hours" });
    const opt8 = screen.getByRole("option", { name: "8 hours" });
    expect(opt10).toHaveAttribute("aria-selected", "true");
    expect(listbox).toHaveAttribute("aria-activedescendant", opt10.id);
    expect(opt8).toHaveAttribute("aria-disabled", "true");

    // ArrowUp steps hour from 10 -> 11
    fireEvent.keyDown(listbox, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls.at(-1)?.[0].format("HH:mm")).toBe("11:30");
    expect(screen.getByRole("option", { name: "11 hours" })).toHaveAttribute("aria-selected", "true");

    // Enter commits hour and advances to minutes view
    fireEvent.keyDown(listbox, { key: "Enter" });
    const min30 = screen.getByRole("option", { name: "30 minutes" });
    expect(min30).toHaveAttribute("aria-selected", "true");

    // PageDown decreases minutes by 5 -> 25 minutes
    fireEvent.keyDown(listbox, { key: "PageDown" });
    expect(onChange.mock.calls.at(-1)?.[0].format("HH:mm")).toBe("11:25");

    // Touch scrub picks angle on clock face (3 o'clock = 15 minutes)
    vi.spyOn(listbox, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 220,
      height: 220,
      right: 220,
      bottom: 220,
      x: 0,
      y: 0,
      toJSON: () => {},
    });
    fireEvent.touchStart(listbox, { touches: [{ clientX: 200, clientY: 110 }] });
    fireEvent.touchMove(listbox, { touches: [{ clientX: 200, clientY: 110 }] });
    fireEvent.touchEnd(listbox, { changedTouches: [{ clientX: 200, clientY: 110 }] });
    expect(onChange.mock.calls.at(-1)?.[0].format("HH:mm")).toBe("11:15");
  });

  it("keeps DateCalendar header view toggle within allowed views (#35)", () => {
    const { container } = render(
      <DateCalendar
        views={["year", "month"]}
        openTo="month"
        defaultValue={dayjs("2026-06-15")}
      />
    );

    const header = container.querySelector(".MU-NI-calendarHeader") as HTMLElement;
    expect(screen.getByRole("button", { name: /^Jun$/i })).toBeInTheDocument();
    expect(screen.queryByRole("gridcell")).not.toBeInTheDocument();

    // Header click toggles month -> year
    fireEvent.click(within(header).getByRole("button", { name: /June 2026/i }));
    expect(screen.getByRole("button", { name: "2026" })).toBeInTheDocument();

    // Header click toggles year -> month (never opens day view)
    fireEvent.click(within(header).getByRole("button", { name: /2026/i }));
    expect(screen.getByRole("button", { name: /^Jun$/i })).toBeInTheDocument();
    expect(screen.queryByRole("gridcell")).not.toBeInTheDocument();
  });

  it("derives StaticDatePicker toolbar format from views (#36)", () => {
    const val = dayjs("2026-06-15");

    const rYear = render(<StaticDatePicker views={["year"]} defaultValue={val} />);
    expect(rYear.container.querySelector(".MU-NI-toolbarTitle")?.textContent).toBe("2026");
    rYear.unmount();

    const rMonth = render(<StaticDatePicker views={["month"]} defaultValue={val} />);
    expect(rMonth.container.querySelector(".MU-NI-toolbarTitle")?.textContent).toBe("June");
    rMonth.unmount();

    const rYearMonth = render(
      <StaticDatePicker views={["year", "month"]} openTo="month" defaultValue={val} />
    );
    expect(rYearMonth.container.querySelector(".MU-NI-toolbarTitle")?.textContent).toBe(
      "June 2026"
    );
    rYearMonth.unmount();

    const rMonthDay = render(<StaticDatePicker views={["month", "day"]} defaultValue={val} />);
    expect(rMonthDay.container.querySelector(".MU-NI-toolbarTitle")?.textContent).toBe(
      "June 15"
    );
  });

  it("isolates internal Buttons and IconButtons from host theme MuiButton/MuiIconButton defaultProps (#37)", () => {
    const hostileTheme = createTheme({
      components: {
        MuiButton: {
          defaultProps: {
            variant: "contained",
            color: "primary",
            disableElevation: true,
          },
        },
        MuiIconButton: {
          defaultProps: {
            color: "primary",
          },
        },
      },
    });

    // 1. MobileDateTimePicker (clock view) + action bar (clear/today/cancel/accept)
    const rPicker = render(
      <ThemeProvider theme={hostileTheme}>
        <MobileDateTimePicker
          open
          ampm={false}
          defaultValue={dayjs("2026-06-15T10:30")}
          slotProps={{
            actionBar: { actions: ["clear", "today", "cancel", "accept"] },
          }}
        />
      </ThemeProvider>
    );

    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("tab", { name: "Time view" }));

    const clockButtons = dialog.querySelectorAll(".MuiButton-root");
    expect(clockButtons.length).toBeGreaterThanOrEqual(6); // hours, minutes, clear, today, cancel, ok
    clockButtons.forEach((btn) => {
      expect(btn).not.toHaveClass("MuiButton-contained");
      expect(btn).toHaveClass("MuiButton-text");
    });

    // Active time segment (hours = "10") has text colour distinct from its background
    const hourSegmentBtn = within(dialog).getByRole("button", { name: "10" });
    const segmentStyle = getComputedStyle(hourSegmentBtn);
    expect(segmentStyle.color).not.toBe(segmentStyle.backgroundColor);

    dialog.querySelectorAll(".MuiIconButton-root").forEach((iconBtn) => {
      expect(iconBtn).not.toHaveClass("MuiIconButton-colorPrimary");
    });
    rPicker.unmount();

    // 2. DateCalendar (day view header button + prev/next month IconButtons)
    const rCal = render(
      <ThemeProvider theme={hostileTheme}>
        <DateCalendar defaultValue={dayjs("2026-06-15")} />
      </ThemeProvider>
    );
    const calButtons = rCal.container.querySelectorAll(".MuiButton-root");
    expect(calButtons.length).toBe(1);
    expect(calButtons[0]).not.toHaveClass("MuiButton-contained");
    expect(calButtons[0]).toHaveClass("MuiButton-text");

    const calIconBtns = rCal.container.querySelectorAll(".MuiIconButton-root");
    expect(calIconBtns.length).toBe(2);
    calIconBtns.forEach((iconBtn) => {
      expect(iconBtn).not.toHaveClass("MuiIconButton-colorPrimary");
    });
  });

  it("preserves committed range fill during hover preview, clears on leave/blur, and shades across two calendars (#38)", () => {
    const rSingle = render(
      <DateRangeCalendar
        calendars={1}
        defaultValue={[dayjs("2026-11-01"), dayjs("2026-11-30")]}
        classes={{
          dayInRange: "custom-in-range",
          dayPreview: "custom-day-preview",
        }}
        slotProps={{
          day: { "data-custom-day": "yes" } as any,
        }}
      />
    );

    // Hover Nov 24 while [Nov 1, Nov 30] is committed (activePosition = "start")
    const day24 = screen.getByRole("gridcell", { name: "24" });
    fireEvent.mouseEnter(day24);

    // Every day 1..30 keeps in-range fill & custom class, and 1 / 30 keep selected start/end classes
    for (let d = 1; d <= 30; d++) {
      const cell = screen.getByRole("gridcell", { name: String(d) });
      expect(cell).toHaveClass("MU-NI-dayInRange");
      expect(cell).toHaveClass("custom-in-range");
      expect(cell).toHaveAttribute("data-custom-day", "yes");
      expect(cell.parentElement).toHaveClass("MuiDateRangePickerDay-rangeIntervalDayHighlight");

      if (d < 24) {
        expect(cell).not.toHaveClass("MU-NI-dayPreview");
      } else {
        expect(cell).toHaveClass("MU-NI-dayPreview");
        expect(cell).toHaveClass("custom-day-preview");
      }
    }

    const nov1 = screen.getByRole("gridcell", { name: "1" });
    const nov30 = screen.getByRole("gridcell", { name: "30" });
    expect(nov1).toHaveClass("MU-NI-daySelected");
    expect(nov1).toHaveClass("MU-NI-dayRangeStart");
    expect(nov30).toHaveClass("MU-NI-daySelected");
    expect(nov30).toHaveClass("MU-NI-dayRangeEnd");
    expect(day24).toHaveClass("MU-NI-dayPreviewStart");
    expect(nov30).toHaveClass("MU-NI-dayPreviewEnd");

    // Mouse leave clears preview while preserving committed range fill
    fireEvent.mouseLeave(screen.getByRole("grid"));
    expect(rSingle.container.querySelectorAll(".MU-NI-dayPreview")).toHaveLength(0);
    expect(screen.getByRole("gridcell", { name: "10" })).toHaveClass("MU-NI-dayInRange");

    // Hover again, then blur clears preview
    fireEvent.mouseEnter(screen.getByRole("gridcell", { name: "24" }));
    expect(rSingle.container.querySelectorAll(".MU-NI-dayPreview")).toHaveLength(7);
    fireEvent.blur(rSingle.container.querySelector(".MU-NI-rangeCalendar")!);
    expect(rSingle.container.querySelectorAll(".MU-NI-dayPreview")).toHaveLength(0);
    rSingle.unmount();

    // Two-calendar range spanning Nov 20 - Dec 10 shades symmetrically in both months
    render(
      <DateRangeCalendar
        calendars={2}
        defaultValue={[dayjs("2026-11-20"), dayjs("2026-12-10")]}
      />
    );
    const grids = screen.getAllByRole("grid");
    expect(grids).toHaveLength(2);

    expect(within(grids[0]).getByRole("gridcell", { name: "19" })).not.toHaveClass("MU-NI-dayInRange");
    expect(within(grids[0]).getByRole("gridcell", { name: "20" })).toHaveClass("MU-NI-dayRangeStart");
    for (let d = 20; d <= 30; d++) {
      expect(within(grids[0]).getByRole("gridcell", { name: String(d) })).toHaveClass("MU-NI-dayInRange");
    }

    for (let d = 1; d <= 10; d++) {
      expect(within(grids[1]).getByRole("gridcell", { name: String(d) })).toHaveClass("MU-NI-dayInRange");
    }
    expect(within(grids[1]).getByRole("gridcell", { name: "10" })).toHaveClass("MU-NI-dayRangeEnd");
    expect(within(grids[1]).getByRole("gridcell", { name: "11" })).not.toHaveClass("MU-NI-dayInRange");
  });

  it("keeps PickersLayout transparent in dialogs/popovers, applies background.paper on static wrapper, and omits Divider without action bar (#39)", () => {
    const darkTheme = createTheme({ palette: { mode: "dark" } });

    // 1. DesktopDatePicker popper layout is transparent and has no divider when action bar is empty
    const rDesktop = render(
      <ThemeProvider theme={darkTheme}>
        <DesktopDatePicker open defaultValue={dayjs("2026-06-15")} />
      </ThemeProvider>
    );
    const desktopLayout = document.body.querySelector(".MuiPopover-root .MU-NI-layout") as HTMLElement;
    expect(desktopLayout).not.toBeNull();
    expect(getComputedStyle(desktopLayout).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(document.body.querySelectorAll(".MuiPopover-root .MuiDivider-root")).toHaveLength(0);
    rDesktop.unmount();

    // 2. MobileDatePicker dialog layout is transparent even in dark mode
    const rMobile = render(
      <ThemeProvider theme={darkTheme}>
        <MobileDatePicker open defaultValue={dayjs("2026-06-15")} />
      </ThemeProvider>
    );
    const mobileDialog = screen.getByRole("dialog");
    const mobileLayout = mobileDialog.querySelector(".MU-NI-layout") as HTMLElement;
    expect(mobileLayout).not.toBeNull();
    expect(getComputedStyle(mobileLayout).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(mobileDialog.querySelectorAll(".MuiDivider-root").length).toBeGreaterThanOrEqual(1);
    rMobile.unmount();

    // 3. StaticDateRangePicker static wrapper has dark palette.background.paper & staticWrapper classes, and slots.actionBar: null renders no hr/MuiDivider below calendars
    const rStatic = render(
      <ThemeProvider theme={darkTheme}>
        <StaticDateRangePicker
          calendars={1}
          displayStaticWrapperAs="mobile"
          defaultValue={[dayjs("2026-06-10"), dayjs("2026-06-15")]}
          slots={{ actionBar: null }}
        />
      </ThemeProvider>
    );
    const staticRoot = rStatic.container.querySelector(".MuiPickerStaticWrapper-root") as HTMLElement;
    expect(staticRoot).not.toBeNull();
    expect(staticRoot).toHaveClass("MU-NI-staticWrapper");
    expect(getComputedStyle(staticRoot).backgroundColor).toBe("rgb(18, 18, 18)");
    const staticLayout = rStatic.container.querySelector(".MU-NI-layout") as HTMLElement;
    expect(getComputedStyle(staticLayout).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(rStatic.container.querySelectorAll("hr, .MuiDivider-root")).toHaveLength(0);
  });
});
