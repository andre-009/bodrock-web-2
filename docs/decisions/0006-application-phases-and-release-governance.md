# ADR 0006 — Approved application architecture and phased release governance

**Status:** Accepted. This decision records the supplied Bodrock 2.0 architecture, homepage and Workspace references and the explicit Phase 1 start.

## Decision

- Build the public site, Workspace, AI Lab and Store in the Next.js App Router using React, strict TypeScript, Tailwind CSS and BDL 2.0. The new homepage and Workspace concepts are canonical for their respective phases.
- Retain GitHub Actions and use Playwright for browser validation. Sentry belongs to the approved observability architecture and will be configured with scrubbed telemetry in the appropriate phase.
- Place business logic, permission checks and integration calls behind application services. Use Supabase PostgreSQL, Auth and Storage with deny-by-default access policies for Workspace. Use n8n for orchestration and OpenAI for approved AI features. Use verified Stripe and Paystack webhooks for payment state.
- The release decision will require server-verified payment clearance, recorded acceptance and an authorized actor. Make provider events idempotent, keep audit evidence and apply changes transactionally. Release governance applies to handover and releases under Bodrock control.
- The current static maintenance site stays on GlobalHosting247. Choose compatible full-stack hosting separately based on cost, runtime support and an approved launch plan.
- Keep the established Bodrock blue and turquoise values. The tighter hero and section type roles in the main token sheet apply the supplied homepage hierarchy.

## Consequences

Phase 1 implements the public experience and a plainly labelled Workspace concept. Workspace, financial rules, live AI, hosting changes and production releases belong to their respective approval gates.
