-- Separate translation allowance; no data rewrites or analytics-budget changes.
CREATE OR REPLACE FUNCTION public.portal_ai_cache_action(action text,cache_id text,now_ms bigint DEFAULT 0,daily_limit integer DEFAULT 40,token text DEFAULT '',content text DEFAULT '',expiry bigint DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE row public.portal_ai_cache; budget text; used integer;
BEGIN
IF action='read' THEN SELECT * INTO row FROM public.portal_ai_cache WHERE id=cache_id;RETURN CASE WHEN FOUND THEN jsonb_build_object('payload',row.payload,'expiresAt',row.expires_at) ELSE 'null'::jsonb END;
ELSIF action='reserve' THEN
 IF daily_limit<0 OR daily_limit>1000 OR now_ms<=0 OR token='' THEN RAISE EXCEPTION 'Invalid AI reservation'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(24699014);
 SELECT * INTO row FROM public.portal_ai_cache WHERE id=cache_id;
 IF FOUND AND (row.lease_until>now_ms OR row.expires_at>now_ms) THEN RETURN 'null'::jsonb; END IF;
 budget:=CASE WHEN cache_id LIKE 'public-translation:%' THEN 'budget:translation:' ELSE 'budget:' END||to_char(to_timestamp(now_ms/1000.0) AT TIME ZONE 'UTC','YYYY-MM-DD');
 SELECT requests INTO used FROM public.portal_ai_cache WHERE id=budget;
 IF COALESCE(used,0)>=daily_limit THEN RETURN 'null'::jsonb; END IF;
 INSERT INTO public.portal_ai_cache(id,expires_at,requests) VALUES(budget,now_ms+172800000,1) ON CONFLICT(id) DO UPDATE SET requests=public.portal_ai_cache.requests+1;
 INSERT INTO public.portal_ai_cache(id,lease_until,lease_token) VALUES(cache_id,now_ms+90000,token) ON CONFLICT(id) DO UPDATE SET lease_until=EXCLUDED.lease_until,lease_token=EXCLUDED.lease_token;
 RETURN to_jsonb(token);
ELSIF action='save' THEN UPDATE public.portal_ai_cache SET payload=content,expires_at=expiry,lease_until=0,lease_token='' WHERE id=cache_id AND lease_token=token;
ELSIF action='release' THEN UPDATE public.portal_ai_cache SET lease_until=expiry,lease_token='' WHERE id=cache_id AND lease_token=token;
ELSE RAISE EXCEPTION 'Invalid cache operation'; END IF;
RETURN 'null'::jsonb;
END $fn$;
REVOKE ALL ON FUNCTION public.portal_ai_cache_action(text,text,bigint,integer,text,text,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portal_ai_cache_action(text,text,bigint,integer,text,text,bigint) TO service_role;


CREATE OR REPLACE FUNCTION public.portal_translation_cache_action(action text,cache_id text,now_ms bigint DEFAULT 0,daily_limit integer DEFAULT 20,token text DEFAULT '',content text DEFAULT '',expiry bigint DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 IF cache_id NOT LIKE 'public-translation:%' THEN RAISE EXCEPTION 'Invalid translation cache key'; END IF;
 RETURN public.portal_ai_cache_action(action,cache_id,now_ms,daily_limit,token,content,expiry);
END $$;
REVOKE ALL ON FUNCTION public.portal_translation_cache_action(text,text,bigint,integer,text,text,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.portal_translation_cache_action(text,text,bigint,integer,text,text,bigint) TO service_role;
