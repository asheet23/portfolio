---
id: documentation-search-automation
title: Case study - Building documentation search records
sidebar_label: Search automation
description: How a Node.js indexer turns Markdown and MDX sections into Algolia search records for this portfolio.
---

# Case study: Building documentation search records

## The problem

A search result should take a reader to the page and section that answer their question. Indexing only whole pages can make results hard to scan, and indexing rendered site chrome can add irrelevant text.

## The approach

The portfolio's Node.js indexer reads Markdown and MDX source and creates section-level records for Algolia.

1. It finds published documentation files and skips pages marked as drafts or unlisted.
2. It removes code blocks before splitting the content at level 2 and level 3 headings.
3. It cleans the section text by removing MDX imports, JSX tags, and Markdown formatting while retaining link text.
4. It stores the page title, section heading, content, URL, and anchor in the record.
5. It limits each section's indexed text to 4,000 characters.
6. It writes a local dry-run file or uploads records to the selected development or production index.

The Docusaurus search box reads the configured index. Development and production use separate indexes so local work can be checked without replacing the live results.

## Decisions and trade-offs

- **Index the source files:** The script can create records without scraping rendered HTML and its navigation or footer.
- **Use heading anchors:** A result can link to the relevant section instead of only the page top.
- **Keep a dry-run path:** The generated `search-records.json` can be reviewed before records are uploaded.
- **Limit record size:** Sections longer than 4,000 characters are truncated, so long pages may need smaller sections.
- **Replace the index as a batch:** Algolia's `replaceAllObjects` operation avoids exposing a partly updated set of records.

## What this demonstrates

The indexer connects content structure to search behavior: headings become result destinations, source metadata controls which pages are indexed, and separate environments support review before production updates.

The repository doesn't track search success or reader behavior, so this case study makes no claim about improved search rates or time saved.

## Explore the implementation

- [Search indexer source](https://github.com/asheet23/portfolio/blob/main/scripts/algolia-index.mjs)
- [Docs build and deployment](./docs-build-and-deployment.md)
