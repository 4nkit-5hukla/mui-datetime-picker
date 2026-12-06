# mui-datetime-picker

[![npm version](https://img.shields.io/npm/v/mui-datetime-picker.svg)](https://www.npmjs.com/package/mui-datetime-picker)
[![CI](https://github.com/4nkit-5hukla/mui-datetime-picker/actions/workflows/ci.yml/badge.svg)](https://github.com/4nkit-5hukla/mui-datetime-picker/actions/workflows/ci.yml)
[![Publish to npm](https://github.com/4nkit-5hukla/mui-datetime-picker/actions/workflows/publish-npm.yml/badge.svg)](https://github.com/4nkit-5hukla/mui-datetime-picker/actions/workflows/publish-npm.yml)
[![Storybook](https://img.shields.io/badge/Storybook-Live_Docs-ff4785.svg)](https://4nkit-5hukla.github.io/mui-datetime-picker/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-61dafb.svg)](https://react.dev/)
[![MUI](https://img.shields.io/badge/MUI-v5%20%7C%20v6%20%7C%20v7%20%7C%20v9-007fff.svg)](https://mui.com/)

📖 [**View Live Interactive Storybook Documentation**](https://4nkit-5hukla.github.io/mui-datetime-picker/)

---

A free, open-source, zero-runtime-dependency React & Material UI Date and Time Pickers library powered by a native `Intl` engine with built-in **Day.js** (default), **Luxon**, **date-fns**, **Moment**, and **Native Date** adapter support.

## Features

- **Zero Runtime Dependencies**: Pure TypeScript `Intl.DateTimeFormat` engine for formatting, parsing, calendar grids, week numbers, and timezones.
- **Universal `adapter` Prop**: Defaults to `"dayjs"`, and supports `"luxon"`, `"date-fns"`, `"moment"`, `"native"`, or custom adapters — both on `<LocalizationProvider adapter="..." />` and per component, plus subpath exports (`mui-datetime-picker/AdapterDayjs`, etc.).
- **Complete Picker Suite**: `DatePicker`, `TimePicker`, `DateTimePicker`, `DateRangePicker`, `TimeRangePicker`, `DateTimeRangePicker` (each with `Desktop*`, `Mobile*`, and `Static*` variants).
- **Segmented Keyboard Fields**: `DateField`, `TimeField`, `DateTimeField`, `SingleInput*RangeField`, `MultiInput*RangeField`.
- **Standalone Views**: `DateCalendar`, `MonthCalendar`, `YearCalendar`, `DateRangeCalendar`, `TimeClock` (interactive analog dial), `DigitalClock`, `MultiSectionDigitalClock`.
- **Theme Integration**: Automatically inherits `theme.components.MuiTextField.defaultProps` (`variant`, `size`, etc.) and component-level `MuiDatePicker` / `MuiDateField` defaults, with full `slots` and `slotProps` customization.

## Installation

```bash
npm install mui-datetime-picker
```

Ensure peer dependencies are installed:

```bash
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled react react-dom
```

## Quick Start

No `LocalizationProvider` wrapper is required — every component defaults to `adapter="dayjs"` out of the box:

```tsx
import { DatePicker } from "mui-datetime-picker";

export default function App() {
  return <DatePicker label="Select date" />;
}
```

Switch adapters directly per component with the `adapter` prop (or share settings globally with `LocalizationProvider` when needed):

```tsx
<DatePicker adapter="dayjs" label="Day.js (default)" />
<DatePicker adapter="luxon" locale="fr-FR" label="Luxon (French)" />
```

## Styling with `classes` & `MU-NI-*` Utility Classes

Every slot exposes deterministic `MU-NI-*` utility classes (`pickersClasses`, `getPickersUtilityClass`) and accepts custom overrides via the `classes` prop:

```tsx
import { DatePicker, pickersClasses } from "mui-datetime-picker";

<DatePicker
  label="Styled Picker"
  classes={{
    root: "my-picker-root",
    field: "my-picker-field",
    calendar: "my-picker-calendar",
    day: "my-picker-day",
  }}
/>;
```

All pickers, fields, calendars, and clocks automatically adapt to MUI Light and Dark themes (`createTheme({ palette: { mode: "dark" } })`).
