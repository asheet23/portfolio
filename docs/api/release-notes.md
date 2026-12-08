---
id: release-notes
title: Release notes
description: Release notes for the Trip Planner API.
---

# Release notes

## 2.0.0

**Released:** 2026-11-15 (sample date)

### Breaking changes

- The API key must now be sent in the `X-API-Key` header. The `api_key` query parameter is no longer accepted.
- The `/routes` endpoints are renamed to `/trips`.
- Pagination now uses `cursor` and `next_cursor` instead of `page` and `per_page`.
- The `elevation` field is renamed `elevation_m` and always uses metres.

### New

- Added `GET /trips/{tripId}/altitude-profile`, which flags nights where the sleeping altitude rises too quickly.

### Fixed

- `GET /trips` now returns trips in a stable order.

See [Migrate from v1 to v2](migrate-v1-to-v2.md).

## 1.4.0

**Released:** 2026-06-01 (sample date)

- Added an optional `notes` field to stops.
- Improved error messages for invalid elevations.
