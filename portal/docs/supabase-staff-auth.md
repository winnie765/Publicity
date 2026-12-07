# Supabase Auth and staff account management

Reviewed 7 December 2026. Code and isolated tests only: no live Supabase project, credentials, users, schema or Vercel deployment were modified.

## Existing architecture and scope

The workspace already supported a shared-password mode and custom work-email accounts. Its business database remains on the existing Prisma path unless the deployment explicitly selects the existing Supabase data adapter. No Supabase project credentials were present locally during inspection. Reuse an organisation-approved existing Supabase project if one exists; creating a second project is not necessary for this integration. If none exists, create an organisation-controlled project in the Supabase dashboard and select its region and administrators through IT's normal process.

Supabase Auth now owns staff identities and password hashing. The application does not copy password hashes into its own membership table. The new mode is `WORKSPACE_AUTH_MODE=supabase`; previous modes remain only for controlled staging/rollback. Supabase mode rejects shared-password requests and old custom cookies, even if legacy settings remain present.

Official dependencies: `@supabase/supabase-js` 2.120.0 and `@supabase/ssr` 0.12.7. Next.js remains 15.5.28: session refresh runs in `middleware.ts`, not Next.js 16's proxy filename. Auth is handled through server APIs; browser code does not need readable access tokens or a browser SDK client. Cookies are HttpOnly, Secure on HTTPS/production, SameSite=Lax, and private/no-store. Both SDK cookie updates and required cache headers are forwarded through middleware, redirects and route handlers.

## 1. Supabase configuration requiring approved administrator access

1. Open the approved Supabase project, or have authorised IT create one if none exists. Retain the existing business database and credentials.
2. Under Auth configuration, enable email/password login and disable **Allow new users to sign up**. Disable anonymous sign-ins and unneeded social providers. Keep organisation-required settings; do not add Resend, OTP, invitations or custom SMTP in this phase. Confirm the password minimum is at least 15 characters. The application enforces Supabase bcrypt's 72-byte maximum without truncation, including Unicode passwords. Review security-notification settings with IT; the application itself sends no emails.
3. Set the site's URL/allowed deployment origins for production and approved Preview deployments. There are no password-reset or invitation callback URLs in this phase.
4. Obtain the project's publishable and secret keys from its API Keys settings. Publishable keys are low-privilege; secret keys are server-only. The old anon/service_role key pair remains supported during an approved key transition. Never put a secret/service_role key in a NEXT_PUBLIC variable.
5. Apply `supabase/migrations/20261207000000_staff_auth.sql` through the approved Supabase SQL/migration process on that **Auth project**. This is not a Prisma business-data migration. Do not point Prisma at a new database or move post records as part of authentication setup.
6. Verify that anonymous and ordinary authenticated roles cannot select staff tables or execute `portal_staff_state`. This is intentionally stricter than a self-service profile policy: all staff access is through the protected website APIs.

[Official SSR setup](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [API keys](https://supabase.com/docs/guides/api/api-keys), [Auth configuration](https://supabase.com/docs/guides/auth/general-configuration).

## 2. Required server/build settings

| Variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Approved Supabase Auth project URL; available during build and runtime. |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Project publishable key. The old NEXT_PUBLIC_SUPABASE_ANON_KEY is accepted during migration. |
| SUPABASE_SECRET_KEY | Server-only Auth administration and private membership RPC. Existing SUPABASE_SERVICE_ROLE_KEY is accepted as a fallback. |
| WORKSPACE_AUTH_MODE | Set to supabase only after staging/bootstrap verification. |
| WORKSPACE_SESSION_SECRET | Existing secret can remain as a stable HMAC key for login-attempt privacy. Supabase signs sessions. If omitted in Supabase mode, the server secret key supplies this HMAC key. |
| WORKSPACE_ADMIN_EMAIL | Optional offline provisioning convenience only; it does not automatically register an account. |

When SUPABASE_URL also exists for the existing data adapter, it must identify the same approved project. The application checks this to prevent accidentally mixing projects. DATABASE_PROVIDER and existing database/media/Gemini/automation credentials are unchanged. A Supabase Auth project does not require moving the business data adapter to Supabase.

Set Preview variables first under Vercel / Project Settings / Environment Variables. Public-prefixed variables must be present when building; redeploy after changes. Do not remove legacy configuration while testing the replacement.

## 3. Initial administrator without email delivery

Use an authorised interactive IT terminal in `portal`, with approved project credentials in the private local environment. The tool loads .env.local if present. Verify its printed project hostname before confirming any action.

`node scripts/supabase-staff-admin.mjs status` reports approved membership/admin counts without displaying passwords or keys.

`node scripts/supabase-staff-admin.mjs bootstrap` asks for the approved work email, staff name and a unique temporary password twice in hidden prompts. It uses Auth's server-side admin.createUser with email_confirm=true **after explicit organisational identity approval**, then creates the trusted administrator membership. This does not send an invitation or confirm mailbox ownership through email. Bootstrap refuses once any approved membership exists. Never paste credentials into chat, URLs, source files or command arguments.

If an approved identity already exists in this project's Auth service, use `bootstrap-existing` instead, explicitly verifying the exact Auth user UUID, name and approved email. It does not infer administrators from email domains or user-editable metadata. Do not attach an unverified public-signup identity simply because it has a familiar address.

`node scripts/supabase-staff-admin.mjs verify` checks the approved active administrator's native Supabase credentials. In this workspace, `..\.tools\node.exe` can replace `node`. This is a credential check, not a completed website login.

Deploy a Preview with Supabase mode enabled. Sign in with the temporary password: only My Password and logout are available. Change the password, sign in again, and verify the Executive Dashboard, staff management and private APIs before switching Production. The earlier custom work-email administrator does not automatically become a Supabase identity; provision/approve it explicitly. Existing custom records remain retained privately, not used for Supabase login.

## 4. Staff workflow

Settings / **Staff Account Management** reuses the existing /workspace/settings/users location. The table shows Staff Name, Work Email, Role, Account Status, Date Created, Last Login and Actions. Search Staff, Role and Status filters do not change records.

- **Add Staff Account**: enter the approved staff name/email, role, assigned functions and a unique Temporary Password/Confirm Temporary Password. Confirm that the work email was verified through the organisation's process, then enter Your Current Password. Only a fully signed-in administrator may call the protected provisioning API.
- Securely provide initial credentials through an approved organisational password-manager share or verified private handover. Do not email plaintext passwords or put them in notes/URLs. The server never returns the password and cannot show any user's existing password.
- At first sign-in, the colleague is restricted to **My Password**. The dashboard, business APIs and administrator pages are blocked until the temporary password is changed. After changing it, all old workspace sessions are revoked and the colleague signs in again.
- **Edit Staff Details** changes names, approved emails, roles and assigned functions. Email changes require new organisational approval. Supabase email updates are server-admin operations; no email verification message is required in this workflow.
- **Deactivate Account** requires confirmation and the administrator's current password. It immediately invalidates workspace authority, bans new native logins and retains all business records/history. It cannot deactivate/demote the last active administrator.
- **Reactivate Account** lifts the native ban and permits a fresh login. Prior sessions remain revoked.
- **Reset Staff Access** sets a strong temporary password and forces a new password change. It does not show the old password or send a reset email. Resetting an inactive account does not silently reactivate it.
- Administrators retain all business functions. Staff use the existing approved-function gates and cannot access staff/security configuration or raw membership data. These are feature permissions, not per-person partitions of the shared publicity dataset.

## 5. Storage, session revocation and failure handling

The Auth project's new private tables are portal_staff_members, portal_staff_sessions, portal_staff_admin_lock and portal_staff_security_audit. A member stores native user ID, approved name/email, trusted role/functions, active state, first-password-change requirement, revision and timestamps. No password or hash is stored in these tables. Native Auth owns its own password storage.

All four tables have RLS enabled, no anon/authenticated read/write policies, and explicit revoked grants. Only the server secret/service_role can call the fixed-operation state RPC. A durable singleton lock serialises account administration; no process-memory lock is used in production. A crash leaves it blocked for explicit IT review, rather than unsafe timeout takeover.

Each approved native session is bound by its verified session_id to the current trusted membership revision and a fixed eight-hour expiry. Server requests call Auth.getUser (not getSession alone), check the current member is active, confirm the approved email and verify this binding. User metadata/JWT role claims never assign application permissions. This also denies an unapproved Auth identity if someone enables provider public signup by mistake.

Deactivation, role/email edits and resets rotate the member revision and remove prior workspace bindings. Old native access JWTs can remain cryptographically valid until provider expiry; they cannot authorise the workspace after the binding is revoked. Deleted native identities fail the Auth check; membership/session foreign keys remove only Auth-related rows, with no links/cascades into business posts, media or metrics. Logout removes the current workspace binding and clears its SSR cookies.

Cross-service updates first hold membership inactive and revoke workspace sessions before changing native identity details. If the provider or final membership save fails, access remains inactive for IT review. A failed native creation followed by a membership failure leaves an unapproved identity, which cannot enter the workspace. Do not repeatedly create duplicates: authorised IT must confirm the incomplete identity/membership state. A newly created orphan can be removed through the approved Supabase procedure only after confirming it has no approved membership or business access; do not delete historical users/records as a shortcut.

Failed staff forms retain ordinary details but clear password inputs. Timeouts require refreshing the directory and checking the confirmed state before retrying. Errors never expose provider/database messages or credentials. Security audit records contain internal IDs and action labels, not passwords, tokens or entered prompt contents.

## 6. Cutover, recovery and rollback

Keep the old deployment/configuration until Preview and the real approved administrator have passed acceptance. Apply the Auth schema, provision/verify the administrator, deploy the new code with WORKSPACE_AUTH_MODE=supabase, complete the first password change, then test Production. Retire WORKSPACE_PASSWORD and custom-login session configuration only after successful acceptance; WORKSPACE_SESSION_SECRET may be retained for stable rate-limit HMAC identities. Do not remove report/cron, database, media or Gemini secrets.

For an administrator who cannot sign in, authorised IT uses `node scripts/supabase-staff-admin.mjs recover` after verifying the existing approved administrator email. The hidden replacement password, existing role and project are checked; sessions are revoked and a first password change is required. It cannot register an arbitrary new administrator. For an abandoned administration lock, confirm no operation is running and use `unlock` with its explicit confirmation. Neither operation is exposed through a public website route.

Rollback is a deliberate deployment/configuration change to the last verified release, not a browser-selectable fallback. Retain the new Auth memberships/audit history. The optional rollback SQL only disables the staff RPC; it does not drop records. Restore its EXECUTE grant through the forward migration before resuming Supabase mode. A deployment rollback after retirement of the old credentials requires an explicit IT security decision; prefer fixing forward or administrator recovery.

## 7. Tests and remaining setup

`npm run test:supabase-auth` uses the actual official SDK and an isolated PostgreSQL/PGlite instance to execute the production RLS/RPC schema. Native Auth HTTP is mocked: these results do not demonstrate live Supabase project configuration or mail delivery. The pre-existing local PGlite 0.6.0 fixture under .sites-runtime/password-sql-tools/package is needed for this isolated suite; it is not a production dependency.

`npm run test:supabase-auth-browser` uses a production Next.js server, hidden Edge and completely fake Auth/business transports at desktop/tablet/mobile sizes. No real Supabase users, business records, passwords, invitation emails or cron runs are involved. Before live acceptance, IT must verify project settings, secret/public keys, SQL privileges, administrator provisioning, SSR cookie refresh, supported native password-change settings and the Vercel Preview/Production environments.

No Resend, OTP, passkeys, public registration or SMTP-based invitations are implemented. Credential verification, membership checks and session issuance remain separate so a future approved second verification step can be added before full workspace access; there are no placeholder OTP tokens or hidden verification bypasses.
