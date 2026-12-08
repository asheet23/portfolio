---
id: reference
title: API reference
description: Endpoint reference for the Trip Planner API v2, including parameters, request bodies, and responses.
---

# API reference

The full machine-readable definition is in the [OpenAPI file](pathname:///openapi/trip-planner.yaml).

All endpoints use the base URL `https://api.example.com/v2` and require the `X-API-Key` header. See [Authentication](authentication.md).

## List trips

`GET /trips`

Returns a page of your trips.

| Parameter | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `limit` | query | integer | No | Maximum number of trips to return, from 1 to 100. Default 20. |
| `cursor` | query | string | No | The `next_cursor` value from a previous response. |

**Response `200`**

```json
{
  "data": [
    { "id": "trip_8f2a", "name": "Spiti loop", "stops": [], "created_at": "2026-12-01T09:30:00Z" }
  ],
  "next_cursor": null
}
```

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
| `elevation_m` | integer | Yes | Sleeping altitude in metres. |

**Responses:** `201` returns the created trip. `400` means the request is invalid.

## Get a trip

`GET /trips/{tripId}`

| Parameter | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
| `tripId` | path | string | Yes | The unique ID of the trip. |

**Responses:** `200` returns the trip. `404` means the trip does not exist.

## Get the altitude profile

`GET /trips/{tripId}/altitude-profile`

Returns the sleeping altitude for each night and flags nights where the gain is above the recommended limit.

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

## Errors

All errors return a JSON body with a `code` and a `message`.

| Status | Meaning |
| --- | --- |
| 400 | The request is invalid. |
| 401 | The API key is missing or invalid. |
| 404 | The resource does not exist. |
