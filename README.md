# tsc-api-studio

[![CI](https://github.com/isidoromendez/tsc-api-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/isidoromendez/tsc-api-studio/actions/workflows/ci.yml)

A small REST API in TypeScript, built to practice the core of a well-made Node.js backend in a minimal but complete project: **Clean Architecture**, **JWT authentication**, **validation**, **error handling** and **tests at every layer**.

The domain is intentionally tiny (a catalogue of ships), so the focus stays on structure.

**Stack:** Node.js 22 · TypeScript 5.9 · Express 5 · MongoDB (Mongoose 9 and the native driver) · zod · Jest 30 · Docker · GitHub Actions

## Architecture

Dependencies point inwards: the domain knows nothing about Express or MongoDB.

```mermaid
flowchart LR
  subgraph presentation [Presentation]
    R[Routers + validation] --> M[Auth middleware]
    R --> E[Error handler]
  end
  subgraph domain [Domain]
    U[Use cases] --> RI[Repository interfaces]
  end
  subgraph data [Data]
    DS[MongoDB data source]
  end
  R --> U
  RI -. implemented by .-> REPO[Repositories] --> DS
  MAIN[main.ts<br/>composition root] --> R & DS
```

```
src/
  domain/          entities, use cases and the interfaces they depend on
  data/            data sources (MongoDB) behind a small DatabaseWrapper interface
  presentation/    Express app, routers, auth (JWT + bcrypt), errors, middleware
  config/          typed configuration from environment variables
  main.ts          composition root: the only file that wires concrete infrastructure
```

`createApp()` receives all its dependencies, so the HTTP layer is tested end to end with in-memory fakes, and `main.ts` is the only place that opens database connections.

## API

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | – | Liveness check |
| `POST` | `/auth/register` | – | Create a user (`name`, `email`, `password` ≥ 8 chars) → `201` |
| `POST` | `/auth/login` | – | Returns `{ token, user }` |
| `GET` | `/ship` | – | List ships |
| `POST` | `/ship` | Bearer JWT | Create a ship (`name`, `gas`) → `201` |

Errors always have the same shape: `{ "error": "...", "details"?: [...] }`.
Invalid bodies get `400` with the invalid fields, a missing or invalid token gets `401`, wrong credentials `401`, an existing email `409`, and unexpected errors a generic `500` (the cause is logged, never sent to the client).

Ready-to-run requests are in [`rest/`](rest) (VS Code REST Client).

## Running it

With Docker (API + MongoDB):

```sh
docker compose up --build
curl http://localhost:3002/health
```

Locally, with a MongoDB at `localhost:27017`:

```sh
cp .env.example .env
npm install
npm run dev
```

## Tests

```sh
npm test            # unit tests: domain, data source, routers, auth, config (no database needed)
npm run test:int    # integration tests: auth service against an in-memory MongoDB
npm run test:all    # both
```

CI runs lint, type-checking, both test suites with coverage on Node 22 and 24, and a Docker smoke test that registers a user, logs in and creates a ship through the real stack.

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- JWTs are signed with HS256 only (the `none` algorithm is rejected); in production the app refuses to start without a `JWT_SECRET` of at least 32 characters.
- Login answers the same way for an unknown email and a wrong password.
- Request bodies are validated and size-limited; only known fields are stored.
- Security headers via helmet; `x-powered-by` disabled.

## Concepts practiced

Clean Architecture and dependency inversion · conventional commits (commitlint + Husky) · JWT authentication and authorization · input validation · centralized error handling · unit, HTTP and integration testing · containerization · CI.

Next ideas: caching and compression, content negotiation, API versioning, rate limiting, OpenAPI docs.

## License

MIT
