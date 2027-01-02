# Bodrock 2.0 master specification

**Scope:** Every future Bodrock 2.0 implementation phase and interface, including public marketing, commerce, workflow demos and any separately approved private product surfaces.

The mandatory creative-engineering directive establishes BDL 2.0 as the design and acceptance standard for future work. This specification unifies the governing documents. The supplied architecture, homepage and Workspace concepts guide implementation. [Phase 1](PHASE-1.md) covers the public application, with separate acceptance gates for Workspace and release governance.

| Governing document | Responsibility |
| --- | --- |
| [Business requirements](BRD.md) | Commercial objectives, brand commitments and product scope |
| [Product requirements](PRD.md) | User journeys, interface behavior and release acceptance |
| [Technical requirements](TRD.md) | Implementation constraints, evidence and dependency admission |
| [BDL 2.0 design system](DESIGN_SYSTEM.md) | Canonical design rules and token usage |
| [Creative direction](BODROCK-CREATIVE-DIRECTION.md) | Editorial character, visual craft, motion and references |
| [Anti-generic design standards](BODROCK-ANTI-GENERIC-DESIGN-STANDARDS.md) | Rejection criteria and evidence of intentional design |
| [Component registry](BODROCK-UI-COMPONENT-REGISTRY.md) | Candidate screening, adoption decisions and inventory |
| [QA plan](QA_PLAN.md) and [visual QA checklist](BODROCK-VISUAL-QA-CHECKLIST.md) | Evidence required before each implementation phase is presented for approval |
| [Implementation roadmap](ROADMAP.md) and [traceability matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md) | Phase gates and requirement-to-test coverage |
| [Architecture baseline](ARCHITECTURE.md) and [approved architecture ADR](decisions/0006-application-phases-and-release-governance.md) | Runtime, Workspace and release decisions |
| [Deployment policy](DEPLOYMENT.md) | Hosting, production approval, migration and rollback |

[The repository engineering contract](../AGENTS.md) applies this specification to future work. Accepted ADRs retain their historical context. For design governance, ADR 0005 supersedes the BDL 1.0 policy in ADR 0002. Existing token definitions and primitive implementation decisions remain valid until a scoped implementation changes them through the existing review process.

The [review refinement acceptance matrix](BODROCK-REFINEMENT-ACCEPTANCE.md) records the current corrective sprint and its open checks.

Each implementation PR identifies the affected requirement IDs, applies the relevant BDL patterns and attaches the completed visual QA evidence before requesting approval.
