---
id: authentication
title: Authentication
description: Authenticate requests to the Trip Planner API with an API key sent in the X-API-Key header.
---

# Authentication

The Trip Planner API uses an **API key** to authenticate requests. Send the key in the `X-API-Key` header.

## Send the key

```bash
curl https://api.example.com/v2/trips \
  -H "X-API-Key: $TRIP_API_KEY"
```

## Keep your key safe

- Store the key in an environment variable or a secrets manager.
- Do not commit the key to source control or include it in client-side code.
- Rotate the key if you think it has been exposed.

## Authentication errors

| Status | Code | Meaning | Fix |
| --- | --- | --- | --- |
| 401 | `missing_api_key` | The `X-API-Key` header is not present. | Add the header. |
| 401 | `invalid_api_key` | The key is wrong or revoked. | Check the key and generate a new one if needed. |

:::warning
API v1 accepted the key as a query parameter. v2 does not. See [Migrate from v1 to v2](migrate-v1-to-v2.md).
:::
