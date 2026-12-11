# Issue 7: consistent reporting comparisons

Reviewed 11 December 2026. Issue 7 only. No migrations, database writes,
engagement/follower formula changes, threshold changes or live Gemini requests.

## Root causes

`benchmarkPeriod` implemented QoQ by shifting dates three months. A complete
November month therefore compared with August, while still receiving a quarterly
label. Its Custom multi-month branch used elapsed-day subtraction before checking
for a complete calendar quarter: a 92-day Q3 was compared with 31 March-30 June,
instead of the 91-day Q2 beginning 1 April.

The comparison mode was local state inside Executive Performance Intelligence.
Performance at a Glance and Management Summary used `dashboardView` with its
default comparison. Brand Comparison also independently checked default-period
eligibility. Only the findings changed when the local control changed.

## Corrected period policy

The selected current dates remain unchanged; choosing QoQ does not silently add
October posts to a November selection.

- Full-month MoM compares with the preceding complete calendar month.
- Full-quarter QoQ uses calendar quarter boundaries, regardless of unequal
  quarter lengths. Custom automatically recognises whole quarters before
  falling back to elapsed-day ranges.
- Quarter-to-date must start on 1 January, 1 April, 1 July or 1 October and end
  inside that quarter. The previous quarter begins at its true boundary and
  covers the same number of inclusive elapsed days. A shorter previous quarter
  cannot be overrun; that comparison is withheld.
- A November-only selection is not Q4 or quarter-to-date. The preceding calendar
  quarter is identified, with an explicit unavailable notice and no QoQ growth.
  Select Q4 or 1 October through the desired cutoff for a quarter comparison.
- YoY uses the equivalent previous-year period. Complete calendar month/quarter/
  year lengths may differ; partial windows need equal observation-day counts.
- Other custom ranges use the immediately preceding equal-length interval.
- Overlap, unequal clipped partial windows and future-end selections withhold
  period growth. Partial periods are labelled. Missing baselines and recorded
  zero still use existing metric/sample/compatibility checks; zero does not
  produce an invented percentage.
- Arithmetic uses inclusive ISO civil dates and UTC calendar operations to
  represent Singapore reporting dates. The current-day cutoff explicitly uses
  `Asia/Singapore`; no host-local timezone is used for boundaries.

## Before and after

| Selection / mode | Previous behaviour | Correct comparison | Status |
| --- | --- | --- | --- |
| November 2026 / MoM | 1-31 October 2026 | 1-31 October 2026 | Correct, retained |
| November 2026 / QoQ | 1-31 August 2026, misleadingly called a quarter | Previous calendar quarter: 1 July-30 September 2026; November is not a quarter | Growth withheld; choose quarter or quarter-start QTD |
| November 2026 / YoY | 1-30 November 2025 | 1-30 November 2025 | Correct, retained |
| Q2 2026 / Custom | 31 December 2025-31 March 2026 | Q1: 1 January-31 March 2026 | Calendar quarters |
| Q3 2026 / Custom | 31 March-30 June 2026 | Q2: 1 April-30 June 2026 | Extra day removed |
| Q3 2026 / QoQ | Q2 dates in findings; other sections retained default elapsed interval | 1 April-30 June in all dashboard sections | One shared mode |
| 1 October-30 November 2026 / QoQ | Shifted to 1 July-30 August, without an explicit QTD policy | 1 July-30 August 2026, explicitly Quarter-to-Date | 61 inclusive days each |

## Consistent dashboard application

One control above Management Summary owns the mode. It updates KPIs, previous
source selection, brand period deltas, Executive Performance Intelligence and
its Key Findings, Management Summary, Copy/Print Summary, and focused AI evidence.
The child findings component supports controlled mode and no longer adds a second
dashboard control. Standalone use retains its own control.

Dates and human-readable comparison labels are visible. URL parameters preserve
the mode and current filters; refresh and browser history restore it. Trends
continue to show the selected current records, with the existing coverage and
high-contribution context. A within-period ranking or matched content/brand
finding remains distinct from period growth. Invalid period comparisons withhold
growth findings without erasing valid within-period patterns.

`growthPeriod` delegates boundary calculations to the shared helper. Decision
analysis receives the same period override and its eligibility/note, rather than
recomputing a Month-on-Month explanation for a quarterly override. Focused AI
requests retain the actual dates and explicit comparison mode; their server-side
recalculation and evidence validation remain in place.

Existing Monthly Reports and scheduled report generation are explicitly monthly
workflows. They retain their own reporting month and archive. They are not relabelled
as quarterly dashboard exports. The dashboard's Copy/Print Summary uses its active
comparison, and existing monthly report regression/automation checks pass.

## Saved-data audit

The read-only audit reproduced these results:

| Current selection | Current posts / measured | Current interactions | Comparison posts |
| --- | ---: | ---: | ---: |
| November / MoM | 31 / 31 | 822 | 25 (October) |
| November / QoQ | 31 / 31 | 822 | 65 (Q3, growth withheld) |
| November / YoY | 31 / 31 | 822 | 30 (November 2025) |
| Q3 / Custom and QoQ | 65 / 65 | 1,352 | 64 (Q2) |
| October-November / QTD | 56 / 56 | 2,448 | 42 (1 July-30 August) |

All dashboard/Executive/brand period ranges reconciled. November current totals
were identical in every mode. The source object snapshot remained unchanged.
Audit adapter writes are prohibited. The local artifact
`.sites-runtime/comparison-period-audit.json` retains selected/comparison IDs and
a source snapshot hash, without credentials or captions.

## Files

Core and UI:

- `lib/benchmark-period.ts`
- `lib/analytics-decision.ts`
- `lib/brand-comparison.ts`
- `lib/executive-intelligence.ts`
- `lib/analytics-presentation.ts`
- `app/dashboard-intelligence.ts`
- `app/executive-dashboard.tsx`
- `app/executive-brand-comparison.tsx`
- `app/executive-performance-intelligence.tsx`

Documentation and checks:

- `lib/user-guide.ts` (actual review date: 11 December 2026)
- `package.json`
- `scripts/test-comparison-periods.mjs`
- `scripts/test-comparison-periods-browser.mjs`
- `scripts/audit-comparison-periods.mjs`
- `scripts/test-analytics-decisions.mjs` (replaced its old March-to-December
  single-month QoQ assertion with Q4 boundaries and withheld-growth assertions)
- `docs/comparison-period-corrections.md`

## Verification

- PASS: new regression suite for November MoM/QoQ/YoY, Q2/Q1, Q3/Q2, Q4/Q3,
  QTD elapsed days, custom quarter detection, leap-year February, January/year
  transitions, arbitrary custom ranges, partial/future/invalid dates, one global
  control, aligned KPIs/brands/findings/summary exports/AI ranges, zero-post
  baselines, inclusive source dates and unchanged records.
- PASS: read-only saved-data reconciliation above.
- PASS: Executive Intelligence, analytics decisions, brand integration,
  brand-platforms, brand evidence, Key Findings, matched leading-post peers/AI
  gate, unified Analytics, analytical dashboards, analytics presentation,
  Performance Trends and Social Analyst regressions.
- PASS: monthly-report generation, archived document content, AI schemas,
  idempotent/disabled automation and monthly-only report export regressions.
- PASS: TypeScript no-emit check and production build (34 static pages).
- PASS: scoped ESLint on the changed calculations, UI, guide and new scripts.
- Full repository ESLint: FAIL, 298 errors and 265 warnings, matching the counts
  recorded before Issue 7. Unrelated existing errors were not suppressed or fixed.
  Build-integrated lint is skipped by existing configuration; lint ran separately.
- PASS: User Guide search, links, reviewed workflows and content checks.
- PASS: isolated built Next.js/Edge browser checks at 1440, 768 and 390px:
  one global control, MoM/YoY/QoQ switching, aligned KPI/summary/finding dates,
  unchanged current counts, invalid November QoQ withholding, URL/refresh
  persistence, exact Q3/Q2 dates, empty periods, no page overflow or runtime
  errors, and unchanged fixture records. Screenshots/results are retained in
  `.sites-runtime/comparison-period-browser/`. No production writes.

## Deployment

Redeploy the application. No new dependency, database migration or environment
variable is required. Existing data, engagement definitions, sample thresholds,
brand ownership, collaboration attribution, follower records and Gemini provider/
validation are preserved. No live Gemini generation was needed for this change.
