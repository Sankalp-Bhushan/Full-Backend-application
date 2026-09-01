# Auth service

`auth-service` owns internal user identities, local credentials, linked OAuth providers, and refresh-token sessions.
Access-token subjects are internal `app_users.id` values, so downstream services never depend on an email address or
Google identifier.

## Local startup

Start Config Server (port 8888), Eureka (8761), then this service. The `local` profile has an H2 fallback and runs
Flyway; supply `AUTH_DATABASE_URL`, `AUTH_DATABASE_USERNAME`, and `AUTH_DATABASE_PASSWORD` to use local PostgreSQL
instead.

```powershell
$env:SPRING_PROFILES_ACTIVE='local'
$env:APP_JWT_SECRET='<base64 encoded 32+ byte secret>'
./mvnw.cmd -Plocal -pl auth-service -am spring-boot:run
```

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to enable Google OIDC.
Register `http://localhost:8081/login/oauth2/code/google` as the Google redirect URI. No OAuth credentials are
committed.

## API

- `POST /api/auth/register` — `{ "email", "password" }`
- `POST /api/auth/login` — returns an access token and one-time-use refresh token
- `POST /api/auth/refresh` — `{ "refreshToken" }`; revokes the supplied token and rotates it
- `POST /api/auth/logout` — `{ "refreshToken" }`; revokes it
- `GET /oauth2/authorization/google` — starts Google login; callback returns the same JSON token response.

Use `Authorization: Bearer <accessToken>` for protected endpoints. JWT settings
are `APP_JWT_SECRET`, `APP_JWT_ISSUER`, `APP_JWT_ACCESS_TOKEN_TTL`, and `APP_JWT_REFRESH_TOKEN_TTL`. Refresh tokens are
stored only as SHA-256 hashes and expire/revoke server-side.

Flyway migrations: V1 creates legacy local accounts; V2 adds account state/timestamps, provider
identities (`LOCAL`, `GOOGLE`), and refresh-token storage; V3 adds password-reset tokens. Seed accounts are
local-profile only.

## Roles and OAuth callback

Roles are `CUSTOMER`, `ADMIN`, and `RIDER`. `GET /api/auth/me`, `/admin/example`, and `/rider/example` demonstrate
authenticated, admin-only, and rider-only access.

Google sign-in requires a verified Google email. Its callback writes the refresh token to an HttpOnly, SameSite cookie
and redirects to `APP_OAUTH2_SUCCESS_REDIRECT`; the frontend calls `POST /api/auth/refresh-cookie` with credentials to
retrieve an access token. Password APIs include `/password/change`, `/password/reset/request`,
and `/password/reset/confirm`; reset delivery is intentionally delegated to notification-service.

## Architecture

The service is a Java 21 and Spring Boot 3.3.5 microservice. It uses Spring Security, Spring Data JPA, Flyway,
PostgreSQL, JJWT, Spring Cloud Config, Eureka Client, Actuator, and Springdoc OpenAPI.

```text
auth-service
├── api/        Request and response DTOs
├── config/     Configuration properties, OpenAPI configuration, and local seed data
├── entities/   JPA entities, repositories, and role/provider enums
├── security/   JWT service/filter, authenticated principal, and security rules
├── service/    Authentication, refresh-token, and password-lifecycle logic
└── web/        REST endpoints and structured exception handling
```

The Java namespaces match the folders: `com.fooddelivery.auth.api`, `.config`, `.entities`, `.security`,
`.service`, and `.web`. `AuthApplication` remains in `com.fooddelivery.auth` so Spring component scanning includes all
service components.

## Data model

| Table | Purpose |
| --- | --- |
| `app_users` | Internal user ID, normalized email, optional BCrypt password hash, role, enabled state, and timestamps. |
| `authentication_identities` | Provider links. `(provider, provider_subject)` is unique; Google uses immutable Google `sub`. |
| `refresh_tokens` | Hashed opaque refresh tokens, expiry, and revocation state. |
| `password_reset_tokens` | Hashed, single-use, expiring password-reset tokens. |

Flyway migrations are deterministic and Hibernate runs with schema validation:

| Migration | Purpose |
| --- | --- |
| `V1__create_app_users.sql` | Original local-user table. |
| `V2__create_authentication_identities_and_refresh_tokens.sql` | Enabled state, timestamps, identities, refresh tokens, indexes, and constraints. |
| `V3__create_password_reset_tokens.sql` | Password-reset token table and index. |

Passwords are never stored or returned in plaintext. Email is trimmed and lower-cased before lookup or persistence.
Refresh and reset tokens are stored only as SHA-256 hashes.

## Security model

Access tokens are application JWTs, not Google tokens. Their subject (`sub`) is the internal numeric user ID. Claims
include `email`, `role`, `authorities`, `iss`, `iat`, and `exp`. Normal API requests are Bearer-token authenticated;
OAuth2 uses a short-lived state session only during the browser authorization flow.

| Setting | Environment variable | Default |
| --- | --- | --- |
| JWT secret | `APP_JWT_SECRET` | local development value; use Base64-encoded 32+ bytes in production |
| JWT issuer | `APP_JWT_ISSUER` | `food-delivery-auth` |
| Access lifetime | `APP_JWT_ACCESS_TOKEN_TTL` | `PT15M` |
| Refresh lifetime | `APP_JWT_REFRESH_TOKEN_TTL` | `P30D` |
| OAuth success URL | `APP_OAUTH2_SUCCESS_REDIRECT` | `http://localhost:5173/oauth2/callback` |
| Secure OAuth cookie | `APP_OAUTH2_COOKIE_SECURE` | `false` locally |

Refresh tokens rotate: using a valid token revokes it and returns a new access/refresh pair. Logout revokes the supplied
refresh token. Disabled accounts cannot use local login, Google login, or refresh.

## Complete endpoint reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Creates a `CUSTOMER` account. |
| POST | `/api/auth/login` | Public | Authenticates email/password. |
| POST | `/api/auth/refresh` | Public | Rotates a body-provided refresh token. |
| POST | `/api/auth/refresh-cookie` | Public | Rotates the OAuth HttpOnly refresh cookie. |
| POST | `/api/auth/logout` | Public | Revokes a body-provided refresh token. |
| POST | `/api/auth/password/change` | Bearer | Changes an authenticated local user's password. |
| POST | `/api/auth/password/reset/request` | Public | Creates a reset request without exposing whether an account exists. |
| POST | `/api/auth/password/reset/confirm` | Public | Consumes a valid reset token and changes the password. |
| GET | `/api/auth/me` | Bearer | Returns `userId`, email, and role. |
| GET | `/api/auth/admin/example` | `ADMIN` | Protected authorization example. |
| GET | `/api/auth/rider/example` | `RIDER` | Protected authorization example. |
| GET | `/oauth2/authorization/google` | Public | Starts Google OIDC authentication. |

Login responses contain `accessToken`, `refreshToken`, `tokenType`, `expiresIn`, `userId`, `email`, and `role`.
Controller errors use JSON fields `timestamp`, `status`, `code`, `message`, and `path`. Example codes are
`DUPLICATE_EMAIL`, `INVALID_CREDENTIALS`, `ACCOUNT_DISABLED`, `INVALID_REFRESH_TOKEN`, and `INVALID_RESET_TOKEN`.

## Google OAuth2 setup

Configure a Google OAuth Web client and set:

```powershell
$env:GOOGLE_CLIENT_ID='<client-id>'
$env:GOOGLE_CLIENT_SECRET='<client-secret>'
```

Register `http://localhost:8081/login/oauth2/code/google` as the authorized redirect URI. The service accepts only a
verified Google email and links by the immutable provider `sub`. It sets `auth_refresh` as an HttpOnly, SameSite cookie,
redirects to `APP_OAUTH2_SUCCESS_REDIRECT`, then the frontend calls `POST /api/auth/refresh-cookie` with credentials to
retrieve an access token. Use HTTPS and `APP_OAUTH2_COOKIE_SECURE=true` outside local development.

## Database and local development

The local profile uses an H2 fallback and still executes Flyway. For PostgreSQL, set:

```powershell
$env:AUTH_DATABASE_URL='jdbc:postgresql://localhost:5432/fooddelivery'
$env:AUTH_DATABASE_USERNAME='food'
$env:AUTH_DATABASE_PASSWORD='food'
```

Recommended startup order is Config Server (8888), Eureka (8761), then auth-service. Config Server import is optional,
so local startup can continue when it is unavailable if the configured local datasource is available.

Local-only seed users are `customer@example.com`, `rider@example.com`, and `admin@example.com`, each with password
`password123` and their corresponding role. They must never be enabled outside the `local` profile.

## OpenAPI, operations, and tests

- Health: `/actuator/health`
- OpenAPI JSON: `/v3/api-docs`
- Swagger UI: `/swagger-ui/index.html`

Run tests from the repository root:

```powershell
./mvnw.cmd -Plocal -pl auth-service -am test
```

The verified unit tests cover normalized registration, BCrypt password handling, duplicate and invalid credentials,
internal JWT subjects, Google identity mapping, and disabled-user rejection. Full PostgreSQL migration validation,
end-to-end Google callback testing, password-reset notification delivery, and service startup with live Config Server and
Eureka require those external systems and credentials.
