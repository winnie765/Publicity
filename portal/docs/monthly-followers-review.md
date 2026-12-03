# Monthly follower totals review — 3 December 2026

## Audit
Existing followers are total audience snapshots, not increments. The website did not accumulate monthly totals. The detailed monthly engine already required consecutive calendar months; the overview instead compared previous recorded observations across gaps. The main detail graph showed changes, and entry used arbitrary dates. Report comparison baselines could span missing months. Audience-growth analysis missed the first filtered month's baseline outside its filter.

Read-only inventory: 30 records across six accounts; 12 observations not at month end; one account/month with multiple historical observations; none with multiple manual observations. No production values were changed. Existing historical dates cannot be retroactively certified as month-end observations.

## Changes
- Entry uses Platform Account, Reporting Month and Total Followers at Month End, with the requested explanation. Save Monthly Total reuses an existing manual month-end record and stable ID. Only completed months are available. Historical corrections retain account/date/month and metadata.
- Historical observations remain stored. New month-end observations supplement them. Monthly display chooses one latest verified observation; mid-month dates are labelled accurately.
- Monthly change = current total minus previous calendar month total. Percentage = change / previous total * 100. Missing previous month leaves both unavailable; zero previous total leaves percentage unavailable. Negative changes remain negative.
- Monthly Total Followers chart displays actual totals with chronological labels, exact values and missing-month gaps. Mobile retains internal chart scrolling and exact-values disclosure. The monthly table shows totals, gained/lost and percentage.
- Overview calendar comparisons now match detailed monthly comparisons. Platform/brand filters isolate accounts. Brand monthly sums require every component account in that month and are labelled as account followers, not unique people.
- Executive Dashboard/report latest-known as-of totals remain separate, explicitly labelled and never summed across months. Report comparison baselines no longer cross missing months; audience-growth uses valid previous-month evidence outside the first visible month.
- Account options use Configuration plus historical accounts. Legacy defaults only seed an entirely empty registry/history; brands no longer manufacture extra accounts. Facebook Page Likes remain distinct. Import blank-cell handling is unchanged.

## Tests
Passed TypeScript, production build, new isolated SQLite monthly-followers suite, existing follower-presentation, monthly-report, social-post-workflow, record-management and User Guide suites. npm is unavailable; commands were invoked with the bundled Node binary.

New tests cover sample totals and percentages, correction cascades, stable IDs, duplicate prevention, decreases, gaps, zero baseline, invalid/future months, leap years, account isolation, brand coverage and historical-date preservation.

Production-browser fixtures passed at desktop 1440, tablet 768 and mobile 390 pixels: entry, existing February value preload, correction to 1120, same ID/record count, reopening, persistence after reload, no runtime exceptions or page overflow. Browser writes used an isolated fake storage service. Desktop/mobile charts and mobile entry were visually reviewed. Tablet captures are also provided.

Full lint remains failing: 295 errors and 250 warnings, versus previous baseline 299/250. Focused follower files have zero errors and three existing modal-effect warnings. No rules disabled. Real-workbook follower-import testing requires a workbook argument and was not run; existing import/record regressions passed.

## Screenshots
- [Before desktop](../.sites-runtime/follower-monthly-audit/browser/before-detail-1440.png)
- [After desktop](../.sites-runtime/follower-monthly-audit/browser/after-detail-1440.png)
- [After tablet](../.sites-runtime/follower-monthly-audit/browser/after-detail-768.png)
- [After mobile](../.sites-runtime/follower-monthly-audit/browser/after-detail-390.png)
- [Before entry](../.sites-runtime/follower-monthly-audit/browser/before-entry-390.png)
- [After entry](../.sites-runtime/follower-monthly-audit/browser/after-entry-390.png)

## Files
app/facebook-followers-panel.tsx; app/follower-accounts.ts; app/follower-comparison.ts; app/facebook-follower-analytics.ts; app/charts.tsx; app/follower-overview.css; app/model.ts; lib/follower-months.ts; lib/data-service.ts; lib/monthly-report.ts; lib/analytical-dashboards.ts; lib/user-guide.ts; scripts/test-follower-presentation.mjs; scripts/test-monthly-followers.mjs; scripts/test-monthly-followers-browser.mjs; this report.

No database migrations, new dependencies, environment changes, production writes or post-engagement calculation changes. Deploy through the existing Vercel source workflow. Live production deployment and write testing were not performed.
