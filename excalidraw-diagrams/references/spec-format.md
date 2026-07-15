# Spec Format

The bundled CLI accepts a single JSON object.

Important: the CLI supports only three render modes:

- `flowchart`
- `architecture`
- `sequence`

These are **render modes**, not the full set of semantic diagram formats the user may ask for. Choose the semantic format first, then map it to the nearest render mode only if the mapping is faithful.

## Semantic Format To Render Mode Mapping

Use the CLI when the requested diagram fits one of these mappings.

### `flowchart` render mode

Good semantic fits:

- flowchart
- workflow diagram
- process diagram
- decision tree
- activity diagram
- state diagram
- state machine
- transition diagram
- dependency graph

### `architecture` render mode

Good semantic fits:

- architecture diagram
- system context diagram
- container diagram
- component diagram
- deployment diagram
- infrastructure diagram
- network diagram
- module diagram
- package diagram

### `sequence` render mode

Good semantic fits:

- sequence diagram
- communication diagram with explicit interaction order
- timing or timeline-style interaction trace

## Use Direct Excalidraw Elements Instead Of The CLI

Do not squeeze these into the CLI unless the user explicitly wants a simplified approximation:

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

## Flowchart

```json
{
  "type": "flowchart",
  "title": "Web App Auth Flow",
  "subtitle": "Login, verification, and session access",
  "nodes": [
    { "id": "login", "label": "Login Form", "kind": "ui" },
    { "id": "verify", "label": "Valid credentials?", "kind": "logic", "shape": "diamond" },
    { "id": "session", "label": "Issue Session", "kind": "data" },
    { "id": "app", "label": "App Access", "kind": "success" },
    { "id": "fail", "label": "Show Error", "kind": "error" }
  ],
  "edges": [
    { "from": "login", "to": "verify", "label": "submit" },
    { "from": "verify", "to": "session", "label": "yes" },
    { "from": "verify", "to": "fail", "label": "no", "style": "dashed" },
    { "from": "session", "to": "app", "label": "set cookie" }
  ]
}
```

For state-style diagrams rendered with `flowchart`, model states as nodes and transitions as labeled edges.

## Architecture

```json
{
  "type": "architecture",
  "title": "System Architecture",
  "groups": [
    { "id": "client", "label": "Client", "kind": "ui" },
    { "id": "backend", "label": "Backend", "kind": "logic" },
    { "id": "data", "label": "Data", "kind": "data" }
  ],
  "nodes": [
    { "id": "web", "label": "Web App", "group": "client", "kind": "ui" },
    { "id": "api", "label": "API", "group": "backend", "kind": "logic" },
    { "id": "jobs", "label": "Worker", "group": "backend", "kind": "warning" },
    { "id": "db", "label": "Postgres", "group": "data", "kind": "data" }
  ],
  "edges": [
    { "from": "web", "to": "api", "label": "HTTPS" },
    { "from": "api", "to": "db", "label": "queries" },
    { "from": "api", "to": "jobs", "label": "enqueue" }
  ]
}
```

## Sequence

```json
{
  "type": "sequence",
  "title": "OAuth Login",
  "actors": [
    { "id": "user", "label": "User", "kind": "ui" },
    { "id": "app", "label": "App", "kind": "logic" },
    { "id": "provider", "label": "OAuth Provider", "kind": "warning" }
  ],
  "messages": [
    { "from": "user", "to": "app", "label": "Click Sign In" },
    { "from": "app", "to": "provider", "label": "Redirect for auth" },
    { "from": "provider", "to": "app", "label": "Callback with code", "style": "dashed" },
    { "from": "app", "to": "user", "label": "Session established" }
  ]
}
```

## Conventions

- `kind` controls colors.
- `style` can be omitted or set to `dashed`.
- `shape` is only relevant for flowchart and architecture nodes.
- Unknown fields are ignored.
