# Section roster order
Objective: save a director-managed order for each section and reuse it across roster consumers.
Branch: local feature work. Delivery: ask-on-risk; forecast ~500 authored lines. Runner: Compose dev (PostgreSQL, Vitest, TypeScript).

## Specs
- S1. “deja tambien la opcion que el direeccion pueda asignar el orden en que se veran los listados de los estudiantes por seccion. ya que en algunos casos esto puede variar puedes dejar esa libertad y tener abmas opciones  de manera automatica o  manual”
- S2. “este orden estara dentro de toda la app”
- Interpretation: the order applies to any traversal of one section’s students, including filtered rosters, attendance, grading and exports. Preserve standalone search, chronological event lists and aggregates. Default to surname and given name; offer automatic NIE and manual ordering. New enrollees follow the saved manual order. Use existing roster and CSV functionality without weakening its permissions.

## Tasks
- [x] T1 · S1–S2 · inline · Risk: items 2, 3, 4, 5 · functional and independent checks passed; commit `cd6d474`

## Log
- L1 (2026-12-04): “deja tambien la opcion que el direeccion pueda asignar el orden en que se veran los listados de los estudiantes por seccion. ya que en algunos casos esto puede variar puedes dejar esa libertad y tener abmas opciones  de manera automatica o  manual”
- L2 (2026-12-04): “este orden estara dentro de toda la app”
- L3: Existing section CSV work is uncommitted and must be preserved. The map identifies independent attendance, grade, and report queries; centralize order while preserving each query’s membership.
- L4: PostgreSQL tests observed RED for missing configuration endpoint (3 cases), then GREEN for automatic/manual order, permission and version checks, and an added cross-surface test (4/4). UI observed RED for the missing editor and GREEN for manual save and CSV preservation (2/2).
- L5: Applied additive migration `0018_section_roster_order` to the development stack; readiness returned `database: ok`. Frontend full suite 115/115, TypeScript and build passed; Graphify updated, 67 document links and whitespace checks passed. Full PostgreSQL suite running; independent verification and native review outcome pending.
- L6: Ruff and the full PostgreSQL suite passed (263/263). Independent verification launched; no commit or push.
- L7: Independent verification identified four blockers: stale section catalog saves could clobber order, Django admin exposed order fields, explicit enrollment ordering was overridden, and scoped grade/rubric lists did not use the saved order. Added regressions (all observed RED), narrowed section catalog writes, excluded protected fields from admin, preserved valid explicit API ordering, and ordered the two remaining scoped lists. PostgreSQL focus 8/8, Ruff, docs and graph update passed. Scoped independent recheck and complete regression suite launched.
- L8: Independent recheck resolved all four blockers. The final PostgreSQL suite passed 267/267; frontend remains 115/115 (no frontend changes in the correction). Native preflight stopped with `immutable_review_transport_unsupported`; review mode was not changed. No commit or push; retain the earlier CSV increment separately when preparing commits.
- L9: Commit `cd6d474` (`feat(admin)`) holds T1 together with the section CSV import. Final suite re-run before committing: 280 backend tests on PostgreSQL and 122 frontend tests, TypeScript/build, Ruff and documentation pass. No push.
