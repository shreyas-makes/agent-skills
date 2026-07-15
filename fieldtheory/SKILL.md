---
name: fieldtheory
description: Search the user's local X/Twitter bookmarks for content relevant to their current work. Trigger when the user mentions bookmarks, saved tweets, wants to find something they saved, or asks questions their bookmark history could answer.
---

# Field Theory

Use the `ft` CLI to search and analyze the user's local X/Twitter bookmark archive.

## When to Use This Skill

- User mentions bookmarks, saved tweets, or X/Twitter content they saved
- User asks to find something they bookmarked
- User asks a question their bookmark history could answer
- User wants bookmark stats, patterns, clusters, or insights
- The current task would benefit from prior reading or research context from bookmarks

## Workflow

1. Inspect the current task and infer 2-3 focused search queries.
2. Run `ft search <query>` for each query.
3. Narrow with `ft list` filters when needed.
4. Open specific results with `ft show <id>`.
5. Summarize the findings instead of dumping raw CLI output.

## Commands

```bash
ft search <query>
ft list --author <handle>
ft list --category <category>
ft list --domain <domain>
ft list --after <date> --before <date>
ft show <id>
ft stats
ft viz
ft categories
ft domains
ft ask <question>
```

## Guidelines

- Start broad, then narrow.
- Prefer 2-3 targeted searches over one vague query.
- Look for repeated authors, recurring themes, and changes over time.
- Use `ft show` on the strongest matches before synthesizing conclusions.
- Connect findings back to the user's actual task.
