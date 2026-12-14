# Documentation Portfolio

A documentation portfolio by [Asheet Jena](https://in.linkedin.com/in/asheetjenaofficial), built with Docusaurus v3, TypeScript, MDX, and React.

**Live site:** [https://asheet23.github.io/portfolio/](https://asheet23.github.io/portfolio/)

All content is original and written for this portfolio. It contains no employer code, content, or credentials.

## What is in this repository

| Path | Description |
| --- | --- |
| `docs/guides/high-altitude-riding/` | A task-based guide for planning and riding a motorcycle at high altitude |
| `docs/concepts/` | A concept page explaining how altitude affects the rider and the engine |
| `docs/api/` and `static/openapi/` | A fictional Trip Planner API with hand-written authentication, endpoint reference, release notes, and migration guide, plus the OpenAPI file |
| `docs/api-reference/` | API reference generated from the OpenAPI file by a plugin (don't edit by hand; run `npm run api:generate`) |
| `docs/case-studies/` | Case studies on onboarding, the CI/CD workflow, AI-assisted documentation, search automation, and migration guide tooling |
| `docs/work-samples/` | An MDX content-reuse sample |
| `docs/reference/documentation-standards.md`, `CONTRIBUTING.md` | Writing standards and the docs-as-code contribution checklist |
| `docs/reference/` | The generated glossary and a page describing the documentation tooling |
| `src/components/`, `src/clientModules/`, `src/theme/` | React components and browser scripts: altitude checker, base-URL-aware link, feedback widget, Markdown menu, link previews, and image viewer |
| `scripts/` | Glossary pipeline and Algolia indexing scripts (Node.js) |
| `.vale.ini`, `styles/` | Vale linting configuration and custom rules |
| `.github/workflows/` | GitHub Actions workflows for CI and deployment |

## Run locally

Requires Node.js 20 or later.

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm start
```

Build the production site:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run serve
```

## Glossary

The glossary pipeline extracts candidate terms from the documentation and generates the glossary page.

```bash
npm run glossary:extract   # Find candidate terms in the docs
npm run glossary:merge     # Add new terms to glossary/glossary.json
npm run glossary:build     # Regenerate docs/reference/glossary.md
```

## Search (Algolia)

The search box and the indexing script use two separate Algolia indexes: `<prefix>_dev` for local work and `<prefix>_prod` for the deployed site.

1. Create an Algolia application. Copy `.env.example` to `.env` and add the application ID, the admin API key (for the indexing script), and a search-only API key (for the site).
2. Run a dry run to inspect the records:

   ```bash
   npm run search:dry-run
   ```

3. Upload records to the development or production index:

   ```bash
   npm run search:dev
   npm run search:prod
   ```

4. Rebuild the site. When `ALGOLIA_APP_ID` and `ALGOLIA_SEARCH_KEY` are set, the search box appears in the navbar. Production builds query the `_prod` index and local builds query the `_dev` index.

Keep the admin key in `.env` or GitHub Actions secrets only. Do not commit `.env` or credentials to the repository.

## Lint the documentation

Run Vale to check the documentation:

```bash
vale sync
npm run lint:docs
```

## Deployment

The portfolio is hosted on GitHub Pages:

[https://asheet23.github.io/portfolio/](https://asheet23.github.io/portfolio/)

The repository uses two GitHub Actions workflows:

- **CI (`ci.yml`):** Runs on pull requests and pushes to `main`. It builds the website and lints the documentation using Vale. On pull requests, it also updates the dev search index when the Algolia secrets exist.
- **Deploy (`deploy.yml`):** Runs on pushes to `main`. It builds the production website, updates the Algolia production index when the secrets exist, and publishes the generated files to the `gh-pages` branch.

To publish changes:

1. Commit your changes to the `main` branch.
2. Push the changes to GitHub.
3. GitHub Actions builds the website and updates the `gh-pages` branch.
4. GitHub Pages publishes the updated website.

GitHub Pages must be configured to deploy from the `gh-pages` branch, using the root (`/`) directory. The repository must be public when using GitHub Free.

**Optional search setup:** add these as GitHub Actions repository secrets: `ALGOLIA_APP_ID`, `ALGOLIA_ADMIN_KEY`, and `ALGOLIA_SEARCH_KEY`.

## Professional work samples

My professional documentation is separate from this repository. See the [Work samples](docs/work-samples.md) page.

## Contribution guide

See [CONTRIBUTING.md](CONTRIBUTING.md) for the local workflow and pull request checklist. The published [documentation standards](docs/reference/documentation-standards.md) describe the writing, API, accessibility, and maintenance conventions.

## License

[MIT](LICENSE)
