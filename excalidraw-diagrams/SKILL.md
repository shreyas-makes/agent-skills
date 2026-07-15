---
name: excalidraw-diagrams
description: "Create or edit Excalidraw diagrams only. Use when the user explicitly asks for Excalidraw or provides a .excalidraw artifact. Not for inline ASCII, Mermaid-only, tldraw, or generic diagram explanations."
metadata:
  short-description: Choose the right diagram format before drawing it in Excalidraw
---

# Excalidraw Diagrams

Use this skill whenever the user says `excalidraw`, even if they do not explicitly ask for a skill. Default to a local Excalidraw artifact instead of an MCP-rendered view unless they explicitly ask for the MCP app.

The core rule for this skill is: **do not jump straight to drawing**. First identify what kind of explanation the user needs, then choose the diagram format that communicates that idea most clearly.

Boundary reminders:
- Use `ascii-diagrams` for inline terminal diagrams.
- Use `tldraw-diagrams` for live or local tldraw canvas workflows.

## What This Skill Produces

- A `.excalidraw` file written to the repo or another requested path
- A diagram whose structure matches the communication goal, not just the first diagram type that comes to mind
- One of two implementation paths:
  - Compact CLI spec for common structured diagrams
  - Direct Excalidraw elements for formats that do not map cleanly to the CLI

## Workflow

1. Determine the output path. Default to `diagrams/<slug>.excalidraw` inside the current repo if the user does not care.
2. Classify the user's real diagram intent before choosing a render format.
3. Choose the representation:
   - Use the bundled CLI spec when the diagram fits `flowchart`, `architecture`, or `sequence`.
   - Use direct Excalidraw element authoring when the requested format would be distorted by forcing it into the CLI schema.
4. Generate the diagram.
5. Report the generated file path.

## Diagram Selection First

Ask yourself: what is the user trying to explain?

- What are the parts?
  Use: component diagram, class diagram, module diagram, package diagram
- How do things interact?
  Use: sequence diagram, collaboration diagram, communication diagram
- What happens step by step?
  Use: flowchart, activity diagram, workflow diagram, process diagram, decision tree
- How does something change over time?
  Use: state diagram, state machine, transition diagram, timing diagram, timeline
- Where does it run?
  Use: deployment diagram, infrastructure diagram, network diagram
- How is data shaped?
  Use: entity-relationship diagram, schema diagram, data model
- How does data move?
  Use: data flow diagram, lineage diagram, Sankey diagram
- Who owns which step?
  Use: swimlane diagram, org chart, RACI or responsibility map

If the user says only “make an Excalidraw diagram”, infer the format from the problem rather than defaulting to architecture.

## Quick Mapping Guide

Use this when translating the communication goal into a concrete drawing format.

- Product flow: `flowchart` or user journey map
- API request across services: `sequence diagram`
- Lifecycle like order, payment, or job status: `state diagram`
- Backend system structure: `C4`, context, container, component, or architecture diagram
- Database structure: `entity-relationship diagram`
- Business process across teams: `swimlane diagram`
- Infra and hosting: `deployment diagram` or `network diagram`

## Render Strategy

The bundled CLI currently supports only these render modes:

- `flowchart`
- `architecture`
- `sequence`

That is an implementation detail, not the semantic format the user asked for.

Choose the semantic format first, then map it to a render strategy:

- `flowchart` render mode is a good fit for:
  - flowchart
  - workflow diagram
  - process diagram
  - decision tree
  - activity diagram
  - state diagram
  - state machine
  - transition diagram
  - dependency graph
- `sequence` render mode is a good fit for:
  - sequence diagram
  - communication diagram with ordered interactions
  - timing or timeline-style interaction traces
- `architecture` render mode is a good fit for:
  - architecture diagram
  - system context diagram
  - container diagram
  - component diagram
  - deployment diagram
  - infrastructure diagram
  - network diagram
  - module or package overview

## When Not To Force The CLI

Do **not** force a diagram into `flowchart`, `architecture`, or `sequence` if that would misrepresent the user's intent.

Prefer direct Excalidraw elements instead when the user asks for things like:

- entity-relationship diagram
- schema diagram
- data model
- swimlane diagram
- org chart
- user journey map
- Sankey diagram
- quadrant chart
- gantt chart
- git graph
- mind map
- capability map
- requirement diagram

In those cases, preserve the semantics of the requested format even if that means skipping the CLI and drawing the Excalidraw file directly.

## Semantic Diagram Contract

Choose the semantic diagram type before choosing the renderer or output format.

Supported core semantic types:

- `flowchart`: steps, branching logic, workflows, decision trees, activity flows
- `sequence`: ordered interactions between participants
- `architecture`: systems, modules, containers, deployment, infrastructure, component maps

Selection heuristics:

- Use `sequence` when the question is mainly about who talks to whom and in what order.
- Use `flowchart` when the question is mainly about branching or procedural progression.
- Use `architecture` when the question is mainly about stable parts and how they connect.

## Input Contract For CLI Specs

Build a JSON spec with only the fields needed for the chosen CLI render mode.

Common fields:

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
- `groups` for architecture columns or zones

For `sequence`, use:
- `actors`: array of `{ "id", "label", "kind?" }`
- `messages`: array of `{ "from", "to", "label", "style?" }`

Read [references/spec-format.md](./references/spec-format.md) only when you need the exact Excalidraw CLI spec shapes or examples.

## Rules

- Prefer concise labels that fit inside boxes.
- Pick the semantic diagram type before the render mode.
- Name the diagram using the user’s actual format when possible, for example `Order State Diagram`, not `Order Flowchart`, if the intent is state transitions.
- If the request is ambiguous and the risk of choosing the wrong diagram is meaningful, ask one short clarifying question.
- If the request is only lightly underspecified, make a reasonable choice and keep the structure simple.
- Default `kind` values:
  - `ui`
  - `logic`
  - `data`
  - `success`
  - `warning`
  - `error`
- Default `shape` values:
  - `rectangle`
  - `diamond`
- For `architecture`, prefer grouping nodes into columns by `group`.
- For `sequence`, keep actor count low unless the user explicitly wants a large diagram.
- For `state`-style diagrams rendered through `flowchart`, represent states as stable nodes and transitions as labeled edges. Avoid turning them into generic procedural steps.
- For `swimlane`, `ER`, `org`, `gantt`, and similar formats, prefer direct Excalidraw authoring over a lossy CLI mapping.

## CLI Notes

- The CLI is bundled at [scripts/excalidraw_cli.js](./scripts/excalidraw_cli.js).
- It writes a valid `.excalidraw` JSON file directly.
- It does not publish share links; this skill is for local file generation.
- The CLI is best treated as a renderer for a subset of diagram families, not as the full taxonomy.
