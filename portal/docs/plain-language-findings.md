# Plain-language findings across the private workspace

Reviewed 11 December 2026. Presentation, wording and AI writing instructions only.
No database changes, source-record writes, new dependencies or live Gemini calls.

## Review and changes by area

| Area reviewed | Presentation improvements | Preserved |
| --- | --- | --- |
| Executive Dashboard / Management Summary | Briefing uses the same plain finding/action adapter; metric-specific meanings explain totals, per-post averages, views and net follower changes without repeating the observation | Filtered figures, period modes and source links |
| Executive Performance Intelligence | Result-specific format/brand titles; visible three-question explanations; averages shown early; repeated metric strips removed from secondary cards; shorter follower actions; natural card heights | Qualified ratios, exact counts, confidence/limitations, source downloads and AI links |
| Focused Executive AI finding | Same concise calculated presentation and source evidence as the dashboard; original metrics remain available | Server recalculation, privacy, revision checks and AI evidence |
| Social Media Analytics / Performance Comparisons | Plain previous-period labels, percentage wording for already-qualified ratios, consistent chart interpretation headings and simpler supporting table labels | Metric definitions, eligibility, source account ownership, coverage, zero/missing handling and date calculations |
| Brand comparisons | Format titles identify the highest recorded average, including tied brands; concise context separates posting volume from per-post response | Platform separation, actual components, measured counts, evidence IDs and unknown-age warnings |
| Top Hits | Plain selection context and source-review action; familiar interaction labels | Top-ten caps, scoring, ranking, original links and selection limitations |
| Followers | Three-part growth explanations; net totals are distinguished from new followers; posting/follower association cards emphasise measured months and retain the coefficient as a supporting statistic | Monthly totals, net changes, percentages, gaps and account separation; no new correlation thresholds |
| Workvivo audience / stakeholder insights | Recorded results and practical data-entry/review actions; audience totals remain clearly distinct from manually logged actions | Independent Workvivo measurements, recovery/history, stakeholder records and Facebook/Instagram isolation |
| Content Intelligence / individual post analysis | Clear measurement labels, qualified percentages instead of main multipliers, explicit platform/account/date context; removed the causal-sounding “Why It Performed This Way” heading | Classification thresholds, exact peer selection, missing figures, verified metadata and hypotheses |
| AI Insights | Consistent questions, simpler calculated prose and next steps, compact shared AI cards | Supplied evidence, confidence, privacy rules, validation and source examples |
| Industry Trends | Questions distinguish source news, its relevance and the next content test; source headlines/captions are preserved | Publishers, original titles, Chinese text, dates, RSS/manual access rules and refresh/storage |
| Reports, Word output and copied summaries | Same three questions; simpler supporting prose and ratio labels; shorter follower definitions | Saved report objects, source figures, ten sections, original-post URLs, evidence and automation |

Important results stay visible. No new accordion, Help Centre or replacement
analytics system was introduced. The existing blue theme is reused.

## Examples

These are display/regression examples, not new claims about current live results.

| Before | After |
| --- | --- |
| Photo Album performance | Photo Album posts received more interactions |
| 1.1x relative performance | Around 10% more |
| 0.3x relative performance | Around 70% fewer |
| Insufficient eligible matched peers | Not enough similar posts for a fair comparison |
| Peer average | Average for similar posts |
| Why It Performed This Way | What does this mean? |
| What drove performance? | What do the records show? |
| Current Performance vs Benchmark | Changes Compared with the Previous Period |
| Average Engagement | Average Interactions |

The formatter uses the actual qualified ratio, not the already-rounded visible
multiplier. It preserves recorded zero, withholds unknown/invalid ratios and
does not establish comparison eligibility. A ratio of zero can mean 100% fewer
only when the existing calculation supplied that valid ratio.

## Evidence and accuracy

- Shared wording substitutions apply to selected prose fields, not source post
  titles, article headlines, captions, stored values or evidence IDs. Structured
  JSON evidence is left exact. Dates, numbers, URLs and Chinese text are tested.
- All original findings and actions remain unchanged in analytical objects.
  Display adapters simplify what staff read; they do not create new winners,
  thresholds, engagement components or reasons for a result.
- Post cards and their detail tables use the shared nullable interaction reading.
  An unmeasured post no longer displays a fallback zero; a recorded zero still
  displays zero. This is a rendering correction, not a new metric calculation.
- Conflicting follower findings stay neutral and have no invented next step.
- A card without a supported action does not get an invented recommendation.
  Duplicate text in the shared explanation component is shown once.
- Brand cards place their verified averages under What happened? instead of
  repeating the title. Full record references and downloads remain available.
- The weighted similar-post reference total was removed from the main card's
  prose. The comparison CSV now also contains that exact total and the recorded
  target total, alongside its existing row-level data. Components, accounts,
  period, sample/exclusion counts and measurement-age limits remain visible.
- Pearson coefficients were not recalculated or reclassified. Their cards now
  show how many measured months were compared, with the exact coefficient as
  supporting information. They do not claim that Top Hits caused follower growth.
- The seven earlier analytics corrections remain active: platform separation,
  traceable comparisons, matched leading-post peers, fair brand grouping,
  actual component labels, transparent monthly trends, and consistent dates.

## Gemini instructions and caching

The shared analysis instructions now request short professional English, specific
titles, distinct observation/meaning/action fields and one supported next step.
If the cause is unknown, the model must say so rather than manufacture a useful
explanation. Existing instructions that pressured the model to provide a mechanism
or strategic consequence were softened accordingly.

Privacy rules still take priority: a scope that forbids numbers or private names
in model prose continues to do so. The application displays exact calculated
figures, dates and account names separately. JSON fields, evidence-reference
requirements and the response validators were not changed.

Analysis cache keys include `plain-insights-v1` so a newly requested analysis can
use the revised style. Cache reservation, TTLs, deduplication and usage limits
remain unchanged. Writing/Content Studio cache keys and prompts are unchanged.
No model, paid service, automatic publishing or extra generation action was added.
Archived responses and reports are not rewritten in storage; permitted display
terms and report headings can be clearer when an old report is opened.

## Main files

New shared presentation:

- `lib/insight-language.ts`
- `app/finding-explanation.tsx`
- `app/finding-explanation.css`

Updated adapters/UI:

- `lib/analytics-presentation.ts`, `lib/key-finding-presentation.ts`
- `app/display-labels.ts`, `app/ai-intelligence.tsx`, `app/ai-insight-cards.css`
- `app/executive-performance-intelligence.tsx`, `app/executive-insight-focus.tsx`
- `app/analytical-dashboards.tsx`, `app/analytics-decision-support.tsx`
- `app/brand-performance-comparison.tsx`, `app/top-hits-panel.tsx`
- `app/post-content-intelligence.tsx`, `app/post-performance-cards.tsx`, `app/analytics-ui.tsx`
- `app/content-intelligence.tsx`, `app/social-analyst.tsx`
- `app/follower-growth-insights.tsx`, `app/follower-impact-cards.tsx`
- `app/workvivo-audience-insights.tsx`, `app/workvivo-interaction-intelligence.tsx`
- `app/industry-trends.tsx`, `app/matched-comparison-evidence.tsx`
- `lib/report-document.ts`

Instructions/documentation/checks:

- `lib/gemini-request.ts`, `lib/intelligence/provider.ts` (writing instructions only)
- `lib/user-guide.ts` (reviewed relevant pages, actual labels and workflows)
- `scripts/test-insight-language.mjs`, `scripts/test-insight-language-browser.mjs`
- `package.json`
- Updated wording assertions in the Key Findings, matched-evidence, Executive
  Intelligence, analytics decisions, content-intelligence and monthly-report
  suites. Numerical and eligibility assertions were retained.

No analytics formula, schema, authentication or source-record module was changed.

## Verification

- PASS: new plain-language tests for exact figures/dates/URLs/Chinese text,
  structured evidence, qualified ratio labels, null/zero/conflicting evidence,
  missing actions, duplicate explanations, visible three-part cards, all six
  account fixtures, report evidence and immutable analytical/source objects.
- PASS: mocked Gemini request includes the plain instructions and revised cache
  version; unsupported quantities, causes, references and participant information
  remain rejected. No external model request was made.
- PASS: Key Findings, matched evidence, brand evidence, comparison periods,
  Performance Trends, Executive Intelligence, analytics decisions, analytical
  dashboards, unified Analytics, brand-platforms, Top Hits, follower presentation,
  linked Workvivo metrics and Social Analyst regressions.
- PASS: monthly-report calculations, source isolation, missing coverage, Word/
  Unicode output, structured insight cards, AI fallback and idempotent/disabled
  automation checks.
- PASS: 29 Content Studio factual cases and mocked cache/service checks; no live
  model calls, with writing safeguards preserved.
- PASS: User Guide search, links, reviewed page structure and instructions.
- PASS: final TypeScript checks and production build, including 34 static pages.
  Existing build configuration skips integrated lint; ESLint ran separately.
- PASS: final Next.js/Edge browser checks at 1440, 768 and 390px: visible
  three-part findings, source downloads, no nested tables/accordions in key
  cards, readable Analytics explanations, no runtime errors or page overflow,
  and unchanged isolated fixture records. Screenshots/results are retained in
  `.sites-runtime/insight-language-browser/`.
- PASS: scoped ESLint for the new helpers/components and the changed presentation
  adapters. Existing warnings in some older shared components remain.
- Repository-wide ESLint: FAIL, 298 errors and 265 warnings, matching the previous
  recorded totals. An existing explicit-any error remains in `top-hits-panel.tsx`;
  unrelated lint failures were not suppressed or repaired to claim a clean run.

Legacy suites not counted as passing:

- `test-content-intelligence.mjs`: its updated private-post labels and prior
  business assertions pass, then its unrelated public detail assertion expects
  retired Reach content. That public assertion was retained and the failure
  reported, rather than restoring Reach or disabling the assertion.
- `test-industry-trends.mjs`: duplicate fixture titles hit the existing same-brand/
  same-platform uniqueness rule before the affected UI checks.
- `test-industry-ageing.mjs`: a legacy account fixture omits password confirmation
  and fails the existing secure provisioning check. Authentication was not changed.

## Limits and deployment

Redeploy the application. No migration, environment variable or dependency change
is needed. Screenshots use clearly isolated test records, not live organisational
performance. No pre-task baseline screenshots or staff usability study were
available; browser/render checks do not establish how every staff member will
interpret the wording.

No live Gemini writing-quality test was run. Existing free-text/archived narratives
are not aggressively paraphrased or truncated, because doing so could lose facts
or qualifications. New requested analysis uses the revised instructions. Full
source evidence and material limitations remain available for review.
