-- Additive v2 top-six snapshots. Historical single-winner snapshots remain untouched.
BEGIN;
CREATE OR REPLACE FUNCTION public.portal_freeze_public_month_top_six(entry jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE saved public.portal_records%ROWTYPE; items jsonb;
BEGIN
 IF entry->>'kind' IS DISTINCT FROM 'public_monthly_selection'
 OR coalesce(entry->>'id','') !~ '^public-monthly-selection-top-six-[0-9]{4}-(0[1-9]|1[0-2])$'
 OR entry->'payload'->>'version' IS DISTINCT FROM '2'
 OR entry->>'id' IS DISTINCT FROM 'public-monthly-selection-top-six-'||(entry->'payload'->>'displayMonth')
 OR jsonb_typeof(entry->'payload'->'posts') IS DISTINCT FROM 'array'
 THEN RAISE EXCEPTION 'Invalid public monthly selection'; END IF;
 items=entry->'payload'->'posts';
 IF jsonb_array_length(items)>6 OR EXISTS(SELECT 1 FROM jsonb_array_elements(items) r WHERE
 jsonb_typeof(r->'postId') IS DISTINCT FROM 'string' OR jsonb_typeof(r->'identity') IS DISTINCT FROM 'string'
 OR jsonb_typeof(r->'storyId') IS DISTINCT FROM 'string' OR jsonb_typeof(r->'score') IS DISTINCT FROM 'number')
 THEN RAISE EXCEPTION 'Invalid monthly posts'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(items) r WHERE (r->>'score')::numeric<0)
 OR (SELECT count(DISTINCT r->>'postId') FROM jsonb_array_elements(items) r)<>jsonb_array_length(items)
 OR (SELECT count(DISTINCT r->>'identity') FROM jsonb_array_elements(items) r)<>jsonb_array_length(items)
 THEN RAISE EXCEPTION 'Invalid monthly ranking'; END IF;
 INSERT INTO public.portal_records(id,kind,payload,record_date,updated_at)
 VALUES(entry->>'id','public_monthly_selection',entry->'payload',NULL,(entry->>'updatedAt')::timestamptz)
 ON CONFLICT(id) DO NOTHING;
 SELECT * INTO saved FROM public.portal_records WHERE id=entry->>'id';
 IF saved.kind IS DISTINCT FROM 'public_monthly_selection' THEN RAISE EXCEPTION 'Monthly selection ID conflict'; END IF;
 RETURN jsonb_build_object('id',saved.id,'kind',saved.kind,'payload',saved.payload,'updatedAt',saved.updated_at);
END $$;
REVOKE ALL ON FUNCTION public.portal_freeze_public_month_top_six(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portal_freeze_public_month_top_six(jsonb) TO service_role;
COMMIT;
