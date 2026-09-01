# Food Delivery Platform — Codex Project Context

This file is the handoff context for continuing work on the repository in a new Codex task.

## Repository

- Root: `C:\Full-Backend-application`
- Java: portable JDK 21 at `C:\Full-Backend-application\tools\jdk-21.0.11`
- Maven wrapper: `mvnw.cmd`
- Frontend: `web-ui` (React + Vite + Tailwind CSS)
- Do not modify the existing Postman collection unless explicitly requested.
- Never commit passwords, JWTs, database credentials, or tokens.

## Services and local ports

| Service              | Port |
|----------------------|-----:|
| Discovery / Eureka   | 8761 |
| Config Service       | 8888 |
| API Gateway          | 8080 |
| Auth Service         | 8092 |
| User Service         | 8082 |
| Restaurant Service   | 8083 |
| Menu Service         | 8084 |
| Order Service        | 8085 |
| Delivery Service     | 8086 |
| Notification Service | 8087 |
| SMS Service          | 8088 |

All business services register with Eureka. Platform-common is a shared library and is not registered as a service.

## Current startup notes

Config Service uses the native backend for local development. Start it with both profiles:

```powershell
$env:JAVA_HOME='C:\Full-Backend-application\tools\jdk-21.0.11'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
.\mvnw.cmd -f config-service\pom.xml -Plocal spring-boot:run -Dspring-boot.run.profiles=native,local
```

Start API Gateway after Config Service is ready:

```powershell
.\mvnw.cmd -f api-gateway\pom.xml -Plocal spring-boot:run -Dspring-boot.run.profiles=local
```

The repository contains local logs under `C:\Full-Backend-application\logs`.

## Backend implementation completed

- Spring Boot services use H2 for local operations and seed data where configured.
- Auth login/register and JWT validation are implemented.
- Gateway validates bearer tokens, forwards authenticated user/role headers, supports public auth/OpenAPI/Swagger paths,
  and handles localhost CORS.
- Admin user creation is implemented through User Service.
- Eureka is proxied through Gateway at `/eureka/**`.
- Config Service native configuration is served at `/api-gateway/local`.
- Springdoc `/v3/api-docs` is available for the services.
- Config Service has Springdoc enabled.
- API Gateway has a dynamic OpenAPI controller at `/api/openapi/api-gateway`.

## OpenAPI routes through Gateway

The Gateway supports both singular and plural service aliases where needed:

- `/api/openapi/auth`
- `/api/openapi/config`
- `/api/openapi/user` and `/api/openapi/users`
- `/api/openapi/restaurant` and `/api/openapi/restaurants`
- `/api/openapi/menu` and `/api/openapi/menus`
- `/api/openapi/order` and `/api/openapi/orders`
- `/api/openapi/delivery` and `/api/openapi/deliveries`
- `/api/openapi/notification` and `/api/openapi/notifications`
- `/api/openapi/sms`
- `/api/openapi/api-gateway`

OpenAPI documentation paths are intentionally public so embedded Swagger pages can load their definitions. Business API
paths still require authentication according to Gateway rules.

## Swagger proxy behavior

Swagger pages are proxied through same-origin Gateway paths to avoid `X-Frame-Options: DENY` and cross-origin iframe
failures:

- `/api/swagger/auth/**`
- `/api/swagger/config/**`
- `/api/swagger/user/**`
- `/api/swagger/restaurant/**`
- `/api/swagger/menu/**`
- `/api/swagger/order/**`
- `/api/swagger/delivery/**`
- `/api/swagger/notification/**`
- `/api/swagger/sms/**`

The API Gateway’s own Swagger page is `/swagger-ui.html` and uses `/api/openapi/api-gateway`.

## Frontend admin UI behavior

Main frontend files:

- `web-ui/src/main.jsx`
- `web-ui/src/styles.css`
- `web-ui/src/adminModal.js`
- `web-ui/src/serviceProvidersModal.js`
- `web-ui/src/endpointsModal.js`

Admin-only profile controls include:

- Service providers modal: live Eureka registrations from `GET http://localhost:8080/eureka/apps`.
- Add user modal: creates CUSTOMER or RIDER users through User Service.
- Endpoint list: live OpenAPI paths fetched through Gateway, not hardcoded.

When an OpenAPI operation is clicked:

1. The endpoint list remains in the same overlay.
2. A same-tab embedded Swagger UI is shown.
3. A Back button returns to the endpoint list.
4. Swagger’s asynchronously rendered URL field is updated to the selected service’s canonical `/api/openapi/...` path
   and Explore is triggered automatically.

Overlay scrollbars are contained inside rounded modal borders. The Swagger frame has inner padding and uses the
available viewport height.

## Verification commands

Frontend build:

```powershell
cd C:\Full-Backend-application\web-ui
npm.cmd run build
```

Gateway tests:

```powershell
cd C:\Full-Backend-application
$env:JAVA_HOME='C:\Full-Backend-application\tools\jdk-21.0.11'
$env:Path="$env:JAVA_HOME\bin;$env:Path"
.\mvnw.cmd -q -Plocal -pl api-gateway -am test
```

Useful runtime checks:

```powershell
Invoke-WebRequest http://localhost:8888/api-gateway/local
Invoke-WebRequest http://localhost:8080/api/openapi/orders
Invoke-WebRequest http://localhost:8080/swagger-ui.html
```

The OpenAPI request should return HTTP 200 when services are running.

## Known operational cautions

- Start Config Service with `native,local`; using only `local` selects the Git backend and fails without a repository
  URI.
- Restart Config Service after changing files under `config-service/src/main/resources/config`.
- Restart API Gateway after changing Gateway Java code or after Config Service route changes.
- Browser may cache the Vite bundle; use a hard refresh after frontend changes.
- If an embedded Swagger page displays Gateway endpoints, inspect `web-ui/src/endpointsModal.js` and verify the iframe’s
  service-specific OpenAPI URL and the Gateway `/api/openapi/{service}` response.

## Recommended next steps

1. Run the full service test suite and direct-run smoke flow.
2. Verify every service’s Swagger UI and OpenAPI document in the browser.
3. Review Gateway authorization rules for each business route.
4. Complete/refresh integration tests for delivery, notification, SMS, Kafka fallback, Redis fallback, and persistence
   migrations.
5. Review Flyway PostgreSQL migrations before switching away from H2.

## Continuation prompt

When starting a new Codex task, use:

> Read `PROJECT_CONTEXT.md` and inspect the repository before making changes. Continue from the current implementation,
> preserve working behavior, make incremental changes, run the relevant tests/build, and report any runtime blocker with
> evidence.

