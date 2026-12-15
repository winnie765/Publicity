-- Read-only predeployment audit. Requires the existing title-normalisation helper.
-- This does not add constraints, modify records, merge posts or delete data.
SELECT public.portal_duplicate_text(r.payload->>'brand') AS brand,
       public.portal_duplicate_text(r.payload->>'platform') AS platform,
       public.portal_duplicate_text(t.title) AS title,
       array_agg(DISTINCT r.id ORDER BY r.id) AS record_ids
FROM public.portal_records r
CROSS JOIN LATERAL jsonb_array_elements_text(jsonb_build_array(r.payload->>'title',r.payload->>'title_en',r.payload->>'title_zh')) t(title)
WHERE r.kind='posts'
  AND public.portal_duplicate_text(r.payload->>'platform') IN ('facebook','instagram')
  AND public.portal_duplicate_text(t.title)<>''
GROUP BY 1,2,3 HAVING count(DISTINCT r.id)>1;
