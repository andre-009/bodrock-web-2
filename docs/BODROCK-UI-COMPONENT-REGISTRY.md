# Bodrock UI component registry

The sources below are approved for evaluation. Approval to evaluate does not grant adoption or establish licensing. No external component was adopted in this documentation phase.

## Candidate catalog

| Candidate and supplied source | Evaluate only when the feature needs |
| --- | --- |
| [MapCN](https://mapcn.dev) | Mapping with a usable non-map alternative |
| [Bklit UI](https://bklit.com) | Data visualization or a data interaction with genuine inputs |
| [Trophy UI](https://ui.trophy.so) | A validated progress or engagement feature |
| [ElevenLabs UI](https://ui.elevenlabs.io) | An approved voice or audio interface with equivalent ways to interact |
| [Assistant UI](https://assistant-ui.com) | A real or explicitly simulated assistant with defined message states |
| [Kibo UI](https://kibo-ui.com) | A specialized input or data pattern that shared primitives cannot cover |
| [Coss UI](https://coss.com/ui) | A complex interaction where an accessible primitive is missing |
| [Fancy Components](https://fancycomponents.dev) | An expressive interaction with a specific editorial or functional purpose |
| [React Bits](https://reactbits.dev) | A targeted motion or reveal with an equivalent static experience |
| [Scrolltide](https://scrolltide.co/ui) | Scroll-led storytelling compatible with native scroll and keyboard use |

These use cases are evaluation prompts. Capabilities, licences, maintenance and compatibility must be confirmed from official documentation and the exact source before adoption.

## Adoption gate

1. Define the user task and compare reuse of a native control or the existing BDL primitive.
2. Verify official documentation and source. Record the exact package, file or commit, its licence and attribution or redistribution obligations, release activity and maintenance risks. Record the review date.
3. Identify direct and transitive dependencies, CSS and primitive overlap, privacy or network effects, and browser or framework constraints. Test SSR and hydration on Bodrock's stack. Reject duplicated controls, competing primitive stacks and dependencies without a justified benefit.
4. Prove adaptation to BDL tokens, input conventions, light and dark themes, responsive behavior, reduced motion and WCAG 2.2 AA. Compare bundle and performance impact with the current baseline.
5. Record the disposition and link the implementation PR and QA evidence before merging. Re-evaluate on significant upstream upgrades. Retain any required notices.

## Adopted components

The built-in primitives are tracked in the [first-party inventory](COMPONENTS.md). This log is for individually adopted external UI components. There are currently zero entries in this log. Create one row per adoption using the fields below.

| Component and purpose | Official source and exact version | Licence and obligations | Maintenance evidence and date | Dependencies and stack compatibility | BDL modifications | Accessibility considerations and test evidence | Owner, decision and PR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| *Fill in per adoption* | | | | | | | |
