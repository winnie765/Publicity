# Issue 1: matched-comparison platform attribution

Reviewed 10 December 2026. Only Issue 1 is addressed.

## Confirmed root cause

`contentPatterns` already matched within platform, account, calendar month,
recorded interaction basis and measurement age, requiring at least three target
and three comparison posts per stratum. It then summed all qualifying platform
strata into a single ratio for each format/topic. Executive Intelligence labelled
that result from the selected filter (`Facebook / Instagram` for All Platforms),
rather than from its contributing records. The display adapter additionally
described this combined label as "compared separately" without evidence.

For the two reported findings, Instagram contributed **no eligible stratum**.
Their ratios were Facebook-only and numerically correct; their platform labels
were incorrect. Pooling could also obscure separate platform results when both
platforms qualified.

## Read-only source verification

The configured live database was read twice, before and after the code change.
342 source posts were selected with no date/account/brand filter. No write APIs,
migrations, model calls or record modifications were performed.

| Finding | Before | Corrected Facebook | Target / comparison |
| --- | --- | --- | --- |
| Photo Album | 1.1304239188068534 | 1.1304239188068534 | 45 / 59 |
| Picture | 0.25477707006369427 | 0.25477707006369427 | 6 / 15 |

These retain their existing one-decimal displays, 1.1x and 0.3x.
Instagram has three recorded Picture posts, but zero eligible target/comparison
posts for this matched calculation; it has no Photo Album posts. Missing
comparisons are not zero performance.

Photo Album uses nine Facebook account/month strata: SEEN September 2025 and
January, February, March, May and June 2026; GLOW April, July and August 2026.
Picture uses SEEN September 2025 and GLOW April 2026. All use the recorded
likes + comments + shares basis. Their observation-age key is unknown (`null`),
as in the original calculation; no observation dates were invented or changed.

Local audit artifacts in `portal/.sites-runtime/matched-platform-before.json`
and `matched-platform-after.json` contain every exact target/comparison record
ID, account, date, format, recorded interaction value, basis and age key, grouped
by stratum. Equality checks confirmed identical source cohorts and readings.
The corrected function's source IDs also match that independently traced cohort.
These artifacts are local and are not published to the public website or Gemini.

## Implementation

- Return independent format/topic rows per platform, including source IDs.
- Derive executive finding labels and drilldown/AI filter context from the row's
  actual contributing platform. All Platforms never pools matched ratios.
- Label Content Performance charts/tables with the platform and retain null
  ratios for insufficient evidence.
- Display "Not enough comparable Instagram posts" (or Facebook) where that
  platform lacks an eligible format/topic comparison. Account-specific filters
  do not request an unrelated platform.
- Withhold an old combined-platform matched finding in the presentation adapter
  rather than describing it as separately calculated.
- Partition the related general AI matched-content evidence by platform. Update
  evidence versions so cached interpretations of the previous packs are not reused.
- Preserve all matching rules, thresholds, interaction definitions, recording-age
  grouping, source posts, collaboration attribution and other analytics.

## Files

- `lib/analytical-dashboards.ts`
- `lib/executive-intelligence.ts`
- `lib/key-finding-presentation.ts`
- `lib/intelligence/evidence.ts`
- `app/analytical-dashboards.tsx`
- `app/executive-performance-intelligence.tsx`
- `lib/user-guide.ts` (reviewed relevant dashboard, analytics and AI workflows)
- `scripts/test-matched-platforms.mjs`
- `scripts/test-key-findings.mjs`
- `scripts/audit-matched-platforms.mjs` (read-only; supports AUDIT_START, AUDIT_END,
  AUDIT_OUTPUT and the existing configured database)
- `package.json` (test:matched-platforms and audit:matched-platforms)
- This report.

## Validation

Passed: TypeScript; new matched-platform regressions; analytical dashboards;
executive intelligence; key-finding presentation; social analyst; User Guide;
live before/after source-cohort equality checks.

New fixtures reproduce 45/59 at 1.1x and 6/15 at 0.3x, Instagram 0/0, independently
eligible platforms with opposite ratios, scoped AI facts and resolvable finding
links, minimum samples, account/month/basis/age separation, topic format matching,
empty data and unchanged source objects. No Gemini calls were made.

Targeted ESLint passes for the changed application, calculation, presentation,
guide and test files except `lib/intelligence/evidence.ts`, which retains two
pre-existing `no-explicit-any` errors on its unchanged visibility-metric line.
Those casts were not modified as part of this issue.

Two older additional suites could not complete: `test-executive-context.mjs`
inserts duplicate same-brand/platform/title fixtures and is rejected before its
analytics assertions; `test-intelligence.mjs` fails resolving its generated
`.sites-runtime/post-identity.mjs` dependency. Neither is reported as passing.
The new suite covers platform-specific executive evidence and finding links
without these harness dependencies.

No production build or browser session was run for this issue. Rendered-component
tests exercise the notices, source links and existing analytics views. Deployment
and a final live-browser check remain necessary. No database migration is needed.
