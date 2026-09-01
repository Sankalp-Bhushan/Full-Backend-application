You are working on an EXISTING full-stack food-delivery microservices application.

Your task is to inspect the repository and then implement a complete, secure authentication system across:

* auth-service
* frontend/UI
* API Gateway
* user/profile service if required
* order-service if required
* cart-service if required
* payment-service if required
* shared/common modules if required
* Config Server configuration if required
* any notification/email integration if required

Do NOT rebuild the project from scratch.

The goal is to add production-quality authentication while preserving the existing architecture and making the minimum necessary changes outside auth-service.

==================================================

1. CURRENT TECHNOLOGY / ARCHITECTURE
   ==================================================

The backend currently uses or is expected to use:

* Java 21
* Spring Boot 3.3.x
* Spring Security 6.x
* Spring Data JPA
* Hibernate
* Flyway
* JJWT
* Spring Cloud Config
* Eureka
* Spring Cloud Gateway / existing API Gateway
* Springdoc/OpenAPI
* Maven

Database strategy:

LOCAL PROFILE:

* H2 in-memory database
* NO PostgreSQL dependency at runtime
* intended for development/testing
* data may disappear when the application restarts

FUTURE DEV/PRODUCTION:

* PostgreSQL
* datasource configuration supplied through appropriate environment/configuration
* preferably Spring Cloud Config / environment / secret management

The authentication business logic MUST remain database-independent through JPA so switching from H2 to PostgreSQL later is primarily configuration/migration work, not an application rewrite.

==================================================
2. CRITICAL RULE: INSPECT BEFORE MODIFYING
==========================================

Before writing code, inspect the repository.

Identify:

* auth-service
* frontend
* API Gateway
* config-server
* Eureka/service discovery
* user/profile service
* order-service
* cart-service
* payment-service
* notification/email service if one exists
* platform-common/shared modules
* existing security infrastructure

Inspect:

* pom.xml files
* application.yml
* application-local.yml
* Config Server configuration
* Config Server native config files
* existing Flyway migrations
* entities
* repositories
* services
* controllers
* DTOs
* exception handling
* Spring Security configuration
* JWT implementation
* frontend routes
* frontend API client
* frontend authentication state
* existing login/signup UI
* current user ID conventions
* role conventions
* gateway routes
* CORS configuration

Do NOT create duplicate implementations.

Reuse and improve existing functionality wherever reasonable.

Do not change unrelated services unnecessarily.

Before implementation, produce a concise implementation plan based on the ACTUAL repository.

==================================================
3. REQUIRED AUTHENTICATION FEATURES
===================================

Implement the complete authentication lifecycle:

1. Email/password signup
2. Email/password login
3. Google login using OAuth2/OpenID Connect
4. JWT access tokens
5. Refresh tokens
6. Refresh-token rotation
7. Logout
8. Forgot password
9. Reset password
10. Change password
11. Email verification
12. Resend email verification
13. Current authenticated user `/auth/me`
14. Role-based authorization
15. Account enabled/disabled handling
16. Protected frontend routes
17. Protected backend APIs
18. Session-expiration handling
19. Proper 401/403 handling

==================================================
4. INTERNAL USER IDENTITY
=========================

The system must have its own internal user identity.

Do NOT use:

* Google user ID
* Google email
* frontend-provided user ID

as the canonical application identity.

Use an internal UUID.

Conceptually:

Google / Local Credentials
|
v
Auth Service
|
v
Internal User UUID
|
v
Application JWT
|
+------> Order Service
+------> Cart Service
+------> Payment Service
+------> User Service

Downstream services should identify the authenticated user using JWT `sub`.

==================================================
5. USER / AUTHENTICATION DATA MODEL
===================================

Inspect the existing schema first.

Prefer a model that separates internal users from authentication identities.

Conceptually:

## users

id UUID
email
role
enabled
email_verified
created_at
updated_at

## authentication_identities

id
user_id
provider
provider_subject
password_hash where appropriate
created_at
updated_at

## refresh_sessions

id
user_id
token_hash
issued_at
expires_at
revoked_at
created_at
updated_at

## password_reset_tokens

id
user_id
token_hash
expires_at
used_at
created_at

## email_verification_tokens

id
user_id
token_hash
expires_at
used_at
created_at

Authentication providers:

LOCAL
GOOGLE

Design this so future providers can be added.

Enforce appropriate uniqueness:

* normalized email
* provider + provider_subject

Do not create duplicate users unnecessarily.

==================================================
6. EMAIL/PASSWORD SIGNUP
========================

Implement:

POST /auth/register

Requirements:

* validate email
* normalize email
* validate password strength
* reject duplicate registration appropriately
* securely hash password
* use BCrypt unless existing architecture has an appropriate equivalent
* NEVER store plaintext password
* assign default CUSTOMER role
* create internal user
* create LOCAL authentication identity
* initiate email verification if enabled
* return DTO
* never return password/hash

Example:

POST /auth/register

{
"email": "[user@example.com](mailto:user@example.com)",
"password": "StrongPassword123!"
}

Response conceptually:

{
"userId": "uuid",
"email": "[user@example.com](mailto:user@example.com)",
"role": "CUSTOMER",
"emailVerified": false
}

==================================================
7. EMAIL/PASSWORD LOGIN
=======================

Implement:

POST /auth/login

Requirements:

* normalize email
* verify credentials securely
* verify account status
* handle disabled accounts
* use Spring Security authentication mechanisms appropriately
* generate application access JWT
* create refresh session/token

Return conceptually:

{
"accessToken": "...",
"tokenType": "Bearer",
"expiresIn": 900,
"refreshToken": "...",
"user": {
"id": "uuid",
"email": "[user@example.com](mailto:user@example.com)",
"role": "CUSTOMER"
}
}

Adjust transport/storage if the frontend security architecture uses HttpOnly cookies.

Never log passwords or tokens.

==================================================
8. GOOGLE LOGIN
===============

Implement Google login using:

Spring Security OAuth2 Client + OpenID Connect.

Flow:

Frontend
|
Continue with Google
|
v
Auth Service
|
v
Google
|
Google authenticates user
|
v
OAuth/OIDC callback
|
v
Auth Service
|
find/create/link internal user
|
v
issue OUR application authentication
|
v
Frontend

Use Google's stable `sub` as:

provider_subject

Do NOT use Google's access token as our application JWT.

Google authentication proves identity.

Our auth-service must still issue our application's own JWT/session.

Handle:

* first Google login
* returning Google user
* existing LOCAL account
* verified email considerations
* safe account linking
* OAuth failure
* cancellation
* duplicate provider identity

Do not automatically merge accounts solely because arbitrary email strings happen to match.

Configure externally:

GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET

Never commit actual credentials.

==================================================
9. JWT DESIGN
=============

Continue using JJWT if it already exists.

Prefer asymmetric signing for the microservices architecture.

Recommended:

Auth Service:

* PRIVATE KEY
* signs JWT

Other services:

* PUBLIC KEY
* validate JWT locally

Prefer RS256 or another appropriate asymmetric algorithm.

Access JWT should contain only necessary claims:

sub = internal user UUID
role / authorities
iss
aud if appropriate
iat
exp

Do NOT include sensitive information.

Access tokens should be short-lived.

Example target TTL:

~15 minutes

Make actual TTL configurable.

==================================================
10. LOCAL JWT VALIDATION IN OTHER SERVICES
==========================================

Order, Cart, Payment, User/Profile and other protected services should NOT call auth-service for every request.

They should validate JWT locally using the trusted public key.

Conceptually:

```
                AUTH SERVICE
                     |
                PRIVATE KEY
                     |
                  signs JWT
                     |
                     v
                   CLIENT
                     |
      +--------------+--------------+
      |              |              |
      v              v              v
    ORDER           CART          PAYMENT
      |              |              |
  PUBLIC KEY     PUBLIC KEY     PUBLIC KEY
      |              |              |
  validate JWT   validate JWT   validate JWT
```

For each protected service:

* verify signature
* verify expiration
* verify issuer
* verify audience if configured
* map role/authorities
* populate Spring Security context
* obtain internal user ID from `sub`

Do not trust frontend-provided:

* userId
* customerId
* role
* email

for authentication/authorization decisions.

==================================================
11. REFRESH TOKENS
==================

Implement:

POST /auth/refresh

Use secure refresh-token/session management.

Requirements:

* cryptographically secure random refresh token
* longer-lived than access token
* configurable expiration
* store secure token hash/fingerprint rather than plaintext where practical
* support expiration
* support revocation
* support rotation
* detect token reuse where practical
* support multiple sessions/devices if architecture permits

Do NOT store every access JWT.

Conceptually:

LOGIN
|
+--> Access JWT (~15 min)
|
+--> Refresh Token (longer lifetime)

Access JWT expires
|
v
POST /auth/refresh
|
v
validate refresh session
|
v
rotate refresh token
|
v
new Access JWT

==================================================
12. LOGOUT
==========

Implement:

POST /auth/logout

Revoke the corresponding refresh session.

Understand that an already-issued stateless access JWT may remain cryptographically valid until expiration.

Use:

* short-lived access JWT
* refresh-session revocation
* refresh-token rotation

Do not add a database lookup for every access-token request merely to implement logout.

==================================================
13. FORGOT PASSWORD
===================

Implement:

POST /auth/forgot-password

Request:

{
"email": "[user@example.com](mailto:user@example.com)"
}

SECURITY REQUIREMENT:

Never reveal whether the email exists.

Always return something equivalent to:

"If an account exists for this email, password reset instructions have been sent."

Flow:

Forgot Password
|
v
Auth Service
|
secure random token
|
hash token
|
store hash + expiry
|
send reset link
|
v
Frontend reset page

Requirements:

* secure random token
* token expiration
* one-time use
* hashed token persistence
* no token logging in production
* account enumeration protection
* rate-limiting consideration

==================================================
14. RESET PASSWORD
==================

Implement:

POST /auth/reset-password

Example:

{
"token": "...",
"newPassword": "NewStrongPassword123!"
}

Requirements:

* validate token
* verify expiration
* verify unused state
* securely hash new password
* invalidate reset token
* revoke existing refresh sessions as appropriate
* never log password/token

After successful password reset, require appropriate reauthentication.

==================================================
15. CHANGE PASSWORD
===================

Implement authenticated endpoint:

POST /auth/change-password

Example:

{
"currentPassword": "...",
"newPassword": "..."
}

Requirements:

* authenticated user only
* obtain user ID from SecurityContext
* verify current password
* validate new password
* securely hash new password
* revoke/rotate sessions according to policy
* never return password data

==================================================
16. EMAIL VERIFICATION
======================

Implement email verification.

Flow:

REGISTER
|
v
unverified account
|
generate secure verification token
|
send email
|
user opens link
|
frontend/backend verification endpoint
|
validate token
|
email_verified = true

Implement appropriate endpoints such as:

POST /auth/verify-email
POST /auth/resend-verification

Requirements:

* secure token
* expiration
* one-time use
* token hashing where appropriate
* invalid/expired handling
* resend support
* avoid account enumeration

==================================================
17. CURRENT USER
================

Implement:

GET /auth/me

Authenticated only.

Return conceptually:

{
"id": "uuid",
"email": "[user@example.com](mailto:user@example.com)",
"role": "CUSTOMER",
"emailVerified": true
}

Obtain identity from authenticated SecurityContext.

Never accept user ID from request body/query parameter for this endpoint.

==================================================
18. ROLES / AUTHORIZATION
=========================

Support at minimum:

CUSTOMER
ADMIN

Keep it extensible.

Configure Spring Security authorities correctly.

Backend authorization is authoritative.

Frontend role checks are only for UI/UX.

==================================================
19. SPRING SECURITY
===================

Implement a clean Spring Security configuration.

Requirements:

* appropriate SecurityFilterChain
* JWT authentication
* OAuth2/OIDC login
* PasswordEncoder
* authentication manager where needed
* stateless access-token authentication
* proper CORS
* CSRF configuration appropriate to actual token/cookie design
* correct 401 response
* correct 403 response
* no generated default password
* no accidental public APIs

Only authentication-related endpoints that need public access should be public.

==================================================
20. API GATEWAY
===============

Inspect existing Gateway configuration.

Update only where necessary.

Ensure:

* Authorization header passes correctly
* authentication routes work
* Google OAuth redirects/callbacks work
* CORS works
* frontend routes work
* public auth endpoints are reachable
* protected APIs remain protected

Do not create conflicting authentication implementations between Gateway and downstream services.

Even if Gateway performs preliminary JWT validation, downstream services should enforce their own authorization boundaries where appropriate.

==================================================
21. FRONTEND / UI
=================

Inspect the actual frontend framework first.

Reuse the existing component library/design system.

Implement polished UI for:

1. Login
2. Sign Up
3. Continue with Google
4. Forgot Password
5. Reset Password
6. Verify Email
7. Resend Verification
8. Change Password
9. Logout
10. Session expired
11. Unauthorized
12. Forbidden where appropriate

LOGIN PAGE:

* email
* password
* show/hide password
* forgot-password link
* login button
* Google login button
* signup link
* loading state
* validation
* API errors

SIGNUP PAGE:

* email
* password
* confirm password
* password requirements
* inline validation
* loading state
* duplicate submission prevention

FORGOT PASSWORD:

* email input
* generic success response
* never expose whether account exists

RESET PASSWORD:

* password
* confirm password
* invalid/expired token handling
* success state
* redirect to login

GOOGLE:

Provide a clear:

"Continue with Google"

flow.

Handle OAuth redirect/callback appropriately.

==================================================
22. FRONTEND AUTH STATE
=======================

Create/reuse one central authentication state mechanism.

It should expose:

* currentUser
* isAuthenticated
* loading
* login()
* register()
* loginWithGoogle()
* logout()
* refresh()
* forgotPassword()
* resetPassword()
* changePassword()

Do not duplicate authentication logic across pages.

==================================================
23. PROTECTED FRONTEND ROUTES
=============================

Implement route guards.

Conceptually:

Protected Route
|
authenticated?
/          
yes          no
|            |
render       login
page        redirect

Handle:

* initial auth loading
* expired session
* failed refresh
* unauthorized access
* role-restricted pages

==================================================
24. FRONTEND TOKEN SECURITY
===========================

Do NOT blindly store long-lived authentication credentials in localStorage.

Inspect existing frontend architecture and choose a secure design.

For browser applications, prefer where practical:

* HttpOnly
* Secure
* SameSite

cookies for refresh/session credentials.

Use short-lived access tokens.

If refresh token is in HttpOnly cookie:

* frontend JavaScript must not need direct access to it
* configure credentials/CORS correctly
* implement CSRF protection where required by the chosen cookie architecture

Do not log tokens.

==================================================
25. EMAIL SERVICE
=================

Inspect whether an email/notification service exists.

If yes:
reuse it.

If not:
create a clean abstraction such as:

EmailService

with:

sendVerificationEmail(...)
sendPasswordResetEmail(...)

Keep auth business logic independent of the actual email vendor.

For local development, support a safe development mode.

It is acceptable to provide development-only visibility of verification/reset links if explicitly configured for local development.

NEVER expose these tokens in production logs.

==================================================
26. LOCAL PROFILE — H2 DATABASE
===============================

THIS IS CURRENTLY A HARD REQUIREMENT.

When running:

--spring.profiles.active=local

auth-service MUST use H2 in-memory database.

It MUST NOT require PostgreSQL.

Configure/adapt:

spring:
datasource:
url: jdbc:h2:mem:authdb;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
driver-class-name: org.h2.Driver
username: sa
password:

h2:
console:
enabled: true

jpa:
database-platform: org.hibernate.dialect.H2Dialect
hibernate:
ddl-auto: validate

flyway:
enabled: true

Adapt this to existing project configuration rather than blindly copying it.

Add H2 dependency if absent:

<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>

The local application must NOT attempt:

localhost:5432

when the `local` profile is active.

==================================================
27. H2 + FLYWAY
===============

Keep Flyway enabled locally if practical.

Prefer the SAME migrations for:

H2 local development

and:

PostgreSQL future environments

Use:

MODE=PostgreSQL

to reduce compatibility differences where appropriate.

Do not use Hibernate auto-table creation as a substitute for migrations.

Do not create an H2-only schema that will require rewriting everything for PostgreSQL.

Run Flyway migrations against H2 and verify them.

==================================================
28. FUTURE POSTGRESQL SUPPORT
=============================

Do NOT remove PostgreSQL support.

The intended final architecture is:

LOCAL:

auth-service
|
application-local.yml
|
H2 in-memory

DEV / PROD:

auth-service
|
Config Server / environment
|
PostgreSQL

Entities, repositories and authentication business logic should remain unchanged.

Moving from H2 to PostgreSQL should primarily require:

* datasource configuration
* credentials
* infrastructure
* potentially small migration compatibility fixes

not rewriting authentication.

==================================================
29. SPRING CLOUD CONFIG
=======================

Inspect Config Server.

It may use native configuration similar to:

spring:
cloud:
config:
server:
native:
search-locations: classpath:/config

Understand the existing setup before changing it.

For `local`, ensure the intended H2 configuration wins and an unavailable Config Server does NOT cause auth-service to accidentally fall back to PostgreSQL.

If Config Server is optional locally, preserve that behavior.

Do not disable Config Server globally just to make local development work.

==================================================
30. FLYWAY MIGRATIONS
=====================

Inspect ALL existing migrations before creating new ones.

Add incremental migrations as necessary for:

* users
* authentication identities
* refresh sessions
* password reset tokens
* email verification tokens
* indexes
* constraints

Do NOT duplicate existing tables.

Do NOT delete existing data/migrations.

Use proper:

* PK
* FK
* unique constraints
* indexes
* timestamps

Ensure migrations work against H2 PostgreSQL compatibility mode and remain PostgreSQL-compatible.

==================================================
31. OTHER MICROSERVICES
=======================

Inspect all services that receive authenticated requests.

Change only what is necessary.

For protected services:

* configure JWT verification
* use trusted public key
* populate Spring Security context
* obtain user ID from JWT `sub`
* map roles/authorities
* protect endpoints appropriately

Example:

Order creation must derive customer identity from:

SecurityContext → JWT → sub

NOT:

request.customerId

Do equivalent security checks for Cart, Payment, Profile and other user-owned resources.

==================================================
32. ERROR HANDLING
==================

Implement consistent API errors using the project's existing mechanism or `@RestControllerAdvice`.

Example:

{
"timestamp": "...",
"status": 401,
"code": "INVALID_CREDENTIALS",
"message": "Invalid email or password",
"path": "/auth/login"
}

Handle:

* validation errors
* duplicate account
* invalid credentials
* disabled account
* invalid JWT
* expired JWT
* invalid refresh token
* expired refresh token
* OAuth failure
* password reset failure
* expired reset token
* verification failure
* insufficient permissions

Never expose:

* stack traces
* SQL errors
* password/hash
* JWT
* refresh token
* private key
* Google secret

==================================================
33. OPENAPI / SWAGGER
=====================

Update API documentation.

Document:

POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
POST /auth/forgot-password
POST /auth/reset-password
POST /auth/change-password
POST /auth/verify-email
POST /auth/resend-verification
GET  /auth/me

and Google OAuth flow.

Document Bearer JWT requirements.

Do not expose secrets.

==================================================
34. SECURITY REVIEW
===================

Review the implementation for:

* plaintext passwords
* weak password hashing
* hardcoded secrets
* JWT key exposure
* insecure token storage
* long-lived access JWTs
* missing token expiration
* refresh-token replay
* account enumeration
* OAuth account-linking vulnerabilities
* open redirects
* CORS vulnerabilities
* CSRF issues
* privilege escalation
* frontend-supplied roles
* frontend-supplied user identity
* reset-token leakage
* verification-token leakage
* sensitive logging
* SQL injection
* mass assignment
* missing authorization
* missing rate-limiting opportunities

Fix discovered issues where appropriate.

==================================================
35. TESTS
=========

Write meaningful tests.

AUTH TESTS:

* signup
* duplicate signup
* email normalization
* password hashing
* password validation
* login success
* login failure
* disabled account
* JWT generation
* JWT verification
* expired JWT
* refresh
* refresh rotation
* invalid refresh token
* revoked refresh token
* logout
* forgot password
* reset password
* expired reset token
* reused reset token
* change password
* email verification
* expired verification
* Google identity mapping
* returning Google user
* role mapping

SECURITY TESTS:

* no JWT
* valid JWT
* invalid JWT
* modified JWT
* expired JWT
* CUSTOMER accessing ADMIN endpoint
* valid ADMIN
* authenticated ownership checks

DATABASE TESTS:

* Flyway runs against H2
* JPA initializes
* repositories initialize
* constraints work

FRONTEND TESTS:

* login
* signup
* Google button/flow
* forgot password
* reset password
* validation
* protected routes
* logout
* failed refresh
* expired session

==================================================
36. LOCAL END-TO-END VALIDATION
===============================

Actually run:

--spring.profiles.active=local

Verify:

[ ] local profile is active
[ ] H2 starts
[ ] PostgreSQL is NOT contacted
[ ] Flyway runs against H2
[ ] EntityManagerFactory initializes
[ ] repositories initialize
[ ] auth-service starts
[ ] registration works
[ ] user exists in H2
[ ] password is hashed
[ ] login works
[ ] JWT is generated
[ ] JWT is signed correctly
[ ] refresh works
[ ] refresh rotation works
[ ] logout works
[ ] forgot-password flow works locally
[ ] reset-password works
[ ] change-password works
[ ] email-verification flow works locally
[ ] /auth/me works
[ ] protected APIs work
[ ] invalid JWT is rejected
[ ] expired JWT is rejected
[ ] roles work
[ ] frontend login works
[ ] frontend signup works
[ ] protected frontend routes work
[ ] session expiration is handled
[ ] Google configuration is wired correctly

If actual Google credentials are unavailable, do NOT claim Google login was verified end-to-end.

==================================================
37. OBSERVABILITY
=================

Use appropriate structured logging.

It is acceptable to log events such as:

* authentication success
* authentication failure
* OAuth failure
* refresh failure
* password-reset request
* password-reset completion
* email verification

NEVER log:

* password
* password hash
* JWT
* refresh token
* reset token in production
* verification token in production
* Google client secret
* private signing key

==================================================
38. SCALE REQUIREMENTS
======================

Design for potentially millions of users.

Do NOT:

* store every access JWT
* make every service call auth-service for JWT validation
* query auth database on every downstream API request
* use unindexed identity lookups

Use:

* stateless short-lived access JWTs
* local JWT verification
* public-key verification
* indexed normalized email
* indexed provider identities
* indexed refresh sessions
* secure refresh-session persistence
* proper DB connection pooling
* appropriate transaction boundaries

==================================================
39. DO NOT DO THESE THINGS
==========================

DO NOT:

* rewrite the entire project
* create a second auth-service
* create duplicate security configurations
* replace JJWT unnecessarily
* replace Spring Security with custom security
* disable JPA
* disable Flyway just to make startup work
* require PostgreSQL for local profile
* hardcode secrets
* commit Google credentials
* put private signing key in other services
* put private signing key in frontend
* trust frontend userId
* trust frontend role
* store plaintext passwords
* store every access JWT
* make every request call auth-service
* expose entities directly from controllers
* use Google token as application JWT
* break existing API contracts unnecessarily
* modify unrelated services without justification

==================================================
40. IMPLEMENTATION ORDER
========================

Follow this order.

PHASE 1 — DISCOVERY

Inspect entire repository and produce concise architecture/implementation plan.

PHASE 2 — LOCAL INFRASTRUCTURE

Make sure auth-service starts with:

local → H2

No PostgreSQL dependency locally.

PHASE 3 — DATABASE

Implement/adapt:

* migrations
* entities
* repositories

PHASE 4 — CORE AUTH

Implement:

* registration
* login
* password security
* JWT

PHASE 5 — SESSION MANAGEMENT

Implement:

* refresh tokens
* rotation
* logout/revocation

PHASE 6 — ACCOUNT RECOVERY

Implement:

* forgot password
* reset password
* change password

PHASE 7 — VERIFICATION

Implement:

* email verification
* resend verification

PHASE 8 — GOOGLE

Implement:

* OAuth2
* OIDC
* internal user mapping
* application JWT/session issuance

PHASE 9 — MICROSERVICE SECURITY

Update required downstream services for local JWT verification.

PHASE 10 — GATEWAY

Update routing/security/CORS as required.

PHASE 11 — FRONTEND

Implement:

* login
* signup
* Google
* forgot password
* reset password
* verification
* authentication state
* route guards
* logout
* refresh handling

PHASE 12 — TESTING

Run backend/frontend tests.

PHASE 13 — END-TO-END

Start required local services and test real flows.

PHASE 14 — SECURITY REVIEW

Review and fix security vulnerabilities.

PHASE 15 — DOCUMENTATION

Update README/setup documentation.

==================================================
41. CODE QUALITY
================

Follow the existing code style.

Prefer:

Controller
|
v
Service
|
v
Repository

with clear DTO boundaries.

Keep:

* controllers thin
* business logic in services
* persistence in repositories
* security concerns appropriately separated
* token functionality encapsulated
* OAuth mapping encapsulated
* email delivery abstracted
* configuration strongly typed where practical

Use transactions appropriately.

Avoid giant classes.

Avoid unnecessary abstractions.

Do not over-engineer.

==================================================
42. DOCUMENTATION
=================

Update project documentation with:

* authentication architecture
* local H2 setup
* local startup instructions
* Config Server behavior
* JWT architecture
* signing/public keys
* Google OAuth configuration
* required environment variables
* signup/login APIs
* refresh behavior
* logout behavior
* forgot/reset password
* email verification
* frontend authentication flow
* PostgreSQL migration plan
* test commands

Clearly document that H2 is currently for local development and PostgreSQL will be used later.

==================================================
43. IMPORTANT CODEX EXECUTION RULE
==================================

Do NOT stop after generating code.

Actually:

INSPECT
↓
PLAN
↓
IMPLEMENT
↓
COMPILE
↓
TEST
↓
RUN
↓
DEBUG
↓
FIX
↓
RETEST
↓
VERIFY

Run Maven compilation/tests.

Run frontend build/tests.

Start the relevant services where practical.

Fix compilation errors introduced by your changes.

Fix failing tests caused by your changes.

Do not claim a feature works unless it was actually verified.

For external integrations that cannot be tested because credentials/services are unavailable, clearly mark them as:

IMPLEMENTED BUT NOT END-TO-END VERIFIED

rather than claiming success.

==================================================
44. FINAL REPORT
================

At completion provide a concise but complete report:

1. Architecture discovered
2. Existing auth functionality found
3. Architecture implemented
4. Backend files modified
5. Frontend files modified
6. Other microservices modified and why
7. Gateway changes
8. Database schema/migrations added
9. H2 local configuration
10. JWT implementation
11. JWT signing algorithm/key strategy
12. Refresh-token implementation
13. Google OAuth/OIDC implementation
14. Forgot/reset-password implementation
15. Email-verification implementation
16. UI authentication changes
17. Environment variables required
18. Tests executed
19. Test results
20. End-to-end flows actually verified
21. External integrations not verified
22. Security findings/fixes
23. Remaining issues
24. Exact commands to start the system locally

==================================================
45. FINAL ACCEPTANCE CRITERIA
=============================

Do not consider the task complete until, to the extent possible in the local environment:

[ ] auth-service starts using local profile
[ ] H2 is used locally
[ ] no localhost:5432 PostgreSQL connection is attempted
[ ] Flyway works with H2
[ ] signup works
[ ] passwords are securely hashed
[ ] login works
[ ] access JWT works
[ ] JWT uses internal user UUID as `sub`
[ ] refresh token works
[ ] refresh rotation works
[ ] logout revokes refresh session
[ ] forgot-password flow works
[ ] reset-password works
[ ] change-password works
[ ] email verification works
[ ] resend verification works
[ ] `/auth/me` works
[ ] CUSTOMER/ADMIN authorization works
[ ] Google OAuth/OIDC implementation exists
[ ] Google identity maps to internal user
[ ] Google does not become the application's JWT
[ ] downstream services validate application JWT appropriately
[ ] downstream services derive user identity from JWT
[ ] frontend login page works
[ ] frontend signup page works
[ ] Google login UI exists
[ ] forgot-password UI works
[ ] reset-password UI works
[ ] protected frontend routes work
[ ] refresh/session-expiration behavior works
[ ] proper 401 handling exists
[ ] proper 403 handling exists
[ ] no plaintext passwords exist
[ ] no secrets are committed
[ ] no tokens are logged
[ ] frontend does not trust arbitrary userId/role
[ ] H2 schema remains reasonably PostgreSQL-compatible
[ ] documentation is updated

Most importantly:

DO NOT optimize merely for "application starts."

Implement the authentication system correctly, securely, maintainably, and consistently with the existing architecture.

Inspect first, make minimal justified architectural changes, and verify everything you can actually run.
