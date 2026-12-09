---
id: index
title: Trip Planner API (sample)
sidebar_label: Overview
description: Overview of the fictional Trip Planner API, used in this portfolio to demonstrate API documentation.
---

# Trip Planner API (sample)

:::info Fictional API
The Trip Planner API is invented for this portfolio. The endpoints, URLs, and keys do not exist. It demonstrates how I document REST APIs.
:::

The Trip Planner API lets you create motorcycle trips and check whether your planned sleeping altitudes rise too quickly.

## What you can do

- Create and retrieve trips.
- Get an **altitude profile** that flags nights where the gain is above the recommended limit.

## Base URL

```text
https://api.example.com/v2
```

## Quick start

1. [Authenticate](authentication.md) with your API key.
2. Create a trip:

   ```bash
   curl -X POST https://api.example.com/v2/trips \
     -H "X-API-Key: $TRIP_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Spiti loop",
       "stops": [
         { "name": "Shimla", "elevation_m": 2200 },
         { "name": "Kalpa", "elevation_m": 2670 },
         { "name": "Kaza", "elevation_m": 3800 }
       ]
     }'
   ```

   The response contains the new trip and its `id`:

   ```json
   { "id": "trip_8f2a", "name": "Spiti loop", "stops": [ ... ], "created_at": "2026-12-01T09:30:00Z" }
   ```

3. Get the altitude profile for the trip using the returned `id`:

   ```bash
   curl https://api.example.com/v2/trips/trip_8f2a/altitude-profile \
     -H "X-API-Key: $TRIP_API_KEY"
   ```

## Next steps

- [API reference](reference.mdx)
- [Release notes](release-notes.md)
- [Migrate from v1 to v2](migrate-v1-to-v2.md)
