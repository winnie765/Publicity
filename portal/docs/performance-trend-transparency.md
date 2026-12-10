# Issue 6: monthly trend transparency

Reviewed 10 December 2026. Issue 6 only. No database migrations, record writes,
outlier removal, metric caps, engagement formula changes or AI requests.

## Root causes

The Executive monthly brand chart calculated measured-post averages correctly,
but disabled the shared chart's values table and did not expose published or
measured counts. Its month labels carried no calendar coverage information.
Analytics had separate monthly totals and count tables, but the average trend
did not identify no-post versus unmeasured months or high-contribution posts.
The posting-frequency association excluded selected partial boundary months but
could accept an ongoing month when the selected end date was its future month
end. A small post count alone cannot determine whether a month is complete.

## Read-only production verification

GLOW Facebook, October 2026:

| Reading | Verified value |
| --- | ---: |
| Published / measured posts | 20 / 20 |
| Total recorded interactions | 1,571 |
| Average per measured post | 78.55 (display 78.6) |
| Highest recorded post | 1,168 |
| Share of monthly recorded interactions | 74.347549% (display 74.3%) |
| Other measured posts | 19 |
| Other-post total | 403 |
| Supplementary average excluding the highest post | 21.210526 (display 21.2) |

The source ID is `56e09354-e5b3-4a5e-835f-028468f7b6cf`. Its saved publication
date is **16 October 2026**, not the reported 27 October. No date was changed.
The reported approximately 74.4% is 74.3% at one decimal using the saved totals.
October contains both three- and four-component recorded-action definitions;
the unchanged average describes that recorded mix, not a matched comparison.

December has six saved posts in the unfiltered tested data: three GLOW Facebook
and three SEEN Instagram. Two Instagram records are future-dated relative to
10 December. They remain in the selected recorded dataset and are flagged for
publication-date review. Selecting through 31 December or the recorded maximum
date does not make that ongoing month complete.

Local private audit artifacts:
`.sites-runtime/performance-trends-audit.json` and
`.sites-runtime/performance-trends-after.json`. Before/after source IDs, dates,
accounts, brands, metric flags and values reconcile unchanged; all monthly source
counts and totals reconcile. Scripts use a read-only storage adapter that rejects
writes. No credentials or captions are written to these audit files.

## Presentation changes

- Shared monthly summaries identify month, brand, platform, original publishing
  account, published count, measured count and average interactions.
- **No published posts** is separate from **Posts saved; interactions not
  recorded**. Partial measurement coverage shows the number of missing readings;
  recorded zero remains a measured zero.
- Singapore calendar dates determine **Full Month**, **Month to Date**, or
  **Partial Month**. Current and future months cannot become Full Month merely
  because a filter includes their last day. Asterisked chart months are partial.
- Full Month describes the date window only, not independently verified
  completeness of the account's post inventory. No inference is made from six
  posts or another arbitrary volume threshold.
- Relevant trend point tooltips include monthly counts, averages, accounts,
  metric definitions and calendar coverage. A visible table provides keyboard
  and touch access to the same essential context.
- A descriptive high-contribution flag requires at least **three measured posts**
  and one post contributing **at least 50%** of the month's positive recorded
  interaction total. This is not a statistical significance test, matched-peer
  score or a claim about why the content succeeded. Boundary and tied cases are
  tested; zero-total months do not divide by zero.
- Notes retain the post in the main result, provide its share and source link,
  and label any excluding-post average **Supplementary** with its remaining
  measured count. No value is capped or removed.
- The existing posting-frequency association now also checks that a calendar
  month has ended in Singapore before including it as a full month. Its formula,
  minimum sample requirements, metric-basis separation and other safeguards are
  unchanged. Descriptive monthly values still include all selected records.
- Account/brand ownership, publication identity deduplication and existing
  collaboration attribution are reused. Workvivo is not included.
- The User Guide's Executive and Analytics entries document these meanings and
  actions. The reviewed date remains the actual review date, 10 December 2026.

## Files

New:

- `lib/performance-trends.ts`
- `app/monthly-performance-summary.tsx`
- `app/monthly-performance-summary.css`
- `scripts/test-performance-trends.mjs`
- `scripts/audit-performance-trends.mjs`
- `docs/performance-trend-transparency.md`

Updated:

- `app/executive-brand-comparison.tsx`
- `app/analytical-dashboards.tsx`
- `app/charts.tsx` (optional point description and month display label only)
- `lib/analytical-dashboards.ts` (exclude ongoing full-window months from the
  full-month frequency association)
- `lib/user-guide.ts`
- `package.json` (`test:performance-trends`, `audit:performance-trends`)

## Verification

- PASS: live read-only source reconciliation and October/December reproduction.
- PASS: new regression suite covers exact October figures, all six official
  brand/platform combinations, source deduplication, missing and zero readings,
  empty months, partial boundaries, month-to-date, future dates, Singapore
  midnight rollover, normal months, threshold and tie cases, shared
  Executive/Analytics averages, ongoing-month association exclusion, rendered
  summaries/tooltips, source links and unchanged records.
- PASS: brand-platforms, brand-evidence, analytical dashboards, Executive
  Intelligence and unified Analytics regression suites.
- PASS: follower presentation and analytics presentation regressions.
- Additional legacy dashboard-presentation script cannot start: its hand-written
  test compiler omits `comparison-policy.mjs` (missing module before assertions).
  It also expects an external workbook argument. This script was not changed or
  counted as passing; current shared-compiler Executive/trend suites pass.
- PASS: User Guide search, links, reviewed content and workflows.
- PASS: TypeScript no-emit check.
- PASS: scoped ESLint for new modules, edited Executive/Analytics modules, shared
  analytical calculations, guide and new scripts.
- Existing shared `app/charts.tsx` ESLint failures: four explicit-any errors,
  confirmed in the committed baseline. These pre-existing type declarations
  were not changed. Lint is not reported as universally clean.
- PASS: production build, Next.js type validation and 34 generated static pages.
  Its existing configuration skips integrated lint; ESLint was run separately.
- PASS: isolated built Next.js/Edge browser regression at 1440, 768 and 390px;
  platform/brand/account/month/custom filters, reset, six Analytics views, exports,
  redirects and empty periods; no runtime errors or page overflow; fixture
  records unchanged. The broad navigation fixtures do not reproduce the live
  October concentration; that case has read-only source reconciliation and
  focused calculation/rendered-component/tooltip regression coverage.
  Browser screenshots are retained in `.sites-runtime/unified-analytics-browser/`.

## Deployment and limitations

Redeploy to publish the changes. No database migration, new dependency, service
or environment variable is required. Future-dated records and the discrepancy
in the high-interaction post's reported date need staff source verification;
they were not automatically corrected. Recorded measurement definitions may
differ within descriptive monthly averages; those summaries do not assert a
fair matched performance comparison. No independent post inventory was supplied.
