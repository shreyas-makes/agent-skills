---
name: tool-raindrop-sync
description: "Import Raindrop bookmark URL lists into Obsidian Clippings as clean text Markdown. Use for bookmark-to-note sync or failed import reruns. Not for general web clipping."
---

# Raindrop Sync

Use this skill when the user has a pasted URL list from Raindrop and wants clean Obsidian clippings.

## What this workflow does

- Uses the vault script at `Clippings/import_defuddled_clippings.py`
- Fetches each URL through `defuddle.md`
- Removes images from the saved Markdown
- Saves notes into `Clippings/`
- Skips `linkedin.com`, `x.com`, `twitter.com`, `youtube.com`, `youtu.be`
- Skips obvious binary assets and Raindrop file endpoints
- Can write a rerunnable failed-URL list

## Preconditions

- Run this from the Obsidian vault root that contains `Clippings/`
- Confirm `Clippings/import_defuddled_clippings.py` exists; if missing, recreate it before running

## Recommended run

Save the provided URLs to a text file in `Clippings/`, one URL per line, then run:

```bash
python3 "Clippings/import_defuddled_clippings.py" \
  --input "Clippings/raindrop_urls.txt" \
  --workers 1 \
  --delay 3 \
  --retries 3 \
  --retry-backoff 8 \
  --failures-output "Clippings/failed_urls_remaining.txt"
```

## Rerun only failures

If the first run leaves failures, rerun just those:

```bash
python3 "Clippings/import_defuddled_clippings.py" \
  --input "Clippings/failed_urls_remaining.txt" \
  --workers 1 \
  --delay 3 \
  --retries 3 \
  --retry-backoff 8 \
  --failures-output "Clippings/failed_urls_remaining.txt"
```

## Output expectations

- Summarize `Saved`, `Existing`, `Skipped`, and `Failed`
- Mention representative failures and whether they are retryable
- Call out non-retryable cases like PDFs, 404s, LinkedIn denial, or other blocked pages

## Notes

- Prefer slower sequential runs over parallel runs; `defuddle.md` rate-limits aggressively
- Do not import LinkedIn, Twitter/X, or YouTube links even if they appear in the source list
- Keep the final answer focused on what was added to `Clippings/` and what still failed
