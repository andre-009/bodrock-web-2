# Bodrock 2.0 quality assurance plan

Every future implementation phase requires rendered, functional evidence before approval. Use the [visual QA checklist](BODROCK-VISUAL-QA-CHECKLIST.md) as the handoff record. For documentation-only work, verify coverage, internal links and changed-file scope. Browser evidence belongs to the affected implementation phase.

## Evidence and execution

1. Identify affected routes, user journeys, components, states and requirement IDs. Record the commit, fixture, browser version, fonts, screenshot environment and the preceding reviewed baseline. Use synthetic or approved public data.
2. Build and render the application. Capture and inspect screenshots at **320, 390, 768, 1024, 1440 and 1920 CSS pixels**, each in light and dark. Include affected states and critical journey steps. Compare screenshots against the reviewed baseline with consistent inputs. For newly introduced screens, document the absence of a prior baseline and submit the first captures for review.
3. Exercise every visible action on the affected screens. Check navigation destinations, success and failure behavior, state persistence where expected, disabled handling, empty results, validation and recovery. Verify that any checkout action has an approved price and endpoint. Use sandbox or test paths where available.
4. Run automated accessibility checks and manual keyboard review. Check tab order, focus visibility and return, keyboard escape, semantic names, announcements, text and UI contrast, target sizes, zoom and reduced motion. Use relevant screen-reader checks and record the environment. Follow WCAG 2.2 AA.
5. Measure changed routes in a production build. Record initial route and shared JavaScript transfer sizes using the same compression and network profile for baseline and candidate. Record relevant performance metrics such as LCP, CLS and interaction timing under documented conditions. Use lab measurements for pre-release comparisons and label field metrics when available. Document and resolve regressions against agreed budgets before approval. If a budget is absent, capture and submit a measured baseline and budget for the feature before accepting regressions.
6. Review visual differences, alignment, typography, spacing, hierarchy, asset provenance and the anti-generic standards. Correct defects and rerun affected checks before requesting approval. Intentional changes to baselines need a reviewable rationale.

Run `npm run check` under the repository-pinned Node version. Attach dated screenshots and diffs, accessibility and interaction outcomes, performance results and any scope-specific exclusions before seeking phase approval. Use rendered application captures for evidence, including when the application itself contains original artwork.
