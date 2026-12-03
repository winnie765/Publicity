# Work-email authentication implementation review

Reviewed 3 December 2026. The owner confirmed that the current Publicity workspace is the Version 9 source to update.

## Result and activation boundary

Implemented authorised work-email/password authentication, administrator-controlled accounts and staff permissions, own-password changes, offline IT provisioning/recovery and an explicit deployment cutover. No paid service, new dependency, email delivery, OTP, passkey, public registration or identity-provider integration was added.

This is implemented and locally verified, **not activated in production**. No real login account, password, environment secret or production record was changed. Before enabling `WORKSPACE_AUTH_MODE=accounts`, provision the actual approved administrator through the offline tool, verify it in staging and follow [the deployment/recovery guide](work-email-login.md). Until that controlled cutover, the existing production password login remains available. In accounts mode, it is rejected rather than retained as a parallel bypass.

## Changes and boundaries

- Login now supports the requested company branding, Work Email, Password, show/hide control, generic errors, loading states, keyboard use and Return to Public Website. The temporary legacy mode remains explicitly labelled for migration.
- Accounts have stable IDs, unique normalised emails, salted scrypt hashes, roles, active status, approved staff functions, revisions and creation dates. Last successful login is available in restricted security audit events rather than rewriting the account on each sign-in.
- Account-bound eight-hour sessions are checked against active status and revision on every protected request. Request-local memoisation avoids repeating the same principal lookup within a middleware/handler invocation; there is no shared cross-user principal cache.
- Disablement, reset, email/role/permission changes invalidate that account's previous sessions. Other accounts remain valid. The last active administrator cannot be disabled or demoted.
- Administrator account operations require the current administrator password. Staff have server-enforced approved tool/write permissions and no account/security/Configuration administration. Shared business read models remain available to ordinary approved tools; this is not a new per-brand record-isolation system.
- Account creation/email-index changes are atomic. A durable administration mutex prevents concurrent uniqueness/last-administrator races; an abandoned lock requires an IT-controlled clear operation, documented in the recovery guide.
- The existing private records store, Prisma path and Supabase RPC are reused. No schema migration or historical migration edit is required. Public data projections remain scoped to approved business kinds. Account APIs whitelist safe response fields; ordinary audit responses exclude security events.
- Reserved authentication record IDs cannot be overwritten through business-data creation/import paths. No analytics formula, report calculation, media URL or public content selection rule was changed.
- Existing report and Industry Trends service credentials keep endpoint-scoped access without interactive login.

## Test results

| Check | Result | Evidence/scope |
|---|---|---|
| Work-email authentication regressions | PASS: 29 scenarios | `scripts/test-work-email-login.mjs`; real isolated PostgreSQL/PGlite and the existing transactional Supabase apply function |
| Production-browser account workflows | PASS | `scripts/test-work-email-browser.mjs`; Next production server, headless Edge, fake Supabase transport and isolated synthetic accounts |
| Responsive and visual review | PASS for tested screens | Login at 1440, 768 and 390px; account editor at desktop/mobile; My Password on mobile. Screenshots inspected for layout, readable fields and overflow |
| Keyboard use | PASS | Actual Tab focus reaches email, password, show/hide and Sign In; Enter submits the password form |
| Temporary legacy-password migration regressions | PASS | `scripts/test-password-login.mjs`; includes expiry/logout, atomic limits, public/private boundaries, automation and old-schema archival/rollback |
| Record management | PASS | `scripts/test-record-management.mjs`; isolated storage, CRUD/archive/recovery and public isolation |
| Add/Edit Post workflow | PASS | `scripts/test-simple-add-post.mjs` and its social-post-workflow suite; metrics, import reconciliation, duplicate handling and historical-value preservation |
| AI Social Media Analyst regression | PASS | `scripts/test-social-analyst.mjs`; isolated evidence, privacy, verification, planner and protected API tests; no live Gemini call |
| User Guide | PASS | `scripts/test-user-guide.mjs`; reviewed content, search, actual page links, page structure and access |
| TypeScript | PASS | `tsc --noEmit`, followed by production-build type validation |
| Focused authentication/test lint | PASS | New account modules, security/session files, middleware, login/account UI and new CLI/tests |
| Full-project lint | FAIL: existing debt | 305 errors and 260 warnings across the repository; not disabled or reported as passed |
| Prisma schema validation | PASS | Dummy database URLs; no connection/migration. Existing validation engine download initially required network permission, then validation passed |
| Production Next build | PASS | `.sites-runtime/work-email-next`; compiled, type-checked, generated 34 static pages and completed tracing, exit 0 |
| Whitespace checks | PASS | No whitespace errors; repository LF/CRLF conversion warnings remain |

The three touched legacy business files with lint debt have unchanged committed-baseline counts: `app/api/data/route.ts` 3 errors; `lib/data-service.ts` 8 errors/2 warnings; `lib/workspace-service.ts` 2 errors. Their new guards did not introduce explicit-any rules. Unrelated lint debt was not modified.

The 29 account scenarios cover initial provisioning, bootstrap reuse rejection, legacy rejection after cutover, correct/wrong/unknown emails, malformed inputs, CSRF, adding future accounts, duplicate prevention, staff API/page restrictions, disablement/reactivation, last-administrator safety, password reset/email changes, safe response projection, expiry/logout/refresh, own-password change, offline recovery, concurrent account creation, account/IP/concurrent rate limits, public access, scheduled-token scope, database failure, reserved-ID protection, malformed hashes and preserved business records.

The final browser run covers generic failed login, correct login, show/hide password, refresh, administrator create/disable/reset operations, inactive-account rejection, staff page/API denials, own-password change, logout and public access. The first browser harness run read `document.body` during a transient navigation; that test condition was corrected and subsequent runs passed. No application runtime exceptions were recorded in the final run.

Screenshots are local, ignored test artifacts containing synthetic addresses only:

- `../.sites-runtime/work-email-browser/login-1440.png`
- `../.sites-runtime/work-email-browser/login-768.png`
- `../.sites-runtime/work-email-browser/login-390.png`
- `../.sites-runtime/work-email-browser/authorised-users-1440.png`
- `../.sites-runtime/work-email-browser/authorised-users-390.png`
- `../.sites-runtime/work-email-browser/my-password-390.png`

## Files added

```text
app/account-password.tsx
app/api/account/password/route.ts
app/api/authorised-users/route.ts
app/authorised-users.css
app/authorised-users.tsx
app/workspace-login.css
app/workspace/account/page.tsx
app/workspace/settings/users/page.tsx
lib/workspace-account-types.ts
lib/workspace-accounts.ts
lib/workspace-passwords.ts
lib/workspace-permissions.ts
scripts/workspace-account-admin.mjs
scripts/test-work-email-login.mjs
scripts/test-work-email-browser.mjs
docs/work-email-login.md
docs/work-email-authentication-review.md
```

## Existing files updated

```text
.env.example
DEPLOYMENT.md
README.md
app/api/data/route.ts
app/api/session/route.ts
app/workspace-settings-menu.tsx
app/workspace/login/page.tsx
lib/data-service.ts
lib/user-guide.ts
lib/workspace-auth-state.ts
lib/workspace-env.ts
lib/workspace-env-d1.ts
lib/workspace-security.ts
lib/workspace-service.ts
middleware.ts
package.json
scripts/test-support/verified-ai-session.mjs
scripts/test-user-guide.mjs
scripts/workspace-test-session.mjs
docs/password-login.md
```

`tsconfig.json` was temporarily extended by Next for the test build; only that generated include was removed afterward. No lasting configuration change is intended there. `.env.local`, database schemas, applied migration history, uploaded files and production data were preserved. No dependency or lockfile change was required.

## Remaining verification and IT considerations

- Actual administrator provisioning and staging/production acceptance remain operator steps. Successful local tests do not verify the organisation's real credentials, hosting secrets, production grants or live database connectivity.
- Live report dispatch, external source refresh, real Gemini availability and every unrelated business page were not exercised end-to-end. Their service authentication was checked without running production jobs.
- Prisma schema validation and the shared storage contract were checked; live Prisma/Supabase provisioning was not performed. PostgreSQL transactional behaviour was tested through the existing Supabase RPC in an isolated engine. The separate Cloudflare publication needs its own deployment/runtime test if used.
- Shared-password compatibility is a temporary rollout mechanism, not a second accounts-mode login. Retire the old secret after acceptance; do not enable legacy mode as routine recovery.
- The chosen work-email/password flow is single-factor authentication. It does not by itself establish PDPA compliance. IT should review secret custody, database/RLS grants, recovery authorisation, audit retention, staff offboarding and database backup access.
- No one should run the provisioning/recovery CLI against production merely to test it. Use staging for tests and require explicit operator approval for real account administration.
