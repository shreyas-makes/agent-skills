---
name: ascii-diagrams
description: "Inline ASCII diagrams only. Use when the user explicitly asks for ASCII, terminal-native diagrams, or a quick text diagram in the reply. Not for Mermaid, Excalidraw, tldraw, images, or general explanations."
---

# ASCII Diagrams

Use this skill for diagrams that should appear inline in the CLI response.
Do not use it for Excalidraw or tldraw artifacts.

## Overview

Answer with a short ASCII diagram first, then a concise explanation.
Prefer visual structure over prose when describing flows, architecture, or logic.

## Default Output Pattern

1. Diagram first in a fenced code block for alignment.
2. Legend only if needed.
3. Concise explanation that maps the diagram back to the question.
4. Optional next check if one validation step would help.

## Choose a Diagram Type

Use the smallest diagram that answers the question:

- Flowchart: branching logic, error paths, validation, "what happens when..."
- Sequence diagram: request/response, streaming, callbacks, cancellation, distributed coordination
- Component diagram: modules/services and their responsibilities
- Pipeline diagram: stage-by-stage compute or data movement
- State machine: lifecycle or state transitions
- Side-by-side: comparisons like old/new or A/B

## Templates

### Sequence

```text
Client -> HTTP Handler (rank0) -> All Ranks: generate loop
Client <- HTTP Handler (rank0) <- rank0: stream chunks
```

### Flowchart

```text
request
  |
  v
parse -> validate -> route -> run -> shape response -> send
                 \-> error -> JSON error
```

### Component Map

```text
api/ -> model_provider -> tool_fixes -> mlx_lm
```

### Side-by-Side

```text
LEFT (A)                        RIGHT (B)
---------                       ---------
...                             ...
```

## Rules

- Keep diagrams tight: usually 10-30 lines.
- Include the happy path and, if relevant, the most important failure path.
- Use stable labels and avoid vague boxes.
- Mark assumptions in-diagram when needed.
- Stay terminal-native: no external files, no GUI artifacts, no renderer-specific instructions.
