# Reusing content in MDX

> A small MDX example that shares migration review steps while keeping provider-specific context on each page.

When several guides explain the same task, shared content can keep instructions consistent. Keep the shared passage small and pass in the details that change. Keep genuinely different instructions on their own pages.

## Shared review steps

The partial supplies the same review checklist to both provider examples:

```mdx
Review the generated configuration for **{props.source}**:

1. Confirm that the project and build settings match the source workflow.
2. Replace any placeholder steps with commands that work in the target environment.
3. Add protected values through the product's approved secret-handling process.
4. Run the migrated build and resolve any remaining differences before enabling it.
```

## Use it in two guides

Each guide imports the same partial and provides its own source label:

```mdx
import ReviewMigration from './_partials/_review-migration.mdx';

## Review the Example CI A migration

<ReviewMigration source="Example CI A" />
```

```mdx
import ReviewMigration from './_partials/_review-migration.mdx';

## Review the Example CI B migration

<ReviewMigration source="Example CI B" />
```

This page renders the shared partial twice:

### Example CI A

Review the generated configuration for **{props.source}**:

1. Confirm that the project and build settings match the source workflow.
2. Replace any placeholder steps with commands that work in the target environment.
3. Add protected values through the product's approved secret-handling process.
4. Run the migrated build and resolve any remaining differences before enabling it.

### Example CI B

Review the generated configuration for **{props.source}**:

1. Confirm that the project and build settings match the source workflow.
2. Replace any placeholder steps with commands that work in the target environment.
3. Add protected values through the product's approved secret-handling process.
4. Run the migrated build and resolve any remaining differences before enabling it.

## What to keep page-specific

Provider-specific mappings, warnings, screenshots, and prerequisites stay with the guide they describe. Shared content should have one clear owner and should be reviewed in the context of every page that imports it.

Keep headings in the guide instead of inside the partial. Imported Markdown headings aren't included in the importing page's table of contents. [Docusaurus MDX guidance](https://docusaurus.io/docs/markdown-features/react)
