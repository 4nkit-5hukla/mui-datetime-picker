# Domain Glossary

Canonical domain terminology for `mui-datetime-picker`.

- **Adapter**: A translator at the temporal seam converting between native `Date` / `Intl` representations and a caller's chosen date library (`dayjs`, `luxon`, `date-fns`, `moment`, or `native`).
- **Temporal Value**: A single point-in-time value represented in the active **Adapter**'s type, or `null` when empty.
- **Range Value**: An ordered pair `[start, end]` of **Temporal Values** representing a closed interval.
- **Field**: A segmented keyboard-editable input (`DateField`, `TimeField`, `DateTimeField`, or `*RangeField`) composed of discrete editable **Sections**.
- **Section**: An atomic token within a **Field** (`year`, `month`, `day`, `hours`, `minutes`, `seconds`, `meridiem`) that can be focused, stepped, or typed independently.
- **View**: An interactive visual surface (`year`, `month`, `day`, `hours`, `minutes`, `seconds`, `meridiem`) rendered inside a **Calendar** or **Clock**.
- **Calendar**: A month/year/day selection surface (`DateCalendar`, `DateRangeCalendar`).
- **Clock**: An analog dial (`TimeClock`) or scrollable list (`DigitalClock`, `MultiSectionDigitalClock`) time selection surface.
- **Picker**: A composite control pairing a **Field** (or **Range** field) with a **Calendar** and/or **Clock** view inside a Desktop popover, Mobile dialog, or Static inline container.
- **Validation**: Constraint checks (`minDate`, `maxDate`, `disablePast`, `disableFuture`, `shouldDisableDate`, `shouldDisableTime`, `invalidDate`, `invalidRange`) yielding a deterministic error code.
- **Localization Provider**: The ambient React context supplying the active **Adapter**, BCP 47 `locale`, IANA `timezone`, and localized UI labels (`localeText`).
- **Slot**: A replaceable presentation sub-element (`textField`, `field`, `layout`, `toolbar`, `actionBar`, `shortcuts`, `day`, icons) customized via `slots`, `slotProps`, or MUI theme `defaultProps`.
