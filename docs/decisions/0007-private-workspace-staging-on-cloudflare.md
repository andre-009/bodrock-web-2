# ADR 0007 — Private Workspace staging on Cloudflare

**Status:** Approved for staging. Account commissioning and hosted verification are required.

Run the existing Next.js application through OpenNext on Cloudflare Workers and put Cloudflare Access across the entire staging Worker. OpenNext preserves the native Next.js build and App Router rather than replacing core framework behavior. Validate its runtime before commissioning. Use the stable account `workers.dev` origin and keep version and preview URLs disabled. Restrict Access to the owner's two approved email addresses. Independently require Cloudflare's authenticated identity at the Worker entry point, including for assets.

Use the isolated staging branch and GitHub release checks. Keep Supabase environment settings server-side, dedicate the database to staging after owner confirmation, and retain Workspace role authorization and private Storage. Work within the free tiers if commissioning verifies they fit. This decision does not modify the approved production architecture or domain.
