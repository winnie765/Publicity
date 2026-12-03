# Content Planner retirement - 3 December 2026

## Scope and architecture
Removed the dedicated Content Planner, Plan Draft Assistant, planning calendar, ideas/campaigns/notes controls, AI planning strategy panel and save-to-planner integrations. AI Content Studio at /workspace/assistant remains independent with generation, editing, Copy and Download. Industry Trends and Public Post Intelligence retain source checks, AI suggestions and external-post management without planner saving.

Navigation now presents AI Content Studio directly; the empty Content Workspace group is gone. Dashboard shortcuts and User Guide workflows were updated. Staff permission choices no longer include planning; old stored permission values are ignored rather than rewriting accounts.

## Routes and operations
Deleted /workspace/planner and /api/planner-intelligence. Middleware returns HTTP 404 for these paths and legacy /planner, /content-planner, /workspace/content-planner and /api/content-planner paths, including descendants, before authentication redirects. The shared /api/workspace rejects retired plan/idea/campaign/note operations with 404. AI Analyst create-plan requests return 404. Shared public publishing APIs remain available.

## Data retention
No migration, production deletion or media replacement was performed. The existing generic record storage remains unchanged. Historical content_plan, planner_idea, planner_campaign and planner_note kinds are retained, excluded from active record management/recovery controls and protected against ID collisions. Existing content_plan image references still protect media from accidental removal under the generic label Retained historical content.

Read-only inventory of the locally configured database found zero records in each of those four kinds, zero analyst_experiment records, and no corresponding post/image references. This does not prove every separate deployment database has the same contents. Production was not modified.

Existing historical AI Analyst experiment evaluation is retained as an independent analytical function; new planner-backed experiment creation is removed. Frozen baseline calculations and published result links are unchanged. Post draft/scheduled statuses, public publishing approvals and scheduled reports are shared features and remain.

## Removed files
- app/content-planner.tsx and app/content-planner.css
- app/content-creation-studio.tsx (planner-only Plan Draft Assistant)
- app/planner-strategy.tsx
- app/content-strategy-actions.ts
- app/api/planner-intelligence/route.ts
- app/workspace/planner/page.tsx
- lib/planner-records.ts and lib/planner-intelligence.ts
- scripts/test-content-planner.mjs

## Modified areas
- Navigation: app/portal.tsx, app/layout.tsx, app/workspace-navigation.tsx, app/executive-dashboard.tsx, lib/workspace-features.ts.
- AI/source UI: app/ai-content-studio.tsx, app/ai-intelligence.tsx, app/content-intelligence.tsx, app/post-content-intelligence.tsx, app/industry-trends.tsx, app/public-post-intelligence.tsx, app/social-analyst.tsx.
- Shared management: app/workspace-panels.tsx, app/public-content-management.tsx, app/record-manager.tsx, app/record-definitions.ts, app/authorised-users.tsx.
- Server boundaries: middleware.ts, app/api/workspace/route.ts, app/api/social-analyst/route.ts, lib/retired-content-planner.ts, lib/workspace-service.ts, lib/site-manager-service.ts, lib/analyst-experiments.ts, lib/record-operations.ts, lib/record-fields.ts, lib/recycle-bin.ts, lib/data-service.ts, lib/media-references.ts, lib/workspace-account-types.ts, lib/workspace-permissions.ts.
- Shared evidence: lib/intelligence/types.ts, provider.ts and service.ts; lib/industry-trends.ts and lib/content-intelligence-service.ts. The formerly shared plannerContext flag is now sourceContext; external-source analysis remains supported. No analytics formulas changed.
- Removed planner-only CSS selectors from app/ai-insight-cards.css, app/content-image.css, app/enterprise-design-system.css, app/globals.css, app/image-publishing.css.
- Documentation: lib/user-guide.ts (reviewed 2026-12-03), README.md, DEPLOYMENT.md, docs/work-email-login.md. Older audits mentioning planner are marked historical rather than rewritten as current instructions.
- Tests/package: retired planner suite; added planner-removal and browser suites; updated shared navigation, record, analyst, source, guide and workspace expectations.

## Validation
Passed isolated removal/retention tests, record management, simplified Add/Edit Post, Social Analyst, Content Intelligence, Content Studio, Industry Trends, Public Post Intelligence and API, Public CMS sync, monthly reports, navigation/product and User Guide regressions. Authentication: all 29 isolated PostgreSQL scenarios passed. Gemini responses in these checks were mocked; no paid/live model calls claimed.

Full ESLint has existing repository debt: 299 errors and 251 warnings (earlier baseline 305 errors and 260 warnings). It is not a passing check. Planner-removal unused imports were removed; remaining scoped errors are existing explicit-any usage and hook warnings.

Standalone TypeScript passed. Production build passed (34 generated static pages; no planner route in the route manifest). The browser suite passed retired-path 404s before/after login, rejected planner writes, clean navigation, editable AI Studio generation using a mocked Gemini response, remaining posts/analytics/reports/public-management rendering and public access. Screenshots at 1440, 768 and 390 pixels are under .sites-runtime/planner-removal-browser; reviewed desktop dashboard and mobile AI Studio captures have no horizontal overflow. No live Gemini quality or production write testing was performed.

Two additional legacy suites failed: test-workspace-boundary.mjs expects HTTP 401 after the login limiter has already exhausted its window (actual HTTP 429), and test-workspace-additions.mjs uses a hardcoded compiler list missing comparison-policy.mjs. These are not suppressed or reported as passing. Their relevant current areas are covered by the passing authentication, workspace-product, CMS, record-management and removal regressions.

No before screenshot is claimed: this removal was verified against source/navigation expectations and after screenshots, without restoring retired functionality in the live application.

## Deployment and limitations
Deploy the updated code through the normal Vercel workflow. No environment-variable removal, dependency uninstall or database migration is required. No deployment has been performed here. Verify old paths return 404 and the remaining staff tools work after deployment. Existing uncommitted work-email authentication changes are separate and were preserved; follow their staged activation guide before changing production auth mode.

Remaining planner references are deliberate retention/404 guards, removal regressions and historical audit documentation. They do not expose a planner UI or mutation API. Historical records can be reviewed/exported offline by authorised IT; deleting them requires separate approval.
