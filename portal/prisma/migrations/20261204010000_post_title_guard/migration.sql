-- Non-destructive validation: no unique constraint, row rewrite, merge or deletion.
-- Existing title conflicts remain editable while their title/brand/platform key is unchanged.
CREATE OR REPLACE FUNCTION public.portal_duplicate_text(value text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, public AS $$
 SELECT lower(btrim(regexp_replace(coalesce(value,''),'[[:space:]' || chr(160) || chr(8232) || chr(8233) || chr(65279) || ']+',' ','g')))
$$;
CREATE OR REPLACE FUNCTION public.portal_post_title_key(p jsonb) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, public AS $$
 SELECT CASE WHEN public.portal_duplicate_text(p->>'platform') IN ('facebook','instagram')
 AND public.portal_duplicate_text(p->>'brand')<>'' AND public.portal_duplicate_text(p->>'title')<>''
 THEN jsonb_build_array(public.portal_duplicate_text(p->>'brand'),public.portal_duplicate_text(p->>'platform'),public.portal_duplicate_text(p->>'title'))::text ELSE NULL END
$$;
CREATE OR REPLACE FUNCTION public.portal_guard_post_title() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE title_key text;
BEGIN
 IF NEW.kind<>'posts' THEN RETURN NEW; END IF;
 title_key:=public.portal_post_title_key(NEW.payload);
 IF title_key IS NULL THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' THEN
  IF OLD.kind='posts' AND public.portal_post_title_key(OLD.payload)=title_key THEN RETURN NEW; END IF;
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('post-title:'||title_key,0));
 IF EXISTS(SELECT 1 FROM public.portal_records r WHERE r.id=NEW.id AND r.kind='posts' AND public.portal_post_title_key(r.payload)=title_key) THEN RETURN NEW; END IF;
 IF EXISTS(SELECT 1 FROM public.portal_records r WHERE r.id<>NEW.id AND r.kind='posts' AND public.portal_post_title_key(r.payload)=title_key) THEN
  RAISE EXCEPTION 'post_title_duplicate: same brand, platform and title' USING ERRCODE='23505';
 END IF;
 RETURN NEW;
END $$;
CREATE INDEX IF NOT EXISTS portal_post_title_lookup ON public.portal_records(public.portal_post_title_key(payload)) WHERE kind='posts';
DROP TRIGGER IF EXISTS portal_guard_post_title ON public.portal_records;
CREATE TRIGGER portal_guard_post_title BEFORE INSERT OR UPDATE OF payload,kind ON public.portal_records FOR EACH ROW EXECUTE FUNCTION public.portal_guard_post_title();
