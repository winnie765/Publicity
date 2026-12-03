-- Additive, service-role-only INSERT ONCE. No business records are updated/deleted.
BEGIN;
CREATE OR REPLACE FUNCTION public.portal_freeze_public_month(entry jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE saved public.portal_records%ROWTYPE;
BEGIN
 IF entry->>'kind' IS DISTINCT FROM 'public_monthly_selection'
    OR coalesce(entry->>'id','') !~ '^public-monthly-selection-[0-9]{4}-(0[1-9]|1[0-2])$'
    OR jsonb_typeof(entry->'payload') IS DISTINCT FROM 'object'
    OR entry->'payload'->>'version' IS DISTINCT FROM '1'
    OR entry->>'id' IS DISTINCT FROM 'public-monthly-selection-'||(entry->'payload'->>'displayMonth')
 THEN RAISE EXCEPTION 'Invalid public monthly selection'; END IF;
 INSERT INTO public.portal_records(id,kind,payload,record_date,updated_at)
 VALUES(entry->>'id','public_monthly_selection',entry->'payload',NULL,(entry->>'updatedAt')::timestamptz)
 ON CONFLICT(id) DO NOTHING;
 SELECT * INTO saved FROM public.portal_records WHERE id=entry->>'id';
 IF saved.kind IS DISTINCT FROM 'public_monthly_selection' THEN RAISE EXCEPTION 'Monthly selection ID conflict'; END IF;
 RETURN jsonb_build_object('id',saved.id,'kind',saved.kind,'payload',saved.payload,'updatedAt',saved.updated_at);
END $$;
REVOKE ALL ON FUNCTION public.portal_freeze_public_month(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portal_freeze_public_month(jsonb) TO service_role;

COMMIT;
