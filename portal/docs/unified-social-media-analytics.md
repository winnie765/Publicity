# Unified Social Media Analytics

Reviewed 9 December 2026 against the current workspace. Implemented locally, not deployed. No production records, credentials, authentication rules, database schema or uploaded files were changed.

## Original feature inventory

| Capability | Analytics Workspace | Facebook / Instagram pages | Consolidated location |
| --- | --- | --- | --- |
| Published posts, recorded interactions and measurement coverage | Present | Repeated post and engagement totals | Performance Overview: one KPI row and platform contributions |
| Average engagement per measured post | Used in detailed comparisons | Prominent platform KPI | Performance Overview KPI and existing account comparison |
| Recorded views | Facebook visibility trend | Both platforms could display recorded views | Platform-labelled views in overview; separate Facebook/Instagram visibility trends in Audience Growth |
| Account performance | Current/previous period, comparability and review reasons | Posts, engagement, average and latest follower count/date | One extended account comparison table in Performance Overview |
| Latest verified follower total before the reporting end | Audience history had an in-period focus | Present in account comparison | Account comparison retains the existing as-of follower history lookup and actual measurement date |
| Content formats and topics | Matched comparisons, peer counts and averages | Format averages repeated | Content Performance keeps matched format/topic comparisons |
| Engagement by brand | Detailed brand section | Simple average-by-brand chart | Content Performance retains the brand chart; Brand & Platform Comparison retains detailed brand analysis |
| Monthly engagement and posting frequency | Present, including coverage and matched frequency associations | Monthly engagement repeated | Existing monthly chart in Performance Overview and frequency analysis in Content Performance |
| Calculated platform findings | Other calculated interpretations existed | Platform-specific `performanceFindings` | Same findings helper reused independently for each selected platform in Performance Overview |
| Individual posts | Search, sort, peer comparison, review filter, pagination, original/edit links | Used the common post-detail workflow | Post Performance; component readings remain available alongside totals and measurement bases |
| Monthly follower records and quality checks | Present | Linked to detailed growth views | Audience Growth; account total chart, adjacent-month change and percentage are visible together |
| Data-quality and import/update review | Present | Not a unique platform capability | Data Quality |
| Platform mix, top brand/format/post and detailed brand comparison | Platform Comparison / Brand Details | Links to main comparison | One Brand & Platform Comparison section; existing Top Hits remains separate |
| Linked collaboration visibility | Present | Present | Shared linked-post listing, original-account KPI ownership retained |
| Prior-period, historical, matched and public-account benchmark controls | Present | Linked to workspace | Performance Overview; eligibility safeguards unchanged |
| Executive Intelligence, post AI and Top Hits | Existing central features | Contextual links | Existing features and filtered drilldowns retained, not duplicated or rebuilt |
| CSV and refresh | Present | Used shared data | Export This View (CSV) and Refresh Data remain |
| Location | Not in the workspace's local filters | Available in the platform page's parent filter | Added to the one shared panel using the existing location matcher |

The separate pages were not removed until their capabilities were mapped to the shared page. Their routes are now redirects. `social-media-analytics.tsx` remains a small compatibility adapter that delegates to `AnalyticalDashboards`; it no longer maintains a parallel platform dashboard. Shared calculations in `analytics-overview.ts`, follower utilities, charts and comparison components remain in use.

## Page and filtering

The only analytics destination in the sidebar is **Social Media Analytics**, at `/workspace/analytics`. Other sidebar destinations, including Top Hits Intelligence, Workvivo Insights, Followers and Industry Trends, remain.

Six visible section buttons organise the page without hiding data in new expandable panels:

1. Performance Overview.
2. Post Performance.
3. Content Performance.
4. Audience Growth.
5. Data Quality.
6. Brand & Platform Comparison.

One panel contains Platform, Brand, Account, Location, Reset Filters and the existing shared DateRangePicker. Its Reporting Month, Previous Month, Next Month, Start Date, End Date and Quick Filter retain the Executive Dashboard calendar and date behaviour. Account choices respond to platform and brand. Invalid account combinations reset; historical accounts remain available when supported by source records.

Each incoming filter is read independently. `/workspace/analytics?platform=Facebook` works without dates. Loading the dataset supplies missing date defaults without overwriting a requested platform. Valid selections persist across section changes and data refreshes. Filter and section changes are reflected in the URL. Invalid typed dates retain the last valid range and display the existing local validation notice.

Location affects publication data. Follower histories remain account-level and are not attributed to a physical location.

Old URLs remain protected and redirect to the unified page:

- `/workspace/analytics/facebook` → `/workspace/analytics?platform=Facebook`
- `/workspace/analytics/instagram` → `/workspace/analytics?platform=Instagram`
- The earlier `/analytics/facebook` and `/analytics/instagram` aliases also redirect directly to the unified page.

Supported incoming brand, account, location, start, end and view values are carried over. Legacy `view=brands` opens the combined comparison section. The `#growth-analysis` and organisation-benchmark anchors remain. Executive platform drilldowns and AI navigation now target the canonical page. Permissions and service authentication were not changed.

## Calculations and attribution

No engagement formulas, measurement definitions, performance thresholds or follower records were changed. Existing recorded-total precedence, partial measurement semantics, valid zero readings, compatible comparison gates and peer sample rules remain. The consolidation does not restore Reach as a current dashboard metric.

Recorded views are presented separately for Facebook and Instagram using the old platform-page reader. They are not combined into a cross-platform engagement rate. Per-platform coverage columns and chart lines respond to the platform filter.

Latest follower totals use the existing `followerSeries` lookup through the reporting end, with the actual observation date. Monthly charts use existing account/month totals; the new monthly percentage display uses the existing adjacent-month difference divided by its positive previous total. Missing months, inferred dates, conflicts and zero baselines retain their safeguards. Monthly totals are never accumulated over time or described as unique individuals.

Collaborative posts remain one source record. Explicit participants can see linked content through Linked collaboration posts, while KPI ownership stays with the original publishing account. Combined totals are deduplicated by the existing publication identity. Workvivo is outside this consolidation.

Existing post detail/AI components, Executive Intelligence, Gemini evidence validation, caching and limits remain untouched. The selected platform, brand, account, location and dates are forwarded to existing calculated benchmark components and contextual intelligence links. No new model calls or paid services were introduced.

### Representative before/after reconciliation

The same isolated November 2026 records were evaluated with the old platform-page `overview` / `monthlyEngagement` helpers and the unified `summarisePosts` / `analyticalTrend` helpers.

| Metric | Before | After |
| --- | ---: | ---: |
| Facebook published posts | 3 | 3 |
| Facebook measured posts | 2 | 2 |
| Facebook recorded interactions | 36 | 36 |
| Facebook average per measured post | 18 | 18 |
| Instagram published posts | 3 | 3 |
| Instagram measured posts | 3 | 3 |
| Instagram recorded interactions | 76 | 76 |
| Instagram average per measured post | 25.333… | 25.333… |
| Combined recorded interactions | 112 | 112 |
| Combined average per measured post | 22.4 | 22.4 |
| Facebook recorded views | 200 | 200 |
| Instagram recorded views, including recorded zero | 160 | 160 |
| Latest Facebook GLOW followers, 30 November | 120 | 120 |

The fixture also includes missing measurements, a zero result, a draft, Workvivo, a previous period and a linked collaborator. Source JSON remains unchanged after analysis. These are controlled test results, not claims about production totals.

## Verification

Passed:

- `test-unified-analytics.mjs`: filter-only URLs, old/new KPI and trend parity, account/brand/location validation, follower dates, all six sections, scoped AI evidence, one-record collaboration, redirect construction and unchanged inputs.
- `test-unified-analytics-browser.mjs`: production server plus isolated HTTP storage; Facebook/Instagram switching, Brand and Account, invalid account reset, Reporting Month, previous/next month, custom/invalid dates, Last Month, Reset, six sections, search, sorting, review filter, actual CSV generation, legacy URL navigation, contextual Executive Intelligence links, linked collaboration without inflated KPIs, empty periods and unchanged source records.
- `test-analytical-dashboards.mjs`: missing/zero semantics, rate definitions, comparison windows, peer matching, content patterns, follower conflicts, frequency associations, quality review and CSV safety.
- `test-analytics-overview.mjs`: synthetic totals and platform/account ranking checks. Its optional official-workbook assertions were **skipped** because no workbook was supplied; no live-data quality claim is made.
- `test-social-navigation.mjs`, `test-sidebar-layout.mjs`, `test-workspace-product.mjs` and `test-user-guide.mjs`.
- `test-account-collaboration.mjs`, including 18 combination scenarios and source ownership.
- `test-analytics-decisions.mjs`, `test-audit-analytics-regressions.mjs` and `test-monthly-followers.mjs`.
- Standalone TypeScript and the Next.js production build.

Targeted ESLint passed for the analytics, routing, feature registry, guide, navigation, overview and Executive Dashboard files. Including the existing `portal.tsx` reports 39 explicit-any errors and 53 existing unused-variable/effect-dependency warnings. These legacy issues were not suppressed or refactored as part of analytics consolidation.

Browser checks use 1440px desktop, 768px tablet and 390px mobile widths. There was no document overflow or browser runtime exception. Synthetic source records remain unchanged. Browser fixtures do not contact production databases, send live Gemini requests or change real social media content. Production/Vercel acceptance still requires deployment.

The local shell has no npm command on PATH; the bundled Node binary executed the package-script targets directly, including `scripts/test-user-guide.mjs`. New npm entry points are `test:unified-analytics` and `test:unified-analytics-browser`.

### Screenshots and artifacts

- [Desktop overview and filters](../.sites-runtime/unified-analytics-browser/overview-1440.png)
- [Tablet](../.sites-runtime/unified-analytics-browser/overview-768.png)
- [Mobile](../.sites-runtime/unified-analytics-browser/overview-390.png)
- [Post Performance](../.sites-runtime/unified-analytics-browser/post-performance-390.png)
- [Content Performance](../.sites-runtime/unified-analytics-browser/content-performance-390.png)
- [Audience Growth](../.sites-runtime/unified-analytics-browser/audience-growth-390.png)
- [Data Quality](../.sites-runtime/unified-analytics-browser/data-quality-390.png)
- [Brand & Platform Comparison](../.sites-runtime/unified-analytics-browser/brand-platform-comparison-390.png)
- [Browser results](../.sites-runtime/unified-analytics-browser/results.json)
- [Actual fixture CSV export](../.sites-runtime/unified-analytics-browser/export.csv)

These are local review artifacts under the ignored runtime directory, not deployed content.

## Changed files

Application:

- `app/analytical-dashboards.tsx`
- `app/analytical-dashboards.css`
- `app/social-media-analytics.tsx`
- `app/social-media-overview.tsx`
- `app/portal.tsx`
- `app/workspace-navigation.tsx`
- `app/executive-dashboard.tsx`
- `app/social-analyst.tsx`
- `app/workspace/analytics/facebook/page.tsx`
- `app/workspace/analytics/instagram/page.tsx`
- `app/analytics/facebook/page.tsx`
- `app/analytics/instagram/page.tsx`
- `lib/analytical-dashboards.ts` — optional Location filtering only; metric formulas unchanged.
- `lib/unified-analytics.ts` — shared query/account selection and redirect helpers.
- `lib/workspace-features.ts`
- `lib/user-guide.ts` — consolidated instructions, retired page entries removed, reviewed 9 December 2026.

Tests/tooling:

- `package.json`
- `scripts/test-unified-analytics.mjs`
- `scripts/test-unified-analytics-browser.mjs`
- `scripts/test-analytical-dashboards.mjs`
- `scripts/test-analytics-overview.mjs`
- `scripts/test-social-navigation.mjs`
- `scripts/test-workspace-product.mjs`
- `scripts/test-user-guide.mjs`
- `scripts/test-sidebar-browser.mjs`
- `scripts/profile-workspace-navigation.mjs`
- This report.

No dependency installation or migration is required. Deploy through the normal Vercel workflow, then verify the canonical page, both old platform URLs and a representative permitted account using organisational records without modifying them.

## Follow-up: no filter means all history

On 9 December, a reported first-load date warning was corrected. Staff selections are now stored independently from the date bounds used for calculations. Blank date selections mean all recorded history; current bounds are derived from the latest loaded dataset rather than becoming an accidental fixed filter. The initial loading state and an empty dataset no longer display a required-date error. Reset clears date restrictions, and section navigation does not add implicit date parameters. Explicit malformed dates remain invalid, and deliberately selected ranges remain fixed. Source metrics, calculation definitions and records are unchanged. Additional fixture checks cover unfiltered totals, no-data/loading renders, newly loaded older records, one-sided date bounds and reset/query behaviour.
