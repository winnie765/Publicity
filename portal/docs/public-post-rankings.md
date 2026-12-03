> Later update: Most Recent Posts and its homepage count control were removed. See [homepage removal](remove-most-recent-posts.md) for current presentation and payload behaviour. The all-time and frozen-month ranking rules below remain active.

# Automatic public post rankings - 3 December 2026

## Behaviour
Featured Posts automatically shows up to six all-time leaders from eligible, approved Facebook and Instagram publications, across configured brands/accounts. No year/month window or saved manual ordering is used. A valid physical platform identity is deduplicated; duplicate measurements are never summed. Ties use newer original publication date, then stable post ID, then public story ID. Missing measurements are not zero. A genuinely measured zero can qualify when there are few candidates.

The public cross-platform score is **recorded likes/reactions + comments**. Both readings must exist and be non-negative and finite under the existing measured-value rules. The internal engagement system can use reported totals or varying combinations of likes, comments, shares and saves; those differing definitions are unsuitable for one combined public leaderboard. Public rankings therefore exclude reported aggregate totals, shares, saves, views, reach and impressions rather than treating unavailable components as zero. This is a documented public-only comparison, not an internal KPI/formula change. Recorded counts reflect different audience sizes and observation ages; no causal or engagement-rate claim is made.

Monthly Top Post replaces the public Top Performing Posts heading and displays one eligible post originally published in the previous completed Singapore calendar month. A December display recognises November publications; January recognises December; leap-year and UTC+8 boundaries are tested. CMS publication dates cannot move a social post into another award month.

The winner is frozen in one existing generic record per display month: kind public_monthly_selection, ID public-monthly-selection-YYYY-MM. It stores source identity, original period, selection score/method version and selection time for traceability. The first successful public source check while showcases are enabled creates it; private previews never create a selection. First rollout uses currently available readings, not fabricated month-end history. No scheduler or interactive login is required for the public server-side calculation.

Later metric changes update all-time Featured Posts but never replace that month's stored winner. If the selected post becomes hidden, archived, deleted, future-dated or lacks the required measurements, it is withdrawn without substitution. Re-enabling the same eligible source restores the original selection. An empty month is also frozen; late imports do not silently invent a different award after visitors have seen an empty result. A persistence/read failure displays a temporarily unavailable selection rather than presenting an unpersisted candidate as a frozen winner.

When six other eligible posts exist, the monthly winner is omitted from Featured Posts and the next highest-ranked source takes its place. The public note explains this display adjustment. With fewer alternatives, some overlap is retained rather than inventing extra posts. Unpublished, publicly hidden and draft sources never qualify; standalone publicity text with no verified social post measurements does not receive a score.

## Public management and cache
Public Site Manager > Content Showcases explains automatic all-time Featured Posts and Monthly Top Post. Manual checkboxes and Move Up/Move Down controls were removed. Legacy featuredPostIds remain stored/accepted for compatibility but are ignored for ranking. Section visibility, heading/description, Preview and Publish Settings retain their existing workflow. Most Recent Posts: Number to Show controls only the unchanged date-ordered recent list; Featured has a fixed maximum of six and Monthly a maximum of one.

The existing published cache remains at 60 seconds and is invalidated after approved writes. Its key now also includes the Singapore display month, so a new month cannot reuse the previous month's cached award. During an ordinary month, metric updates use existing invalidation/background validation. No database credentials or snapshot internals are added to the public response. Public story IDs, period labels and availability state are sufficient for rendering.

## Storage and concurrency
Supabase has a new service-role-only portal_freeze_public_month(jsonb) function using INSERT ON CONFLICT DO NOTHING followed by reading the authoritative saved row. The older generic RPC can take an upsert path during concurrent inserts, so the monthly path deliberately uses this narrow insert-once function. Prisma/D1 paths retain their true insert-only operations. No new database/table/provider is introduced. The optional Storage method is additive.

Business-data, workspace-content and generic record-management writers reject the reserved snapshot ID prefix. The function accepts only the monthly kind/ID namespace and is not executable by anon/authenticated roles. Existing account permissions and staff/public authentication are unchanged.

## Deployment
1. Review and apply supabase/migrations/20261203000000_public_monthly_selection.sql to the existing Supabase project through the approved SQL migration process. It adds a function/grants only; no existing rows are changed/deleted. No new environment variables are needed.
2. Deploy the updated application to Vercel. Do not change existing authentication settings.
3. Open the published public page. The first successful source check writes the current display-month selection. Check the recognised publication month, six eligible featured leaders (or fewer if insufficient), and one monthly winner/explicit empty state.
4. Review Public Site Manager > Content Showcases. Existing visibility remains authoritative; manual featured lists no longer control ranking.
5. Verify an authorised metric update in staging: Featured updates while Monthly stays fixed. Do not alter production metrics merely for testing.

Without the new Supabase function the public site still renders Featured/recent content, but Monthly reports unavailable until persistence works. On a Prisma-only deployment, no SQL function migration is required; existing generic record inserts are used.

Rollback: redeploy the preceding application first, then optionally run supabase/rollback/20261203000000_public_monthly_selection.sql. The rollback drops only the new function and retains all monthly records and business data. Do not delete snapshots as part of rollback. No migration has been run against production here.

## Files
- lib/public-engagement-ranking.ts (new): common components, source eligibility, identity deduplication and deterministic all-time ranking.
- lib/public-monthly-selection.ts (new): Singapore calendar periods, frozen/preview/empty/withdrawn/unavailable states and duplicate-display adjustment.
- lib/public-content-showcases.ts, lib/workspace-service.ts, lib/public-site-cache.ts: automatic selection, persistence integration, approved projection and month-scoped caching.
- lib/storage-contract.ts, lib/storage-supabase.ts: optional insert-once monthly storage RPC.
- lib/data-service.ts, lib/record-operations.ts: reserved snapshot IDs protected; internal formulas unchanged.
- app/public-content-showcases.tsx, app/public-post-preview.css: Monthly Top Post editorial presentation, publication-month label, methodology and availability messages; 16:9 previews and full viewer preserved.
- app/cms-showcase-settings.tsx: read-only automatic selection guidance; recent-only count.
- lib/user-guide.ts: current actions and workflows reviewed, dated 2026-12-03.
- supabase/migrations/20261203000000_public_monthly_selection.sql and matching rollback file: additive, reversible function deployment.
- scripts/test-public-ranking.mjs, scripts/test-public-ranking-browser.mjs and scripts/test-support/public-ranking-browser.mjs: isolated regression/browser fixtures.
- Existing content-intelligence/showcase/browser expectations and public-performance fake RPC updated to current behaviour; package.json adds test:public-ranking and test:public-ranking-browser.

## Verification
The automated ranking suite passes using isolated PostgreSQL/PGlite with the real new SQL function applied twice. It covers old/new history, both platforms and configured brands, six featured posts, missing versus zero, incompatible components, hidden/draft/archived/future/invalid dates, duplicate identities, ties, year/leap/SG midnight boundaries, frozen winners, empty-month stability, withdrawal, overlapping display, concurrent conflicting candidate order, private grants, invalid IDs, persistence failures, public service integration, preview non-mutation, rollback retention and unchanged business records.

Shared regressions passed: Content Intelligence/public CMS/selection, record management, public route/loading preservation, showcase presentation, Add/Edit Post, images/full viewer markup, monthly reports and User Guide. No live model calls or production writes are involved.

Final validation passed: standalone TypeScript, production build (34 static pages generated), focused ESLint for new/changed ranking modules, and browser testing at 1440, 768 and 390 pixels. The browser/API workflow confirmed six automatic Featured Posts, a single previous-month winner, all-time inclusion of a 2018 source, duplicate-display adjustment, 16:9 frames, complete original image viewing, and automatic management guidance without manual ordering. An authenticated metric update changed Featured Posts while the monthly winner and the saved snapshot remained byte-for-byte unchanged. No browser runtime/hydration errors were recorded.

Screenshots and results: .sites-runtime/public-ranking-browser-ranking.json and .sites-runtime/public-ranking-browser-ranking-1796281531192 (desktop/tablet/mobile Featured, Monthly, full-original viewer and Public Site Manager captures). Reviewed desktop and mobile Monthly layouts and management controls.

Repository-wide ESLint still fails with 299 existing errors and 250 warnings. New ranking files pass their focused lint checks; no lint rules were disabled. Early fixture failures (missing required image description, reused test cache and interaction before CMS hydration) were corrected in the isolated browser harness; the final workflow passes. An initially mistyped test filename was corrected to the existing test-public-loading.mjs, which passes. npm is not installed in this shell; the exact package scripts were invoked with the bundled Node executable, including scripts/test-user-guide.mjs.

No production deployment or production migration/data write was performed. No real monthly winner has been frozen in the production database by this work.
