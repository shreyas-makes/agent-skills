---
name: write-a-prd
description: "Draft or refine a PRD for a specific feature/product change after discovery. Use for PRDs and GitHub issue drafts with requirements, scope, decisions, and tests. Not for implementation plans or casual brainstorming."
---

# Write a PRD

Follow this workflow when asked to produce a PRD. Skip steps only when they are clearly unnecessary for the request.

## Workflow

1. Ask for a detailed problem description
- Ask the user for a long, detailed description of the problem they want to solve.
- Ask for any potential solution ideas they already have.

2. Explore the repository
- Inspect the codebase to verify assertions and understand current behavior.
- Summarize what exists today, what is missing, and constraints that matter for implementation.

3. Interview relentlessly until alignment
- Interrogate assumptions, edge cases, actors, constraints, rollouts, migrations, and failure modes.
- Walk each branch of the design tree and resolve dependencies one decision at a time.
- Continue until you and the user reach explicit shared understanding.

4. Propose deep modules and validate scope
- Sketch the major modules to build or modify.
- Look for opportunities to extract deep modules with simple, stable, testable interfaces.
- Treat a deep module as one that encapsulates substantial functionality behind a small interface that rarely changes.
- Confirm proposed modules with the user.
- Confirm which modules the user wants tested.

5. Draft the PRD as a GitHub issue
- Once understanding is complete, write the PRD using the template below.
- Present the PRD in GitHub issue-ready Markdown.

## PRD Template

```markdown
## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

Example:
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)

## Out of Scope

A description of the things that are out of scope for this PRD.

## Further Notes

Any further notes about the feature.
```

## Output Requirements

- Keep the PRD user-centered and implementation-aware.
- Ensure user stories are extensive and comprehensive.
- Ensure implementation and testing decisions are concrete and reviewable.
- Exclude source file paths and code snippets from the PRD.
- If information is missing, ask targeted follow-up questions before finalizing the PRD.
