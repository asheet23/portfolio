# Contributing to the documentation portfolio

This repository contains original portfolio samples. Contributions should improve clarity, accuracy, accessibility, or maintainability without adding employer content, proprietary details, or credentials.

## Before you edit

- Check the relevant page and its sidebar entry.
- For API changes, review the related guide pages and `static/openapi/trip-planner.yaml` together.
- Keep examples clearly fictional and use placeholders or environment variables for credentials.
- Keep screenshots and other assets free of private information.

## Local workflow

1. Create a branch from `main`.
2. Install the locked dependencies with `npm ci`.
3. Make a focused change and update related pages, links, and navigation.
4. Run Vale and build the site:

   ```bash
   vale sync
   npm run lint:docs
   npm run build
   ```

5. Review the rendered pages, links, and mobile layout.

## Pull request checklist

- [ ] The change has a clear reader need and stays within the portfolio's scope.
- [ ] Related pages, sidebar entries, and OpenAPI details are updated together.
- [ ] Commands, code samples, links, and image alternative text have been reviewed.
- [ ] No credentials, confidential information, or employer-owned content were added.
- [ ] Vale and the Docusaurus build have been run; findings are reviewed in context.
- [ ] The pull request describes the change and includes screenshots when a visual change needs them.

## Notes about CI

GitHub Actions builds pull requests and runs Vale. Vale findings are currently advisory because the workflow uses `fail_on_error: false`. Algolia indexing runs only when the required repository configuration is available. See the [docs build and deployment case study](docs/case-studies/docs-build-and-deployment.md).
