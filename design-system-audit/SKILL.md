---
name: design-system-audit
description: "Audit or repair design-system drift in web UI code. Use for token extraction, CSS value normalization, design specs, or consistency enforcement. Not for general UI design, copy, or product critique."
license: Apache-2.0
compatibility: Requires Node.js 18+ (for bundled audit helper scripts)
metadata:
  author: shreyas
  version: "1.0.0"
allowed-tools: Bash(node:*), Read, Write, Edit, Glob, Grep
---

# design-system-audit

## Overview
Run a complete design-system hardening workflow for AI-assisted coding: audit hardcoded visual values, build a closed token layer, generate specs, enforce with a token-audit script, and update AI instructions. Supports both greenfield and brownfield projects.

## When To Use
Use this skill when the user asks for any of the following:
- Design audit
- Design consistency/drift cleanup
- Tokenizing CSS styles
- Making a project "LLM-readable"
- Building `specs/` and token governance for AI coding sessions

## Workflow Selection
Determine mode first:
- Greenfield: no stable design system exists yet
- Brownfield: existing UI and/or design system exists and must be preserved

If unclear, ask one question: "Should I treat this as greenfield (define tokens from references) or brownfield (preserve and normalize existing styles)?"

## Intake Questions (Required Unless Already Provided)
Ask these in short sequence and proceed with reasonable defaults if answers are missing.
1. Product direction: "What 3 adjectives should the visual system embody?"
2. References: "Share 2-5 links, screenshots, or images that reflect the intended look."
3. Existing constraints: "Do you already have a component library, token file, or Tailwind theme to align with?"
4. Theming: "Do you need light-only or both light and dark themes?"
5. Risk tolerance: "Should this pass be minimal-change or aggressive cleanup?"
6. Scope: "Which directories should be included/excluded for style audits?"

If the user provides local image paths, inspect them using `view_image`.

For deeper details, read `references/intake.md`.

## Required Deliverables
Create or update all of the following in the target repository:
1. `tokens.css` with 3 layers
2. `specs/` directory with foundations, tokens, and component specs
3. `scripts/token-audit.js` (or `.sh`) with CI-ready exit behavior
4. Refactored styles where targeted visual properties use tokens
5. Project AI instructions in `AGENTS.md` (or the team’s active agent file)

For exact structure, read `references/deliverables.md`.

## Greenfield Playbook
When no design system exists:
1. Audit current CSS/SCSS values and cluster into families.
2. Derive a coherent primitive scale from references and user adjectives.
3. Create Layer 1 primitives (`--ds-*`) and Layer 2 semantic aliases.
4. Apply aliases in component CSS (Layer 3).
5. Generate initial component specs only for components present in the project.

Read `references/greenfield-playbook.md` when this mode is selected.

## Brownfield Playbook
When project already has UI conventions:
1. Inventory existing variables, Tailwind theme, and component style patterns.
2. Preserve externally consumed names where possible.
3. Build alias mapping from existing tokens/raw values into a normalized Layer 2.
4. Refactor incrementally with minimal visual regression.
5. Document migrations and exceptions in token/spec docs.

Read `references/brownfield-playbook.md` when this mode is selected.

## Enforcement Rules
- For `color`, `background`, `padding`, `margin`, `gap`, `border-radius`, `font-size`, `font-weight`, `box-shadow`, `z-index`, and `transition`: use `var(--token)` in CSS output.
- Token audit must fail CI on errors.
- Warnings are allowed for deliberate uncommon values, but must include guidance.
- Do not weaken the audit to pass CI; fix styles or expand token definitions.

## Execution Pattern
1. Run style audit and report baseline counts by category and file hotspot.
2. Implement token layer and spec files.
3. Apply style replacements.
4. Add/update audit script and npm command if package scripts exist.
5. Update `AGENTS.md` with workflow gate.
6. Run token audit and report final counts (`errors`, `warnings`).

## Completion Criteria
Declare success only when:
- Token audit runs successfully
- Errors are zero
- Specs exist and match actual components
- AI instruction gate is present in the active agent instruction file
