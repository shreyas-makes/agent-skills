---
name: tldraw-diagrams
description: "Create or update editable tldraw diagrams. Use when the user asks for tldraw, a live local tldraw canvas, Mermaid-to-tldraw conversion, or tldraw snapshots. Not for Excalidraw or inline diagrams."
---

# tldraw Diagrams

Create tldraw canvas content from either Mermaid or a plain text brief, and keep JSON snapshots in sync with a live local tldraw session.

## Use This Skill For

- Text brief -> tldraw actions JSON
- Mermaid -> tldraw actions JSON
- End-to-end local runs against tldraw desktop on macOS
- Health checks for the local tldraw API before apply
- Auto-launching the tldraw app when installed but not yet running
- Pulling a real tldraw store snapshot back from an edited canvas

## Files

- Apply/pull engine: `scripts/tldraw_diagrams.js`
- Local tldraw bootstrap and health check: `scripts/ensure_tldraw_local.js`
- One-command end-to-end runner: `scripts/run_tldraw_diagrams.js`
- Tests: `tests/*.test.js`

## Requirements

- Node.js
- macOS
- Installed tldraw desktop app

## Workflow

Default to the end-to-end runner when the user wants a live canvas result, not just JSON.

1. Choose the semantic diagram type from the communication goal.
2. Load the source:
   - Mermaid block or Mermaid file
   - Plain text brief
3. Normalize the source into the semantic diagram spec in this skill.
4. Render that spec into tldraw actions.
5. Optionally apply to a live local canvas and pull the snapshot.

## Semantic Diagram Contract

Choose the semantic diagram type before choosing the renderer or layout.

Supported core semantic types:

- `flowchart`: steps, branching logic, workflows, decision trees, activity flows
- `sequence`: ordered interactions between participants
- `architecture`: systems, modules, containers, deployment, infrastructure, component maps

Selection heuristics:

- Use `sequence` when the question is mainly about who talks to whom and in what order.
- Use `flowchart` when the question is mainly about branching or procedural progression.
- Use `architecture` when the question is mainly about stable parts and how they connect.

Shared spec shape:

```json
{
  "type": "flowchart",
  "title": "Web App Auth Flow",
  "subtitle": "Login, verification, and session access"
}
```

For `flowchart` and `architecture`, use:

- `nodes`: array of `{ "id", "label", "kind?", "shape?", "group?" }`
- `edges`: array of `{ "from", "to", "label?", "style?" }`
- `groups`: optional array of `{ "id", "label" }`

For `sequence`, use:

- `actors`: array of `{ "id", "label", "kind?" }`
- `messages`: array of `{ "from", "to", "label", "style?" }`

End-to-end run:

```bash
node scripts/run_tldraw_diagrams.js \
  --input shaping.md \
  --input-format auto \
  --layout breadboard \
  --open-app \
  --wait-ms 15000 \
  --actions-out /tmp/tldraw_actions.json \
  --snapshot-out /tmp/tldraw_snapshot.json
```

Bootstrap or health-check only:

```bash
node scripts/ensure_tldraw_local.js \
  --open-app \
  --wait-ms 15000
```

If the app is missing, stop and ask the user to install the macOS tldraw desktop app before continuing.

If the API is already live and you only want conversion:

```bash
node scripts/tldraw_diagrams.js \
  --input shaping.md \
  --input-format auto \
  --layout spread \
  --actions-out /tmp/tldraw_actions.json
```

If the API is live and you want direct apply plus snapshot:

```bash
node scripts/tldraw_diagrams.js \
  --input shaping.md \
  --input-format auto \
  --port 7236 \
  --layout spread \
  --apply \
  --actions-out /tmp/tldraw_actions.json \
  --snapshot-out /tmp/tldraw_snapshot.json
```

Pull latest canvas snapshot after manual edits:

```bash
node scripts/tldraw_diagrams.js \
  --port 7236 \
  --pull-snapshot \
  --snapshot-out /tmp/tldraw_snapshot.json
```

Plain text brief:

```bash
node scripts/tldraw_diagrams.js \
  --input ./brief.txt \
  --input-format text \
  --layout spread \
  --actions-out /tmp/tldraw_actions.json
```

## Operational Rules

- Prefer `run_tldraw_diagrams.js` for the happy path.
- Run `ensure_tldraw_local.js` first when the user reports connection failures, missing docs, or uncertainty about whether tldraw is running.
- Assume the user is on macOS with tldraw desktop installed locally.
- If a local install is not found, tell the user to install the macOS tldraw desktop app, then rerun.
- If the API is up but there are zero open docs, tell the user to open or create a tldraw canvas window and rerun.
- Use `--doc-id` when a specific document must be targeted.
- Use `--input-format auto` unless the source type is ambiguous.
- For text briefs, choose `sequence`, `flowchart`, or `architecture` before rendering.

## Common Variants

Breadboard layout:

```bash
node scripts/run_tldraw_diagrams.js \
  --input shaping.md \
  --input-format auto \
  --layout breadboard \
  --open-app \
  --snapshot-out /tmp/tldraw_snapshot.json
```

Custom coordinate layout from JSON:

```bash
node scripts/run_tldraw_diagrams.js \
  --input shaping.md \
  --input-format auto \
  --layout custom:/tmp/custom_layout.json \
  --open-app \
  --snapshot-out /tmp/tldraw_snapshot_custom.json
```

`custom_layout.json` format:

```json
{
  "U1": [120, 80],
  "N1": [520, 80],
  "S1": [920, 320]
}
```

Alternative format:

```json
{
  "positions": {
    "U1": [120, 80],
    "N1": [520, 80]
  }
}
```

Explicit document targeting:

```bash
node scripts/run_tldraw_diagrams.js \
  --input shaping.md \
  --input-format auto \
  --doc-id <DOC_ID> \
  --open-app \
  --snapshot-out /tmp/tldraw_snapshot.json
```

## TDD

Run tests:

```bash
node --test tests/*.test.js
```
