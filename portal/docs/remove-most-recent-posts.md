# Most Recent Posts homepage removal - 3 December 2026

The public homepage now has exactly two social-post showcases: Featured Posts and Monthly Top Post. The Most Recent Posts heading, cards, grid, empty state and retired count selector are removed. No replacement gallery was added. Hero, values, brands, public social links, partners and other organisational content remain in the existing layout.

## Cleanup and data safety
- app/public-content-showcases.tsx no longer renders the recent collection or its placeholder. Its local grid helper now serves Featured Posts only; shared card/grid/image-viewer components remain.
- app/cms-showcase-settings.tsx no longer includes the Most Recent Posts count, its state or its select import. Automatic section visibility, heading/description, automatic Featured/Monthly guidance, Preview and Publish Settings remain.
- lib/public-content-showcases.ts no longer produces the homepage-only latestPosts IDs. Shared date sorting and other consumers' period/latest-story data remain; no internal chronology or analytics function was edited.
- lib/public-page-data.ts transfers only Featured and Monthly winner stories for the home route. The complete approved feed remains available to article, brand and other routes. Records not selected for these two showcases are still stored and available elsewhere.
- lib/workspace-service.ts no longer applies the retired count to public rankings or exposes it in the public home projection. lib/public-site-config.ts retains the optional legacy field for old saved records, but new defaults do not add it. Saving an existing record preserves legacy count metadata; no database field or record is deleted.
- lib/public-site-cache.ts uses a new published cache version so retired homepage data is not reused after deployment. The shared /api/public requests and cache invalidation remain necessary for Featured/Monthly and were preserved. There was no separate Recent endpoint to delete.
- app/public-site.css loses retired .ps-showcase-recent rules; app/public-post-preview.css reduces trailing showcase spacing and removes the final method note's bottom margin.
- lib/user-guide.ts was reviewed and updated on 2026-12-03. README and the previous ranking report point to this current workflow.

No original posts, dates, metrics, media, URLs, monthly selections, database tables or internal analytics formulas were changed or deleted. The removal-only regression uses a read-only fixture store that throws on any attempted write, compares all source records before/after and confirms the legacy saved count remains intact. The separate existing ranking regression still exercises its own isolated database to validate frozen winners; it never connects to production.

## Checks
The removal regression verifies no recent heading, class, count control or empty collection; exactly two showcase headings; current all-time/monthly selections; homepage-only response trimming; unchanged full-feed records; preserved hero/brands/social/partners; and zero writes. Existing public-loading tests compare full/scoped rendering, including the home route, and still pass.

Relevant shared checks include public ranking/persistence, Content Intelligence/public CMS, public route loading, User Guide search/links, Add/Edit Post, monthly reports and retained showcase structure. Final results: standalone TypeScript and production build passed (34 static pages generated). Focused lint passed for the changed showcase components, public projection and cache helper, ranking/removal tests and browser harness. Full repository lint still fails on 299 existing errors and 250 warnings; no rules were disabled.

Browser verification passed at 1440, 768 and 390 pixels against an isolated server. It asserts exactly Featured Posts and Monthly Top Post headings, no Most Recent Posts text/grid/empty collection, preserved brands, no horizontal overflow, functioning 16:9 frames and full original viewer, and no Recent controls in Public Site Manager. The existing metric-update workflow still changes all-time selection without modifying the saved monthly winner. No runtime/hydration errors were recorded.

Evidence: .sites-runtime/public-ranking-browser-remove-recent.json and .sites-runtime/public-ranking-browser-remove-recent-1796282528403 contain desktop/tablet/mobile showcase, original-viewer and management screenshots. Reviewed desktop and mobile captures show the brand section following Monthly Top Post without the removed collection or its spacing. The previous ranking capture at .sites-runtime/public-ranking-browser-ranking-1796281531192/1440-monthly.png shows the former Recent heading for comparison. These are isolated fixtures using representative existing public photos; no production mutation or live AI call was made.

User Guide validation was run through its exact Node script because npm is not installed in this shell. Search, current routes, page structure and revised instructions passed.

## Files
Runtime: app/public-content-showcases.tsx, app/cms-showcase-settings.tsx, app/public-site.css, app/public-post-preview.css, lib/public-content-showcases.ts, lib/public-page-data.ts, lib/workspace-service.ts, lib/public-site-config.ts, lib/public-site-cache.ts, lib/user-guide.ts.

Tests/docs: scripts/test-remove-recent-posts.mjs (new), scripts/test-public-ranking.mjs, scripts/test-content-intelligence.mjs, scripts/test-public-showcase-removal.mjs, scripts/test-public-ranking-browser.mjs, scripts/test-support/public-ranking-browser.mjs, package.json, README.md, docs/public-post-rankings.md and this report.

## Deployment
Deploy the updated application through the existing Vercel workflow. This removal has no additional database migration or environment setting. The preceding Monthly Top Post feature still requires its documented additive Supabase function migration if that earlier change has not yet been deployed. No production deployment or database mutation was performed here.
