## Summary
What changed, and which architecture/design requirement does it implement?

## Architecture and design consistency
- [ ] Affected requirement IDs from `docs/REQUIREMENTS_TRACEABILITY_MATRIX.md` are listed.
- [ ] I read `AGENTS.md`, relevant ADRs and `docs/DESIGN_SYSTEM.md`.
- [ ] All UI uses BDL 2.0-governed tokens and patterns; no hard-coded colors, arbitrary breakpoints or duplicate components.
- [ ] Any change to locked design or technology decisions has its own ADR and owner approval.
- [ ] Any external UI component has an adoption record.

## Safety and validation
- [ ] No secrets, credentials, production data or restricted logs.
- [ ] No hosting, DNS, email, live database or production changes.
- [ ] `npm run check` passes; implementation changes include the completed visual QA checklist and evidence for the affected UI.
- [ ] Rollback/upgrade risks are described.
