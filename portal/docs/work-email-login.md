# Work-email authentication and safe cutover

Supabase staff authentication is the new target implementation. Use [Supabase Auth and staff account management](supabase-staff-auth.md) for new provisioning and deployment. This document describes only the retained custom-account migration/rollback mode; do not use its bootstrap tool to create a Supabase identity.

Reviewed 7 December 2026 against the current Publicity workspace. The read-only readiness check found no provisioned work-email accounts in its configured datastore. No real administrator was provisioned, production login switched, production secret changed, or deployment performed during this review.

## First administrator: practical setup

Do this in a staging/Preview database first. Do not paste passwords or API keys into chat or commit them.

1. Open a terminal in the repository's `portal` folder. Confirm that the server-only database settings point to the intended database.
2. Optionally set `WORKSPACE_ADMIN_EMAIL` to the approved work email in your private `.env.local`; otherwise the terminal tool asks for it. This is not an automatic account-creation setting.
3. Run `node scripts/workspace-account-admin.mjs bootstrap` (or `..\.tools\node.exe scripts/workspace-account-admin.mjs bootstrap` in this workspace). Check the displayed database hostname and authorisation confirmation. Enter a unique 15–128 character password twice when the hidden prompts appear.
4. Run `node scripts/workspace-account-admin.mjs verify` with that work email and password. The tool must report successful administrator verification before cutover.
5. Configure `WORKSPACE_AUTH_MODE=accounts` and an independently generated `WORKSPACE_SESSION_SECRET` of at least 32 random characters in the target environment. In Vercel, use **Project / Settings / Environment Variables**, select Preview first, and redeploy. Local environment changes require restarting the local Next.js server.
6. Test the Welcome Back page, dashboard, Log Out and public homepage. Repeat the authorised provisioning/verification procedure against the intended production database before changing the Production environment. After production acceptance, remove obsolete `WORKSPACE_PASSWORD` and redeploy. Keep the existing database, media, Gemini, report-automation and cron credentials.

The real administrator account has not been created by this code change. Bootstrap and password entry are private operator steps; no default email/password or public setup endpoint exists.

## Architecture and security review

The previous system verified one `WORKSPACE_PASSWORD`, signed an eight-hour `password1` cookie, and stored keyed session identifiers and durable attempt slots in the private records store. Middleware and API guards already rejected unauthenticated access and cross-origin writes; report automation and Industry Trends use separate endpoint-scoped secrets.

The new `accounts` mode keeps those boundaries and adds explicitly provisioned work-email accounts. There is no registration endpoint, OTP, email sender, identity-provider integration or social-platform connection. Company-domain membership alone never grants access. Generic failed-login errors do not disclose registered addresses. The Welcome Back page retains Tzu Chi branding, keyboard-accessible show/hide password, input validation and a Sign In loading state. Account-mode readiness requires a configured independent session secret and an active administrator; database failure shows a safe unavailable message.

Passwords use Node's maintained scrypt implementation with independent random 32-byte salts, 64-byte keys, N=32768, r=8, p=3 and a 64 MiB allocation limit. This is an [OWASP-listed scrypt profile](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), chosen to avoid an additional native dependency on Vercel. New passwords are 15–128 characters; common passwords on a small local denylist and single-character repetitions are rejected. Spaces, Unicode and passphrases are supported without mandatory character-class rules. Password confirmation is required in the browser and on the server for creation, administrator resets and self-service changes. Existing supported password hashes still verify without applying the new minimum retroactively. Passwords are never stored in plaintext, returned by an API or logged. Unknown and inactive accounts still incur the password derivation work. Secure comparison uses `timingSafeEqual`.

An `account1` session is signed with an independent server secret. Its private database record contains an account ID, revision and expiry; the browser receives only the signed HttpOnly, SameSite=Lax cookie (Secure in production). Every protected request checks that the stored session is live and its account remains active at the same revision. Logout removes the current session. Password, email, permission, role and active-status changes rotate the revision, invalidating all existing sessions for that account without affecting other accounts. Expiry is eight hours, with no refresh-token or persistent-login bypass.

Durable atomic insert-only limits cover global (50), client IP (8) and normalised account (8) submissions over a rolling 15-minute window. Successful submissions also count. Vercel's platform-provided forwarded IP is keyed with HMAC; raw IPs are not retained. Other hosts conservatively share an IP bucket until their trusted proxy boundary is reviewed. Changing the session secret revokes sessions and changes keyed limiter identities; do not rotate it routinely as a way to bypass limits.

Accounts and email indexes are created in one transaction. A durable administration lock serialises changes across serverless instances so duplicate emails and concurrent last-administrator changes cannot race. A crashed operation can leave an abandoned lock; authorised IT can clear it with the offline tool after checking no operation is running. The application fails closed while locked. There is no time-based unsafe lock takeover.

## Storage and database changes

No new database, dependency, Prisma model or schema migration is required. The established private `portal_records` store supports these kinds through Prisma and the existing Supabase RPC:

- `workspace_account`: stable UUID ID, normalised email, password hash, role, active flag, approved permissions, credential/session revision and creation timestamp.
- `workspace_account_email`: deterministic unique email index pointing to the stable account ID. Email changes transactionally replace the index while retaining the account ID.
- `workspace_account_lock`: the short-lived administration mutex.
- Existing `workspace_session` and `workspace_login_attempt`: account-bound sessions and atomic rate slots.

Successful logins and account changes are recorded as `Security:` audit events using internal account IDs, not passwords, cookies or email contents. Last successful login can be established from that restricted audit history; the account row is not rewritten on every login. The ordinary analytics audit feed excludes these security events. Account API responses use a strict safe-field projection. Public pages, reports, analytics and AI evidence use their existing scoped business-data projections and never receive password hashes or session records. Generic business-data actions reject authentication ID namespaces.

The existing Supabase functions/tables must retain service-role-only privileges and RLS. Anonymous and ordinary Supabase authenticated roles must not gain direct record/RPC access. Test those grants during IT deployment review. Historical authentication migrations remain unchanged. The current Vercel Node runtime is the deployment target; an independent Cloudflare publication still requires its own runtime acceptance testing.

## 1. Stage without breaking production access

1. Keep production `WORKSPACE_PASSWORD` unchanged. Do not remove any secret or rotate the production database connection.
2. Create/use a separate staging database with the existing migrations. Configure a Vercel Preview environment pointing to staging. Never use production records for automated write tests.
3. Install the repository dependencies with `npm ci`. The account CLI uses the already installed TypeScript compiler and existing storage adapters.
4. On an authorised IT workstation, select the staging database credentials explicitly. The CLI loads `.env.local` if present, so verify that file's target first; already-set process environment values take precedence. The tool prints only the target hostname for confirmation.
5. Optionally run `node scripts/workspace-account-admin.mjs status` to check account counts and active-administrator readiness without showing credentials. Set server-only `WORKSPACE_ADMIN_EMAIL` to the actual approved administrator work email. This does not automatically create an account. Do not use a placeholder team address and do not send passwords through chat.
6. Run from `portal`:

   ```powershell
   node scripts/workspace-account-admin.mjs bootstrap
   ```

   If Node is not on PATH in this workspace, use `..\.tools\node.exe` in place of `node`. Confirm IT authorisation and the target. Enter a new individual administrator password twice in the hidden terminal prompt. Passwords are not accepted as command arguments, environment variables or files. The displayed database hostname is resolved using the same provider selection as the application. Store the approved password in an organisational password manager. Bootstrap refuses to run again once any account exists. Its hidden confirmation values are also checked in the server-side account service.
7. Run `node scripts/workspace-account-admin.mjs verify`. Supply the approved email and hidden password. It checks an active administrator without changing the database or creating a session.
8. Set Preview `WORKSPACE_AUTH_MODE=accounts` and `WORKSPACE_SESSION_SECRET` to a cryptographically random server-only secret of at least 32 characters. Generate it privately with an approved secrets/password manager or Node `crypto.randomBytes(48).toString('base64url')`. Do not prefix it with `NEXT_PUBLIC_` or commit it.
9. Deploy the preview. Verify correct/wrong email/password, expiry/logout, administrator Settings access, staff restrictions with isolated test accounts, public pages and service-token authentication. Keep the existing production release untouched.

## 2. Production cutover

1. Back up the production database and securely record the previous Vercel deployment/configuration. Ensure the organisation-approved administrator email is available and IT has a recovery operator.
2. While production still uses the existing login, point the offline tool at the correct production database and provision **only** the actual approved administrator with `bootstrap`. Test it with `verify`. Never run automated test suites against this database.
3. In the existing Vercel project, add the independently generated `WORKSPACE_SESSION_SECRET` and set Production `WORKSPACE_AUTH_MODE=accounts`. Retain `WORKSPACE_PASSWORD` privately during the short acceptance window, but the new runtime cannot use it in accounts mode. Do not copy Preview database credentials into Production.
4. Deploy the verified commit using the existing project/root (`portal`), build command and migration workflow. There is no new authentication migration to apply. Existing committed business migrations retain their normal deployment handling.
5. In a fresh browser, open `/workspace/login`. Verify the Work Email and Password form, Sign In, Executive Dashboard, authenticated refresh, My Password/Authorised Users, and Log Out. Confirm a copied pre-cutover cookie and password-only POST cannot access the staff workspace. Confirm public pages remain public and scheduler credentials still work on their intended endpoints.
6. After successful acceptance, remove obsolete Production `WORKSPACE_PASSWORD` from hosting secrets and redeploy. Keep `WORKSPACE_AUTH_MODE=accounts` and `WORKSPACE_SESSION_SECRET`. No old shared-password fallback exists in accounts mode. Do not remove database/provider, Gemini, media or automation secrets.
7. `WORKSPACE_ADMIN_EMAIL` is an offline convenience for provisioning/recovery, not a runtime account registry. Remove it from deployment configuration if it is not needed there. Future account email changes must go through Authorised Users, not this variable.

Previously issued shared-password sessions cannot authenticate after cutover because their format/key is rejected. Their expiry metadata can remain until normal auth cleanup; that metadata does not grant accounts-mode access.

## 3. Daily account administration

- **Settings / Authorised Users / Add Authorised User**: an administrator registers the actual approved address, individual Account Password and Confirm New Password, role and staff permissions. The administrator confirms their own current password. No invitation email is sent. Deliver the new password using an approved confidential channel, and ask the holder to use **Settings / My Password** to replace it.
- **Edit Account**: update an approved email, role or permissions. Use **Inactive** for leavers. All previous sessions for that account stop working. Reactivation requires a fresh login and does not revive old cookies.
- **Reset Password**: after organisational identity verification, an administrator enters matching New Password and Confirm New Password values and their own current password. No public reset, OTP or reset-link endpoint exists. Existing sessions for the target account are revoked.
- **My Password**: each signed-in account can verify its current password, enter matching replacement values and change its own password. It must sign in again afterwards.
- Administrator has full existing portal access. Staff functions are explicitly selected; defaults cover analytics, posts, AI, industry, public content and reports. Bulk imports/data management can be granted separately. Configuration/security/account administration remain administrator-only, regardless of browser button visibility. Publicly read shared master-data labels remain available where ordinary forms and analytics need them.
- Staff cannot manage login accounts, change Configuration, alter security/recovery settings or permanently purge records. Permissions are checked in both middleware and API guards; arbitrary AI/database queries are not introduced. Revoked permissions take effect through revision invalidation.

## 4. Emergency IT recovery and rollback

There is no permanent recovery password or unauthenticated recovery endpoint. Recovery requires authorised IT access to the existing server database credentials and trusted source code, plus the organisation's identity/approval process.

1. Identify the existing approved administrator email; set it in the operator's private `WORKSPACE_ADMIN_EMAIL` or enter it when prompted.
2. Run `node scripts/workspace-account-admin.mjs recover`. Verify the target hostname, type the requested confirmation and enter a new private password twice. This can recover only an existing administrator, reactivates that administrator if necessary and rotates its revision. It never registers an arbitrary new administrator and does not change any business record.
3. Verify with the offline `verify` command, then use the ordinary work-email login. Recovery is security-audited. Remove temporary credentials from the operator's environment and follow organisational incident procedures if compromise is suspected.
4. For an abandoned administration mutex, first confirm no operation is running, then use `node scripts/workspace-account-admin.mjs unlock` and its explicit confirmation. This only clears the lock and logs the action; it grants no login session or password bypass.

Before production acceptance, rollback can restore the prior application deployment and its prior server-side password configuration as a **time-limited, authorised deployment rollback**. Do not enable both login methods on the same release. After acceptance and removal of the old secret, prefer offline account recovery or a fix-forward deployment. Any full rollback that restores legacy access requires a fresh IT security decision, session-secret review and disabling the failed release; never leave legacy mode available as a routine alternative.

The new JSON auth records can remain privately stored when rolling back; old code ignores them. No business data needs to be rolled back or deleted. Do not edit historical migrations or drop records as a login-recovery shortcut.

## Future verification step

Credential verification (`verifyWorkspaceAccount`) and authenticated-session issuance (`createAccountSession`) are separate server functions. A future approved second verification step can be placed between them; a full session must only be issued after the required steps succeed. This phase adds no pending-OTP sessions, email provider, OTP routes, verification fields or email-delivery dependency.

## 5. Verification and limitations

- `npm run test:work-email-login`: real isolated PostgreSQL (PGlite), existing Supabase transactional RPC, account/session/role/rate/CSRF/recovery tests and preserved business records. The pre-existing test engine is PGlite 0.6.0, reused from `.sites-runtime/password-sql-tools/package`; it is not a production dependency. A clean checkout must prepare that isolated test fixture before running this suite; it must never substitute production database credentials.
- `npm run test:work-email-browser`: production Next server with fake Supabase transport, isolated hashed test accounts and desktop/tablet/mobile Edge tests. No real email, production database, Gemini call or production provisioning is used.
- Existing legacy password tests remain relevant **only** to the temporary pre-cutover mode. They do not imply shared access remains valid in accounts mode.
- Run TypeScript, focused authentication lint, User Guide checks, relevant business regressions and the production build before release. Test results are documented separately; source-code presence alone is not deployment verification.

Email/password is single-factor authentication and is not phishing-resistant MFA. This implementation alone does not establish PDPA compliance. IT should review database grants/backups, secret access, verified recovery procedures, rate-limit behaviour, staffing permissions and audit retention. No external authentication provider receives staff credentials. A future shared team mailbox is only an identifier: portal passwords must never be reused as mailbox/social-platform passwords.
