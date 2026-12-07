-- Feature rollback is a deployment-mode change. Retain identities, memberships and audit history.
-- These statements disable the new RPC; they do not drop tables or remove business data.
REVOKE EXECUTE ON FUNCTION public.portal_staff_state(text,jsonb) FROM service_role;
