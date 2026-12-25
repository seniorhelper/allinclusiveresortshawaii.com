# allinclusiveresortshawaii.com

Static guide site on GitHub Pages (custom domain in `CNAME`).

- Page text lives in `_build/pages/*.page` (JSON header, body, optional FAQ). The hero markup is `_build/hero.part`.
- Run `python3 _build/build.py` to rebuild every page and `sitemap.xml`. Set `"updated"` in a page header when that page really changes.
- `_build/` is not published (Jekyll skips underscore folders). Do not add `.nojekyll`.
- The contact form posts to the lead server. `lead-source.js` must load before `lead-send.js`.
- No analytics or ad scripts. If one is added, update the CSP in `build.py` and the privacy page first.
