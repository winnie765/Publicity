# Monthly Top Posts: top-six update
Reviewed 3 December 2026.

## Behaviour
Monthly Top Posts replaces the single-winner section. Up to six eligible Facebook/Instagram posts from the previous completed Singapore calendar month are ranked by recorded likes/reactions plus recorded comments. Zero is valid; both components must be recorded. A missing component is not converted to zero, and views/reach/shares are not substituted. This retains the public ranking formula and every internal analytics calculation. Configured GLOW, SEEN, Longevity Courtyard and other eligible configured accounts follow existing public eligibility rules.

The initial public source check of each display month freezes the list. This is demand-driven selection at the first request, not a newly introduced midnight cron. December selects November and January selects December. Later metric edits cannot change its membership or order. Hidden, unpublished, deleted or otherwise ineligible selections disappear without replacements. If all are withdrawn or the selection is empty/unavailable, the monthly heading remains visible without a grid or technical message. Staff-facing explanations remain in Public Site Manager; an empty initial selection remains empty. No previous-month measurements are fabricated.

Monthly cards reuse the existing 16:9 cover preview, full-original viewer, source links and metadata. Three desktop columns, two tablet columns and one mobile column use the shared post-card system. Most Recent Posts remains removed.

Featured Posts retains all-time ranking. When six non-monthly alternatives exist, it displays the next all-time leaders without overlapping monthly selections with the adjustment explained only in management guidance. Otherwise overlap remains, preserving six available leaders. Neither underlying rank nor stored engagement is changed.

## Persistence and rollout
Version-2 lists use public-monthly-selection-top-six-YYYY-MM in the existing generic records table. Historical version-1 single-winner snapshots and all business records are untouched. A new list is selected on the first check after upgrading, including when an old single winner was already frozen for that month. It cannot reconstruct measurements from the start of a month before deployment.

Before deploying, apply supabase/migrations/20261203010000_public_monthly_top_six.sql to the existing approved Supabase database. It adds a service-role-only INSERT-ONCE function with six-item, duplicate and score checks. It does not alter or delete records. Keep the earlier single-winner migration/function for compatibility. Concurrent callers receive the same saved snapshot. If persistence cannot be confirmed, the public section reports temporary unavailability instead of claiming an unfrozen result is stable.

Deploy updated source to Vercel after the function exists. The public cache namespace is versioned to avoid serving the previous single-winner payload after deployment; existing month-key rollover, publish invalidation and cache lifetime remain. No new environment variables or dependencies.

Rollback: redeploy the prior application, then optionally run supabase/rollback/20261203010000_public_monthly_top_six.sql. The rollback removes only the new function and retains all snapshots and posts. No migration was applied to production by this task.

## Modified files
- lib/public-monthly-selection.ts: versioned immutable top-six persistence and overlap policy.
- lib/public-content-showcases.ts, lib/workspace-service.ts: monthly arrays in preview/live feeds.
- lib/public-page-data.ts: include every monthly card in server-rendered homepage projection.
- lib/storage-supabase.ts: route v2 inserts to the new atomic function.
- lib/public-site-cache.ts: versioned public cache namespace.
- app/public-content-showcases.tsx, app/public-post-preview.css: plural heading, shared grid, visitor-facing month label and conditional section visibility; technical selection descriptions and retired single-winner styles removed.
- app/cms-showcase-settings.tsx, lib/user-guide.ts: current labels, selection method and workflow.
- Supabase migration and rollback listed above.
- scripts/test-monthly-top-six.mjs; scripts/test-public-ranking.mjs; scripts/test-content-intelligence.mjs; scripts/test-public-ranking-browser.mjs; scripts/test-support/public-ranking-browser.mjs; scripts/test-support/public-performance-preload.cjs: regression and isolated browser fixtures.

## Verification
Final results: TypeScript, production build, focused ESLint, monthly-top-six tests, PostgreSQL atomic-selection and permission tests, content-intelligence regressions, Most Recent removal tests, showcase tests and User Guide tests passed. Full-project lint remains at the pre-existing 295 errors and 250 warnings; no rules were disabled. npm is unavailable in this environment, so scripts were invoked through the bundled Node binary. All write tests use controlled in-memory PostgreSQL or isolated fixture storage, never organisational production records.

Browser verification passed at 1440/768/390 pixels, with 3/2/1 columns, six monthly cards, 16:9 cover previews, full-original viewing and Escape close, no horizontal overflow/runtime exceptions, correct Public Site Manager wording, unchanged frozen selection after a fixture metric edit and updated all-time Featured Posts. Screenshots were visually reviewed using mixed original website images and synthetic orientation/error fixtures. Live production deployment was not performed.

- [1440-monthly.png](../.sites-runtime/public-ranking-browser-monthly-top-six-1796285341243/1440-monthly.png)
- [768-monthly.png](../.sites-runtime/public-ranking-browser-monthly-top-six-1796285341243/768-monthly.png)
- [390-monthly.png](../.sites-runtime/public-ranking-browser-monthly-top-six-1796285341243/390-monthly.png)
- [monthly-full-original.png](../.sites-runtime/public-ranking-browser-monthly-top-six-1796285341243/monthly-full-original.png)
- [automatic-showcase-management.png](../.sites-runtime/public-ranking-browser-monthly-top-six-1796285341243/automatic-showcase-management.png)

## Public copy cleanup ? 3 December 2026
Public visitors no longer see ranking formulas, frozen-selection explanations, missing-metric messages, withdrawn-selection messages or How posts are selected. Featured Posts and Monthly Top Posts headings remain visible whenever showcases are enabled, including empty, unavailable and fully withdrawn selections. Only their cards, month label and grids depend on available approved posts; empty grids and technical messages are not rendered. This changes presentation only: hidden posts remain hidden, saved selections and rankings are unchanged, and no production records were updated. The User Guide and presentation regression tests cover the new behaviour.
