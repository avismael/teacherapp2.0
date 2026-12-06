# Document template editor
Goal: replace the new-template experience with a document editor while preserving saved block templates.
Delivery: local development; document and renderer delivered together. Tests: Compose PostgreSQL + Vitest.

## Specs
- S1: “crea un editor de plantillas de cero, que lusca como un editor te texto.”
- S2: “pueda tener un editor de texto real donde solo tenga que elegir los campos de los datos que necesito que se muestre para darle su orden.”
- S3: “donde tenga las caracteristicas y diferentes herrameintas de formato.”
- The reference shows a document sheet with an editing toolbar. Use the existing template permissions, report data scope and PDF infrastructure; preserve previous templates. PDF and the web preview are the layout outputs; spreadsheet, CSV and Markdown remain data-oriented.

## Tasks
- [x] T1 · S1–S3 · inline · Rich-text editing, insertable data, persistence and preview/PDF · verified

## Log
- L1: “quiero mejorar el editor de plantillas, pueda tener un editor de texto real donde solo tenga que elegir los campos de los datos que necesito que se muestre para darle su orden. el que tiene es confuso al usar. crea un editor de plantillas de cero, que lusca como un editor te texto. donde tenga las caracteristicas y diferentes herrameintas de formato. te paso un poco la idea en laimagen [Image 1]”
- L2: Existing report template JSON normalization and the legacy block renderer must remain intact. New document shape is additive. Uncommitted work from prior increments must be preserved.
- L3: Added an additive `config.document` schema, server validation, resolved preview, PDF and Markdown projection, and a document editor with formatting and insertable fields. All templates, including legacy block ones, now open in the document editor through conversion; untouched legacy templates still render with their old layout.
- L4: Focused report suites passed 19/19 on PostgreSQL, document model 5/5, and TS/build passed. The full frontend run passed 122/122 after one intermittent diary test passed on rerun. A live LAN check saved a temporary template with formatting and an inserted field, previewed it, and generated PDF/Markdown in document order, then removed it.
- L5: Full backend suite passed 280/280 on PostgreSQL. Personal template creation is now restricted to teachers and Direction. Legacy block templates open in the new editor through conversion while untouched ones keep their old layout. Ruff, checks, migrations, TypeScript/build and documentation passed.

- L6: Added an always-available editor preview with sample data and a toggle, responsive table scrolling, and configuration modal WYSIWYG preview. Final frontend suite 121/121, TypeScript/build and docs pass.
- L7: Commit `96d7734` (`feat(reportes)`) holds T1 together with the academic notes PDF and the Direction-configured total of periods. Final suite re-run before committing: 280 backend tests on PostgreSQL and 122 frontend tests, TypeScript/build, Ruff and documentation pass. No push.
