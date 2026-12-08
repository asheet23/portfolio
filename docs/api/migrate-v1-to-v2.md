---
id: migrate-v1-to-v2
title: Migrate from v1 to v2
description: Step-by-step guide to update your integration from Trip Planner API v1 to v2.
---

# Migrate from v1 to v2

v2 contains breaking changes. Follow these steps to update your integration.

## Before you begin

- You have a v2 API key.
- You have a test trip you can use to check your changes.

## Step 1: Move the API key to a header

In v1, you sent the key as a query parameter. In v2, send it in the `X-API-Key` header.

```diff
- GET /v1/routes?api_key=YOUR_KEY
+ GET /v2/trips
+ X-API-Key: YOUR_KEY
```

## Step 2: Rename routes to trips

Change every `/routes` path to `/trips`, and every `routeId` to `tripId`.

## Step 3: Update pagination

Replace `page` and `per_page` with `cursor` and `limit`. Read `next_cursor` from each response and pass it as `cursor` to get the next page. When `next_cursor` is `null`, there are no more results.

## Step 4: Rename the elevation field

Change `elevation` to `elevation_m` in requests and responses. The value is always in metres.

## Step 5: Check your integration

1. Create a test trip.
2. List trips and follow `next_cursor` to the end.
3. Get the altitude profile for the trip.

If every call returns a `2xx` status, your migration is complete.

## Summary of changes

| v1 | v2 |
| --- | --- |
| `?api_key=` query parameter | `X-API-Key` header |
| `/routes` | `/trips` |
| `page`, `per_page` | `cursor`, `limit` |
| `elevation` | `elevation_m` |
