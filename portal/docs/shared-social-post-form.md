# Shared Add and Edit Social Media Post forms

Reviewed 7 December 2026. Implemented and verified locally with isolated records. Not deployed; no production records, uploaded files, credentials or database schema were changed.

## Findings and changes

Previously, Add used `SocialPostForm` while Edit used the generic record manager. Add exposed images but omitted featured-media selection, video/Reel controls, Public Publishing and its conditional public text. Its submit handler also replaced every selected public visibility value with `false`.

Facebook and Instagram Add/Edit now use the same five-step component:

1. Platform.
2. Account.
3. Post Details: Post Information, plus optional Media Upload, Collaboration, Workvivo and Public Publishing sections.
4. Engagement Statistics, with Metric Update History when editing a saved record.
5. Review and Save, including the public destination summary and draft/private explanation.

Features brought into Add include Featured Media (Image / Gallery or Video / Reel), video upload and optional poster/gallery, Public Publishing, Public Summary, conditional Story Category/Public Article, Programme Page eligibility and the existing Post Source selector. Image/gallery uploads, exact account collaboration and independently recorded Workvivo measurements remain shared. Original Post URL appears once and loads the legacy URL fallback when necessary.

New posts remain Not Public by default. Explicit public selections now survive the submit handler and the existing server save pipeline. Drafts remain excluded by the existing public data gate. Publishing still uses the existing confirmation, eligibility and public-source approval rules. Public Summary/Article are approved public wording; hidden historical captions and notes remain unchanged during editing.

The retained public choices are Automatic Showcases, Not Public, Stories and Programme Page. Homepage Feature is removed because its manual-priority promise does not control automatic ranking. Historical homepage flags remain stored and untouched unless staff deliberately change destinations. Viewing an old homepage-only setting presents Automatic Showcases without altering the saved record.

Automatic Showcases means eligibility, not guaranteed placement. Existing Featured Posts ranking (all-time top six), Monthly Top Posts ranking (previous completed month, frozen display-month list), recorded likes/reactions + comments formula, missing-metric rules and overlap policy are unchanged. Additional public destinations reuse the existing flags; they do not create a separate publishing system or restore a retired homepage section.

## Saving and preservation

- Edit uses the existing record ID and retains hidden metadata, public choices, media, collaboration and Workvivo values unless changed.
- The shared editor sends the opening record's timestamp to the existing stale-write check. A background refresh cannot substitute a newer timestamp for an older form.
- Metric changes retain the existing Confirm Update prompt and server-side history. Public published content retains Save & Publish confirmation. Cancelled confirmations keep the form open without a failure message.
- A local submission guard prevents repeated submits while confirmation/save is pending. Uploading blocks step navigation and saving. Server errors take precedence over the form's generic fallback.
- Selecting the same platform preserves the account and measurements. Changing platforms clears incompatible platform readings and explicit account participants instead of transferring metrics.
- `/api/records` remains responsible for validation, persistence and `invalidatePublishedPublicData()`. Existing Public Site Manager approval overrides and visitor refresh timing remain in force.
- Historical native Workvivo records and non-post record editors retain their existing generic editor. No new native Workvivo creation workflow was added.
- No legacy caption, reported engagement total, features, campaign, tagging, notes, generated-follower or incentive inputs were restored.

## Verification

| Check | Result |
| --- | --- |
| Shared form regression | Pass: both platforms, five-step field parity, actual submit handler, explicit public/private persistence, draft gates, Stories/Programme, retained metadata/IDs, stale writes, platform selection and duplicate-submit guard. |
| Simplified Add and social workflow regressions | Pass: removed controls remain absent, zero versus missing metrics, saved metric history, imports, optional omissions and historical dates. |
| Public destination regression | Pass: four current choices, conditional fields, private reset, retained text and historical flags. |
| Account collaboration regression | Pass: 18 combination scenarios plus shared visibility, original ownership and account-reference protections. |
| Duplicate post regression | Pass: brand/platform title policy, URL aliases, self-edits, preserved historical conflicts and SQLite constraints. |
| Workvivo linked metrics regression | Pass: independent readings, history, unlink/relink, native history, stakeholder logs, API protection and shared controls. The old fixture initially failed because it reused one Facebook title for different records; fixture titles now include their IDs. Assertions and production duplicate rules were not weakened. |
| Public ranking and monthly top-six regressions | Pass: ranking, frozen lists, visibility, missing/zero readings, Singapore month boundaries and CMS compatibility. |
| Direct image upload and media preview regressions | Pass using mocked storage and isolated records; no live Storage uploads. |
| User Guide | Pass: reviewed workflows, search, current routes and retired terminology. |
| Browser | Pass on the production build at 1440px and 390px: Add/Edit, public/private saves, Stories/Programme, image/video upload controls, Workvivo, collaborating accounts, preserved historical fields, no duplicated posts, no page overflow or JavaScript runtime exceptions. |
| TypeScript | Pass: standalone `tsc --noEmit` and production build type validation. |
| Production build | Pass: Next.js 15.5.28, 34 static pages generated. |
| ESLint | Six shared component/utility/guide files pass with zero errors or warnings. Including the existing generic `record-manager.tsx` reports seven pre-existing explicit-any errors and two existing effect-dependency warnings. Those unrelated issues were not suppressed or changed. |

The local shell has no npm executable on PATH. Tests were executed with the bundled Node binary and the exact scripts referenced by the npm commands, including `scripts/test-user-guide.mjs`. The new entry points are `test:shared-post-form` and `test:shared-post-form-browser`; the earlier simple Add browser command delegates to the shared workflow suite.

Browser storage, image/video transfer responses and preview bytes are fixtures. The real UI controls, form state, authenticated record API, validation and saving execute, but these tests do not demonstrate connectivity to live Supabase Storage or Vercel. No actual Facebook/Instagram publication or Workvivo publishing is performed.

## Screenshots

- [Before: Add details, desktop](../.sites-runtime/shared-post-form-browser/before-add-details-1440.png).
- [Before: Add details, mobile](../.sites-runtime/shared-post-form-browser/before-add-details-390.png).
- [Before: generic Edit form](../.sites-runtime/shared-post-form-browser/before-edit-generic.png).
- [After: Add Public Publishing, desktop](../.sites-runtime/shared-post-form-browser/after-public-publishing-1440.png).
- [After: Add Public Publishing, mobile](../.sites-runtime/shared-post-form-browser/after-public-publishing-390.png).
- [After: shared Edit details, desktop](../.sites-runtime/shared-post-form-browser/after-edit-details-1440.png).
- [After: shared Edit details, mobile](../.sites-runtime/shared-post-form-browser/after-edit-details-390.png).
- [After: review summary, desktop](../.sites-runtime/shared-post-form-browser/after-review-1440.png).
- [After: review summary, mobile](../.sites-runtime/shared-post-form-browser/after-review-390.png).

Screenshots use explicitly labelled synthetic programme records, not organisation records. They are local review artifacts under the ignored runtime directory.

## Files changed for this task

- `app/social-post-form.tsx`
- `app/record-manager.tsx`
- `app/post-media-fields.tsx` (new shared media control)
- `app/post-content-fields.tsx`
- `app/public-publishing-fields.tsx`
- `lib/public-destinations.ts`
- `lib/user-guide.ts`
- `package.json`
- `scripts/test-shared-post-form.mjs`
- `scripts/test-shared-post-form-browser.mjs`
- `scripts/test-simple-add-post.mjs`
- `scripts/test-simple-add-post-browser.mjs`
- `scripts/test-social-post-workflow.mjs`
- `scripts/test-public-destinations.mjs`
- `scripts/test-workvivo-linked-metrics.mjs` (fixture title correction only)
- This report.

`app/record-definitions.ts`, database models, public selection algorithms, analytics formulas, authentication and stored records were reviewed/reused without feature changes. No dependency installation or migration is required. Deploy the updated code through the normal Vercel process, then verify a safe test record in the intended environment before approving real public content.
