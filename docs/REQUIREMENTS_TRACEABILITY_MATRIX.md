# Bodrock 2.0 requirements traceability matrix

IDs connect approved intent to implementation evidence. This documentation phase records the criteria. The evidence in the last column is required from each relevant future implementation PR.

| Directive topic | Business / product / technical IDs | Governing documents | Acceptance evidence |
| --- | --- | --- | --- |
| 1. Design philosophy | BR-01, PR-01, PR-02, TR-01 | [BDL](DESIGN_SYSTEM.md), [Creative direction](BODROCK-CREATIVE-DIRECTION.md) | Rendered design review and approved logo asset provenance |
| 2. Component resources | BR-05, TR-01, TR-02 | [Component registry](BODROCK-UI-COMPONENT-REGISTRY.md), [ADR 0005](decisions/0005-bdl-2-creative-engineering.md) | Per-adoption entry, official-source evidence, dependency comparison and rendered accessibility proof |
| 3. Anti-generic rules | BR-01, PR-01, PR-02, PR-05, PR-07 | [Anti-generic standards](BODROCK-ANTI-GENERIC-DESIGN-STANDARDS.md) | Completed anti-generic review in both themes |
| 4. Colour governance | BR-01, PR-01, TR-01 | [BDL](DESIGN_SYSTEM.md) | Theme, contrast, accent and semantic status checks |
| 5. Typography and hierarchy | PR-02, PR-07, TR-01 | [BDL](DESIGN_SYSTEM.md), [Creative direction](BODROCK-CREATIVE-DIRECTION.md) | Screen-level reading order, dominant action or information, and metric hierarchy |
| 6. Layout and spacing | PR-02, TR-01, TR-05 | [BDL](DESIGN_SYSTEM.md), [Visual QA checklist](BODROCK-VISUAL-QA-CHECKLIST.md) | Alignment, padding, gaps, radius and responsive screenshots |
| 7. Motion and interaction | BR-04, PR-03, TR-03, TR-04 | [BDL](DESIGN_SYSTEM.md), [QA plan](QA_PLAN.md) | Native scroll, keyboard, motion/reduced-motion and layout stability checks |
| 8. UI functionality | BR-02, BR-03, BR-04, PR-04–PR-07, TR-03, TR-06 | [PRD](PRD.md), [Visual QA checklist](BODROCK-VISUAL-QA-CHECKLIST.md) | Action/state coverage, truthful copy and demo labelling, approved purchase evidence when applicable |
| 9. Originality and references | BR-01, BR-02, PR-01, PR-05 | [Creative direction](BODROCK-CREATIVE-DIRECTION.md) | Reference principles, original execution and approved material sources |
| 10. Visual acceptance gates | BR-04, TR-03–TR-05 | [QA plan](QA_PLAN.md), [Visual QA checklist](BODROCK-VISUAL-QA-CHECKLIST.md) | All 12 width/theme combinations, accessibility and action verification, diffs, performance comparisons and defect retests |
| 11. Documentation and phase control | BR-05, TR-02, TR-06 | [Master specification](MASTER_SPECIFICATION.md), [Roadmap](ROADMAP.md), [ADR 0005](decisions/0005-bdl-2-creative-engineering.md) | Linked spec, registry and implementation approval records. Documentation-only diff for this phase. |
