---
id: documentation-standards
title: Documentation standards
description: Writing, API, visual, and maintenance standards used for the sample documentation in this portfolio.
---

# Documentation standards

These standards describe how I plan and maintain the original documentation samples in this portfolio. The site uses the Microsoft style package with a small set of documented exceptions in `.vale.ini`.

## Audience and purpose

- Start with the reader's task or question.
- Identify prerequisites before steps that depend on them.
- Put the information needed to act before background details.
- Split content when readers have distinct goals; combine pages when repeated steps make a task harder to complete.

## Language and structure

- Use direct, specific language and address the reader as “you” when that makes instructions clearer.
- Use sentence case for headings. Keep product names, API identifiers, and interface labels in their official form.
- Use numbered steps for procedures and bullets for unordered options or facts.
- Define a term before relying on it. Use one name for one concept throughout a page and across related pages.
- Explain what a command or example does, and state any important assumptions beside it.
- Use warnings only for information that can prevent an error, data loss, or an unsafe action.

## API and code examples

- Treat the OpenAPI file as the schema reference for the fictional Trip Planner API. The generated API pages come from it, and the hand-written API reference is maintained separately.
- Keep endpoint paths, parameter names, status codes, request and response fields, and examples aligned between the OpenAPI file, the hand-written reference, and the guide pages.
- Include authentication and realistic success and error responses where they help the reader use the endpoint.
- Mark fictional products, URLs, and credentials clearly. Never include working credentials or private product details.
- Use code fences with a language label. Keep examples complete enough to understand, and use placeholders or environment variables for credentials.

## Links, screenshots, and accessibility

- Use descriptive link text that says where a link goes or what the reader will find.
- Use relative Markdown links between documentation pages.
- Add alternative text to informative images. Use empty alternative text for decorative images.
- Keep screenshots focused on the task, readable at their displayed size, and free of sensitive data.
- Don't rely on color alone to communicate a state or warning.

## Maintenance

- Update related pages and the OpenAPI definition in the same change when a documented contract changes, then regenerate the API pages with `npm run api:generate`.
- Keep navigation and sidebar entries in sync with new or moved pages.
- Run the build and documentation lint before submitting a change.
- Review automated findings in context; the Vale configuration is advisory in CI today.

## Contributing

See the repository's [contribution guide](https://github.com/asheet23/portfolio/blob/main/CONTRIBUTING.md) for the local workflow and pull request checklist.
