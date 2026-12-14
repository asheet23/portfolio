# API reference (hand-written)

> Hand-written endpoint reference for the fictional Trip Planner API v2, including parameters, request bodies, responses, and errors.

:::info Two versions of the reference
I wrote this page by hand to show how I explain endpoints in prose. The [reference generated from the OpenAPI file](../api-reference/trip-planner-api.info.mdx) is produced by a plugin from the same specification and shows the request and response schemas for each endpoint.
:::

The full machine-readable definition is in the OpenAPI file.

All endpoints use `https://api.example.com/v2` and require the `X-API-Key` header. See [Authentication](https://asheet23.github.io/portfolio/docs/api/authentication.md). The API and examples are fictional.

## List trips

`GET /trips`

Returns trips in a stable order. Use `next_cursor` from a response as the `cursor` value in the next request. A `null` cursor means there are no more results.

| Parameter | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `limit` | query | integer | No | Number of trips to return, from 1 to 100. Defaults to 20. |
| `cursor` | query | string | No | Opaque cursor returned as `next_cursor` by the previous response. |

**Response `200`**

```json
{
  "data": [
    {
      "id": "trip_8f2a",
      "name": "Spiti loop",
      "stops": [
        { "name": "Kalpa", "elevation_m": 2670 },
        { "name": "Kaza", "elevation_m": 3800, "notes": "Rest day here" }
      ],
      "created_at": "2026-12-01T09:30:00Z"
    }
  ],
  "next_cursor": "cur_01hzy9"
}
```

Request the next page with `GET /trips?limit=20&cursor=cur_01hzy9`. When the response has `"next_cursor": null`, pagination is complete.

**Errors:** `400` for an invalid limit or cursor; `401` if the API key is missing or invalid.

## Create a trip

`POST /trips`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | string | Yes | A name for the trip. |
| `stops` | array of stop | Yes | The overnight stops, in order. |

A **stop** has these fields:

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | string | Yes | Name of the stop. |
| `elevation_m` | integer | Yes | Sleeping altitude in meters. |
| `notes` | string | No | A free-text note about the stop. Added in v1.4.0. |

**Example request**

```json
{
  "name": "Spiti loop",
  "stops": [
    { "name": "Kalpa", "elevation_m": 2670 },
    { "name": "Kaza", "elevation_m": 3800, "notes": "Rest day here" }
  ]
}
```

**Response `201`**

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

**Errors:** `400` if the request body is invalid; `401` if the API key is missing or invalid.

## Get a trip

`GET /trips/{tripId}`

| Parameter | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `tripId` | path | string | Yes | The unique ID of the trip. |

**Response `200`** returns a trip with the same fields as the create response.

**Errors:** `401` if the API key is missing or invalid; `404` if the trip doesn't exist.

## Get the altitude profile

`GET /trips/{tripId}/altitude-profile`

Returns the sleeping altitude for each night and flags nights where the gain is above the API's recommended limit.

**Response `200`**

```json
{
  "trip_id": "trip_8f2a",
  "nights": [
    { "stop": "Kalpa", "elevation_m": 2670, "gain_m": 470, "warning": false },
    { "stop": "Kaza", "elevation_m": 3800, "gain_m": 1130, "warning": true }
  ]
}
```

**Errors:** `401` if the API key is missing or invalid; `404` if the trip doesn't exist.

## Error responses

Errors use a JSON object with a `code` and a human-readable `message`.

```json
{
  "code": "invalid_request",
  "message": "The limit must be between 1 and 100."
}
```

| Status | Meaning |
| --- | --- |
| 400 | The request or a query parameter is invalid. |
| 401 | The API key is missing or invalid. |
| 404 | The requested trip doesn't exist. |

See the OpenAPI file for the complete schema and response definitions.
