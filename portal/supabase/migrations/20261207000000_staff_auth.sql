-- Supabase Auth identities stay in auth.users. No password hashes or business records are copied.
CREATE TABLE IF NOT EXISTS public.portal_staff_members (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 name text NOT NULL CHECK(char_length(btrim(name)) BETWEEN 1 AND 120),
 email text NOT NULL UNIQUE CHECK(email=lower(btrim(email)) AND char_length(email)<=254),
 role text NOT NULL CHECK(role IN ('administrator','staff')),
 active boolean NOT NULL DEFAULT false,
 must_change_password boolean NOT NULL DEFAULT true,
 permissions jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(permissions)='array' AND permissions <@ '["analytics","posts","ai","industry","publicSite","reports","dataManagement"]'::jsonb),
 revision uuid NOT NULL DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.portal_staff_sessions (
 session_id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES public.portal_staff_members(user_id) ON DELETE CASCADE,
 revision uuid NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS portal_staff_sessions_expiry ON public.portal_staff_sessions(expires_at);
CREATE TABLE IF NOT EXISTS public.portal_staff_admin_lock (singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),owner uuid NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.portal_staff_security_audit (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),actor_user_id uuid,target_user_id uuid,action text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.portal_staff_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_staff_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_staff_admin_lock ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_staff_security_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.portal_staff_members,public.portal_staff_sessions,public.portal_staff_admin_lock,public.portal_staff_security_audit FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.portal_staff_members,public.portal_staff_sessions,public.portal_staff_admin_lock,public.portal_staff_security_audit TO service_role;
-- No anon/authenticated policies: membership, permissions and security records are server-controlled.
CREATE OR REPLACE FUNCTION public.portal_staff_state(operation text,input jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE result jsonb; m jsonb; s jsonb;
BEGIN
 CASE operation
 WHEN 'read_member' THEN SELECT to_jsonb(r) INTO result FROM public.portal_staff_members r WHERE user_id=(input->>'id')::uuid;
 WHEN 'members' THEN SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY name,email),'[]') INTO result FROM public.portal_staff_members r;
 WHEN 'put_member' THEN
  m:=input->'member';
  INSERT INTO public.portal_staff_members(user_id,name,email,role,active,must_change_password,permissions,revision)
  VALUES((m->>'user_id')::uuid,m->>'name',m->>'email',m->>'role',(m->>'active')::boolean,(m->>'must_change_password')::boolean,m->'permissions',(m->>'revision')::uuid)
  ON CONFLICT(user_id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,role=EXCLUDED.role,active=EXCLUDED.active,must_change_password=EXCLUDED.must_change_password,permissions=EXCLUDED.permissions,revision=EXCLUDED.revision,updated_at=now()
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
