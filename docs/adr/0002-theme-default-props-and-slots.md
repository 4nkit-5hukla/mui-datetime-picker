# ADR-0002: Theme Default Props Inheritance & Slot Customization

## Status
Accepted

## Context
MUI applications configure input variants (`outlined`, `filled`, `standard`), sizes (`small`, `medium`), and picker defaults globally via `createTheme({ components: { MuiTextField, MuiDatePicker, ... } })`.

## Decision
Resolve every component's props through MUI's `useThemeProps` for its component name (`MuiDatePicker`, `MuiDateField`, `MuiTimeClock`, etc.) while forwarding `TextField` rendering directly to `@mui/material/TextField` so `theme.components.MuiTextField.defaultProps` and `slotProps.textField` compose naturally.

## Consequences
- Any theme-level `MuiTextField.defaultProps` (`variant`, `size`, `fullWidth`, etc.) or `MuiDatePicker.defaultProps` applies automatically across all fields and pickers.
- Callers can override any visual layer via `slots`, `slotProps`, `sx`, or theme overrides.
