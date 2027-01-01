# Bodrock 2.0 implementation roadmap

## Phase 1 — Foundation and public homepage

- Reconcile the application in PR #7 with the BDL 2.0 governance in PR #8.
- Implement the approved desktop and mobile homepage, original symbol, two themes, reusable patterns, glass artwork, Workflow Lab, portfolio, Workspace introduction, enquiry and footer.
- Preserve the working service, work and brief routes, and the existing guard on hosted checkout configuration.
- Verify the production build, approved browser matrix, accessibility, interactions, performance and visual QA. Obtain design acceptance before starting Phase 2.

## Phase 2 — Workspace foundation

After Phase 1 acceptance, implement Supabase PostgreSQL migrations, Auth and private Storage. Define administrator and client roles, scoped Row Level Security and server-side permission checks. Build Workspace navigation and the dashboard for projects, clients, agreements, invoices, milestones, approvals, notifications and audit logs. Read every metric from authorized records and handle empty and restricted views. The supplied Workspace concept governs visual structure and hierarchy.

## Phase 3 — Revenue and release governance

Implement invoice generation and milestone-based schedules, Stripe and Paystack verification, client acceptance, timeline, reminders and change requests. Make agreement, deposit, milestones, acceptance, final payment clearance and authorized release auditable. The release action must check verified payment and acceptance server-side. This governs release of Bodrock-controlled deliverables. Active client-owned websites remain under client control.

## Subsequent phases

Add AI Lab integrations using OpenAI and n8n, automated lead qualification, AI Concierge, service marketplace, digital products, subscriptions, analytics, security hardening and launch readiness. Keep privileged operations server-side. Require explicit production authorization and separate hosting, commercial, rollback and operational readiness checks.

The maintenance site remains a separate GlobalHosting247 deployment. GitHub Pages serves the independent legacy demo.
