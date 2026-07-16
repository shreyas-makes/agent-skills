# Kindle EPUB Checklist

- Completeness: compare included post count against sitemap `/p/` URLs and archive pagination.
- Access: include only `audience=everyone`, non-hidden posts with full `body_html`; skip previews and inaccessible pages.
- Size: target one EPUB under 10 MB; compress images before splitting.
- Images: convert readable raster images to JPEG; skip broken URLs, SVG, SVGZ, and unknown media.
- HTML: remove `script`, `style`, `noscript`, `iframe`, `form`, `button`, and `source`; unwrap `picture`; strip all attributes except `href`, `src`, `alt`, and `title`.
- Links: keep only `http`, `https`, and `mailto` links with valid hosts; drop malformed URLs.
- Packaging: run Pandoc with a local `--resource-path`; include title, author, source URL, and cover metadata.
- Validation: run `epubcheck` if installed. Treat errors as blockers for Send to Kindle.
- Kindle E999: first suspect invalid internal/external links, unsupported media, or malformed XHTML, not file size.
