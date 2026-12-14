# Trip Planner API (sample)

> Overview and quick start for the fictional Trip Planner API used to demonstrate practical REST API documentation.

:::info Fictional API
The Trip Planner API is invented for this portfolio. Its endpoints, URLs, and keys don't exist. This sample demonstrates how I document a REST API.
:::

The Trip Planner API lets you create motorcycle trips and check whether the planned sleeping altitudes exceed the recommended altitude-gain limit.

## What you can do

- Create and retrieve trips.
- List trips with cursor-based pagination.
- Get an altitude profile that flags nights where the gain is above the API's recommended limit.

## Hand-written and generated references

This sample includes two references to the same API:

- The [hand-written API reference](https://asheet23.github.io/portfolio/docs/api/reference.md) explains each endpoint in prose, with examples I wrote.
- The [reference generated from OpenAPI](../api-reference/trip-planner-api.info.mdx) is produced by a plugin from the same specification file.

## Base URL and authentication

All endpoints use this base URL:

```text
https://api.example.com/v2
```

Send your API key in the `X-API-Key` header. See [Authentication](https://asheet23.github.io/portfolio/docs/api/authentication.md) for key handling and error responses.

## Create a trip

The following example creates a trip with two overnight stops. Set `TRIP_API_KEY` in your shell before running the command.

```bash
curl -X POST https://api.example.com/v2/trips \
  -H "X-API-Key: $TRIP_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Spiti loop",
    "stops": [
      { "name": "Kalpa", "elevation_m": 2670 },
      { "name": "Kaza", "elevation_m": 3800, "notes": "Rest day here" }
    ]
  }'
```

A successful request returns `201 Created` and the new trip:

```json
{
  "id": "trip_8f2a",
  "name": "Spiti loop",
  "stops": [
    { "name": "Kalpa", "elevation_m": 2670 },
    { "name": "Kaza", "elevation_m": 3800, "notes": "Rest day here" }
  ],
  "created_at": "2026-12-01T09:30:00Z"
}
```

## Check the altitude profile

Use the returned trip ID to request the altitude profile:

```bash
curl https://api.example.com/v2/trips/trip_8f2a/altitude-profile \
  -H "X-API-Key: $TRIP_API_KEY"
```

The response includes each stop's elevation and a warning when the gain is above the recommended limit. See the [API reference](https://asheet23.github.io/portfolio/docs/api/reference.md) for endpoint details and [Release notes](https://asheet23.github.io/portfolio/docs/api/release-notes.md) for version history.
