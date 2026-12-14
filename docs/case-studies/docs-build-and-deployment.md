---
id: docs-build-and-deployment
title: Case study - Building and publishing this documentation site
sidebar_label: Docs build and deployment
description: How this portfolio's documentation moves from Markdown changes through CI, linting, search indexing, and GitHub Pages deployment.
---

# Case study: Building and publishing this documentation site

:::note Portfolio project
This case study describes the public source repository for this portfolio. The examples use its checked-in configuration and workflows; they don't include secret values.
:::

## The challenge

A documentation site needs a dependable path from an edit to a published page. That path must build the content, catch quality issues, keep search results current, and publish the same generated site that was reviewed.

## The approach

The repository keeps the content and publishing configuration together:

| Part | Responsibility |
| --- | --- |
| Markdown and MDX in `docs/` | Store the guides, the hand-written API sample, case studies, and reference pages as reviewable source. The generated API reference is built from the OpenAPI file and committed to `docs/api-reference/`. |
| Docusaurus | Generate the website. The build also regenerates the glossary. |
| GitHub Actions | Run the build and documentation checks for pull requests and pushes to `main`. |
| Vale | Check documentation against the Microsoft style package and the portfolio's custom rules. |
| Algolia | Keep separate development and production search indexes. |
| GitHub Pages | Serve the generated `build/` output from the `gh-pages` branch. |

## Pull request workflow

1. A pull request triggers the CI workflow.
2. The workflow installs the locked dependencies with `npm ci` and runs `npm run build`.
3. The build regenerates the glossary before Docusaurus creates the site.
4. Vale checks the files in `docs/`.
5. When Algolia is configured, the workflow runs the development-index update for the pull request.

The build and Vale steps are visible in the workflow:

```yaml
- run: npm ci
- run: npm run build
- name: Lint docs with Vale
  uses: errata-ai/vale-action@v2
  with:
    files: docs
    fail_on_error: false
```

## Deployment workflow

A push to `main` triggers the deployment workflow. It installs dependencies, builds the site, updates the production search index when configured, and publishes the generated files to `gh-pages`.

The workflow keeps deployment limited to generated output:

```yaml
- name: Deploy to gh-pages
  uses: peaceiris/actions-gh-pages@v4
  with:
    github_token: ${{ secrets.GITHUB_TOKEN }}
    publish_branch: gh-pages
    publish_dir: ./build
```

Search credentials are supplied through GitHub Actions secrets and environment variables. The repository contains no credential values in this example.

## Decisions and trade-offs

- **Separate search indexes:** local or pull-request indexing uses the development index; production builds use the production index. This keeps draft content separate from the live search experience.
- **Build before publish:** the site is generated from the reviewed source instead of being edited directly in the publishing branch.
- **Vale is advisory in CI:** the current action sets `fail_on_error: false`, so Vale findings are reported without blocking the build. The build itself still has to succeed before deployment.
- **Search depends on configuration:** indexing is conditional on the Algolia app ID being present, and requires the relevant secrets to be configured.

## What this demonstrates

The workflow connects content design with the engineering steps that maintain a documentation site: version control, automated generation, style checks, search indexing, and publishing. The repository doesn't track user or support outcomes, so this case study makes no claim about measured impact.

## Explore the implementation

- [Docs tooling](../reference/tooling.md)
- [Documentation standards](../reference/documentation-standards.md)
- [CI workflow](https://github.com/asheet23/portfolio/blob/main/.github/workflows/ci.yml)
- [Deployment workflow](https://github.com/asheet23/portfolio/blob/main/.github/workflows/deploy.yml)
