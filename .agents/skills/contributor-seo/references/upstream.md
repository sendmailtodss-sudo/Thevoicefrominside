# Contributor metadata review checklist

- Compare each page's title and description with its visible purpose. Keep them specific to the page and write them in its language.
- Check the document language and any alternate-language links against the routes that actually exist. When a route declares a canonical URL, verify that it matches the intended address and that translated pages point to their intended language versions.
- Check heading order and relevant internal links. Where structured data is present, compare it with the visible page and preserve example labels. Keep draft content and synthetic results out of public claims.
- Verify `public/robots.txt` still disallows crawling and the local preview still sends `X-Robots-Tag: noindex`. Run `node --test tests/dev-server.test.mjs` to check the preview response. Use local evidence for link and metadata checks.
- Note the route, source file, observed behavior and proposed change for each finding. Record which checks depend on a separately authorized production review.

The technical and on-page checks draw on the MIT-licensed `seo` skill published by `affaan-m` in ECC. The workflow above is written for this contributor checkout. [Pinned upstream skill](https://github.com/affaan-m/ECC/blob/4adeee6732a12d1540f49a4d50a38ce8c97f9a53/skills/seo/SKILL.md)
