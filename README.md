# Documentation portfolio

A documentation portfolio by [Asheet Jena](https://in.linkedin.com/in/asheetjenaofficial), built with Docusaurus v3.

All content is original and written for this portfolio. It contains no employer code, content, or credentials.

## What is in this repo

| Path | What it is |
| --- | --- |
| `docs/guides/high-altitude-riding/` | A task-based guide for planning and riding a motorcycle at high altitude |
| `docs/concepts/` | A concept page explaining how altitude affects the rider and the engine |
| `docs/api/` and `static/openapi/` | A fictional Trip Planner API: authentication, reference, release notes, migration guide, and OpenAPI file |
| `docs/reference/` | The generated glossary and a page describing the tooling |
| `scripts/` | Glossary pipeline and Algolia indexing scripts (Node.js) |
| `.vale.ini`, `styles/` | Vale linting configuration and custom rules |
| `.github/workflows/` | CI and GitHub Pages deployment |

## Run it locally

Requires Node.js 20 or later.

```bash
npm install
npm start
```

Build the production site:

```bash
npm run build
npm run serve
```

## Glossary

```bash
npm run glossary:extract   # find candidate terms in the docs
npm run glossary:merge     # add new terms to glossary/glossary.json
npm run glossary:build     # regenerate docs/reference/glossary.md
```

## Search indexing (Algolia)

1. Copy `.env.example` to `.env` and add your Algolia app ID and admin key.
2. Run a dry run to inspect the records: `npm run search:dry-run`
3. Upload to the dev or production index: `npm run search:dev` or `npm run search:prod`

## Lint the docs

```bash
vale sync
npm run lint:docs
```

## Deploy

1. Replace `YOUR-GITHUB-USERNAME` in `docusaurus.config.js`.
2. In the GitHub repo settings, set Pages to deploy from GitHub Actions.
3. Optional: add `ALGOLIA_APP_ID` and `ALGOLIA_ADMIN_KEY` as repository secrets to enable search indexing in CI.

## Professional work samples

My professional documentation is separate from this repo. See the [Work samples](docs/work-samples.md) page.

## License

[MIT](LICENSE)
