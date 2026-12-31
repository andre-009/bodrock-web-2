# ADR 0005 — BDL 2.0 creative engineering and visual acceptance

**Status:** Accepted as governance for future implementation under the Bodrock 2.0 mandatory directive. Supersedes the design governance in [ADR 0002](0002-bdl-governance.md). Existing primitive implementation and approved brand tokens remain the runtime baseline for this documentation milestone.

## Context

Bodrock needs a distinctive editorial identity, coherent and accessible controls, and repeatable evidence of visual and functional quality. External UI resources can help with specific use cases, but competing primitive stacks and indiscriminate adoption weaken the system.

## Decision

Use [BDL 2.0](../DESIGN_SYSTEM.md) for future work. Keep design token values canonical in `src/styles/tokens.css`. Evaluate external components by feature, require official documentation and licence evidence, and record each adoption in the [registry](../BODROCK-UI-COMPONENT-REGISTRY.md). Reuse first-party or native controls by default. Require rendered, responsive, accessibility, regression and performance evidence under the [QA plan](../QA_PLAN.md) before seeking implementation-phase approval.

## Consequences

PRs carry requirement IDs and visual QA evidence for affected interfaces. Any runtime design changes go through a later scoped implementation, including test coverage and agreed design or performance budgets. Hosting and production remain separate decisions under the existing deployment policy. Prior accepted ADRs remain the historical record.
