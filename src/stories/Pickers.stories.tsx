import { useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/fr";
import type { Meta, StoryObj } from "@storybook/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Box, Button, Dialog, Stack, TextField, Typography } from "@mui/material";
import { AdapterDayjs } from "../adapters/AdapterDayjs";
import {
  DateCalendar,
  DateField,
  DatePicker,
  DateRangeCalendar,
  DateRangePicker,
  DateTimeField,
  DateTimePicker,
  DesktopDatePicker,
  DesktopDateTimePicker,
  DesktopTimePicker,
  DigitalClock,
  LocalizationProvider,
  MobileDatePicker,
  MobileDateTimePicker,
  MobileTimePicker,
  MultiInputDateRangeField,
  MultiSectionDigitalClock,
  SingleInputDateRangeField,
  StaticDatePicker,
  StaticDateRangePicker,
  StaticTimePicker,
  TimeClock,
  TimeField,
  TimePicker,
  extractValidationProps,
  pickersClasses,
  usePickerContext,
  type DateRange,
} from "../index";

const meta: Meta<typeof DatePicker> = {
  title: "Components/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Responsive Date & Time Pickers built for React & MUI with zero runtime dependencies, native Intl localization, and Day.js (default), Luxon, date-fns, and Moment adapter support.",
      },
    },
  },
  argTypes: {
    adapter: {
      control: "select",
      options: ["dayjs", "luxon", "date-fns", "moment", "native"],
      description: "Date adapter name or custom adapter instance. Defaults to 'dayjs'.",
      table: { category: "Adapter & Locale", defaultValue: { summary: '"dayjs"' } },
    },
    locale: {
      control: "text",
      description: "BCP 47 locale tag (e.g. 'en-US', 'fr-FR', 'de-DE', 'ja-JP').",
      table: { category: "Adapter & Locale", defaultValue: { summary: '"en-US"' } },
    },
    format: {
      control: "text",
      description: "Display and input token format (e.g. 'MM/DD/YYYY', 'YYYY-MM-DD').",
      table: { category: "Format", defaultValue: { summary: '"MM/DD/YYYY"' } },
    },
    label: {
      control: "text",
      table: { category: "Field" },
    },
    clearable: {
      control: "boolean",
      table: { category: "Field", defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      table: { category: "Field", defaultValue: { summary: "false" } },
    },
    readOnly: {
      control: "boolean",
      table: { category: "Field", defaultValue: { summary: "false" } },
    },
    disablePast: {
      control: "boolean",
      table: { category: "Validation", defaultValue: { summary: "false" } },
    },
    disableFuture: {
      control: "boolean",
      table: { category: "Validation", defaultValue: { summary: "false" } },
    },
    showDaysOutsideCurrentMonth: {
      control: "boolean",
      table: { category: "Calendar", defaultValue: { summary: "false" } },
    },
    displayWeekNumber: {
      control: "boolean",
      table: { category: "Calendar", defaultValue: { summary: "false" } },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

export const BasicDatePicker: Story = {
  args: {
    label: "Basic date picker",
    adapter: "dayjs",
    clearable: true,
    defaultValue: dayjs("2026-12-06"),
  },
};

export const DatePickerVariants: Story = {
  render: () => (
    <Stack spacing={2.5} maxWidth={360}>
      <DesktopDatePicker label="Desktop DatePicker" defaultValue={dayjs("2026-12-06")} />
      <MobileDatePicker label="Mobile DatePicker" defaultValue={dayjs("2026-12-06")} />
      <StaticDatePicker
        defaultValue={dayjs("2026-12-06")}
        slotProps={{
          shortcuts: {
            items: [
              { label: "Today", getValue: () => dayjs() },
              { label: "Next Week", getValue: () => dayjs().add(7, "day") },
            ],
          },
        }}
      />
    </Stack>
  ),
};

export const FieldComponents: Story = {
  render: () => (
    <Stack spacing={2} maxWidth={480}>
      <DateField label="DateField (Segmented)" defaultValue={dayjs("2026-12-06")} clearable />
      <TimeField label="TimeField (12h)" ampm defaultValue={dayjs("2026-12-06T14:30:00")} />
      <DateTimeField label="DateTimeField" defaultValue={dayjs("2026-12-06T14:30:00")} />
      <SingleInputDateRangeField
        label="SingleInputDateRangeField"
        defaultValue={[dayjs("2026-12-06"), dayjs("2026-12-14")]}
      />
      <MultiInputDateRangeField
        label="Trip"
        defaultValue={[dayjs("2026-12-06"), dayjs("2026-12-14")]}
      />
    </Stack>
  ),
};

export const TimeAndClockPickers: Story = {
  render: () => (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TimePicker label="Responsive TimePicker" defaultValue={dayjs("2026-12-06T09:30:00")} />
        <DesktopTimePicker label="Desktop TimePicker" defaultValue={dayjs("2026-12-06T15:45:00")} />
        <DateTimePicker label="DateTimePicker" defaultValue={dayjs("2026-12-06T10:15:00")} />
      </Stack>
      <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems="flex-start">
        <Box>
          <Typography variant="caption" color="text.secondary" gutterBottom display="block">
            TimeClock (Analog Dial)
          </Typography>
          <TimeClock defaultValue={dayjs("2026-12-06T10:20:00")} />
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary" gutterBottom display="block">
            DigitalClock
          </Typography>
          <DigitalClock defaultValue={dayjs("2026-12-06T10:30:00")} />
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary" gutterBottom display="block">
            MultiSectionDigitalClock
          </Typography>
          <MultiSectionDigitalClock defaultValue={dayjs("2026-12-06T10:30:00")} />
        </Box>
        <StaticTimePicker defaultValue={dayjs("2026-12-06T14:00:00")} />
      </Stack>
    </Stack>
  ),
};

export const StandaloneCalendars: Story = {
  render: () => (
    <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems="flex-start">
      <DateCalendar
        defaultValue={dayjs("2026-12-06")}
        showDaysOutsideCurrentMonth
        displayWeekNumber
      />
      <DateRangeCalendar
        defaultValue={[dayjs("2026-12-04"), dayjs("2026-12-12")]}
      />
    </Stack>
  ),
};

export const DateRangePickers: Story = {
  render: () => (
    <Stack spacing={2.5} maxWidth={560}>
      <DateRangePicker
        label="Hotel Stay"
        defaultValue={[dayjs("2026-12-06"), dayjs("2026-12-11")]}
        clearable
      />
      <DateRangePicker
        label="Single Input Range"
        fieldType="single-input"
        defaultValue={[dayjs("2026-12-06"), dayjs("2026-12-11")]}
      />
    </Stack>
  ),
};

export const AdapterAndLocalizationDemo: Story = {
  render: () => (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2} flexWrap="wrap">
      <LocalizationProvider adapter="dayjs" locale="fr-FR">
        <DatePicker label="French (Day.js default)" defaultValue={dayjs("2026-12-06")} />
      </LocalizationProvider>
      <LocalizationProvider adapter="luxon" locale="de-DE">
        <DatePicker label="German (Luxon)" defaultValue={new Date(2026, 11, 6)} />
      </LocalizationProvider>
      <DatePicker
        adapter="date-fns"
        locale="ja-JP"
        label="Japanese (date-fns)"
        defaultValue={new Date(2026, 11, 6)}
      />
    </Stack>
  ),
};

export const ThemeAndSlotsCustomization: Story = {
  render: () => {
    const filledSmallTheme = createTheme({
      palette: {
        primary: { main: "#7c3aed" },
      },
      components: {
        MuiTextField: {
          defaultProps: {
            variant: "filled",
            size: "small",
          },
        },
        MuiDatePicker: {
          defaultProps: {
            clearable: true,
          },
        },
      },
    });

    return (
      <ThemeProvider theme={filledSmallTheme}>
        <Stack spacing={2} maxWidth={380}>
          <DatePicker label="Inherits Filled + Small from Theme" />
          <DatePicker
            label="Custom slotProps.textField override"
            slots={{
              textField: (p: any) => <TextField {...p} />,
            }}
            slotProps={{
              textField: {
                variant: "outlined",
                helperText: "Overridden per-instance via slotProps.textField",
              },
            }}
          />
        </Stack>
      </ThemeProvider>
    );
  },
};

export const ClassesCustomization: Story = {
  render: () => (
    <Box
      sx={{
        "& .brand-picker .MuiOutlinedInput-root": {
          borderRadius: 3,
        },
        [`& .${pickersClasses.toolbar}`]: {
          bgcolor: "secondary.main",
        },
        [`& .${pickersClasses.daySelected}`]: {
          boxShadow: 2,
        },
      }}
    >
      <Stack spacing={2.5} maxWidth={360}>
        <DatePicker
          label="Custom MU-NI classes prop"
          defaultValue={new Date(2026, 11, 6)}
          classes={{
            root: "brand-picker",
            field: "brand-field",
            openPickerButton: "brand-open-btn",
          }}
        />
        <StaticDatePicker
          defaultValue={new Date(2026, 11, 6)}
          classes={{
            layout: "brand-static-layout",
            toolbar: "brand-static-toolbar",
            day: "brand-static-day",
          }}
        />
      </Stack>
    </Box>
  ),
};

function StoryPickerTextField({ text, ...props }: any) {
  const picker = usePickerContext();
  const validationOnly = extractValidationProps(props);
  const clean = Object.fromEntries(
    Object.entries(props).filter(([k]) => !(k in validationOnly))
  );
  return (
    <TextField
      {...clean}
      ref={picker.rootRef}
      value={text}
      disabled={picker.disabled}
      onClick={() => !picker.disabled && !picker.readOnly && picker.setOpen(true)}
      slotProps={{ input: { readOnly: true } }}
    />
  );
}

export const CustomFieldSlotAndMobilePickers: Story = {
  render: () => {
    const [val, setVal] = useState<dayjs.Dayjs | null>(dayjs("2026-06-15"));
    return (
      <Stack spacing={2.5} maxWidth={380}>
        <MobileDatePicker
          label="Custom slots.field + usePickerContext()"
          value={val}
          onChange={setVal}
          minDate={dayjs("2026-06-01")}
          slots={{ field: StoryPickerTextField }}
          slotProps={{
            field: { text: val ? val.format("DD MMM YYYY") : "Select date" },
          }}
        />
        <MobileDatePicker label="Default Mobile DatePicker (Read-only)" defaultValue={dayjs("2026-06-15")} />
        <MobileTimePicker label="Default Mobile TimePicker (Read-only)" defaultValue={dayjs("2026-06-15T10:30:00")} />
        <MobileDateTimePicker
          label="Mobile DateTime (minDateTime)"
          defaultValue={dayjs("2026-06-15T14:30:00")}
          minDateTime={dayjs("2026-06-15T12:00:00")}
        />
      </Stack>
    );
  },
};

export const DateTimeBoundsAndStaticWrappers: Story = {
  render: () => {
    const [range, setRange] = useState<DateRange<dayjs.Dayjs>>([
      dayjs("2026-06-10"),
      dayjs("2026-06-15"),
    ]);
    const [pos, setPos] = useState<"start" | "end">("start");
    return (
      <Stack spacing={3}>
        <DesktopDateTimePicker
          label="DateTime with minDateTime & maxDateTime"
          defaultValue={dayjs("2026-06-15T15:00:00")}
          minDateTime={dayjs("2026-06-15T14:30:00")}
          maxDateTime={dayjs("2026-06-18T17:00:00")}
        />
        <Typography variant="body2" color="text.secondary">
          StaticDateRangePicker (desktop wrapper, controlled rangePosition=&quot;{pos}&quot;, 30-day cap on end):
        </Typography>
        <Box sx={{ border: 1, borderColor: "divider", borderRadius: 2, display: "inline-block" }}>
          <StaticDateRangePicker
            displayStaticWrapperAs="desktop"
            value={range}
            onChange={setRange}
            rangePosition={pos}
            onRangePositionChange={setPos}
            shouldDisableDate={(day, position) =>
              position === "end" &&
              Boolean(range[0]) &&
              day.diff(range[0], "day") >= 30
            }
          />
        </Box>
        <Typography variant="body2" color="text.secondary">
          StaticDateRangePicker (mobile wrapper — 1 calendar + toolbar + Cancel/OK):
        </Typography>
        <StaticDateRangePicker displayStaticWrapperAs="mobile" value={range} onChange={setRange} />
      </Stack>
    );
  },
};

export const ViewsDefaultsAndLocalizedCalendar: Story = {
  render: () => {
    const [month, setMonth] = useState("2026-06");
    return (
      <Stack spacing={3}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <DatePicker
            label="Month & Year (MMMM YYYY)"
            views={["year", "month"]}
            openTo="year"
            defaultValue={dayjs("2026-06-01")}
          />
          <StaticDatePicker
            views={["year", "month"]}
            openTo="month"
            defaultValue={dayjs("2026-06-01")}
          />
        </Stack>
        <Typography variant="body2" color="text.secondary">
          French locale calendar (Monday week start + onMonthChange active month: {month}):
        </Typography>
        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
          <DateCalendar
            aria-label="Calendrier de réservation"
            referenceDate={dayjs("2026-06-15")}
            minDate={dayjs("2026-06-01")}
            maxDate={dayjs("2026-07-31")}
            onMonthChange={(m) => setMonth(m.format("YYYY-MM"))}
          />
        </LocalizationProvider>
      </Stack>
    );
  },
};

export const AccessibleDayGridAndKeyboardNavigation: Story = {
  render: () => {
    const [date, setDate] = useState(dayjs("2026-06-15"));
    const [range, setRange] = useState<[ReturnType<typeof dayjs> | null, ReturnType<typeof dayjs> | null]>([
      dayjs("2026-06-10"),
      dayjs("2026-06-18"),
    ]);
    return (
      <Stack spacing={3}>
        <Typography variant="body2" color="text.secondary">
          Full WAI-ARIA day grid (role="grid", columnheader .MU-NI-weekDayLabel, gridcell) with roving tabIndex, Arrow/Home/End/PageUp/PageDown/Enter keyboard navigation:
        </Typography>
        <DateCalendar
          value={date}
          onChange={(v) => v && setDate(v)}
          shouldDisableDate={(d) => d.date() === 16}
          sx={{
            "& .MU-NI-weekDayLabel": {
              fontWeight: 700,
              color: "primary.main",
            },
          }}
        />
        <DateRangeCalendar value={range} onChange={setRange} />
      </Stack>
    );
  },
};

export const AccessibleTimeClockAndViewsToolbar: Story = {
  render: () => {
    const [time, setTime] = useState(dayjs("2026-06-15T10:30"));
    const [ymDate, setYmDate] = useState(dayjs("2026-06-01"));
    return (
      <Stack direction={{ xs: "column", md: "row" }} spacing={4} alignItems="flex-start">
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            TimeClock listbox dial (keyboard Arrow/Home/End/PageUp/PageDown/Enter + touch):
          </Typography>
          <TimeClock value={time} onChange={(v) => v && setTime(v)} ampm />
        </Stack>
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            StaticDatePicker views=["year", "month"] (MMMM YYYY toolbar + bounded header toggle):
          </Typography>
          <StaticDatePicker
            views={["year", "month"]}
            openTo="month"
            value={ymDate}
            onChange={(v) => v && setYmDate(v)}
          />
        </Stack>
      </Stack>
    );
  },
};

export const HostThemeButtonDefaultsIsolation: Story = {
  render: () => {
    const [val, setVal] = useState<ReturnType<typeof dayjs> | null>(
      dayjs("2026-06-15T10:30")
    );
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
    return (
      <ThemeProvider theme={hostileTheme}>
        <Stack spacing={3} alignItems="flex-start">
          <Typography variant="body2" color="text.secondary">
            Theme sets MuiButton.defaultProps = contained/primary and MuiIconButton.defaultProps = primary. Internal picker chrome stays isolated:
          </Typography>
          <Stack direction={{ xs: "column", md: "row" }} spacing={4} alignItems="flex-start">
            <StaticDatePicker
              displayStaticWrapperAs="mobile"
              value={val}
              onChange={setVal}
              slotProps={{
                actionBar: { actions: ["clear", "today", "cancel", "accept"] },
              }}
            />
            <TimeClock value={val} onChange={setVal} ampm={false} />
          </Stack>
        </Stack>
      </ThemeProvider>
    );
  },
};

export const TwoCalendarRangeHoverPreview: Story = {
  render: () => {
    const [range, setRange] = useState<[ReturnType<typeof dayjs> | null, ReturnType<typeof dayjs> | null]>([
      dayjs("2026-11-01"),
      dayjs("2026-11-30"),
    ]);
    return (
      <Stack spacing={2} alignItems="flex-start">
        <Typography variant="body2" color="text.secondary">
          Two-calendar DateRangeCalendar with committed range fill preserved under dashed hover preview (Nov 1–30 selected; hover any day or move outside the grid to clear preview):
        </Typography>
        <DateRangeCalendar
          calendars={2}
          value={range}
          onChange={setRange}
        />
      </Stack>
    );
  },
};

export const DarkModeStaticRangeInsideDialog: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [range, setRange] = useState<[ReturnType<typeof dayjs> | null, ReturnType<typeof dayjs> | null]>([
      dayjs("2026-06-10"),
      dayjs("2026-06-20"),
    ]);
    const darkTheme = createTheme({ palette: { mode: "dark" } });
    return (
      <ThemeProvider theme={darkTheme}>
        <Box sx={{ p: 2, bgcolor: "background.default", color: "text.primary", borderRadius: 1 }}>
          <Button variant="outlined" onClick={() => setOpen(true)}>
            Open Dark Mode Range Dialog
          </Button>
          <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md">
            <StaticDateRangePicker
              displayStaticWrapperAs="mobile"
              value={range}
              onChange={setRange}
              slots={{ actionBar: null }}
              sx={{ bgcolor: "transparent" }}
            />
          </Dialog>
        </Box>
      </ThemeProvider>
    );
  },
};
