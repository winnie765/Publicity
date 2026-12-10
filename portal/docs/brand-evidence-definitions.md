# Issue 5: traceable brand findings and actual metric definitions

Reviewed 10 December 2026. This change addresses Issue 5 only. No database
migrations, source-record updates, metric corrections or live Gemini calls were
performed. Prior Issue 1-4 changes remain intact.

## Confirmed causes

The existing brand calculations retained compatible platform/format/metric/age
groups, but their displayed findings lacked source-level evidence references,
publishing accounts, publication-month coverage and measurement-age metadata.
The focused AI pack contained the resulting averages and counts without the
explicit component definition. A separate feature-insight description also
hardcoded likes, comments, shares and saves regardless of the actual reading.

The reported Instagram Shares discrepancy was investigated rather than assumed.
All 18 saved Instagram Reel sources explicitly mark shares as recorded; nine
have positive shares and nine recorded zero. No source marks shares as missing.
Therefore the saved 8.5 and 6.8 averages genuinely include shares. Relabelling
these existing results as Likes + Comments would misrepresent their arithmetic.
The original import workbook was unavailable, so whether those shares were
collected correctly remains a source-data review task, not a verified fact.

## Read-only reproduction

The unfiltered recorded reporting window was 2025-09-03 through 2026-12-23.
These are the saved data boundaries, not a newly selected current-month period.
All figures below use Likes/Reactions + Comments + Shares, separated by platform.

| Platform / format | Publishing account | Measured posts | Recorded interactions | Exact average | Display |
| --- | --- | ---: | ---: | ---: | ---: |
| Facebook / Photo Album | Facebook GLOW | 31 | 384 | 12.3870967742 | 12.4 |
| Facebook / Photo Album | Facebook SEEN | 46 | 1,159 | 25.1956521739 | 25.2 |
| Facebook / Reel | Facebook GLOW | 49 | 637 | 13 | 13 |
| Facebook / Reel | Facebook SEEN | 70 | 1,360 | 19.4285714286 | 19.4 |
| Instagram / Reel | Instagram GLOW | 6 | 51 | 8.5 | 8.5 |
| Instagram / Reel | Instagram SEEN | 12 | 82 | 6.8333333333 | 6.8 |

Instagram GLOW comprises 43 likes, two comments and six shares. Instagram SEEN
comprises 67 likes, one comment and 14 shares. Their publication months are
November 2025, January 2026, February 2026 and December 2026. Facebook Photo Album
sources span September 2025-November 2026; the three-component Facebook Reel
sources span September 2025-October 2026, with gaps. These are multi-month
within-period brand comparisons, not single-month matched-post comparisons.

Recorded measurement age is unavailable for all three reported comparisons.
The UI explicitly says Unavailable; it does not infer age from import/update
timestamps. Existing eligibility and unknown-age policies are unchanged.
Separate four-component Facebook Reel cohorts remain separate, including the
pre-existing specifically suppressed Executive finding.

## Implementation

- A shared evidence descriptor captures the exact eligible source IDs, original
  publishing accounts, source dates/months, actual component readings, recorded
  flags, observation metadata and comparison period without altering eligibility.
- Stable comparison and per-brand evidence references change when their source
  evidence changes. Per-brand references reconcile the two-brand Executive
  finding with the corresponding brands in a wider Analytics cohort.
- Compact visible evidence summaries appear in Executive findings, focused AI
  findings and Analytics brand-format comparisons. Existing averages and sample
  sizes remain visible; the evidence is not hidden in an accordion.
- **Download source records (CSV)** exports one row per included source, exact
  component values, source ID, account, publication month, measurement metadata,
  evidence references and protected Post Library source links. Missing readings
  stay blank; recorded zero stays zero. There are no new fetch requests.
- A shared label builder derives names from the actual reading's basis, never
  from assumed Facebook or Instagram defaults. A genuine two-component Instagram
  reading says **Recorded Likes + Comments**. Shares/Saves appear only when
  included. A platform-reported total is labelled components unspecified.
- Focused AI evidence receives that same verified definition, period, age,
  evidence IDs, anonymous brand-group counts/averages and publication months.
  Raw source records, post titles, account names and original URLs are not added
  to the model request. A focused evidence version change invalidates stale packs.
- Feature-insight descriptions and eligible generic AI format facts use actual
  definitions. Gemini provider, validation, prompts, usage limits and formulas
  remain unchanged.
- The User Guide was reviewed and updated for source downloads, actual component
  definitions, unknown age, and source review when stored shares are disputed.

## Files in this change

New:

- `lib/brand-cohort-evidence.ts`
- `app/brand-cohort-evidence.tsx`
- `app/brand-cohort-evidence.css`
- `scripts/test-brand-evidence.mjs`
- `scripts/audit-brand-evidence.mjs`
- `docs/brand-evidence-definitions.md`

Updated:

- `lib/post-measurements.ts`, `lib/brand-comparison.ts`
- `lib/executive-intelligence.ts`, `lib/intelligence/evidence.ts`
- `lib/key-finding-presentation.ts`, `app/model.ts`
- `app/brand-performance-comparison.tsx`
- `app/executive-performance-intelligence.tsx`
- `app/executive-insight-focus.tsx`
- `lib/user-guide.ts`, `package.json`, `scripts/test-brand-platforms.mjs`

## Verification

- PASS: read-only before/after database audits, identical source IDs, raw metric
  flags, observation metadata, counts and averages; all evidence sums reconcile.
- PASS: new brand-evidence regressions reproduce all three reported figures,
  exact sources, accounts, period, publication months, stable references,
  known/unknown age, missing/zero/undefined shares, compatible definitions,
  identical filtered Executive/Analytics results, AI definition/privacy, CSV
  downloads and immutable source objects.
- PASS: brand-platforms, brand-integration, Executive Intelligence, Key Findings,
  matched-evidence, matched-platforms, leading-post-peers, leading-post AI gate,
  unified analytics, Social Analyst, analytical dashboards, analytics presentation
  and User Guide regression suites.
- PASS: isolated Next.js/Edge browser regression at 1440, 768 and 390px: filters,
  six Analytics views, CSV, redirects, empty periods, no runtime errors or
  horizontal overflow, unchanged fixture records. This broad navigation suite
  does not reproduce production cohort cards; those have source-reconciled
  calculation, rendered-component and download regression coverage.
- PASS: TypeScript no-emit check.
- PASS: scoped ESLint for the new evidence implementation and other edited
  evidence/presentation/guide/test modules.
- Full repository ESLint: FAIL, 298 errors and 265 warnings. This is not reported
  as a clean lint run. The five explicit-any failures in the two shared files
  `app/model.ts` and `lib/intelligence/evidence.ts` were confirmed in committed
  baseline code; their offending code was not edited here. Unrelated failures
  include existing hook-rule violations in account administration tooling.
- PASS: production build, including Next.js type validation and all 34 static pages.
  The build skips integrated lint by existing configuration; ESLint was run separately.

Read-only audit artifacts are retained locally in
`.sites-runtime/brand-evidence-before.json` and
`.sites-runtime/brand-evidence-after.json`. They include exact supporting IDs and
raw recorded flags, not credentials or post captions. Download the CSV from the
live card after deployment to verify the currently selected reporting scope.

## Deployment and limitations

Redeploy the application to expose these changes. No database migration,
environment variable or service configuration is required.

No source metric was edited to match the allegation about Instagram shares.
An authorised staff member should check the original import/source measurements
before correcting those stored values. Recorded age remains unknown unless valid
measurement metadata exists. Evidence references establish traceability to saved
data, not independent verification of an original social platform reading.
