# Issue 3: leading posts and matched peers

Reviewed 10 December 2026. Only Issue 3 is addressed.

## Confirmed root cause

Executive Intelligence took the first post in each existing Top Hits ranking and
divided its interactions by the selected platform's overall average. It checked
only that the platform had at least four measured posts and the ratio met its
review threshold. That average included the target post and was not its matched
peer baseline. The code did not use the Individual Post Analysis assessor.

Consequently, a genuinely highest recorded post could be presented as outperforming
comparable posts even when no eligible matched peer existed. The raw ranking was
valid; the relative comparison was not.

## Read-only live reproduction and corrected results

| Platform | Recorded leader | Ranking | Old platform-average multiplier | Individual and corrected Executive comparison |
| --- | ---: | --- | --- | --- |
| Facebook | 1,168 | First of 316 measured posts | 1,168 / 24.11075949 = 48.4x | Zero peers; no multiplier |
| Instagram | 23 | First of 26 measured posts | 23 / 6.96153846 = 3.3x | Five peers, average 8.6; 23 / 8.6 = 2.67441860x (2.7x) |

The Facebook source is Facebook GLOW / Reel / 16 October 2026. Instagram is
Instagram SEEN / Reel / 14 January 2026. The original post IDs, dates, accounts,
formats, totals, ranking populations and exact peer ID sets were verified unchanged.
No database writes were performed. Private source IDs and traces are retained
locally in `.sites-runtime/leading-post-before.json` and `leading-post-after.json`.
The audit's platform averages remain diagnostic evidence of the old bug, not
new application comparison baselines.

## Changes

- Executive leading-post comparisons use the same `postAssessor` as Individual
  Post Analysis. Platform, publishing account, format, publication month, recorded
  interaction definition and measurement-age grouping remain the existing rules.
- At least three other measured peers and a positive peer average are required
  for a relative multiplier. The target is excluded.
- Reporting filters select the ranked posts; peer assessment uses the full recorded
  publication month, exactly as Individual Post Analysis does. This scope is stated
  beside the finding, including when reporting dates cover only part of a month.
- A descriptive highest-recorded-post finding remains available without eligible
  peers. It keeps the actual total, first-place position, population and ties, and
  displays "Not enough similar posts for a fair comparison" when appropriate.
- A recorded zero peer average remains zero and is explained as non-divisible;
  it is not converted into missing data or an infinite multiplier.
- Individual assessment now reports actual counts of one or two available peers
  instead of masking those counts as zero. The minimum-three rule and withheld
  averages/multipliers are unchanged.
- The original 1.5x strong-performance threshold remains. A highest recorded rank
  alone is never labelled stronger matched performance.
- Unknown measurement-age groups retain the existing policy and a visible
  limitation; they are not described as verified equal-age observations.
- Executive AI facts explicitly separate ranking and matched eligibility. Old
  platform-average leading facts are neutralised, and corrected leading facts use
  a new evidence version. Other evidence versions remain unchanged.
- An unmatched leading-post interpretation request returns calculated evidence
  before reading an AI cache or calling Gemini. Valid matched comparisons retain
  their existing interpretation path. Authentication and revision checks run first.

No post records, engagement definitions, Top Hits ranking/score methodology,
collaboration attribution, Workvivo metrics, public publishing or database schema
were changed. No migrations or environment changes are required.

## Files for Issue 3

- `lib/executive-intelligence.ts`
- `lib/post-content-intelligence.ts`
- `lib/key-finding-presentation.ts`
- `lib/analytics-presentation.ts`
- `app/api/social-analyst/route.ts`
- `lib/user-guide.ts` (reviewed dashboard, analytics, Top Hits and AI workflows)
- `scripts/audit-matched-platforms.mjs` (read-only leading-post verification)
- `scripts/test-leading-post-peers.mjs`
- `scripts/test-leading-post-ai-gate.mjs`
- `package.json` (`test:leading-post-peers`)
- This report.

## Validation

Passed: both new regression suites, executive intelligence, key findings, matched
platform separation, matched evidence, analytical dashboards, social analyst,
User Guide, TypeScript and scoped ESLint. Live read-only before/after comparisons
confirm the values above and unchanged original format/topic cohorts.

Fixtures reproduce the exact old 48.4x and 3.3x examples, compare individual and
Executive peer counts/averages, cover zero through four peers, all matching-key
dimensions, target exclusion, full-month references, zero peer baselines, tied
leaders, immutable records, and rejection of legacy unmatched display/AI evidence.
Mocked route boundaries verify authentication and revision guards, zero model/cache
calls for unmatched leaders, and the retained eligible-provider path. No live
Gemini calls or production database write tests were performed.

Production build: passed, including framework compilation, type validation and
static-page generation. Scoped ESLint was run separately because the existing
build configuration skips its bundled lint step. Browser/live-deployment
verification is not claimed. Deploy the application changes to Vercel.
