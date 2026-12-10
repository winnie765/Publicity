# Issue 4: platform-specific brand comparisons

Reviewed 10 December 2026. Only Issue 4 is addressed.

## Root cause

The Executive brand cards displayed `brandComparison(...).brands`, an aggregate
activity summary across Facebook and Instagram. The backend already had separate
platform and format cohorts, but the main cards did not use them. The platform
groups and monthly chart were also restricted to GLOW and SEEN. This obscured
format differences and omitted Longevity Courtyard from that comparison view.

The combined totals were arithmetically correct, but their averages described
different platform/format/measurement mixes and did not establish overall brand
outperformance. An unused dashboard summary also called the pooled-average
leader a performance leader; that wording has been removed.

## Read-only live verification

All 342 source records were read before and after implementation. The reported
pooled figures were reproduced exactly: GLOW 163 measured posts / 3,869 recorded
interactions / 23.7362 average; SEEN 173 / 3,865 / 22.3410. These are not rendered
as comparative brand-performance cards now.

| Platform | Brand | Published / measured posts | Total recorded interactions | Average per measured post |
| --- | --- | ---: | ---: | ---: |
| Facebook | GLOW | 151 / 151 | 3,784 | 25.0596 |
| Facebook | SEEN | 159 / 159 | 3,769 | 23.7044 |
| Facebook | Longevity Courtyard | 6 / 6 | 66 | 11.0000 |
| Instagram | GLOW | 12 / 12 | 85 | 7.0833 |
| Instagram | SEEN | 14 / 14 | 96 | 6.8571 |

Longevity Courtyard has no recorded Instagram posts in this selection, so no
empty Instagram category is shown. UI figures retain existing one-decimal rounding.

The Facebook Reel cohort measured as **likes + comments + shares**, with the
existing unknown-age group, remains visible:

- GLOW: **13.0 average, 49 measured posts**.
- SEEN: **19.4286 average, 70 measured posts**.
- Longevity Courtyard: **11.5 average, 4 measured posts**.

These cohorts use identical platform, format, recorded-action basis and age-group
rules, with at least three measured posts per brand. Unknown age is explicitly
labelled and does not establish verified equal-age collection. Other format/basis
cohorts remain separate. No source values or existing eligible GLOW/SEEN cohorts
were changed, including existing Executive Intelligence exceptions.

Local `.sites-runtime/brand-platform-before.json` and `brand-platform-after.json`
contain the exact filters, source IDs, ownership, measurement definitions and
figures. Identical Executive/Analytics filters selected identical source IDs.
Before/after source traces, totals, counts, averages and existing format cohorts
were asserted equal. These audits perform no writes.

## Display and calculation changes

- One shared **Brand Performance Comparison** component appears in Executive
  Dashboard and Social Media Analytics / Brand & Platform Comparison.
- Facebook and Instagram each show observed brands with four clear figures:
  Published posts, Measured posts, Total recorded interactions and Average
  interactions per measured post. The measured denominator is beside the average.
- Summary figures remain descriptive recorded activity. Their recorded-action
  definitions and mixed-definition limitations are visible. They do not pick a
  winner from pooled averages or imply that unlike readings are equivalent.
- **Comparable Content Formats** directly displays eligible cohorts, their exact
  action components, measurement-age group, brands, averages and measured counts.
  No accordion is required. A conclusion uses the eligible cohort with the
  largest measured coverage, rather than the most dramatic difference, and is
  explicitly limited to that cohort.
- All observed brands, including future configured brands, use the same minimum
  sample, basis and age rules. Empty brands/platforms are omitted. Single-brand
  filters do not compare with brands hidden by the filter.
- The existing monthly graph remains a single platform-selected graph and now
  includes every measured brand on that platform. Missing months remain missing.
- Original publishing ownership is retained; collaboration links do not copy
  engagement into another brand. Repeated IDs are counted once, and the existing
  published-post identity deduplication remains in effect. Identical titles with
  independent IDs/URLs remain separate records.
- Explore Brand Details and Open Executive Brand Comparison preserve platform,
  brand, account, location and dates. Existing detail tables and applicable
  previous-period information remain available. The format table's existing
  measurement-age dimension now has its correct header and readable values.
- The platform overview's raw-average badge is labelled **Highest Recorded Brand
  Average**, with a recorded-mix limitation, rather than implying a fair winner.

Original summary formulas and compatibility safeguards are retained. The legacy
aggregate activity result remains for existing consumers, but the shared
comparison display never uses it to rank performance. AI prompts, evidence
validation, thresholds, post metrics, collaborations, Workvivo and database
structures were not modified. No Gemini calls or migrations were made.

## Files for Issue 4

- `lib/brand-comparison.ts`
- `app/brand-performance-comparison.tsx` (shared display)
- `app/executive-brand-comparison.tsx`
- `app/brand-detail-analysis.tsx`
- `app/brand-comparison.css`
- `app/analytical-dashboards.tsx`
- `app/platform-comparison.tsx`
- `app/dashboard-intelligence.ts` (remove pooled-brand winner wording only)
- `lib/user-guide.ts` (reviewed actions, locations and workflows)
- `scripts/test-brand-platforms.mjs`
- `scripts/test-brand-integration.mjs` (updated retired UI labels; numerical checks retained)
- `scripts/audit-brand-platforms.mjs` (read-only)
- `package.json` (test:brand-platforms, audit:brand-platforms)
- This report.

## Tests

Passed: new platform-brand regression suite; existing brand integration,
executive intelligence, analytics presentation, analytical dashboards, unified
analytics, matched-platform, matched-evidence, leading-post, social-analyst and
User Guide tests; TypeScript; scoped ESLint; live read-only parity assertions.

Fixtures cover all and individual platform/brand/account/location/date filters,
all three existing brands and a future brand, mixed-format reversals, precise
measured denominators, same shared output on both pages, empty selections,
duplicate projections and published identities, original collaboration ownership,
independent matching titles, null versus zero, incompatible definitions/ages,
minimum samples, filter-preserving links and responsive CSS syntax.

Production build: passed, including framework compilation, type validation and
static-page generation. Scoped ESLint was run separately under the existing
build configuration.

The existing unified-analytics browser regression also passed against the new
production build using isolated fixture storage: desktop/tablet/mobile widths
1440, 768 and 390; platform/brand/account filters; month controls; valid/invalid
custom dates; Quick Filter and Reset; all six views including Brand & Platform
Comparison; CSV export; legacy redirects; empty periods; no page overflow or
runtime errors; and unchanged fixture records. Artifacts are in
`.sites-runtime/unified-analytics-browser/`, including `results.json` and PNG
screenshots. Fixtures do not establish visual quality for every live content
combination. Physical-device and live-deployment verification are not claimed.
No production write tests or live AI tests were performed.
