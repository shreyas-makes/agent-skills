---
name: research-deep
description: "Deep research before planning. Clarifies ambiguities, runs parallel code/docs/web research, checks back in, and synthesizes evidence-backed recommendations."
---

$ARGUMENTS

Research this thoroughly before any planning or implementation begins.

## Workflow

### Step 1: Clarify before researching (mandatory)

Before reading files or launching subagents, identify every ambiguity that could materially change the research:
- scope
- intent
- constraints
- tradeoffs
- whether a proposed solution is required or just a hypothesis
- whether adjacent systems are in scope

Use the `question` tool:
- Ask short, specific questions derived from the actual request
- Use choices, not open-ended prompts
- Batch all clarification into a single call when possible
- If ambiguity remains after the answer, ask again before researching

Do not begin research until clarification is complete.

### Step 2: Parse intent

With the answers in hand:
- Identify the core problem distinct from the proposed solution
- Note whether clarification changed scope or priorities
- Identify remaining uncertainties
- Form 2-4 concrete research questions

If anything still matters and remains unclear, use `question` again.

### Step 3: Confirm direction (mandatory)

State the research questions to the user in compact form and use `question` to confirm that this is the right direction before launching research.

Give the user a quick way to correct scope or priorities.

### Step 4: Launch parallel research

Choose the smallest set of tracks that fully covers the problem.

Possible tracks:
- Codebase research
- Documentation research
- Web research
- Dependency/version research
- UX/UI research when user-facing behavior is involved

Use direct tools when the scope is manageable:
- `glob`
- `grep`
- `read`
- `webfetch`
- `multi_tool_use.parallel`

Use the `task` tool when the problem is broad, multi-system, or naturally separable:
- `explore` for codebase discovery
- `general` for broader multi-source research

Suggested subagent roles when useful:
- Codebase agent: relevant files, patterns, configs, dependencies, existing implementations
- Docs agent: official docs, release notes, upgrade guides, API references
- Web agent: authoritative issue threads, source discussions, examples, ecosystem guidance
- Dependency agent: local versions, compatibility constraints, breaking changes
- UX/UI agent: existing interaction and visual patterns, accessibility implications, consistency risks

Each subagent should return:
- what it found
- where it found it
- key snippets
- confidence level
- unresolved uncertainties

Research the problem first, not only the proposed fix.

### Step 5: Check in after research (mandatory)

Before synthesizing, use `question`:
- summarize the main finding in 1-2 sentences
- surface anything surprising, contradictory, or scope-changing
- ask the user to react using concrete options

This step is especially important if the findings contradict the user's initial framing.

### Step 6: Synthesize

Combine findings across code, docs, dependencies, and web:
- separate confirmed facts from assumptions
- resolve contradictions
- state which sources are most trustworthy
- evaluate any proposed solution explicitly
- recommend the simplest correct path

If the proposed solution is unnecessary, overly complex, or aimed at the wrong problem, say so directly.

### Step 7: Stress-test the recommendation

Actively look for concrete downsides:
- regressions
- compatibility breaks
- upgrade hazards
- operational complexity
- maintenance burden
- edge cases
- performance costs
- UX/accessibility degradation

Be specific. Prefer concrete failure modes over vague warnings.

## Output format

### Answer
Direct response to what was asked.

### Evidence
Relevant snippets, quotes, or data with file paths or URLs.

### Sources
- File paths for codebase findings
- URLs for docs/web findings

### Related
Only include material the user should genuinely know.

### Downsides & Risks
Specific tradeoffs and what could go wrong.

## After research

Do not start implementation automatically unless the user asked for it.

If planning or implementation is the likely next step:
- ask whether to proceed, or
- create a concise `todowrite` plan if the user wants execution next

## Rules

- Use `question` at Steps 1, 3, and 5 at minimum
- Questions must be specific to the actual request
- Prefer primary sources: local code, official docs, release notes, source repos
- Prefer `glob`/`grep`/`read` over shell search
- Use `multi_tool_use.parallel` for independent reads and searches
- Use `task` only when the breadth of the problem justifies subagents
- Match research depth to the complexity of the problem
- Never anchor on the user's proposed solution without verifying it
- Never pad the output
