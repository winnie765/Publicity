# Compact insight cards

Reviewed 11 December 2026.

The chart findings in the supplied screenshot were rendered in a single-column list, with a padded chart container surrounding an already padded full-detail card. The legacy strategic-card rules also imposed large headings, icons and spacing.

The new shared `CompactInsightCard` and `InsightCardGrid` replace that presentation with a container-responsive grid: three columns at 1,100px of available content width, two above 600px and one at smaller widths. Card titles have a two-line preview; each explanation has a three-line preview. The full original text is retained. Cards stretch evenly within each row, while their action remains at the bottom.

Each card displays its category, title, What happened, What does this mean, and What should we do next where supplied. Confidence, sample counts or review context remain in the preview. Open details opens a native modal dialog containing the unchanged full finding, limitations, source references and existing actions. Close details and Escape return focus to the originating card. Opening details does not regenerate analysis or request AI content.

## Surfaces changed

- Executive Performance Intelligence: Key Findings and grouped findings.
- Calculated chart/trend insights, including Top Hits and Workvivo decision support.
- Shared AI strategy and follower insight cards, including on-screen monthly reports.
- Content Intelligence recommendations.
- AI Social Media Analyst recommendations.
- Follower growth and content-association findings.
- Industry Trends AI content opportunities. Original news article cards remain unchanged.

The full Word/HTML report output, dedicated source analysis, editing workflows and existing calculations are retained. No database schema, records, prompts, AI generation, evidence validation or thresholds changed. No dependencies were added.

## Files

New shared files: `app/compact-insight-card.tsx` and `app/compact-insight-card.css`.

Consumers: `app/ai-intelligence.tsx`, `app/analytics-decision-support.tsx`, `app/executive-performance-intelligence.tsx`, `app/content-intelligence.tsx`, `app/social-analyst.tsx`, `app/follower-growth-insights.tsx`, `app/follower-impact-cards.tsx`, `app/industry-trends.tsx`.

Documentation: `lib/user-guide.ts` and this report. The guide documents Open details, full evidence/download locations and returning to a preview.

Tests: new compact-card unit/browser suites; existing evidence and presentation assertions now inspect the retained full-detail content where it moved into the dialog. Numerical and source-reference assertions remain intact.

## Verification

TypeScript passed. Changed-file ESLint has no errors and four existing AI hook warnings. Full-repository ESLint still reports 298 legacy errors; these are outside this presentation change.

Passing regression suites: compact insights, Key Findings, analytics decisions, follower presentation, brand evidence, matched evidence, plain-language insights, monthly reports and User Guide. These verify unchanged numerical results, recorded zeros versus missing readings, source IDs, exclusions, metric definitions, CSV data and full report evidence. All use isolated fixtures; no production records were modified and no live AI calls were made.

Production build and browser results are recorded below after completion.

Deployment uses the normal Vercel workflow; there are no new environment variables or database migrations.
