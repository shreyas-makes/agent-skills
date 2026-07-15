# Greenfield Playbook

## Goal
Create a first-class design token system where one does not yet exist.

## Steps
1. Audit raw visual values from all CSS/SCSS files.
2. Propose baseline primitives:
- Colors: text, bg, border, interactive, feedback
- Spacing: at least 8 steps
- Typography: families, sizes, weights, line-heights
- Radius, shadow, z-index, motion
3. Define `--ds-*` primitives with sensible fallbacks.
4. Define semantic aliases used by components.
5. Replace raw values in component styles with aliases.
6. Generate specs and token reference docs.
7. Add token audit and make CI fail on errors.

## Guardrail
Never create aliases without usage intent. Every alias should have at least one clear use case in specs or CSS.
