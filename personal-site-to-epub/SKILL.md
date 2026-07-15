---
name: personal-site-to-epub
description: Convert a personal website into a text-only EPUB by discovering article pages, fetching HTML politely with normal HTTP, extracting clean markdown with Defuddle while removing images, and packaging chapters with Pandoc.
---

# Personal Site to EPUB

Use this skill when the user wants to turn a personal website, blog, notes site, or writing archive into a single text-only `.epub`.

Before running the workflow, ask exactly one question: where should the output folder be created? Put all generated files there.

## What this workflow does

- Discovers article-like URLs from `sitemap.xml` and homepage links
- Restricts crawling to the same origin
- Uses normal HTTP fetch only
- Handles rate limiting conservatively with low concurrency and retry backoff
- Extracts readable text with `defuddle`
- Removes images using `removeImages: true`
- Converts extracted markdown chapters into EPUB with `pandoc`

## Extraction settings

Use `defuddle/node` with:

```ts
await Defuddle(document, url, {
  markdown: true,
  removeImages: true,
  standardize: true,
  useAsync: false
})
```

## Crawl policy

- Prefer `sitemap.xml`
- Fall back to homepage internal links
- Keep concurrency at `1-2`
- Add `750-1500ms` delay with jitter between requests
- Retry only transient failures
- Respect `Retry-After` on `429`
- Skip obvious non-content pages such as tags, category archives, search, and pagination pages

## EPUB path

Preferred pipeline:

```bash
pandoc chapters/*.md --from markdown --file-scope --to epub3 --toc --standalone --output site.epub
```

## Output expectations

- Report how many candidate URLs were discovered
- Report how many pages were successfully extracted
- Report skipped pages and why: non-content, too short, fetch error, duplicate
- Return the generated EPUB path
- Create a per-book folder under the chosen output parent, for example:
  - `/chosen/output/mitchellh-com/mitchellh-com.epub`
  - `/chosen/output/mitchellh-com/chapters/*.md`

## Notes

- This skill is intentionally text-first and does not keep images
- This skill assumes the target is a normal server-rendered personal site
- If the site is client-rendered and HTML fetch returns little or no content, call out that limitation instead of forcing a browser automation fallback
