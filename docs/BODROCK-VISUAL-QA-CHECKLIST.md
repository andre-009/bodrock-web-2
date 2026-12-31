# Bodrock 2.0 visual QA checklist

**Phase / PR:**  \
**Commit, browser and environment:**  \
**Affected routes, states and requirement IDs:**  \
**Baseline and evidence links:**

## Render matrix

Record evidence links or identifiers for all affected screens at each width in both themes. Use actual browser captures of the running application.

| Viewport (CSS px) | Light screenshots and diff | Dark screenshots and diff |
| --- | --- | --- |
| 320 | | |
| 390 | | |
| 768 | | |
| 1024 | | |
| 1440 | | |
| 1920 | | |

## Review before requesting implementation approval

- [ ] Screenshots and visual regression diffs were inspected, and intended differences are explained.
- [ ] Layout and alignment follow the spacing rhythm. Type stays readable, overflow is handled, and each context has a clear primary focus or action.
- [ ] Where a dashboard is in scope, the primary metric is clear at a glance, and totals and percentages agree with the underlying data.
- [ ] Approved assets and the original logo symbol are preserved. Portfolio content, claims and other visual assets have documented sources and approval.
- [ ] Both modes pass contrast and state reviews. Semantic statuses remain perceptible without relying on colour alone.
- [ ] Every visible action was exercised and the actual result was recorded, including link destinations, form feedback and recovery where applicable.
- [ ] Applicable loading, empty, error, success and disabled states were exercised. Simulated AI is clearly identified before use.
- [ ] Focus, accessible names, announcements, keyboard navigation and dismissal, touch behavior and reduced motion were verified.
- [ ] Native scrolling works and motion preserves comprehension, access to content and layout stability.
- [ ] The [anti-generic standards](BODROCK-ANTI-GENERIC-DESIGN-STANDARDS.md) were applied to the rendered UI.
- [ ] Route and shared bundle transfer size and performance are compared with the baseline. Test conditions, budgets and results are recorded.
- [ ] Defects were corrected and affected checks rerun before requesting approval.
