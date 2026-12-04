# Social post identity and duplicate review

Reviewed 4 December 2026. Local implementation only; no production records were edited, merged or deleted.

## Audit and root causes

The existing application save API and PostgreSQL trigger already guard recognised platform post identity, not titles. Repository schema/migrations contain no title-only unique constraint. The physical record ID remains the primary key. The existing identity trigger serialises competing writes using a transaction advisory lock and allows historical duplicate records to remain editable when their identity is unchanged.

Two other paths caused confusion and unsafe matching:

- The shared Add/Edit review used similar titles/captions within seven days to suggest an existing collaboration, including across brands/platforms. This was a review suggestion, not proof of a duplicate. No title-based automatic link creation was found in the inspected save path; explicit collaboration controls and their validation are retained.
- Standard workbooks generated IDs and reused prior records from platform/account/title/date matches before reliable source identity was checked. Import reconciliation could also update a single natural-key match. This could attribute new metrics to a different genuine publication. The old natural key did not include brand.

## New behaviour

Identical titles are allowed across brands, accounts, platforms, dates and distinct verified source posts. No title/caption similarity establishes a collaboration. Existing explicit linked-post and linked-brand relationships remain intact, as do their analytics calculations and validation against duplicate relationship IDs.

Recognised Facebook/Instagram permalinks and explicit platform post identifiers establish actual post identity. Tracking parameters and supported equivalent permalink forms do not create a separate post. Same-identity submissions are rejected with:

> This social media post has already been recorded. Please edit the existing record instead.

Ordinary server checks also identify the existing title/account/date/record ID. The review dialog has View Existing Post and Edit Existing Post actions. A concurrent database rejection uses the same safe message and asks staff to refresh to find the saved record. No raw database details are returned for that rejection.

When both records lack source URLs and title, brand, account, platform and publication date match, the Add/Edit review shows a possible duplicate. Record Separate Publication explicitly allows a genuinely separate record. Matching titles across independent brands/platforms are not automatically linked or reviewed as collaborations. Independently recorded metrics are never added together by this feature.

The existing distinction between a platform post permalink and a mere profile URL is preserved. Opaque short-link redirects are not resolved by the server: equivalent short/long links cannot be proven identical without a verified post ID. No external scraping or network expansion was added. Existing analytics identity/deduplication methodology is unchanged except recognising the missing-slash Facebook watch variant consistently.

## Import safety

Source-based standard-workbook IDs include platform, publishing account, brand and verified source identity. Two different URLs no longer inherit the same title/date-derived saved ID. `Record_ID` is accepted in standard workbooks to deliberately target a saved record; generic CSV/import records continue to use `id`.

Generated workbook IDs are marked `import_identity_generated` in the existing flexible payload. They are not treated as verified saved record IDs for URL-less Facebook/Instagram reimports. Account/title/date matches without reliable identity are flagged for review and produce no metric overwrite. Brand is part of the contextual key; conflicting source IDs/accounts/brands are reviewed rather than reassigned. A URL that matches a legacy record with no source evidence can still require review: supply the correct saved ID after verifying it.

For corrections, add the original URL or saved record ID and rerun the preview. For a genuinely separate URL-less post, use Add Social Media Post and confirm Record Separate Publication. A matching title alone never updates another brand's record. Existing Workvivo historical matching is retained to avoid changing that separate internal workflow.

Blank incoming measurements still preserve saved readings. Older verified measurement dates remain protected; uncertainty and replacement approval remain enforced. Import tests now supply verified source URLs when testing automatic metric reconciliation; new tests explicitly verify that title-only matching is reviewed instead of silently updating.

## Database migration and rollout

One additive function migration extends the existing `portal_post_identity(jsonb)` function from Facebook `/watch/?v=...` to both `/watch?v=...` and `/watch/?v=...`. It rebuilds the existing expression index because changing an immutable function does not refresh its old index keys. No table columns, post records or title constraints are removed or rewritten. Existing trigger locking and permissions remain.

Use the migration path appropriate to the configured database; do not run both on the same database:

- Prisma: `prisma/migrations/20261204000000_facebook_watch_identity/migration.sql`, through the established Prisma deployment process.
- Supabase: `supabase/migrations/20261204000000_facebook_watch_identity.sql`, through the established SQL migration process.

Apply and test the migration in staging before deploying the application. `REINDEX` takes an index lock, so schedule a quiet deployment period for a large database. Keep earlier identity migrations in place. The reverse function definition and matching index rebuild are in `supabase/rollback/20261204000000_facebook_watch_identity.sql`; use only with an application rollback and appropriate IT approval. No migration was executed against production here.

## Validation

Passed locally using isolated fixtures:

- New duplicate-policy regression: independent same-title records, distinct source URLs, tracking/permalink aliases, watch/video identity, editing, URL-less warning/separate records, explicit collaboration preservation, no automatic relationships, safe cross-brand import matching, workbook source identity, independent analytics contributions, no data mutation on rejected saves and safe handling of a simulated database race rejection.
- Existing linked-collaboration, import-metrics (real XLSX parsing), social-post workflow and bulk-import/cache regressions.
- User Guide checks, including search, routes and current instructions.
- TypeScript and the final production build, including generation of 34 static pages.
- Focused lint: shared matching/identity/import logic, form/dialog and new policy regression pass. Legacy lint remains in `model.ts`, `standard-workbook.ts` and `data-service.ts` (38 errors, 5 warnings across those files); no rules were suppressed.

SQL parity and absence of destructive record statements are checked automatically. An actual PostgreSQL concurrency race and migration/rollback execution were not run: they require an isolated PostgreSQL staging database. These checks do not claim live deployment or a browser end-to-end test. Existing browser collaboration expectations were updated for the removal of title-driven review; that older browser harness was not executed in this task.

## Changed files

- `lib/linked-collaboration.ts`, `lib/import-metrics.ts`, `lib/post-identity.ts`, `lib/data-service.ts`, `lib/supabase-client.ts`
- `app/model.ts`, `app/standard-workbook.ts`, `app/social-post-form.tsx`, `app/collaboration-review-dialog.tsx`
- `lib/user-guide.ts`, this report
- New `scripts/test-post-duplicate-policy.mjs`; updated `scripts/test-import-metrics.mjs`, `scripts/test-linked-collaboration.mjs`, `scripts/test-collaboration-browser.mjs`
- The Prisma/Supabase forward migrations and Supabase reverse SQL listed above

Unrelated workspace changes, existing business data, explicit collaborations, rankings and analytics formulas are preserved.
