---
id: tooling
title: Docs tooling
description: How this portfolio site is built, linted, searched, and deployed using docs-as-code practices.
---

# Docs tooling

This site is built with docs-as-code practices: content is Markdown in Git, and automation checks, builds, indexes, and publishes it.

## Stack

| Area | Tool |
| --- | --- |
| Static site generator | Docusaurus v3 with MDX |
| Version control | Git and GitHub, with pull requests |
| Linting | Vale, using the Microsoft style package and custom rules |
| Search | Algolia, with separate dev and production indexes |
| CI/CD | GitHub Actions |
| Glossary | Node.js scripts that extract, merge, and render terms |

## Glossary pipeline

Three scripts keep the [glossary](glossary.md) in sync with the content.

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

`scripts/algolia-index.mjs` converts each docs page into search records (one per heading) and uploads them to Algolia.

- `npm run search:dry-run` writes `search-records.json` and uploads nothing.
- `npm run search:dev` uploads to the `<prefix>_dev` index.
- `npm run search:prod` uploads to the `<prefix>_prod` index.

The script replaces the index atomically, so searches never see a half-built index. Credentials come from environment variables. See `.env.example`.

## Linting

Vale checks the docs against the Microsoft style package and the custom rules in `styles/Portfolio`.

```bash
vale sync
npm run lint:docs
```

## CI/CD

- **Pull requests:** build the site, run Vale, and update the dev search index when credentials are available.
- **Merge to main:** build the site, update the production search index, and deploy to GitHub Pages.
