import dayjs from "dayjs";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { TextField } from "@mui/material";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DateCalendar,
  DateField,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  DigitalClock,
  LocalizationProvider,
  MultiSectionDigitalClock,
  StaticDatePicker,
  TimeClock,
  TimeField,
  TimePicker,
} from "../index";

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
});
