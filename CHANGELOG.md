# Changelog

## 2.0.0 (2026-11-28)

Refresh of the project to current tooling, with the bugs and security issues found on the way.

### Tooling
* Node.js 22+, TypeScript 5.9, Express 5, Mongoose 9, MongoDB driver 7, Jest 30, ESLint 9 (flat config), Husky 9, commitlint 21.
* `tsx watch` for development (replaces nodemon); Docker image and `docker compose` stack (replaces the Podman `.bat` scripts).
* GitHub Actions: lint, typecheck, unit and integration tests (in-memory MongoDB) on Node 22 and 24, plus a Docker smoke test.

### Fixes
* The build output could not start: non-relative imports (`presentation/...`) only resolved at compile time, `start` pointed to the wrong file and `session.middleware` imported a file that did not exist.
* A new MongoDB connection and model were created on every auth request.
* `POST /ship` was not protected; it now requires a JWT.
* Register and login returned the password hash.
* Wrong credentials and duplicated emails answered 500; now 401 and 409.
* Errors could leak internal details to the client; now one error handler answers a generic 500 and logs the cause.
* `PORT` was ignored; `.env.example` used variable names the code did not read.
* The JWT secret silently defaulted to `"token"`; production now refuses to start without a strong secret.

### Features
* Request validation with zod (400 with the list of invalid fields), `GET /health`, security headers (helmet), graceful shutdown.

## 1.0.0 (2022-11-30)

* fix(backend): :ambulance: enpoints types delete, put and post (except Auth eps) where secured 59f57e2
* docs: :memo: readme added e46e425
* feat(backend): :tada: Basic Arquitecture d3b425a
