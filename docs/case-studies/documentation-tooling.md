---
id: documentation-tooling
title: Case study - Scaling migration guides with MDX
sidebar_label: Migration guide tooling
description: How shared MDX partials and source-specific screenshots support consistent migration guides.
---

# Case study: Scaling migration guides with MDX

:::note Portfolio case study
This describes my work on the BuildNinja migration documentation. It doesn't include employer code, screenshots, or internal metrics.
:::

## The challenge

The migration documentation covers TeamCity, Jenkins, and GitHub Actions. Readers need the same high-level Open, Review, and Create workflow, along with source-specific mappings, warnings, and screenshots.

Copying every shared step into all three guides would make a correction easy to miss in one of them. Reusing too much content would also hide the differences readers need to understand.

## The approach

The guides import two shared MDX partials for opening an export and reviewing or creating migrated configurations. Each guide passes its source name and identifier so shared instructions can name the system and select the right screenshots.

A `SourceImage` component uses the screenshot name and source identifier to choose an image, while the guide supplies alt text. Provider-specific conversion tables and guidance stay in the relevant guide. Shared migration statuses and conversion definitions have a separate reference page.

## Design decisions

- Keep repeated workflow instructions in partials.
- Pass only the values that vary between source systems.
- Keep provider-specific mappings and limitations with each provider guide.
- Keep page headings in the guides so their table of contents remains useful.
- Review every guide that imports a partial when that shared content changes.

## What this demonstrates

The migration documentation combines content reuse with local context: common steps stay consistent, while each page retains the details its reader needs. The implementation provides a concrete example of MDX information architecture and reusable screenshot handling.

The public documentation doesn't provide measurements for authoring time or support outcomes, so this case study makes no quantitative impact claim.

## Explore the public documentation

- [Migration guide](https://www.buildninja.io/docs/migration-guide)
- [Migration reference](https://www.buildninja.io/docs/migration-guide/migration-reference)
- [Neutral MDX content-reuse example](../work-samples/mdx-content-reuse.mdx)
