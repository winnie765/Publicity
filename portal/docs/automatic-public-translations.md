# Automatic public website translations

Reviewed: 15 December 2026. This extends and supersedes the partner-only workflow in `public-bilingual.md`.

## Staff workflow

1. Open the existing Public Site Manager editor for a brand, partner, value, story, event or section introduction.
2. Under **Public Content Translation**, choose **Original Content Language**: English or 中文. Enter the original wording in the existing main fields.
3. The other language is generated after typing pauses. Review it directly in the translated fields; correct it when needed. Official brand/partner/programme names are not generated. Optional approved names can be entered manually.
4. Select the review checkbox after checking the wording and any dates, places or instructions. **Save Draft** keeps pending work private; **Publish Changes** uses the existing publishing permissions and public-cache invalidation.
5. Changing a source field refreshes its generated translation. A manually edited translation loses its automatic-generation marker and is preserved, including after source edits. **Regenerate Translation** asks for confirmation before replacing existing translated wording.

The same workflow works from Chinese into English. Original-language fields remain the canonical source; translations are separate properties of the same record. Existing historical records default to English source without being rewritten. Public stakeholders represented by partner cards use this workflow; private Configuration names and workspace navigation remain English.

Values have their own language and translation metadata within the existing homepage record. Programme descriptions and focus-area arrays retain their order. Section introductions, homepage copy, standalone story titles/articles, events and page introductions share the same service. Linked Facebook/Instagram stories translate their public summary/article only; their titles always come from the original social record.

Partners now uses a logo-only editor. Its historical text and translations remain stored but are not displayed, edited or regenerated. See [Partner logo carousel](partner-logo-carousel.md).

## Social media titles are the exception

The shared Add Post form requires **English Post Title** and **Chinese Post Title (中文标题)** for new Facebook/Instagram entries. Staff write both. The post-library save endpoint checks new manual entries too. Editing historical records remains backward compatible, so missing titles can be filled gradually. Historical imports remain supported through their existing import workflow.

Automatic translation rejects social `title`, `title_en` and `title_zh` fields. The CMS save preparation treats linked stories as `post` content and excludes their title. Legacy social image descriptions can contain copied titles, so those are also kept out of automatic requests. General standalone story and value titles are supported. Nothing generates a second social post or changes its source URL, metrics or collaboration relationships.

## Storage and publication

The existing record JSON now supports:

```text
translations.sourceLanguage: en | zh-CN (legacy default: en)
translations.zhCN: approved, fields, generated, retryFields
translations.en: approved, fields, generated, retryFields (optional)
```

`generated` tracks the source/target text for each automatically generated field. This lets source edits refresh automatic wording while protecting manual corrections. Public responses omit generation history and unapproved text. Failed/stale fields marked `retryFields` do not appear as current translated content publicly; visitors see the original wording as fallback. Private previews can show reviewed working drafts without publishing them.

Server-side save preparation handles supported CMS creation/update paths as well as the editor's live draft generation. It preserves unrelated fields and saves translation metadata with the existing record. Generation failures keep the original content and add retry warnings rather than deleting records or inventing placeholders. Large updates have bounded generation work per save; any remainder is explicitly marked for retry.

## Service and security

- Authenticated same-origin `POST /api/site-manager/translate` reuses Public Site Manager permissions and active-account/session checks. It accepts only allowlisted public text fields and supported source languages. Official-name fields and social title fields are excluded.
- Only the selected public text fields are submitted to the existing Gemini service. No post metrics, source IDs, images, URLs or complete database records are submitted as context. URLs present inside authored article text remain part of that supplied text and must be reviewed by staff.
- Existing privacy screening, provider endpoint restrictions, grounded-output checks, free-model fallback and error handling are reused. These deterministic checks do not prove semantic translation accuracy; staff review remains important.
- Results are cached for thirty days by source text, direction, model and policy. Visitor language switching reads saved public data and never triggers translation calls.
- Application translation usage has a separate `budget:translation:` counter and optional **PUBLIC_TRANSLATION_DAILY_LIMIT** (default 20). Existing **AI_DAILY_LIMIT** and analytics budget keys remain unchanged. Cached/dictionary results do not reserve a new model request. Google project-level rate/token quotas are still shared when the same project/key is used.

## Deployment

1. Keep the current deployment/database backup for rollback. No business records are rewritten by this change.
2. For `DATABASE_PROVIDER=supabase`, apply `supabase/migrations/20261215010000_public_translation_budget.sql` through the approved SQL migration workflow. It adds a server-only translation-cache RPC and separates its budget counter in the existing cache function. Existing role grants and analytics-counter behavior are retained; no table or RLS policy is relaxed. If this RPC is absent, translation fails closed instead of spending the old analytics allowance.
3. Prisma uses its existing `ai_cache` table and application-side namespace change. Its matching migration is deliberately a no-op (`SELECT 1`); Supabase RPC SQL is not applied to a Prisma-only schema. The D1 runtime uses the same separate budget-key convention without a schema migration.
4. Retain the existing Gemini environment settings. Optionally configure `PUBLIC_TRANSLATION_DAILY_LIMIT` in Vercel; no new translation provider, subscription or secret is introduced.
5. Deploy the application. Test both source directions in staging, review generated text, save a draft, approve it and publish it. Verify both public language modes and the original-image viewer.

No production migrations, content backfill, live Gemini request or Vercel deployment were performed during implementation. Tests use isolated storage and fixture provider responses. Live translation quality, production database function execution and deployed credentials require staging/administrator verification.

Rollback: restore the preceding application deployment. Disable translation with a zero allowance if needed, retaining saved record metadata/cache history. If reverting the Supabase function change, remove/revoke the new `portal_translation_cache_action` entry point before restoring the prior cache function; do not leave the new translation runtime using a pooled analytics counter. Do not delete translations or business records.

## Verification and files

Relevant checks: `test-public-automatic-translation.mjs`, `test-partner-logos.mjs`, `test-public-bilingual.mjs`, User Guide checks, public ranking and image-position regressions. The production browser suite supports `TEST_PUBLIC_TRANSLATION=1` to exercise English/Chinese brand creation, new values, publication and responsive layouts with fixture-only provider/database access.

Primary files: `lib/public-content-translation.ts`, `lib/public-translation-plan.ts`, `lib/prepare-public-translations.ts`, `lib/public-translations.ts`, `lib/localize-public-data.ts`, `lib/public-page-copy.ts`, `lib/workspace-service.ts`; the shared `app/bilingual-content-fields.tsx`; CMS editor/hero/value/publishing controls; `app/api/site-manager/route.ts` and `/translate/route.ts`; AI runtime adapters; manual-post title validation; migrations, fixtures, tests and `lib/user-guide.ts`.

Analytics formulas, Workvivo separation, authentication/permissions, showcase rankings and image-framing algorithms are unchanged.

### Completed verification

- TypeScript (`tsc --noEmit`) and the final production build passed.
- Scoped ESLint for the new translation modules, shared controls, endpoint and regression tests passed. Full repository lint remains blocked by existing issues: **296 errors and 265 warnings** (two fewer errors than the prior baseline, after aliasing a server-side storage utility that was incorrectly interpreted as a React hook).
- Automatic/bilingual/partner translation suites, duplicate policy, import metrics, public ranking, image-position and User Guide regressions passed with isolated data.
- The final production-browser run passed at desktop, tablet and mobile widths. It exercised partner bulk drafts and publication, English-source and Chinese-source brand pages, a new value, correcting/approving a translation and then editing its source without losing the correction, manual Facebook/Instagram title entry, language persistence and unchanged showcase/image data.
- Browser artifacts are in `.sites-runtime/public-bilingual-browser/`: `results.json`, public language screenshots, the public language and generic content editor screenshots. Model and database responses are fixtures; this is not a live Gemini translation-quality or production migration verification.

Additional changed integration files: `.env.example`; `app/cms-content-editor.tsx`, `app/cms-hero-editor.tsx`, `app/cms-section-cards.tsx`, `app/public-publishing-fields.tsx`, `app/public-site-manager.tsx`, `app/social-post-form.tsx`; `lib/ai-runtime.ts`, `lib/ai-runtime-d1.ts`, `lib/ai-runtime-supabase.ts`, `lib/record-operations.ts`, `lib/site-manager-service.ts`, `lib/workspace-service.ts`; partner bulk compatibility helpers; and the existing browser fixture/preload scripts. No application dependency was added.
