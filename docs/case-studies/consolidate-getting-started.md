---
id: consolidate-getting-started
title: Case study - Consolidating onboarding pages
sidebar_label: Consolidating onboarding pages
description: A before-and-after case study of merging three overlapping onboarding pages into one task-based Getting Started page.
---

# Case study: Consolidating onboarding pages

:::info Illustrative recreation
This case study uses a fictional product, "Example Deploy". It recreates the approach I used on a real onboarding rewrite. The pages and text below are not from any employer.
:::

## The problem

New users of Example Deploy had to read three separate pages to make their first successful deployment:

1. **Create an account**: sign-up steps and plan details.
2. **Get your credentials**: how to find the app ID and secret.
3. **Activate your plan**: how to enable billing and start a deployment.

The pages repeated each other, used different names for the same thing (for example "App Key" and "App ID"), and sent readers back and forth with links.

## My approach

1. **Mapped the reader's goal.** The goal is a first successful deployment, so the content should follow that sequence.
2. **Audited the three pages.** I listed every step, and marked repeated steps, outdated steps, and steps that were really background information.
3. **Standardized terminology.** I picked one name for each concept, checked it against the product UI, and updated every page that used the old name.
4. **Merged into one task-based page.** I moved background information to concept pages and kept only the steps a reader must do.
5. **Reduced the steps.** Account setup became a one-line prerequisite, and plan activation became four steps.
6. **Redirected the old pages.** The old URLs forward to the new page, so existing links and search results still work.

## Before and after

| | Before | After |
| --- | --- | --- |
| Pages to read | 3 | 1 |
| Terms for the same credential | 2 | 1 |
| Account setup | A full page | A one-line prerequisite |
| Plan activation | Spread across two pages | 4 steps |
| Cross-page links needed to finish | Several | None |

## What I would measure next

- Support questions about getting started
- The share of new users who complete a first deployment
- Search queries that end on the old pages

## What this shows

- Task-based writing and information architecture
- Terminology governance
- Working with redirects and link integrity in a docs-as-code workflow
