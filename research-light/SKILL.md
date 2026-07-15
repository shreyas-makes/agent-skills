---
name: research-light
description: "Targeted research before planning or implementation. Clarifies scope, inspects code/docs, and returns concise evidence-backed findings."
---

$ARGUMENTS

Research this before planning or implementation begins.

## Workflow

### Step 1: Clarify first

Before reading files or starting broader research, identify ambiguities that would change what to investigate.

Use the `question` tool:
- Ask only about real ambiguities in the request
- Use specific choices derived from the input
- Batch questions into one call when possible
- If nothing material is ambiguous, skip questions and proceed

Do not assume the user's proposed solution is correct.

### Step 2: Define the research target

After clarification:
- Identify the core problem
- Separate the problem from any proposed fix
- Form 1-3 concrete research questions
- If important ambiguity remains, use `question` again before continuing

### Step 3: Confirm direction when needed

If the request is non-trivial or the scope changed after clarification, briefly state the research questions and use `question` to confirm direction before continuing.

Skip this for very small, obvious requests.

### Step 4: Research efficiently

Default to direct local research first.

Use:
- `glob` to find relevant files
- `grep` to find patterns, APIs, configs, or related implementations
- `read` to inspect the most relevant files
- `multi_tool_use.parallel` for independent searches/reads
- `webfetch` for official docs when libraries, frameworks, or APIs are involved

Use the `task` tool only if the work is broad enough to justify a subagent:
- `explore` for focused codebase exploration
- `general` for broader multi-source research

Research the underlying problem first, not only the requested solution.

### Step 5: Synthesize

Summarize:
- what is confirmed
- what is still uncertain
- whether the user's proposed solution is appropriate
- the simplest likely-correct path

If sources conflict, say which one you trust more and why.

### Step 6: Stress-test lightly

Call out concrete risks only if they are real:
- regressions
- compatibility issues
- missed edge cases
- performance concerns
- UX/accessibility concerns

Do not pad this section.

## Output format

### Answer
Direct answer to the request.

### Evidence
Short snippets or quotes with file paths or URLs.

### Sources
- Local file paths
- URLs

### Related
Only include genuinely useful related findings.

### Downsides & Risks
Only include if there are meaningful tradeoffs.

## After research

Do not start implementation unless the user asked for it.

If implementation is the natural next step, ask whether to proceed.

## Rules

- Prefer local code and official docs over commentary
- Use `question` only when it would materially change the research
- Prefer `glob`/`grep`/`read` over shell search
- Use `multi_tool_use.parallel` whenever searches or reads are independent
- Keep the amount of research proportional to the task
- Keep outputs concise and evidence-based
