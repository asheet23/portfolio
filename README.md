# Documentation Portfolio

A documentation portfolio by [Asheet Jena](https://in.linkedin.com/in/asheetjenaofficial), built with Docusaurus v3 and TypeScript.

**Live site:** [https://asheet23.github.io/portfolio/](https://asheet23.github.io/portfolio/)

All content is original and written for this portfolio. It contains no employer code, content, or credentials.

## What is in this repository

| Path | Description |
| --- | --- |
| `docs/guides/high-altitude-riding/` | A task-based guide for planning and riding a motorcycle at high altitude |
| `docs/concepts/` | A concept page explaining how altitude affects the rider and the engine |
| `docs/api/` and `static/openapi/` | A fictional Trip Planner API, including authentication, API reference, release notes, migration guide, and OpenAPI file |
| `docs/reference/` | The generated glossary and a page describing the documentation tooling |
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

## Search indexing (Algolia)

1. Copy `.env.example` to `.env` and add your Algolia application ID and admin API key.
2. Run a dry run to inspect the records:

   ```bash
   npm run search:dry-run
   ```

3. Upload records to the development or production index:

   ```bash
   npm run search:dev
   npm run search:prod
   ```

Keep API keys in environment variables or GitHub Actions secrets. Do not commit `.env` or credentials to the repository.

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

- **CI (`ci.yml`):** Runs on pull requests and pushes to `main`. It builds the website and lints the documentation using Vale.
- **Deploy (`deploy.yml`):** Runs on pushes to `main`. It builds the production website, optionally updates the Algolia production search index, and publishes the generated files to the `gh-pages` branch.

To publish changes:

1. Commit your changes to the `main` branch.
2. Push the changes to GitHub.
3. GitHub Actions builds the website and updates the `gh-pages` branch.
4. GitHub Pages publishes the updated website.

GitHub Pages must be configured to deploy from the `gh-pages` branch, using the root (`/`) directory. The repository must be public when using GitHub Free.

**Optional:** Add `ALGOLIA_APP_ID` and `ALGOLIA_ADMIN_KEY` as GitHub Actions repository secrets to enable search indexing in CI and production deployment.

## Professional work samples

My professional documentation is separate from this repository. See the [Work samples](docs/work-samples.md) page.

## License

[MIT](LICENSE)