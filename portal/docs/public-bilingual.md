# Public website: English and Simplified Chinese

Reviewed: 15 December 2026.

### Partner-description coverage correction

The maintained dictionary now includes the existing English descriptions shown for AIC, Healthy Tec, Feiyue and Heartware Network. Chinese mode displays the corresponding Chinese descriptions; English mode retains the original copy. Names, logos, links and record IDs are unchanged. Approved Chinese descriptions saved in Public Site Manager take priority over these defaults. The regression suite renders all four partner cards and verifies those properties and immutable source data. New or edited custom descriptions still use staff-reviewed Chinese fields or English fallback.

### Value-name coverage correction

The saved eight-value titles shown in the public site were absent from the initial dictionary. The section heading translated, but those names consequently used English fallback. The dictionary now covers Cultivate Sincerity, Integrity, Faith, Steadfastness Within, Practise Loving-Kindness, Compassion, Joy and Equanimity as **诚、正、信、实、慈、悲、喜、舍**. Existing approved Chinese overrides still take priority; no saved names or social post titles are rewritten. Regression fixtures now use these actual English names, rather than only synthetic values with supplied Chinese text.

Terminology references: [Tzu Chi Singapore's English values](https://yc.tzuchi.org.sg/assets/Reports/FY2024_Tzu-Chi-Foundation-Singapore_Annual-Report.pdf#page=9) and [Tzu Chi's Chinese statement](https://www.tzuchi.org.hk/zh-hant/about_tzu_chi/about_tzu_chi/) identify the corresponding values. The Chinese display uses Simplified Chinese characters.

## What changed

The public website uses maintained interface dictionaries and reviewed bilingual content stored with the existing records. No translation service, i18n subscription, AI title translation, automatic title splitting or separate language-specific post records were introduced.

The public header offers **English | 中文**. English is the first-visit default. The selector writes a preference cookie and preserves `lang=en` or `lang=zh-CN` in public navigation. Server rendering reads the same preference; page language, description and Open Graph locale follow the selected language. The existing blue theme and public navigation remain. No staff-login link was added.

Public homepage, values, brand/programme information, showcases, story listings/details, activities, partners, image-viewer controls, buttons, empty states and public error interfaces use the shared language system. Shared components remain English inside the private workspace unless rendered in an explicit public preview.

## Social post titles

Existing JSON post payloads now support optional `title_en` and `title_zh`. The original `title` remains intact for historical records and existing internal workflows. The shared five-step Add/Edit form includes **English Post Title** and **Chinese Post Title (中文标题)** and shows both in Review and Save. A new post needs at least one supplied title. Editing either language preserves the other and the historical canonical title.

Public title fallback is identical everywhere:

| Selected language | Order |
| --- | --- |
| English | Saved English → saved Chinese → unchanged original title |
| 中文 | Saved Chinese → saved English → unchanged original title |

No script detection or guessed language assignment is performed for legacy titles. Social title elements use `translate="no"`; known manually supplied title languages receive the appropriate `lang` attribute. Visitors never see missing-title warnings. Post Library shows **Both Titles Available**, **English Title Missing**, **Chinese Title Missing**, or **Both Titles Missing**, beside each post, with existing Edit actions. The title-status dropdown has been removed.

Imports accept explicit English/Chinese title columns. Blank language columns in metric imports preserve existing wording. Explicit nonblank changes still follow reliable identity matching, import review and duplicate checks. Clear a saved title through Edit Post when deliberate removal is needed.

## Staff-managed public information

Public Site Manager retains its existing records and Save Draft/Publish workflow. **Simplified Chinese Public Content** fields store Chinese text in `translations.zhCN.fields`, with an explicit `approved` review flag. Editing Chinese wording clears that flag. Unapproved wording is available only in private previews and is omitted from public data responses.

Post publishing text uses the same structure in `public_translations`. Linked public copies take social titles from their source post; their translation editor cannot override those titles. Standalone stories can have their own reviewed Chinese titles and body. Brand names remain unchanged unless staff explicitly supply and approve the correct Chinese display name. Each configured value retains its own text, translation, order and existing display settings; no replacement values or icons are seeded.

**Preview Language** in Public Site Manager selects English or Chinese. Previewing does not publish content or change the private workspace language. Chinese focus areas are entered one per line, in the same order as the English list.

Maintained default interface/content phrases have Chinese dictionary entries. Arbitrary historical descriptions, stories, programme information and official names are **not automatically translated**: missing or unreviewed Chinese wording falls back to the original English. Staff must populate and approve that copy gradually. Dates, locations, registration instructions, official organisation terminology and Chinese programme names require organisational review before publishing.

## Duplicate validation and storage

All title aliases (`title`, `title_en`, `title_zh`) participate in normalized duplicate checks within the same brand and platform. Case and repeated/edge whitespace are ignored. Cross-field matching prevents bypassing the restriction by moving the same wording into another language field. Different brands or different platforms remain independent. Existing URL identity checks and explicit collaboration relationships are unchanged; editing excludes the record's own ID.

New aliases that conflict with another record are blocked. Unchanged historical conflicting aliases remain editable without merging/deleting records. Application checks cover Add, Edit and imports. Database trigger replacements cover PostgreSQL/Supabase and SQLite concurrency protection using the existing records table. PostgreSQL uses sorted advisory locks; no new unique constraint is added.

No table, post, metric, publication date, media file or historical title was rewritten. Optional bilingual properties use the existing JSON storage path. SQL changes replace validation functions/triggers rather than moving application data.

## Deployment and audit

1. Back up the existing database and retain the current Vercel deployment for rollback.
2. Run `scripts/audit-bilingual-titles.sql` read-only against the approved database. It lists title/brand/platform conflicts and IDs without changing records. Review conflicts; do not merge or delete records automatically. The optional `scripts/audit-bilingual-titles.mjs` produces an ID/count-only local report using existing configured storage credentials.
3. Apply the migration for the actual configured storage path, after its existing migrations. Supabase SQL: `supabase/migrations/20261215000000_bilingual_public_content.sql`. Prisma/PostgreSQL carries the identical SQL in `prisma/migrations/20261215000000_bilingual_public_content/migration.sql`. Apply through **one** deployment mechanism for the shared database. SQLite uses journal migration `drizzle/0009_bilingual_post_title_guard.sql`.
4. Deploy the application to Vercel using the existing build/environment settings. No new environment secrets or external service are required.
5. Verify public English/Chinese switching and approved CMS previews in staging. Add/edit isolated test posts, verify alias and URL duplicates, then check published visibility, source links and saved framing. Do not use real engagement records for destructive tests.
6. Populate missing manually selected titles and reviewed Chinese public copy through the existing forms. Historical posts can remain live with fallback titles during rollout.

**Live verification limitation:** the local environment did not provide a configured Supabase URL for the read-only audit. No production database read/write, conflict inventory, PostgreSQL migration execution or concurrent live PostgreSQL submission test was completed. The PostgreSQL migration was checked for parity and non-destructive structure; actual SQLite triggers were exercised in isolation. Do not describe production conflicts or migration execution as verified.

Rollback: restore the previous Vercel deployment and, if database-guard rollback is required, reapply the previous `portal_guard_post_title` definition from `supabase/migrations/20261204010000_post_title_guard.sql` using the approved migration process. Keep the new optional JSON properties and historical records; do not drop data. The additional helper can remain unused. SQLite rollback should restore the previous title guard definitions through a new reviewed migration. Existing original titles keep the earlier application readable.

## Verification

Tests use isolated memory/SQLite stores and a production-build Edge browser harness with fixture Supabase responses. They do not write production records.

| Check | Result |
| --- | --- |
| TypeScript `tsc --noEmit` | Passed |
| New bilingual dictionary/content/title/SQLite regression suite | Passed |
| Import metrics regression | Passed |
| Duplicate title/URL policy regression | Passed |
| Public ranking regression | Passed |
| Image-position regression | Passed |
| User Guide search, links, content and workflow tests | Passed |
| New-file ESLint | Passed |
| Full repository ESLint | Existing baseline: 298 errors, 265 warnings; not a clean repository lint pass |
| Production build | Passed |
| Edge public/private bilingual browser test | Passed; desktop 1440px, tablet 768px, mobile 390px |

The browser test verifies default language, switching, refresh/navigation persistence, document metadata, manual/historical title fallbacks, eight configured values, approved brand wording, original links/crops, public/private separation, Facebook and Instagram creation, editing only one title, status indicators and bilingual private preview. Runtime errors are rejected. Rankings/source IDs remain unchanged by switching languages. Fixture test posts remain one record per publication.

Run with the repository Node/npm setup:

```text
node scripts/test-public-bilingual.mjs
node scripts/test-public-bilingual-browser.mjs
node scripts/test-import-metrics.mjs
node scripts/test-post-duplicate-policy.mjs
node scripts/test-public-ranking.mjs
node scripts/test-image-position.mjs
npm run test:user-guide
npx tsc --noEmit
npm run lint
node scripts/build-target.mjs
```

Browser fixtures/screenshots: `.sites-runtime/public-bilingual-browser/` contains `results.json`, `english-home.png`, `chinese-home-1440.png`, `chinese-home-768.png`, `chinese-home-390.png` and `private-title-status.png`. These are local verification artifacts, not published public data.

## Files changed

- Language/content helpers: `lib/public-language.ts`, `lib/public-translations.ts`, `lib/localize-public-data.ts`, `lib/post-titles.ts`.
- Public language controls: `app/public-language.tsx`, `app/public-language.css`, `app/public-link.tsx`, `middleware.ts`, `app/layout.tsx`, `app/public-page.tsx`.
- Public display: `app/public-portal.tsx`, `app/public-components.tsx`, `app/public-landing.tsx`, `app/public-values.tsx`, `app/programme-showcase.tsx`, `app/public-social-links.tsx`, `app/public-content-showcases.tsx`, `app/public-post-details.tsx`, `app/community-highlights-carousel.tsx`, `app/hero-slideshow.tsx`, `app/original-post-link.tsx`, `app/adaptive-public-image.tsx`, `app/public-image-preview.tsx`, `app/public-gallery.tsx`, `app/public-story-media.tsx`.
- Private entry/review: `app/social-post-form.tsx`, `app/record-manager.tsx`, `app/public-publishing-fields.tsx`, `app/bilingual-content-fields.tsx`, `app/cms-content-editor.tsx`, `app/cms-section-cards.tsx`, `app/public-site-manager.tsx`, `app/site-preview.tsx`.
- Storage and validation: `lib/content-media.ts`, `lib/cms-fields.ts`, `lib/public-site-config.ts`, `lib/workspace-service.ts`, `lib/post-duplicate-policy.ts`, `lib/import-metrics.ts`, `app/import.ts`.
- Migrations/audit: both PostgreSQL migration copies above, the SQLite migration and `drizzle/meta/_journal.json`, `scripts/audit-bilingual-titles.sql`, `scripts/audit-bilingual-titles.mjs`.
- Tests/documentation: `scripts/test-public-bilingual.mjs`, `scripts/test-public-bilingual-browser.mjs`, `lib/user-guide.ts`, this report.

Analytics formulas, AI generation/validation, authentication, job credentials, collaboration attribution, Workvivo metrics, showcase selection and image framing algorithms remain unchanged. Language selection is an immutable presentation projection over the existing public dataset.
