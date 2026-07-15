---
name: "context7"
description: "Use when the user asks to use Context7, context7-cli, or `c7`, or when they want current library/framework/package reference docs, API docs, or up-to-date examples for how something works in a specific technology."
---

# Context7 Skill

Use Context7 when the answer should come from current documentation rather than model memory.

## When to use

- The user explicitly says `use context7`, `use context7-cli`, or `use c7`.
- The user asks how something works in a library, framework, SDK, or package and wants reference-doc-backed guidance.
- The user wants the latest docs, official API usage, or examples for a specific dependency.

## Tool entrypoint

Use the bundled wrapper:

```bash
export CODEX_HOME="${CODEX_HOME:-$HOME/.codex}"
"$CODEX_HOME/skills/context7/scripts/context7.sh" --help
```

The wrapper prefers an installed `c7` binary.
If `c7` is not on `PATH`, set `CONTEXT7_CLI_REPO` to a local checkout of `context7-cli`.

## Core workflow

1. If the library ID is unclear, search first:

```bash
"$CODEX_HOME/skills/context7/scripts/context7.sh" search react
```

2. Query the docs with a focused question:

```bash
"$CODEX_HOME/skills/context7/scripts/context7.sh" react "how to use hooks"
```

3. If you already know the exact Context7 library ID, use it directly:

```bash
"$CODEX_HOME/skills/context7/scripts/context7.sh" /facebook/react "useEffect cleanup examples"
```

## Output guidance

- Keep queries narrow. Prefer `routing with loaders` over `tell me about react router`.
- When search returns multiple plausible libraries, pick the best match and say that choice is an inference.
- Summarize the retrieved docs for the user instead of dumping raw output unless they ask for raw reference text.
- If the user wants structured data, pass `--type json`.

## Troubleshooting

- If Context7 rate-limits or denies the request, tell the user to set `CONTEXT7_API_KEY`.
- If the wrapper cannot find `c7`, install `c7` on `PATH` or set `CONTEXT7_CLI_REPO=/absolute/path/to/context7-cli`.
