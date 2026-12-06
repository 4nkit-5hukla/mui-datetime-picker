import dayjs from "dayjs";
import type { Meta, StoryObj } from "@storybook/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { Box, Stack, TextField, Typography } from "@mui/material";
import {
  DateCalendar,
  DateField,
  DatePicker,
  DateRangeCalendar,
  DateRangePicker,
  DateTimeField,
  DateTimePicker,
  DesktopDatePicker,
  DesktopTimePicker,
  DigitalClock,
  LocalizationProvider,
  MobileDatePicker,
  MultiInputDateRangeField,
  MultiSectionDigitalClock,
  SingleInputDateRangeField,
  StaticDatePicker,
  StaticTimePicker,
  TimeClock,
  TimeField,
  TimePicker,
  pickersClasses,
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
