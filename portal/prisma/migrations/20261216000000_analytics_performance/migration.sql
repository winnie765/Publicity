-- Analytics/followers performance: date-range reads by record kind, and
-- brand/platform dimension lookups inside the JSON payload. Existing indexes
-- already cover kind alone, record_date alone, and kind/platform/account/date.
CREATE INDEX IF NOT EXISTS portal_records_kind_record_date_idx ON public.portal_records(kind,record_date);
CREATE INDEX IF NOT EXISTS portal_records_brand_platform_date_idx ON public.portal_records(kind,(payload->>'brand'),(payload->>'platform'),record_date);
