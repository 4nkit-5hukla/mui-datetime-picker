# ADR-0001: Zero-Dependency Native Intl Engine with Adapter Seam

## Status
Accepted

## Context
Date picker libraries typically require bundling a specific date library (e.g. `dayjs`, `luxon`, `date-fns`, or `moment`) as a hard dependency, or fail at build time when an unused adapter's peer dependency is absent.

## Decision
Implement all calendar math, token formatting/parsing, segmented section editing, and localized labeling (`Intl.DateTimeFormat`) inside a zero-dependency **Native Intl Engine** (`src/engine/`), and place an **Adapter** seam (`PickerAdapter`) on top supporting `"dayjs"` (default), `"luxon"`, `"date-fns"`, `"moment"`, `"native"`, duck-typed auto-reconstruction from incoming values, and optional subpath adapters (`mui-datetime-picker/Adapter*`).

## Consequences
- Zero runtime dependencies in `package.json`; bundlers never fail on missing optional date libraries.
- Callers get Day.js defaults out of the box via the `adapter` prop and can switch adapters per provider or per component.
