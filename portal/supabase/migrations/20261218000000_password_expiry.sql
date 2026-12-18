-- Password policy: monthly expiry. Apply through the approved Supabase SQL/migration
-- process BEFORE deploying the matching code, otherwise password_changed_at
-- cannot be stored and staff would be asked to change password repeatedly.
-- Existing rows keep password_changed_at NULL: the app treats that as expired,
-- so each existing account must set a new compliant password at next sign-in
-- (forced-change flow; nobody is locked out) and the 30-day clock starts then.
ALTER TABLE public.portal_staff_members
 ADD COLUMN IF NOT EXISTS password_changed_at timestamptz;

CREATE OR REPLACE FUNCTION public.portal_staff_state(operation text,input jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE result jsonb; m jsonb; s jsonb;
BEGIN
 CASE operation
 WHEN 'read_member' THEN SELECT to_jsonb(r) INTO result FROM public.portal_staff_members r WHERE user_id=(input->>'id')::uuid;
 WHEN 'members' THEN SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY name,email),'[]') INTO result FROM public.portal_staff_members r;
 WHEN 'put_member' THEN
  m:=input->'member';
  INSERT INTO public.portal_staff_members(user_id,name,email,role,active,must_change_password,password_changed_at,permissions,revision)
  VALUES((m->>'user_id')::uuid,m->>'name',m->>'email',m->>'role',(m->>'active')::boolean,(m->>'must_change_password')::boolean,(m->>'password_changed_at')::timestamptz,m->'permissions',(m->>'revision')::uuid)
  ON CONFLICT(user_id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,role=EXCLUDED.role,active=EXCLUDED.active,must_change_password=EXCLUDED.must_change_password,password_changed_at=EXCLUDED.password_changed_at,permissions=EXCLUDED.permissions,revision=EXCLUDED.revision,updated_at=now()
  RETURNING to_jsonb(portal_staff_members.*) INTO result;
 WHEN 'read_session' THEN SELECT to_jsonb(r) INTO result FROM public.portal_staff_sessions r WHERE session_id=(input->>'id')::uuid AND expires_at>now();
 WHEN 'put_session' THEN
  s:=input->'session';DELETE FROM public.portal_staff_sessions WHERE expires_at<=now();
  INSERT INTO public.portal_staff_sessions(session_id,user_id,revision,expires_at) VALUES((s->>'session_id')::uuid,(s->>'user_id')::uuid,(s->>'revision')::uuid,(s->>'expires_at')::timestamptz) ON CONFLICT DO NOTHING;
  SELECT to_jsonb(r) INTO result FROM public.portal_staff_sessions r WHERE session_id=(s->>'session_id')::uuid;
 WHEN 'delete_session' THEN DELETE FROM public.portal_staff_sessions WHERE session_id=(input->>'id')::uuid;
 WHEN 'delete_user_sessions' THEN DELETE FROM public.portal_staff_sessions WHERE user_id=(input->>'id')::uuid;
 WHEN 'acquire' THEN INSERT INTO public.portal_staff_admin_lock(singleton,owner) VALUES(true,(input->>'owner')::uuid);
 WHEN 'release' THEN DELETE FROM public.portal_staff_admin_lock WHERE owner=(input->>'owner')::uuid;
 WHEN 'unlock' THEN DELETE FROM public.portal_staff_admin_lock;
 WHEN 'audit' THEN INSERT INTO public.portal_staff_security_audit(actor_user_id,target_user_id,action) VALUES((input->>'actor')::uuid,(input->>'target')::uuid,left(input->>'action',200));
 ELSE RAISE EXCEPTION 'Unsupported staff operation';
 END CASE;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.portal_staff_state(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portal_staff_state(text,jsonb) TO service_role;
