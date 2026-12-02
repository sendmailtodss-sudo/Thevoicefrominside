---
name: contributor-seo
description: Review or update page titles, descriptions, canonicals, language metadata and indexing controls in the public contributor checkout and its private local preview.
---

# Contributor SEO

1. Identify the affected routes and language variants in `public/`. Use repository sources and the local preview with approved public or synthetic content.
2. Check titles, descriptions, heading structure, canonical URLs and language declarations for consistency with the page and its variants. Follow the [review checklist and upstream reference](references/upstream.md).
3. Preserve the preview's `Disallow: /` in `public/robots.txt` and its `X-Robots-Tag` noindex header. Keep the work local and leave production crawling, indexing changes and releases to the separate production workflow.
4. Report each finding with its route, file and suggested fix. If asked to edit, make only the approved local changes and report the routes and checks verified.
