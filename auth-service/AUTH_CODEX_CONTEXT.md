You are working on an existing Java 21 / Spring Boot 3.3.5 microservices project.

Your task is to fully implement and productionize the `auth-service` authentication domain.

IMPORTANT:

* First inspect the existing `auth-service` codebase, its package structure, configuration files, Maven dependencies, entities, repositories, services, controllers, security configuration, Flyway migrations, and shared `platform-common` module.
* Do NOT blindly replace the existing architecture.
* Reuse existing classes and conventions wherever reasonable.
* Preserve existing API contracts unless they are clearly incomplete or incorrect.
* Do not create duplicate functionality.
* Before modifying anything, understand how Config Server, Eureka, JWT, PostgreSQL, and the shared common module are currently being used.
* Make the implementation compile successfully and ensure the application starts successfully.

TECH STACK ALREADY PRESENT:

* Java 21
* Spring Boot 3.3.5
* Spring Security 6.x
* Spring Data JPA
* Hibernate
* PostgreSQL
* Flyway
* Spring Cloud Config
* Eureka Client
* Spring Cloud LoadBalancer
* JJWT 0.12.6
* Spring Boot Actuator
* Springdoc/OpenAPI

==================================================

1. CORE AUTHENTICATION FUNCTIONALITY
   ==================================================

Implement complete email/password authentication.

Required capabilities:

1. User registration

   * Register a new user using email/password.
   * Validate request fields.
   * Normalize email.
   * Reject duplicate email where appropriate.
   * Hash passwords securely using BCrypt or a suitable Spring Security PasswordEncoder.
   * Never store plaintext passwords.
   * Assign a sensible default role such as CUSTOMER.
   * Store account enabled/active state.
   * Return an appropriate response DTO.
   * Do not expose password hashes in API responses.

2. Email/password login

   * Authenticate using Spring Security authentication mechanisms where appropriate.
   * Validate credentials.
   * Return an access JWT.
   * Support refresh tokens.
   * Return user identity and authorization information needed by downstream services.
   * Use the internal application user ID as the JWT subject (`sub`), not the Google ID or email.

3. Password handling

   * BCrypt password hashing.
   * Password change.
   * Password reset flow structure.
   * Never log passwords or tokens.
   * Do not return sensitive credential information.

==================================================
2. GOOGLE LOGIN / OAUTH2 / OIDC
===============================

Add Google authentication to the same auth-service.

Use Spring Security OAuth2 Client / OpenID Connect.

Implement the Google login flow properly:

1. `/oauth2/authorization/google`
2. Google authentication
3. OAuth2 callback
4. Extract stable Google identity information, especially the Google `sub`
5. Find an existing internal user by Google provider identity
6. If the Google identity is not linked:

   * Resolve/create the internal user appropriately.
   * Store the Google provider identity.
7. Generate the SAME application JWT format used by normal username/password login.
8. Redirect or return the token in a secure way appropriate for the existing project architecture.

IMPORTANT:

* Do not use Google's access token as the application's JWT.
* Google authentication proves identity; our auth-service must create the application's own authenticated identity/token.
* Downstream services should not need to know whether the user authenticated through Google or email/password.

Use a provider model that can support future providers.

For example:

Authentication provider:

* LOCAL
* GOOGLE

Use Google's immutable/stable `sub` as the provider identifier.

==================================================
3. USER / IDENTITY DATA MODEL
=============================

Design the persistence model carefully.

Prefer a model that separates the internal user identity from authentication providers.

Suggested conceptual design:

User:

* id
* email
* role
* enabled
* createdAt
* updatedAt

AuthenticationIdentity / UserProvider:

* id
* userId
* provider
* providerSubject
* createdAt
* updatedAt

Local credentials may contain:

* passwordHash

Google identity:

* provider = GOOGLE
* providerSubject = Google's stable `sub`

Do not unnecessarily duplicate users.

The design should support:

User
|
+-- LOCAL credential
|
+-- GOOGLE identity
|
+-- future providers

A user should be able to authenticate through more than one provider where appropriate.

Be careful with account linking and duplicate identities.

Define uniqueness constraints so that:

* email uniqueness is enforced according to the application's requirements
* `(provider, providerSubject)` is unique

==================================================
4. JWT
======

Implement application JWT generation and validation.

Access token should contain useful claims such as:

* sub = internal user UUID
* role
* authorities if required
* iat
* exp

Use the existing JJWT dependency if the project already has it.

Do not introduce another JWT library unnecessarily.

Make JWT configuration externalized:

* secret/key
* access token expiration
* refresh token expiration
* issuer if appropriate

Do not hardcode secrets.

Use configuration properties rather than scattered `@Value` fields where practical.

Create a clean JWT service/component responsible for:

* generate token
* validate token
* extract subject
* extract claims
* expiration handling

==================================================
5. REFRESH TOKENS
=================

Implement refresh-token support.

Requirements:

* Create refresh token during login.
* Refresh endpoint.
* Validate refresh token.
* Issue a new access token.
* Prefer secure refresh-token storage rather than blindly storing sensitive values in plaintext.
* Support revocation/expiration where appropriate.
* Avoid returning refresh-token internals in logs.

Use a persistence model if required by the existing architecture.

Provide:

* login response
* refresh response
* logout/revoke flow if appropriate

==================================================
6. AUTHORIZATION / ROLES
========================

Support role-based authorization.

At minimum:

* CUSTOMER
* ADMIN

Make the implementation extensible for future roles.

JWT should contain the required authorization information.

Ensure Spring Security can obtain the authenticated principal and authorities from the JWT.

Provide examples of protecting endpoints.

Do not scatter authorization logic throughout controllers.

==================================================
7. SPRING SECURITY CONFIGURATION
================================

Configure Spring Security correctly for a stateless JWT-based API.

Requirements:

* Stateless authentication for normal API requests.
* Disable CSRF where appropriate for a stateless API.
* Permit public authentication endpoints.
* Protect private endpoints.
* Configure OAuth2 login for Google.
* Configure JWT authentication filter/security flow.
* Do not use default generated Spring Security passwords.
* Ensure unauthorized requests return proper 401 responses.
* Ensure forbidden requests return proper 403 responses.

Public endpoints should include the appropriate auth/OAuth2 endpoints, for example:

* registration
* login
* refresh
* OAuth2 authorization endpoint
* OAuth2 callback endpoint
* health endpoint where appropriate

Do not blindly make every endpoint public.

==================================================
8. API DESIGN
=============

Create clean REST APIs.

At minimum, support endpoints conceptually equivalent to:

POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

GET    /oauth2/authorization/google

and the required OAuth2 callback handling.

Add:

* request DTOs
* response DTOs
* validation
* consistent error responses

Do not expose JPA entities directly from controllers.

Use DTOs throughout the API boundary.

==================================================
9. ERROR HANDLING
=================

Implement consistent error handling using `@RestControllerAdvice` or the project's existing exception-handling mechanism.

Handle cases such as:

* duplicate email
* invalid credentials
* expired token
* invalid token
* disabled account
* invalid refresh token
* OAuth2 authentication failure
* unsupported provider
* validation errors
* unauthorized access
* forbidden access
* database constraint failures

Return clean JSON error responses.

Do not expose stack traces, SQL details, passwords, tokens, or internal implementation details.

==================================================
10. FLYWAY / DATABASE
=====================

Create or update Flyway migrations for every required database structure.

Do not rely on Hibernate automatically creating production tables.

Use Flyway migrations for:

* users
* authentication identities/providers
* refresh tokens if persistence is used
* required indexes
* unique constraints
* timestamps

Make migrations safe and deterministic.

Inspect existing Flyway migrations before creating new ones.

Do not create duplicate tables if existing migrations already define them.

==================================================
11. LOCAL PROFILE
=================

The project uses a `local` Spring profile.

Ensure the auth-service has a coherent local configuration.

There are two separate concerns:

1. Config Server
2. Local PostgreSQL datasource

Do not assume that because Config Server is unavailable there should be no datasource.

Inspect how this project is intended to work.

If configuration is expected to come from Spring Cloud Config, make sure the local configuration fallback is sensible.

If the local profile is intended to use a local PostgreSQL database, provide the required datasource configuration through the appropriate configuration mechanism.

If Config Server is optional, ensure the service can still start locally when Config Server is unavailable, PROVIDED the required local datasource is available.

Do not silently disable JPA/Flyway merely to make startup pass.

The auth-service genuinely needs persistence for user identities/credentials unless the existing architecture explicitly delegates persistence elsewhere.

==================================================
12. GOOGLE CONFIGURATION
========================

Do not commit real Google OAuth credentials.

Provide configuration placeholders such as:

spring.security.oauth2.client.registration.google.client-id
spring.security.oauth2.client.registration.google.client-secret

Use environment variables / external configuration for secrets.

Document the required local environment variables.

Example conceptual configuration:

GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET

Do not hardcode real credentials.

==================================================
13. SECURITY REQUIREMENTS
=========================

Follow secure defaults.

At minimum:

* BCrypt password hashing
* No plaintext passwords
* No token logging
* No client secrets in source control
* JWT expiration
* Refresh-token expiration
* Provider identity uniqueness
* Account enabled checks
* Proper 401/403 handling
* Input validation
* Email normalization
* Safe OAuth2 callback handling
* Avoid open redirects
* Avoid trusting arbitrary client-provided identity information
* Do not accept a user ID from the request body as the authenticated identity
* Derive authenticated identity from the validated security context/JWT

Review the implementation for common authentication vulnerabilities.

==================================================
14. AUTHENTICATED USER CONTEXT
==============================

Downstream services should identify users using the application's internal user ID.

For authenticated requests expose a clean principal model, for example:

AuthenticatedUser:

* userId
* email
* role

Make it easy for controllers/services to obtain the authenticated user's internal ID without parsing JWTs manually throughout the codebase.

==================================================
15. OPENAPI / SWAGGER
=====================

Document all public auth APIs using the project's existing Springdoc setup.

Document:

* registration
* login
* refresh
* logout
* OAuth2 login flow
* authentication requirements
* error responses

Do not expose secrets in generated API documentation.

==================================================
16. TESTS
=========

Write meaningful tests.

At minimum:

Unit tests:

* password hashing
* login success/failure
* JWT generation
* JWT validation
* token expiration
* refresh-token validation
* role mapping
* Google identity mapping
* duplicate registration
* disabled account

Integration tests where practical:

* registration -> database
* login -> JWT
* refresh -> new access token
* Google OAuth user mapping
* protected endpoint with valid JWT
* protected endpoint without JWT
* forbidden endpoint with insufficient role

Use the project's existing testing conventions.

Do not write superficial tests that only verify that methods execute.

==================================================
17. DOCUMENTATION
=================

Add/update README documentation for auth-service.

Document:

* architecture
* API endpoints
* local startup
* PostgreSQL requirements
* Flyway
* Google OAuth setup
* environment variables
* JWT configuration
* refresh-token behavior
* example requests/responses
* how to run tests

Also explicitly explain the local development startup order if Config Server and Eureka are required.

==================================================
18. IMPLEMENTATION PROCESS
==========================

Follow this sequence:

STEP 1:
Inspect the entire auth-service and related common modules.

STEP 2:
Produce a concise internal implementation plan based on the ACTUAL codebase.

STEP 3:
Identify existing functionality that should be reused.

STEP 4:
Implement database/entities/repositories.

STEP 5:
Implement authentication services.

STEP 6:
Implement JWT and refresh-token functionality.

STEP 7:
Implement Google OAuth2/OIDC.

STEP 8:
Implement Spring Security configuration.

STEP 9:
Implement controllers/DTOs/error handling.

STEP 10:
Add Flyway migrations.

STEP 11:
Add/update tests.

STEP 12:
Update configuration and documentation.

STEP 13:
Run:

* Maven compilation
* unit tests
* integration tests where available
* application startup

STEP 14:
Fix all compilation/test/startup issues introduced by your changes.

==================================================
19. IMPORTANT EXISTING-PROJECT CONSTRAINTS
==========================================

Do not:

* replace Spring Security with a custom authentication framework
* replace JJWT with another JWT library
* remove JPA because local PostgreSQL is temporarily unavailable
* remove Flyway simply to bypass startup failures
* hardcode Google credentials
* create a second competing security configuration
* duplicate shared classes already present in `platform-common`
* expose database entities directly
* break Eureka/Config Server integration
* change unrelated microservices unless required for integration
* make broad architectural changes without first inspecting existing code

==================================================
20. FINAL VALIDATION
====================

Before finishing, verify all of the following:

[ ] `auth-service` compiles
[ ] Tests pass
[ ] Application starts with `local` profile when PostgreSQL is available
[ ] Flyway migrations execute successfully
[ ] Registration works
[ ] Password is hashed
[ ] Email/password login works
[ ] JWT is generated
[ ] JWT validation works
[ ] Protected endpoints require authentication
[ ] Roles/authorities work
[ ] Refresh token works
[ ] Logout/revocation works if implemented
[ ] Google OAuth login works
[ ] Google users map to internal user IDs
[ ] Existing users can be linked appropriately
[ ] No Google credentials are committed
[ ] No sensitive information is logged
[ ] Config Server integration still works
[ ] Local fallback configuration behaves correctly
[ ] Swagger/OpenAPI documentation is updated

At the end, provide a concise report containing:

1. What you found in the existing auth-service
2. What you changed
3. Files created/modified
4. Database migrations added
5. APIs added/changed
6. Google OAuth setup required
7. Environment variables required
8. Tests executed and their results
9. Any assumptions or remaining issues

Do not claim something works unless you actually verified it.