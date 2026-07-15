# Deliverables Template

## Required Files
- `src/styles/tokens.css` (or project-equivalent path)
- `specs/foundations/{color,spacing,typography,radius,elevation,motion}.md`
- `specs/tokens/token-reference.md`
- `specs/components/*.md` for major existing components only
- `scripts/token-audit.js`
- `AGENTS.md` instruction gate

## AGENTS.md Gate Text
Before writing or modifying any UI code, read the relevant spec file in `specs/`. Use only tokens from `tokens.css`. Run the token audit script before committing. Zero errors required.

## Audit Output Shape
- Category totals
- Top offending files
- Error/warning summary
- Exit code 1 when errors > 0
