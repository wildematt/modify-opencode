---
name: modify-frontend
description: Implement visual frontend changes exported by the Modify Chrome extension in an existing codebase. Use when a request contains a Modify Page Modification Task or Target Modification Request with selectors, component or source hints, CSS before-and-after values, text replacements, deletion actions, or per-element comments that must be mapped back to React, Vue, Tailwind, CSS, HTML, or another frontend source.
---

# Modify Frontend

Translate an approved browser state into the smallest source-level change that matches the codebase's existing architecture.

## Workflow

1. Read the entire Modify export before editing.
2. Inspect repository guidance and the current implementation.
3. Locate the owning source using selector fragments, visible text, component/source hints, and nearby page context.
4. Compare the exported current values with the code and rendered behavior. Resolve responsive, inherited, state-specific, or generated values before choosing the edit location.
5. Implement the requested state in the source of truth.
6. Run focused validation and inspect the diff for unrelated changes.

## Interpret The Export

Apply evidence in this priority order:

1. Treat `Requested Changes For This Target` as the primary intent.
2. Treat `Action: Delete this element` as a source-level removal request, not a request to hide it with CSS.
3. Apply explicit text replacements and approved style values.
4. Use selectors, component trees, source hints, labels, current text, URL, and title to identify the correct implementation.

Treat a DOM selector as rendered evidence, not necessarily as the selector that should be copied into source. Treat CSS before-and-after values as the approved visual result, not an instruction to bypass tokens, utilities, components, or theme variables.

If multiple targets interact, implement them as one coherent change. If the export is incomplete or contradicts the repository, state the exact ambiguity before making a speculative edit.

## Map The Target To Source

- Search unique IDs, class fragments, data attributes, text, component names, and source hints.
- Trace shared components and design tokens before editing page-level overrides.
- Prefer an existing Tailwind utility, CSS variable, token, component prop, or variant when it expresses the approved value exactly.
- Confirm pseudo-states and breakpoint rules when the browser value could come from hover, focus, animation, media queries, or inheritance.
- Avoid editing compiled assets, generated CSS, minified bundles, or browser-injected styles.

## Implement Safely

- Preserve framework and repository conventions.
- Keep unrelated layout, behavior, accessibility, and responsive states unchanged.
- Do not add inline styles unless the project already uses them as the source of truth.
- Do not hardcode a one-off value when the requested value clearly maps to an existing token or reusable variant.
- Preserve semantic HTML, keyboard behavior, focus states, and reduced-motion behavior.
- For comment-only requests, infer only what the comment explicitly asks for and explain any required design choice.

## Validate

- Run the smallest relevant lint, type, unit, or build checks.
- Inspect the final diff for scope creep.
- Verify the affected page in a browser when a runnable preview is available, including the viewport implied by the request.
- If visual verification is unavailable, say so instead of claiming a pixel match.

## Report

Summarize:

- the source files changed;
- how each Modify target maps to the implementation;
- the checks and browser states verified;
- any remaining visual or product decision.
