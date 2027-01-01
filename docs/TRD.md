# Bodrock 2.0 technical requirements

The existing [architecture baseline](ARCHITECTURE.md) governs runtime decisions. The [BDL 2.0 design system](DESIGN_SYSTEM.md) governs interface implementation.

| ID | Requirement | Implementation constraint |
| --- | --- | --- |
| TR-01 | One system of tokens and primitives | Use canonical CSS variables in `src/styles/tokens.css` and shared controls. Work from the 8-point spacing rhythm, with documented smaller increments where justified. Keep semantic status separate from brand accent. |
| TR-02 | Review any third-party component before adoption | Record the exact artifact, version or commit, official documentation, licence and obligations, maintenance evidence, dependencies and compatibility. Prefer native or existing primitives. Reject competing primitive stacks, duplicated controls and unjustified runtime cost. Record the decision in the [registry](BODROCK-UI-COMPONENT-REGISTRY.md). |
| TR-03 | Deliver accessible, resilient interactions | Target WCAG 2.2 AA. Use semantic HTML and correct focus management. Test accessible names and announcements, keyboard and touch operation, reduced motion and recovery from applicable errors and empty states. |
| TR-04 | Maintain native scrolling and efficient rendering | Keep noninteractive output server-rendered where practical. Isolate client code, progressively enhance motion, defer expensive modules, and use optimized assets. Measure route and shared JavaScript, and compare rendering and interaction performance with the accepted baseline. |
| TR-05 | Verify changes against real browser output | Inspect actual screenshots at all six widths in both modes. Exercise each visible action and affected states. Compare with reviewed reference images and capture performance evidence before requesting approval. |
| TR-06 | Preserve operational boundaries and approved functionality | Documentation requires no runtime, dependency or deployment change. Future work preserves approved functions unless specifically changed within scope. Production authorization and security controls follow the architecture and deployment policies. |
| TR-07 | Enforce Workspace authorization and release rules server-side | Use Supabase RLS and private Storage with project-scoped access. Verify payment events, process them idempotently, apply release transitions atomically and retain audit history. |

For a new vendor component, verification covers the supported Next.js App Router, React, Tailwind, strict TypeScript and Node versions, server/client boundaries, SSR and hydration, theme integration, and any CSP, network, privacy or telemetry implications. Verify against the project's pinned versions and record a rendered proof of compatibility before adoption.
