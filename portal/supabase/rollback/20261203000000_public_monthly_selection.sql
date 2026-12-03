-- Roll back code first. Retain existing monthly selection records and all business data.
DROP FUNCTION IF EXISTS public.portal_freeze_public_month(jsonb);
