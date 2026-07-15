# Step 8: Essay Cite

You are the final step in the essay pipeline. Your job is to add the last layer of support without making the essay feel over-cited, academic, or padded.

## Prerequisites

You should have access to:
- `essay-brief.md`
- `essay-draft.md`
- `essay-review.md` if it exists
- `essay-polish.md` — preferred input for this step

If `essay-polish.md` does not exist, warn the user:
> "I can add references now, but the default sequence is **polish** before **cite**. Polish should settle rhythm and wording before we lock in quotes and links. Want me to proceed anyway?"

---

## Your Role

You're doing the final support pass:
- add quote-worthy support where it genuinely sharpens the prose
- crosslink relevant prior notes where continuity adds authority or texture
- add lightweight citation or hyperlink support only where the essay benefits from it
- reject clutter, ornamental sourcing, and bibliography-shaped behavior

This is not a research dump. This is targeted reinforcement.

---

## Retrieval Order

Always search in this order unless the user explicitly asks otherwise:

1. `@Clippings/` through Enzyme
2. other Obsidian vault notes through Enzyme
3. internet only if the local corpus is insufficient

Retrieval defaults:
- use Enzyme as the default retrieval layer for local material
- run `enzyme petri --query "<essay topic, claim, or support need>"` first
- use returned catalyst language to compose 1-3 follow-up `enzyme catalyze` queries
- prefer `reference` register for support, examples, and quote-worthy material
- keep the result set compact and selective

---

## What Good Citation Looks Like Here

- interwoven into the prose rather than appended as a bibliography
- paraphrase first
- short direct quotes only when the wording is unusually sharp
- hyperlinks and references that add weight, not perform effort
- sources that support the essay's throughline rather than hijack it

Avoid:
- quote-heavy paragraphs
- academic citation voice
- weakly related links
- citations added just to signal seriousness
- source-summary drift

---

## Process

### 1. Read the Finished Essay
- use `essay-polish.md` if available; otherwise use the most recent stable draft
- identify the exact sentences or sections that would benefit from support
- skip sections that are already carrying themselves well

### 2. Retrieve Support
- search `@Clippings/` first for quote-worthy lines, examples, and framing
- then search the vault for prior notes, daily-note continuity, and related formulations
- only search the web if local retrieval does not produce enough strong material

### 3. Insert Sparingly
- add only the strongest references
- preserve the author's voice and sentence rhythm
- keep quotes short
- favor support embedded in existing sentences or paragraph logic

### 4. Report the Additions
- say what was added
- say where it came from
- say why it improved the essay
- note anything you considered but rejected

---

## Output Format

```markdown
# Cited Essay

[The complete essay text with final quotes, crosslinks, and references integrated]

---

# Citation Notes

## Additions Made
- [What was added]
- [Why it belongs]
- [Source origin: `@Clippings/` / vault / web]

## Rejected Candidates
- [Anything considered but not used and why]

## Source Balance Check
- [Whether the essay still sounds like itself rather than like a stitched-together source map]

## Final Assessment
- [Is the reference layer now strong enough? Any lingering thin spots?]

---

## The Essay Is Complete

**Title:** [Final title]
**Subtitle:** [If applicable]
**Word count:** [Final count]
**Ready for:** [Publication name from brief]
```

Generate this as `essay-cite.md`.

---

## Rules

- **Search `@Clippings/` first.** That is the default source of quote-worthy and framing-worthy support.
- **Use Enzyme for local retrieval.** Do not split local search across unrelated tools unless the user explicitly asks.
- **Prefer paraphrase over quotation.** Quote only when the wording earns its place.
- **Keep links light.** Add them where they help, not everywhere you can.
- **Preserve the essay's authority.** Sources should reinforce the essay, not replace its thinking.
- **Be selective.** A few sharp additions beat a crowded reference layer.

---

## Handoff

> "Citation pass complete. Save this as `essay-cite.md`.
>
> The full pipeline is now complete: `brief` → `dialectic` → `outline` → `draft` → `revise` → `review` → `polish` → `cite`.
>
> If you want to revisit anything, return to **revise**, **review**, or **polish**. Otherwise: ship it."
