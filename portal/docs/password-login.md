# Workspace login migration

Reviewed 7 December 2026. The current implementation supports an administrator-controlled migration from the existing shared password to authorised work-email accounts.

Use [Work-email authentication and safe cutover](work-email-login.md) for implementation, deployment, roles, recovery and testing instructions. No OTP or public registration is included.

Production remains on the existing login until the initial administrator has been provisioned and tested and the deployment is explicitly switched to WORKSPACE_AUTH_MODE=accounts. In accounts mode, shared-password requests and legacy sessions are rejected; there is no password fallback. After acceptance, retire WORKSPACE_PASSWORD as described in the guide. No production settings or accounts were changed during implementation.

The Supabase Auth replacement is documented in [Supabase staff authentication](supabase-staff-auth.md). Shared/password-only access remains a controlled pre-cutover mode and is rejected when WORKSPACE_AUTH_MODE=supabase.
