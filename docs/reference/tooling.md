# Docs tooling

> How this portfolio site is built, linted, searched, and deployed using docs-as-code practices.

This site is built with docs-as-code practices: content is Markdown in Git, and automation checks, builds, indexes, and publishes it.

## Stack

| Area | Tool |
| --- | --- |
| Static site generator | Docusaurus v3, TypeScript, MDX, and React components |
| Version control | Git and GitHub, with pull requests |
| Linting | Vale, using the Microsoft style package and custom rules |
| Search | Algolia, with separate dev and production indexes |
| CI/CD | GitHub Actions |
| Glossary | Node.js scripts that extract, merge, and render terms |

## MDX and React components

Some pages are MDX files (`.mdx`) that embed React components:

- `AltitudeChecker` is an interactive planner on [Plan your trip](https://asheet23.github.io/portfolio/docs/guides/high-altitude-riding/plan-your-trip.md). It flags nights where the sleeping altitude rises too fast.
- `StaticLink` links to files in the `static` folder and respects the site's base URL, for example in the [hand-written API reference](https://asheet23.github.io/portfolio/docs/api/reference.md).

## Generated API reference

The portfolio has two references for the Trip Planner API. The [hand-written API reference](https://asheet23.github.io/portfolio/docs/api/reference.md) explains each endpoint in prose. The [API reference generated from OpenAPI](../api-reference/trip-planner-api.info.mdx) is produced by a plugin.

`static/openapi/trip-planner.yaml` is the source for the generated API pages in `docs/api-reference`. After changing the specification, run `npm run api:generate` to clear and regenerate those pages. Don't edit generated pages directly; update the OpenAPI file instead. The API is fictional, so the generated reference hides the request-send control.

## LLM-readable documentation

The `docusaurus-plugin-llms` plugin generates `llms.txt` and `llms-full.txt` in the site output during a production build, along with a Markdown copy of each page. Pages that have a Markdown copy show a menu to view or copy it. The generated API reference is excluded because its Markdown contains only components. The hand-written API reference and the OpenAPI file cover the same content.

## Glossary pipeline

Three scripts keep the [glossary](https://asheet23.github.io/portfolio/docs/reference/glossary.md) in sync with the content.

| Script | What it does |
| --- | --- |
| `extract-glossary-terms.mjs` | Scans the docs for bold terms and writes candidate terms to `glossary/candidates.json`. |
| `merge-glossary.mjs` | Adds new candidates to `glossary/glossary.json` with an empty definition, and never overwrites existing definitions. |
| `build-glossary-page.mjs` | Generates the glossary page with A-Z navigation from terms that have definitions. |

```bash
npm run glossary:extract
npm run glossary:merge
# Fill in definitions for new terms in glossary/glossary.json, then:
npm run glossary:build
```

`npm run build` always regenerates the glossary page first.

## Search indexing

`scripts/algolia-index.mjs` converts each docs page into search records (one per heading) in the DocSearch format and uploads them to Algolia. The site's search box reads the same index.

- `npm run search:dry-run` writes `search-records.json` and uploads nothing.
- `npm run search:dev` uploads to the `<prefix>_dev` index.
- `npm run search:prod` uploads to the `<prefix>_prod` index.

The script replaces the index atomically, so searches never see a half-built index. Production builds search the `_prod` index, and local builds search the `_dev` index. Credentials come from environment variables. See `.env.example`.

## Linting

Vale checks the docs against the Microsoft style package and the custom rules in `styles/Portfolio`. The config shows warnings and errors, and skips suggestions.

Three Microsoft rules are turned off on purpose, and the reasons are in `.vale.ini`:

| Rule | Why it's off |
| --- | --- |
| `FirstPerson` | A portfolio is written in my own voice. |
| `HeadingAcronyms` | Terms such as API and MDX are what developers search for in headings. |
| `GeneralURL` | The audience is developers, so "URL" is the correct term. |

```bash
vale sync
npm run lint:docs
```

## CI/CD

- **Pull requests:** build the site, run Vale, and update the dev search index when the Algolia configuration and required secrets are available.
- **Pushes to `main`:** build the site, update the production search index when configured, and publish the build to the `gh-pages` branch for GitHub Pages.

See the [docs build and deployment case study](https://asheet23.github.io/portfolio/docs/case-studies/docs-build-and-deployment.md) for the workflow decisions and trade-offs, and the [documentation standards](https://asheet23.github.io/portfolio/docs/reference/documentation-standards.md) for the contribution checklist.
