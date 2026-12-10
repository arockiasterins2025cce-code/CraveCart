# Testing and Docker

## Unit tests

```sh
npm run test
npm run build
```

Tests cover pricing, reset tokens, password policy, hashing, validation, role restrictions, payment and order lifecycle rules, upload MIME rules and CORS.

## Docker

```sh
docker compose up --build
docker compose down
```

Set `JWT_SECRET` in the root environment. MongoDB and the API are health-checked. The container runs as a non-root user and the frontend bundle is included in the server image.
