-- Removes only this guard; does not alter records or existing URL identity protection.
DROP TRIGGER IF EXISTS portal_guard_post_title ON public.portal_records;
DROP INDEX IF EXISTS public.portal_post_title_lookup;
DROP FUNCTION IF EXISTS public.portal_guard_post_title();
DROP FUNCTION IF EXISTS public.portal_post_title_key(jsonb);
DROP FUNCTION IF EXISTS public.portal_duplicate_text(text);
