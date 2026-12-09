# Clearer analytics and management reporting

Reviewed 9 December 2026. These changes affect presentation, not saved data or analytical definitions.

## Pages reviewed and improved

| Area | Change |
| --- | --- |
| Executive Dashboard | Management Summary, Performance at a Glance, clear interaction definitions and copy/print actions. |
| Executive Performance Intelligence | Key Findings, What Worked Well, What Needs Attention and Patterns Worth Reviewing; each finding has an observation, meaning and next step with its original figures and sources. |
| Social Media Analytics | Retains the unified page, filters, six views and CSV export. Main chart conclusions use three plain questions. Coverage and average labels explain the measured-post denominator. |
| Brand comparison | Shows every available classified brand in the existing comparison result, rather than filtering the cards to GLOW and SEEN. The existing platform-specific GLOW/SEEN trend is retained without inventing a new calculation. |
| Top Hits | Clearer interaction and post-type labels; selection patterns are distinguished from overall brand success. Scoring and eligibility are unchanged. |
| Followers | A short explanation uses the already calculated monthly total, change and percentage. Monthly totals remain totals, not values to accumulate over time. |
| AI insight cards and AI Social Media Analyst | Simpler labels for possible explanations, comparison dates, next actions and confidence. Original generated prose, evidence and limitations are preserved. |
| Reports | Plain metric labels in preview and document renderers; a numeric introduction summarises saved published-post and recorded-interaction counts even when AI is unavailable. Archived source reports are not rewritten. |
| User Guide | Updated page workflows, actions and labels, including copying/printing and visible comparison controls. |

## Before and after wording

| Before | After | Accuracy retained |
| --- | --- | --- |
| Average Engagement Per Measured Post | Average Interactions Per Post | Visible note: only posts with recorded interactions are included. |
| Month-on-Month | Compared With Last Month | Same comparison mode and exact date windows. |
| Insufficient matched evidence | Not enough data for a fair comparison | Same sample and compatibility requirements. |
| Content Formats | Which Type of Post Performed Better | Existing matched results and missing-data limitations. |
| Monthly Growth | Monthly Change (%) | Existing follower percentage, including decreases and unavailable baselines. |
| Possible Contributing Factors | Possible Explanations to Check | Still hypotheses, never established causes. |
| Frozen baseline | Saved Starting Point | Existing experiment record and follow-up criteria remain unchanged. |

## Management Summary

Four visible blocks cover Overall Performance, Main Achievements, Areas for Improvement and Recommended Next Steps. The selected dates, platform, brand, account and location remain visible. It reuses the Executive Dashboard's totals and the existing Executive Performance Intelligence findings; it does not request Gemini.

Only non-conflicting, non-Workvivo findings may support a summary achievement or action. A descriptive largest brand/platform average is not promoted into a verified achievement. When no improvement passes the existing checks, the summary explains that this does not prove poor performance. Missing interaction totals are not displayed as zero; genuinely recorded zeroes are retained.

The default executive finding calculation is shared with its existing display, avoiding a duplicate calculation. Copy Summary copies plain text. Print Summary isolates the summary for the browser print dialog, where staff can print or save a PDF. It is a current filtered briefing, not a newly archived monthly report. Staff must review the evidence before using it in board material.

The browser fixture contains six November source posts with 228 recorded interactions. The improved summary reports these actual fixture totals and uses recorded follower findings where eligible; it does not invent an improved content format or causal explanation.

## Unchanged safeguards

No database migration, record modification, authentication change, new dependency or paid service is required. Engagement, Top Hits, follower, brand, period, sample-size and measurement-compatibility calculations remain unchanged. Collaboration ownership and Workvivo metrics remain separate. Gemini prompts, provider configuration, evidence validation, caching and usage limits are unchanged. Existing AI prose and source titles are not rewritten by the label mapper.

The ordinary analytics page remains consolidated. Important calculated results and evidence remain visible. The retained previous-period benchmarks are now directly visible rather than inside a disclosure. Functional filters and record-editing controls remain available.

## Validation and limits

Repeatable presentation checks: `npm run test:analytics-presentation`.
Browser checks: `npm run test:analytics-presentation-browser` against a local production build, with synthetic storage and external AI disabled. Set `ADD_POST_TEST_BUILD` to the selected build directory. `PRESENTATION_BEFORE=1` captures the unchanged comparison build.

TypeScript (`tsc --noEmit`) and the production Next.js build passed. The build keeps its existing separate lint step; no lint rules were disabled for this change. Prisma Client generation ran; no database migration or production write was performed.

Passing suites: analytics presentation, executive intelligence, analytical dashboards, unified analytics, monthly followers, analytics decisions, analytics overview, monthly reports, report routes, account collaboration, social analyst and User Guide. The analytics overview suite ran its synthetic checks; workbook-specific checks remain skipped because no workbook path was supplied.

The presentation browser suite passed with the same fixture records before and after at 1440, 768 and 390 pixels. It checks the six November posts and 228 interactions, visible summary, no page overflow, zero runtime exceptions, print isolation, PDF output and copying (clipboard API stubbed). The existing unified-analytics browser suite also passed platform/brand/account filtering, month navigation, custom/invalid dates, Quick Filter, Reset, all six views, CSV export, legacy redirects, collaboration visibility and empty periods. Source post identifiers and metrics were compared after the runs and remained unchanged. A non-wrapping comparison-button group found during tablet testing was corrected with responsive wrapping.

Full-project ESLint reports 298 errors and 265 warnings. Within the changed application files, the one explicit-`any` error in `top-hits-panel.tsx` and fourteen warnings also occur in the tracked pre-change source. The new presentation modules and tests pass targeted lint. No existing lint issue was hidden by changing rules.

Two legacy suites remain failing: `test-growth-visibility.mjs` expects the retired Instagram Reach result; running it against the tracked baseline reproduced the same error. `test-report-management.mjs` fails in its imported old Public Site Manager setup when it attempts to create a prohibited standalone Workvivo post, before exercising report management. That path and its policy were not changed. These tests were not disabled or changed to force a pass.

No real staff comprehension study or live Gemini generation is claimed. The tests check factual presentation and UI behaviour using controlled fixtures, not production-data completeness or the quality of new model responses. A staff review using the organisation's actual reporting period is still recommended before board use.

## Before and after screenshots

The screenshots use synthetic content, not confidential organisational records.

| Page | Before (desktop) | After (desktop) | After (mobile) |
| --- | --- | --- | --- |
| Executive Dashboard | [Before](../.sites-runtime/analytics-presentation-browser/before/executive-1440.png) | [Management Summary](../.sites-runtime/analytics-presentation-browser/after/executive-1440.png) | [Mobile](../.sites-runtime/analytics-presentation-browser/after/executive-390.png) |
| Social Media Analytics | [Before](../.sites-runtime/analytics-presentation-browser/before/analytics-1440.png) | [After](../.sites-runtime/analytics-presentation-browser/after/analytics-1440.png) | [Mobile](../.sites-runtime/analytics-presentation-browser/after/analytics-390.png) |
| Followers | [Before](../.sites-runtime/analytics-presentation-browser/before/followers-1440.png) | [After](../.sites-runtime/analytics-presentation-browser/after/followers-1440.png) | [Mobile](../.sites-runtime/analytics-presentation-browser/after/followers-390.png) |
| Top Hits | [Before](../.sites-runtime/analytics-presentation-browser/before/top-hits-1440.png) | [After](../.sites-runtime/analytics-presentation-browser/after/top-hits-1440.png) | [Mobile](../.sites-runtime/analytics-presentation-browser/after/top-hits-390.png) |

[Print-tested Management Summary PDF](../.sites-runtime/analytics-presentation-browser/after/management-summary.pdf). Tablet screenshots are in the same directories with the `-768.png` suffix. These local test artifacts are not part of the public website or Vercel deployment.

## Source files

New: `lib/analytics-presentation.ts`, `app/management-summary.tsx`, `app/management-summary.css`, presentation unit/browser scripts and this report.

Updated: `app/executive-dashboard.tsx`, `app/executive-performance-intelligence.tsx` and its CSS, `app/analytical-dashboards.tsx`, `app/analytics-decision-support.tsx` and its CSS, `app/executive-brand-comparison.tsx`, `app/brand-detail-analysis.tsx`, `app/platform-performance-card.tsx`, `app/top-hits-panel.tsx`, `app/facebook-followers-panel.tsx`, `app/follower-growth-insights.tsx`, `app/ai-intelligence.tsx`, `app/social-analyst.tsx`, `app/monthly-report-generator.tsx`, `lib/report-document.ts`, `lib/user-guide.ts`, package test scripts, and presentation-label expectations in the executive, analytics-decision, monthly-report and unified-analytics tests.

Deploy the normal application build after review. No new environment variables or provisioning steps are needed. These local changes have not been deployed to Vercel.
