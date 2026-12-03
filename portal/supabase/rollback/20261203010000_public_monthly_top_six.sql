-- Revert application first. Retain monthly selections and all business data.
DROP FUNCTION IF EXISTS public.portal_freeze_public_month_top_six(jsonb);
