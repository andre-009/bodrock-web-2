# Bodrock 2.0 — Controlled Engineering Roadmap

## Gate 0A: BDL 2.0 governance

- Establish and review the [master specification](MASTER_SPECIFICATION.md) and [requirements traceability](REQUIREMENTS_TRACEABILITY_MATRIX.md).
- Carry approved brand assets, app behavior and canonical token definitions into later scoped phases.
- Apply the [component admission process](BODROCK-UI-COMPONENT-REGISTRY.md) and [QA plan](QA_PLAN.md) to every implementation gate below. Submit the completed [visual checklist](BODROCK-VISUAL-QA-CHECKLIST.md) before requesting phase approval.

## Gate 0: Foundation
- [ ] Create **new private** GitHub repository `andre-009/bodrock-web-2`.
- [x] Define app architecture, BDL 1.0 and Codex instruction contract.
- [x] Prepare Next.js baseline scaffolding and governance scripts.
- [ ] With authenticated, network-capable Codex: install dependencies and commit generated `package-lock.json`.
- [ ] Confirm `npm run check` green in local/CI environment.
- [ ] Turn on repository protection, MFA and security controls where available.
- [ ] Record project plan and deployment constraints in repository.

## Gate 1: Design system implementation
- [ ] Implement documented token-based primitives with accessible Storybook/equivalent preview and component tests.
- [ ] Lock core UI patterns (navigation, surfaces, buttons, forms, motion, section grid).
- [ ] Capture the six-width, two-theme baseline, then verify keyboard, touch, state coverage, reduced motion and performance before page work.

## Gate 2: Marketing application
- [ ] Compose pages from BDL 2.0-governed modules with a clear primary focus, original editorial treatment, genuine proof and an effective path to the next action.
- [ ] Typed case studies, services, studio, insights, contact and project brief.
- [ ] Core Web Vitals and SEO audits with real content and test devices.

## Gate 3: Optional client platform
- [ ] Written product requirements, auth model, permission matrix and data retention.
- [ ] Choose backend/platform only after requirements and commercial assessment.
- [ ] Build authorization, activity audit, tests, security controls and observability. Use real metrics and functioning actions with a clear information hierarchy.

## Gate 4: Launch
- [ ] Separate hosting selection and cost approval.
- [ ] Complete implementation and release QA evidence, then rehearse rollback.
- [ ] Verified DNS/mail, backups, SSL and site migration strategy.
- [ ] Explicit production authorization.
