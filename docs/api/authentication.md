---
id: authentication
title: Authentication
description: Authenticate requests to the fictional Trip Planner API with an API key sent in the X-API-Key header.
---

# Authentication

The Trip Planner API uses an API key to authenticate requests. Send the key in the `X-API-Key` header. The API doesn’t accept the key as a query parameter.

## Send the key

Store the key in an environment variable instead of writing it in a command or committing it to source control:

```bash
export TRIP_API_KEY="your-api-key"
curl https://api.example.com/v2/trips \
  -H "X-API-Key: $TRIP_API_KEY"
```

The URL and key above are examples for a fictional API; they don't connect to a live service.

## Keep your key safe

- Store the key in an environment variable or a secrets manager.
- Don't commit the key to source control or include it in client-side code.
- Rotate the key if you think it has been exposed.
- Avoid including real keys in logs, screenshots, or support requests.

## Authentication errors

| Status | Code | Meaning | Fix |
| --- | --- | --- | --- |
| 401 | `missing_api_key` | The `X-API-Key` header isn't present. | Add the header. |
| 401 | `invalid_api_key` | The key is wrong or revoked. | Check the environment variable and generate a new key if needed. |

Both errors return a JSON body with a `code` and a `message`, for example:

```json
{
  "code": "missing_api_key",
  "message": "The X-API-Key header is required."
}
```

:::warning
API v1 accepted the key as a query parameter. v2 doesn't. See [Migrate from v1 to v2](migrate-v1-to-v2.md).
:::
