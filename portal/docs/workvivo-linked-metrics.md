# Linked Workvivo details and engagement

Reviewed 4 December 2026. Implemented and tested locally; not deployed. No production records, uploads or environment settings were changed.

## Staff workflow

1. Open Social Media Posts and choose **Link to Workvivo** on an existing Facebook/Instagram post, or use **Also Shared on Workvivo** in Add/Edit Post.
2. Choose Workvivo Category. Workvivo Post URL, Publication Date and Caption are optional. Title, original brand, media and publishing platform remain on the original post.
3. Under **Workvivo Engagement Statistics**, enter reactions, comments and shares independently. Select Views or Impressions only when that measurement is actually available. Blank means unknown; a recorded zero remains zero. **Metrics Recorded As Of** is required when entering readings.
4. Save. An associated original shows the green Workvivo tag and **Edit Workvivo Details & Metrics**. This opens the same compact editor; it creates no other post and publishes nothing to Workvivo.
5. Expand **Workvivo Metric History** inside a saved post to review earlier readings and association changes.

Facebook/Instagram Engagement and Workvivo Engagement have separate headings and values. The existing caption generator and privacy notice remain; generation is optional and drafts require staff review.

## Persistence and safety

Current Workvivo values live in `workvivo_metrics` on the original post's flexible JSON payload. They have their own likes/comments/shares/views/impressions and `recordedAsOf`, separate from the external platform fields. `workvivo_publication_date` is also independent of the original date. No original post identifier, platform or external engagement is changed by a Workvivo update.

Changes append `workvivo_metric_snapshot` records containing the original post ID, previous/current readings, saved timestamp and association state. Snapshot and source-post writes commit through the existing storage transaction. This uses the approved generic record store and needs no new table, migration, subscription or environment variable.

API validation rejects negative/fractional/non-numeric readings, unsupported fields and invalid dates. Updates with omitted detail fields preserve the existing category, URL and caption; explicit blank URLs stay blank. Existing authentication/origin checks remain. History is private, uncached, and protected by the staff post permission. The compact library action includes the existing record revision check. Failed saves retain the draft and show errors locally.

Unchecking **Also Shared on Workvivo** requires confirmation when saved readings or a historical native link exist. It removes active Workvivo reporting while retaining the source post, readings, history and historical reference. Re-association restores those values without creating a post. Cancel does not save anything.

Imports preserve existing Workvivo association settings and measurements instead of replacing them with imported Facebook/Instagram defaults. New standalone Workvivo creation is rejected through normal saves and imports. Existing historical native records can still be updated using their saved identity. The blank template no longer offers a WorkVivo creation sheet; old sheets remain recognised for historical reconciliation, not new native creation.

## Historical records and duplicate handling

Existing native records are preserved and remain accessible through **Platform: Workvivo** in Post Library. Existing `workvivo_record_id` relationships are retained; native records with owners stay grouped under their originals in the All view, including after unlinking. No historical record was deleted or matched by title/date.

A unique matching saved HTTPS `*.workvivo.com` URL can attach a historical native record automatically. Ambiguous matches and already-owned records are rejected with a clear error. These are metadata matches, not independent verification by the Workvivo service: staff must enter the individual publication's correct URL. No private platform page is fetched, and no API integration is introduced. For a legacy record without a verified URL, verify/add its URL in the historical record editor before using the same URL on the original post.

Existing linked native measurements are read as the historical source until independent linked measurements are saved. Unknown legacy observation dates stay unknown; no measurement date is invented. Keep the historical records—deleting them can remove that fallback source. Old sync snapshots are retained as historical metadata; the current linked presentation reuses original content.

New associations cannot reuse an active original's known Workvivo URL. The read-only reporting projection also counts known duplicate URLs once without merging records or adding their measurements. It prefers an original over a native copy, then a stable record-ID representative. Historical duplicate associations are flagged for review. Missing URLs cannot prove shared publication identity; the system deliberately does not infer one from similar titles.

## Workvivo Insights

The audience panel shows linked-post and historical-native counts, recorded reactions/comments/shares, measurement coverage, brand totals, publication-month totals and individual saved readings. Complete engagement is reactions + comments + shares only for posts with all three components recorded. Missing readings are not treated as confirmed zero. Views and impressions are separate exposure readings.

The existing analytics rule excluding drafts remains. When recording content that has already been published, select the appropriate Published record status; a draft retains its Workvivo details without entering active analytics.

Publication month uses the explicit Workvivo publication date, otherwise a linked historical native publication date, otherwise the original Facebook/Instagram date as a labelled fallback. The measurement date is displayed separately.

The projection uses only separately recorded Workvivo values or linked native Workvivo measurements, never external engagement. Its numeric Post compatibility placeholders are masked with `reportedMetrics`; the stored Workvivo object and new presentation preserve null/unknown readings.

Stakeholder action logs remain a separate section and calculation. Legacy native logs resolve to a linked original for reporting, without rewriting their stored IDs or converting action counts into audience totals. Existing classification and Executive Performance Intelligence access remain available. Internal Facebook/Instagram calculations and archived reports were not changed.

## Verification

Passed with isolated fixtures:

- New linked-metrics regression: Facebook/Instagram creation and association, independent external/Workvivo measurements, zero versus missing, updates, dates, history, authenticated/private API, staff permissions, unlink/relink, saved URL matching/conflicts/clearing, native creation/import rejection, retained native records, stakeholder-log separation and read-only deduplication.
- Existing Add to Workvivo, Workvivo association and stakeholder-interaction regressions.
- Social-post workflow, XLSX/import-metrics, post duplicate-policy, monthly-report and User Guide regressions.
- TypeScript and production builds, including 34 static pages.
- Authenticated production-build browser checks at 1440, 768 and 390 pixels: link, save, reopen, update, confirmed unlink, relink, full Edit Post, four saved history entries, Insights, no new posts, native preservation, unchanged external metrics and protected history. No runtime exceptions or page/modal horizontal overflow were observed. Responsive tables retain their own horizontal scroll where needed.

The browser fixture kept Facebook at 200 reactions, 15 comments and 10 shares while Workvivo changed from 35/8/3 to 40/8/3. Three existing post records remained three throughout. These are local fixture tests, not production database or live Workvivo/Gemini calls. The older stakeholder test's repeated AI fixture was changed to distinct test findings to comply with the already-existing repetition guard; no AI validation was weakened. Independent-publication fixtures now use distinct Workvivo URLs, while dedicated tests verify rejection of a duplicate Workvivo URL.

Focused new/shared Workvivo code lint passes with zero errors and warnings. Broader lint of edited legacy files reports 71 errors and 57 warnings, including `any` types, hook dependencies and unused legacy presentation helpers; this is not a clean repository-wide lint result, and rules were not disabled. Detailed results are in `.sites-runtime/workvivo-linked-final-lint.json` and `workvivo-linked-existing-lint.json`.

Screenshots and browser results: `.sites-runtime/workvivo-linked-review/`, including `editor-{1440,768,390}.png`, `editor-full-{1440,390}.png`, `insights-{1440,768,390}.png` and `browser-results.json`. Desktop/mobile editor and Insights screenshots were visually reviewed.

## Files changed

- `app/add-to-workvivo.tsx`, `app/workvivo-association.tsx`
- New `app/workvivo-metric-fields.tsx`, `app/workvivo-metric-history.tsx`, `app/workvivo-audience-insights.tsx`, `app/workvivo-audience.css`
- New `app/api/workvivo-metrics/route.ts`
- `app/social-post-form.tsx`, `app/post-content-fields.tsx`, `app/record-manager.tsx`, `app/record-definitions.ts`, `app/portal.tsx`
- New `lib/workvivo-metrics.ts`, `lib/workvivo-audience.ts`; updated `lib/workvivo-posts.ts`, `lib/workvivo-interaction-analytics.ts`
- `lib/content-media.ts`, `lib/post-content-actions.ts`, `lib/post-standard.ts`, `lib/data-service.ts`, `lib/import-metrics.ts`, `lib/workspace-permissions.ts`, `lib/user-guide.ts`
- New `scripts/test-workvivo-linked-metrics.mjs`, `scripts/test-workvivo-linked-browser.mjs`; updated `scripts/test-add-to-workvivo.mjs`, `scripts/test-workvivo-association.mjs`, `scripts/test-workvivo-interactions.mjs`
- This report

Deploy the normal Vercel application build after review. There is no Workvivo-specific migration or configuration step. Historical records and unidentified legacy links are intentionally retained; the implementation does not perform a production cleanup or guess missing relationships.
