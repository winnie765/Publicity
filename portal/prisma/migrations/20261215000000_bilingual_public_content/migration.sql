-- Additive bilingual identity guard. No record rewrites, merges, deletes or new unique constraints.
-- Audit before deployment (read only):
-- SELECT key, array_agg(r.id) FROM public.portal_records r CROSS JOIN LATERAL public.portal_post_title_keys(r.payload) key WHERE r.kind='posts' GROUP BY key HAVING count(DISTINCT r.id)>1;
CREATE OR REPLACE FUNCTION public.portal_post_title_keys(p jsonb) RETURNS SETOF text
LANGUAGE sql IMMUTABLE SET search_path=pg_catalog,public AS $$
 SELECT DISTINCT jsonb_build_array(public.portal_duplicate_text(p->>'brand'),public.portal_duplicate_text(p->>'platform'),public.portal_duplicate_text(t.value))::text
 FROM jsonb_array_elements_text(jsonb_build_array(p->>'title',p->>'title_en',p->>'title_zh')) t(value)
 WHERE public.portal_duplicate_text(p->>'platform') IN ('facebook','instagram') AND public.portal_duplicate_text(p->>'brand')<>'' AND public.portal_duplicate_text(t.value)<>''
$$;
CREATE OR REPLACE FUNCTION public.portal_guard_post_title() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
DECLARE title_key text;
BEGIN
 IF NEW.kind<>'posts' THEN RETURN NEW; END IF;
 FOR title_key IN SELECT titles.key FROM public.portal_post_title_keys(NEW.payload) AS titles(key) ORDER BY titles.key LOOP
  IF TG_OP='UPDATE' THEN
   IF OLD.kind='posts' AND EXISTS(SELECT 1 FROM public.portal_post_title_keys(OLD.payload) AS prior(key) WHERE prior.key=title_key) THEN CONTINUE; END IF;
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('post-title:'||title_key,0));
  IF EXISTS(SELECT 1 FROM public.portal_records r WHERE r.id=NEW.id AND r.kind='posts' AND EXISTS(SELECT 1 FROM public.portal_post_title_keys(r.payload) AS prior(key) WHERE prior.key=title_key)) THEN CONTINUE; END IF;
  IF EXISTS(SELECT 1 FROM public.portal_records r WHERE r.id<>NEW.id AND r.kind='posts' AND EXISTS(SELECT 1 FROM public.portal_post_title_keys(r.payload) AS candidate(key) WHERE candidate.key=title_key)) THEN
   RAISE EXCEPTION 'post_title_duplicate: same brand, platform and title' USING ERRCODE='23505';
  END IF;
 END LOOP;
 RETURN NEW;
END $$;
-- Existing trigger and legacy lookup index are retained; the trigger now checks every saved title alias.
