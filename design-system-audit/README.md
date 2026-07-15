# design-audit

A reusable Codex skill to eliminate design drift by making UI systems LLM-readable.

## What It Does
- Audits hardcoded visual values in CSS/SCSS
- Creates a 3-layer token system (`--ds-*` primitives, semantic aliases, component usage)
- Generates `specs/` docs for foundations, tokens, and real components
- Adds a CI-ready token-audit script
- Enforces a zero-error workflow via `AGENTS.md`

## Works For
- Greenfield projects (no existing design system)
- Brownfield projects (existing styles/design system already in place)

## Invocation
Use:
- `Use $design-audit to audit this project and enforce a tokenized design system.`

## Framework Alignment
- Uses standard `SKILL.md` YAML frontmatter with required `name` and `description`
- Includes optional framework fields: `license`, `compatibility`, `metadata`, `allowed-tools`
- Keeps progressive disclosure: concise `SKILL.md` + deeper `references/` + executable `scripts/`

## Typical Flow
1. Skill asks intake questions (style direction, references, constraints, scope)
2. Skill runs baseline audit and reports hotspots
3. Skill creates/updates token layer + specs + audit script
4. Skill refactors styles to token usage
5. Skill runs audit and confirms zero errors

## Inputs You Can Provide
- Design references (links, screenshots, image files)
- Existing design tokens or Tailwind config
- "Minimal change" vs "aggressive cleanup" preference
- Include/exclude directories for the audit

## Output Artifacts
- `src/styles/tokens.css` (or equivalent)
- `specs/foundations/*.md`
- `specs/tokens/token-reference.md`
- `specs/components/*.md`
- `scripts/token-audit.js`
- `AGENTS.md` enforcement instructions

## Helper Script Included
- `scripts/css_hardcoded_audit.js`
- Usage: `node ~/.codex/skills/design-audit/scripts/css_hardcoded_audit.js /path/to/project`

## Validation
If `skills-ref` is installed, validate with:

```bash
skills-ref validate ~/.codex/skills/design-audit
```

## Notes
- The skill is designed to preserve behavior in brownfield mode by default.
- In greenfield mode, it derives a coherent initial system from references and project context.
