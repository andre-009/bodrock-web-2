# Bodrock Design Language — BDL 2.0

**Status:** Governs all future Bodrock 2.0 implementation phases. This is a policy revision. Existing token values, assets and primitive implementations are the starting point for scoped changes. Values live in `src/styles/tokens.css` only.

## Brand and color

- Official name is **Bodrock Web Design**. The brand signature is **Your Vision. Our Code.** Use approved brand artwork and preserve the original standalone logo symbol. Follow [creative direction](BODROCK-CREATIVE-DIRECTION.md) for sourcing and use.
- Preserve original Bodrock blue and turquoise. Use restrained neutrals for light and dark modes and one dominant accent per context. Reserve accent for meaningful action, selection, progress, chart emphasis and information.
- Apply consistent semantic status treatment to success, warning and error. Pair status colours with text or another non-colour cue. Keep contrast within WCAG 2.2 AA.
- Reserve glass for signature experiences, such as homepage artwork. Use legible, purposeful surfaces in routine UI.

## Typography and hierarchy

Use the shared responsive scale and existing Geist Sans and Geist Mono families. Create one dominant information element or primary action per context. Establish hierarchy through scale, weight, contrast and space. Maintain readable headlines and line lengths at small sizes. Scale dashboard metrics by importance to the user's decision. Headlines, supporting copy and stats each use the presentation suited to their role.

## Layout, spacing and shape

Use an **8-point layout rhythm**, with documented smaller increments for optical alignment or compact controls where justified. Use shared component padding and layout gaps by role, canonical gutters and responsive editorial grids. Keep sibling alignments consistent and use generous negative space. Preserve meaningful content order and predictable mobile stacking. Use radius by purpose and maintain a consistent control silhouette.

Ose Builds’ *Unslop Your Dashboard Workflow* informs the use of one focal metric, restrained accent, consistent spacing and a clear primary action. For mobile, order dashboard content by the user's task and keep supporting detail subordinate. Use Bodrock's own palette, component dimensions and tokens.

## Primitives, interaction and states

Use the existing shared primitives for buttons, links, input, labels, badges, surfaces, containers, layout and icons. Adopt further components only via the [component registry](BODROCK-UI-COMPONENT-REGISTRY.md). Design for resting, hover, pressed, visible focus, loading, empty, error, success and disabled states as applicable. Support native keyboard controls, accessible labels and announcements, readable feedback, pointer/touch access and responsive behavior. Provide working actions with clear outcomes and identify simulations before use.

## Motion

Use the shared duration and easing roles for micro-interaction, navigation and storytelling. Use motion where it explains change or directs attention. Prefer transforms and opacity where suitable, retain native scrolling, make animations interruptible and respect `prefers-reduced-motion`. Keep content visible and operable during motion, prevent layout shifts, and offer equivalent static states. Review expensive effects against measured performance.

## Governance

The [anti-generic standards](BODROCK-ANTI-GENERIC-DESIGN-STANDARDS.md) apply to every interface. Keep values in the existing token file and use the token guard. Changes to locked brand or token decisions require an ADR and the existing approval process. Implementation phases require evidence defined by the [QA plan](QA_PLAN.md), including rendered screenshots at 320, 390, 768, 1024, 1440 and 1920 CSS px in both themes, verified actions, accessibility and keyboard review, visual regression, and performance and bundle-size measurements.
