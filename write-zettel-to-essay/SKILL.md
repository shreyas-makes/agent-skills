---
name: write-zettel-to-essay
description: Convert a permanent note that follows `@Templates/Permanent Note Template.md` into an essay by reading linked notes, discovering missing related notes with Enzyme, optionally repairing note connections, and stitching the material into a coherent draft.
---

$ARGUMENTS

# Zettel To Essay

Use this skill when the user wants to turn a permanent note or zettel into an essay.

This skill assumes the source note roughly follows `@Templates/Permanent Note Template.md` with these sections:
- `Idea`
- `Reference notes`
- `Literature notes`
- `Why it matters`
- `Connections`
- `Evidence / Examples`
- `Open questions`
- `Source note`

## What this skill does

It turns a single permanent note into an essay source pack and draft by:

1. reading the anchor note closely
2. harvesting all explicit note links already present in the note
3. using Enzyme to discover adjacent notes the author did not explicitly link yet
4. repairing or enriching the note's `Connections` section when the missing links are high-confidence
5. extracting the throughline, tensions, contrasts, and examples across the note cluster
6. writing an essay that feels like a stitched argument rather than a summary dump

## Inputs

Expected input is one of:
- a note path such as `@Pi agent helps maintain a precise context while executing with agents.md`
- a note title
- a note title plus optional constraints such as audience, target length, angle, or tone

If the target note is ambiguous, ask one short clarifying question before continuing.

## Workflow

### Step 1: Read the source zettel

- Read the target note.
- Confirm it is a permanent note or close enough to the template.
- Treat these as the primary anchors:
  - `Idea`
  - `Why it matters`
  - `Open questions`
  - `Connections`
  - `Evidence / Examples`

If the note is messy, do not stop. Extract the usable idea and continue.

### Step 2: Harvest explicit links first

Before using semantic discovery, collect all explicit note references already present in the zettel.

Look for wikilinks in:
- `Reference notes`
- `Literature notes`
- `Connections`
- `Source note`
- any inline `[[...]]` links elsewhere in the note

Read the most relevant linked notes. Prefer notes that do one of these jobs:
- define the same idea more sharply
- supply a contrast or disagreement
- provide an upstream concept the note builds on
- provide a concrete example or case

Do not read everything blindly. Stay selective.

### Step 3: Use Enzyme to discover missing connections

After reading the source note, run an Enzyme pass.

Default retrieval flow:
- run `enzyme petri --query "<main idea + why it matters + open question>"`
- use the returned catalyst phrases to craft 1-3 follow-up `enzyme catalyze` queries
- prefer `continuity` when recovering the author's prior thinking
- prefer `reference` when looking for supporting notes, examples, or adjacent formulations
- prefer a compact set of 3-8 strong note candidates

Use Enzyme to find:
- notes that restate the same idea in a stronger way
- notes that create a useful contrast or counter-position
- notes that extend the idea into another domain
- examples, anecdotes, or source-heavy notes that can support the essay
- notes that should probably have been linked under `Related`, `Contrasts`, or `Builds on`

Do not force weak semantic matches into the essay.

### Step 4: Repair the note graph when confidence is high

If the note's `Connections` section is sparse, incomplete, or obviously missing strong neighbors, enrich it.

Connection rules:
- add only high-confidence wikilinks
- keep the additions minimal
- place links under the existing buckets:
  - `Related:`
  - `Contrasts:`
  - `Builds on:`
- preserve the author's existing wording and structure
- do not invent relationships that are not supported by the note cluster

If the user asked only for drafting and not note repair, you may skip editing the source note and simply mention the missing connections in your output.

### Step 5: Build the essay source pack

Synthesize the note cluster into four things:

1. `core claim`
   - what is the essay actually arguing
2. `tension`
   - what contradiction, reversal, or shift makes the essay worth reading
3. `support`
   - which notes, examples, or references carry the argument
4. `shape`
   - what sequence best develops the idea

Use the source zettel as the center of gravity. Connected notes should sharpen the idea, not replace it.

### Step 6: Write the essay

Write an essay, not a note summary.

Essay rules:
- lead with tension, not metadata
- keep one main throughline
- use connected notes to deepen, contrast, or exemplify the core idea
- synthesize across notes instead of listing them one by one
- preserve the author's point of view where it is legible
- prefer sharp prose over generic exposition
- end on an unresolved edge, implication, or open question when appropriate

When references help, weave them into the prose naturally. Prefer paraphrase first. Use short direct quotes only when the wording is unusually strong.

## Output format

When you run this skill, produce results in this order:

### 1. Source note
- identify the zettel being transformed

### 2. Connected notes used
- list the explicit links you used
- list the Enzyme-discovered notes you used
- if applicable, list the high-confidence connections you added or recommend adding

### 3. Essay spine
- `Core claim:` one sentence
- `Tension:` one sentence
- `Shape:` 3-6 bullets in order

### 4. Essay
- provide the full essay draft

## Optional file outputs

If the user asks you to write files, default to writing these artifacts at the main root of the Obsidian vault, `/Users/shreyas/Desktop/Shreyas Files/`:
- `/Users/shreyas/Desktop/Shreyas Files/zettel-essay-context.md` — note cluster, thesis, tensions, and candidate references
- `/Users/shreyas/Desktop/Shreyas Files/zettel-essay-outline.md` — the ordered essay structure
- `/Users/shreyas/Desktop/Shreyas Files/zettel-essay-draft.md` — the draft itself

If the user wants a longer iterative writing process after the first draft, use `copy-essay` as the downstream refinement pipeline.

## Rules

- Start with explicit links before semantic discovery.
- Use Enzyme as the default way to discover missing related notes in the vault.
- Prefer a small number of strong notes over a sprawling note dump.
- Repair `Connections` only when the relationship is strong enough to survive future rereading.
- Do not flatten distinctions between `Related`, `Contrasts`, and `Builds on`.
- Do not turn the essay into a bibliography or note inventory.
- Do not summarize every connected note equally.
- Keep the anchor zettel as the essay's center of gravity.
- If the source note is thin, use linked notes and Enzyme-discovered notes to strengthen it, but say where the evidence is still weak.
- When writing output files, place them at the vault root unless the user explicitly asks for a different location.
