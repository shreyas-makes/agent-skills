---
name: substack-kindle-epub
description: Build Kindle-safe EPUB files from public Substack publication/archive links. Use when the user asks to turn a Substack, custom-domain Substack archive, publication posts page, or Substack-like public archive into an EPUB for Kindle or Send to Kindle, especially with a less-than-10-MB size cap, public-post-only filtering, image compression, sitemap/archive completeness checks, epubcheck validation, or Kindle E999 delivery failures.
---

# Substack Kindle EPUB

## Workflow

Use this for private/local reading builds. Do not bypass paywalls; include only posts with a fully accessible public body.

1. Resolve the real publication domain. Prefer the custom domain or Substack publication domain over `substack.com/@name/posts`. Use Browser only when HTTP/API probing cannot identify the publication/archive source.
2. Run the bundled builder from a workspace where output should be written:

```bash
/usr/bin/python3 /Users/shreyas/.codex/skills/substack-kindle-epub/scripts/build_substack_kindle_epub.py \
  "https://example.com/archive?sort=top" \
  --title "Publication Title" \
  --author "Author Name" \
  --output-dir .
```

3. Verify the summary: sitemap/archive count, included public posts, skipped paid/inaccessible posts, EPUB size, and validation result.
4. If Send to Kindle reports `E999`, rerun with `--keep-build`, inspect the generated source HTML and run `epubcheck` manually on the EPUB.

## Rules

- Use `sitemap.xml` plus `/api/v1/archive` pagination. Do not trust the first archive page by itself.
- Preserve requested archive ordering, such as `?sort=top`, when the user asks for it.
- Build one EPUB first under 10 MB; split only if a single file cannot fit.
- Localize and compress images before Pandoc packaging.
- Strip Kindle-hostile HTML: scripts, styles, iframes, forms, buttons, `picture/source`, invalid links, `srcset`, and non-raster media.
- Run `epubcheck` when available. File size alone is not a Kindle-safety check.

## References

Read `references/kindle-epub-checklist.md` when debugging Kindle delivery failures or changing the builder.
