# Issue 2: verifiable matched-comparison cards

Reviewed 10 December 2026. No other issue was worked on.

## What changed

Matched findings in both Key Findings and More Results now show a compact,
always-visible evidence summary: reporting period, recorded components and their
actual totals, matching-group reference, publishing accounts and months, eligible
sample sizes, measurement age and verified exclusion counts/reasons. Account/month
lists are grouped to keep the cards short. No technical table or accordion is
added, and styling uses the existing blue design tokens.

Download comparison records (CSV) exports one row per selected source record,
with its ID, source link, target/peer role, used/not-used status, primary exclusion
reason, account, publication/matching month, component readings, recorded age,
last update timestamp and exact group sizes. The browser uses the current site's
origin for source-record links. Missing values remain blank; recorded zeros stay
zero. The export uses existing CSV escaping and does not write to the database.

## Verified live Picture case

A read-only audit inspected all 342 selected source records and accounted for
every Picture target exactly once:

| Picture records | Count | Verified explanation |
| --- | ---: | --- |
| Used Facebook targets | 6 | Eligible groups, compared with 15 distinct peers |
| Other Facebook targets | 10 | Both target and peer groups have fewer than 3 posts |
| Other Facebook targets | 5 | Fewer than 3 Picture posts; peer groups have at least 3 |
| Instagram targets | 3 | Assessed separately from Facebook |
| **Total** | **24** | **6 used + 18 not used in this Facebook comparison** |

The six used Picture posts recorded 9 likes/reactions, 1 comment and 10 shares:
20 interactions. The existing matching-group reference, scaled to six target
posts, is 78.5. The ratio remains 20 / 78.5 = 0.25477707006369427, displayed as
0.3x by the existing rounding. Saves are unrecorded, not assumed zero.

Actual groups: Facebook SEEN / September 2025 (3 Picture, 9 peers), and Facebook
GLOW / April 2026 (3 Picture, 6 peers). None of the 21 used records has a verifiable
measurement age. The card states this explicitly; a metric update timestamp is
not substituted for an observation date. Unknown-age grouping is the original
behaviour and was not changed.

The audit used all recorded dates. Cards and CSV files use the actual selected
reporting period. Posts outside that selection are not labelled as missing data.
Each exclusion has one primary recorded reason so counts cannot be inflated by
counting the same post under several reasons.

The local `.sites-runtime/matched-evidence-audit.json` contains the full trace.
The exact original cohorts and both Picture and Photo Album ratios were checked
against the Issue 1 before-change snapshot and remain unchanged. These local
artifacts are not public and were not sent to Gemini.

## Implementation boundaries

The existing stratum key is shared by the calculation and its explanation to
prevent drift. Eligibility, minimum samples, interaction definitions, measurement
age grouping, thresholds and ratio formulas are unchanged. Explanatory reference
values are not used to replace the calculated finding. No historical records,
schema, account relationships, AI validation, prompts, caching rules or model
settings were modified. Executive AI packs still contain their original selected
facts, without these source-record diagnostics. No model calls were made.

## Files for Issue 2

- `lib/matched-comparison-evidence.ts` (shared key, diagnostics and export rows)
- `app/matched-comparison-evidence.tsx` (summary and CSV action)
- `lib/analytical-dashboards.ts` (reuse the identical shared key)
- `lib/executive-intelligence.ts` (attach calculated evidence)
- `lib/key-finding-presentation.ts` (label eligible samples)
- `app/executive-performance-intelligence.tsx` and `.css`
- `lib/user-guide.ts` (reviewed workflows and CSV action)
- `scripts/test-matched-evidence.mjs`
- `scripts/test-matched-platforms.mjs` (retain exact ID checks with added metadata)
- `scripts/audit-matched-platforms.mjs` (read-only evidence trace)
- `package.json` (`test:matched-evidence`)
- This report.

## Tests and limits

Passed: TypeScript, scoped ESLint, new matched-evidence tests, matched-platform
tests, analytical dashboards, executive intelligence, key findings, social
analyst and User Guide checks. Read-only live checks confirm 24 = 6 + 18,
exclusions 10 + 5 + 3, 15 distinct peers, source-row uniqueness and unchanged
original source cohorts/ratios.

Fixtures also cover missing versus zero readings, absent component definitions,
known and unknown ages, exact accounts/months/bases, CSV generation and download,
source links, no double-counting, visible evidence without tables/accordions,
legacy findings without invented details, unchanged source objects and AI facts.

No production build or full browser session was run for Issue 2. Rendered React
tests cover the cards; desktop/mobile live verification remains after deployment.
No migration is required. Deploy the application changes to Vercel.
