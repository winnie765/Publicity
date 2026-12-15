# Partner logo carousel

Reviewed: 15 December 2026.

The public Partners section displays logos only. The maintained language dictionary supplies **Partners / 合作伙伴**. Logos are not translated or clickable; historical names are used only as accessible image descriptions. Public responses no longer include partner descriptions, website URLs or translation blocks.

## Management workflow

Open **Public Site Manager → Our Partners → Add Partner Logo**. The form contains only:

- **Partner Logo**: upload or replace a PNG, JPG/JPEG or WebP image, up to 10 MB.
- **Category**: Government, Schools or Others.

Use **Save Draft**, then **Preview Carousel**. **Publish Changes** publishes the current logo; **Publish Saved Changes** confirms and publishes saved logo changes together. Saved drafts and order changes are not visible publicly before publishing. Category edits update the existing ID and append the logo to its new category.

The list is grouped by category and shows logo preview, category, display order and status. **Move Up / Move Down** changes the order within a category and saves a draft. Categories always remain **Government → Schools → Others**; empty categories are skipped. Stable record ID breaks ties in historical orders.

**Delete** asks for confirmation and moves a saved partner record into the existing Trash recovery workflow. Draft-only deletion discards that draft. Uploaded files remain in Media Library. Recovery retains historical fields and restores privately. No other public content or social posts are deleted.

## Storage and compatibility

No new table or migration is required. Existing `public_partner` JSON records gain `category`, `sortOrder` and `logoAlt` metadata. Existing IDs, uploaded image references, names, descriptions, URLs, translations and other stored properties survive logo edits. Missing historical categories resolve to **Others** without an unsolicited database rewrite. Staff can assign the correct category later; no organisation is automatically classified.

The existing authenticated signed-upload pipeline stores files in its configured Supabase bucket, under `partners/`, and registers media metadata. It validates size, extension/MIME, image bytes and dimensions. It preserves original files and transparency. SVG is deliberately unsupported by the current upload pipeline. Logos do not enter the social-photo crop/positioning editor.

Reordering saves complete category drafts with optimistic checks against both published and draft timestamps. Batch publishing validates all requested drafts before applying changes together. Publishing or deleting invalidates the existing public-data cache. Staff content updates require no redeployment once the feature is deployed.

## Public display

- Proportional, vertically centred images with `object-fit: contain`; no crop, stretch or square card backgrounds.
- A single measured sequence repeats in the same order for seamless right-to-left movement at 24 pixels per second.
- Hover and keyboard focus pause movement. Touch/wheel interaction temporarily pauses it and permits native horizontal scrolling.
- Reduced-motion preferences disable automatic movement and the duplicate sequence. Logos that fit the available width are centred without looping.
- Fixed image slots prevent image-loading layout shifts. Failed logos are omitted without visible names or status text. Offscreen/background animation pauses.

## Files

New shared logic: `lib/partner-logos.ts`, `lib/partner-logo-actions.ts`.

New UI: `app/partner-carousel.tsx`, `app/partner-carousel.css`, `app/partner-logo-manager.tsx`, `app/partner-logo-manager.css`.

Integration: `app/public-landing.tsx`, `app/public-components.tsx`, `app/public-portal.tsx`, `app/public-site.css`, `app/public-colours.css`, `app/public-site-manager.tsx`, `app/cms-content-editor.tsx`, `app/api/site-manager/route.ts`, `app/api/site-manager/translate/route.ts`, `lib/workspace-service.ts`, `lib/site-manager-service.ts`, `lib/record-operations.ts`, `lib/localize-public-data.ts`, `lib/public-language.ts`, `lib/public-translation-plan.ts`, `lib/prepare-public-translations.ts` and `lib/user-guide.ts`.

Retired files: `app/partner-logo.tsx`, `lib/partner-translation.ts`, `lib/partner-translation-drafts.ts` and `scripts/test-partner-translation.mjs`. `PartnerCard` was removed from the shared public components. General translations for brands, values and other public content remain intact.

Checks/documentation: `scripts/test-partner-logos.mjs`, `scripts/test-partner-logos-browser.mjs`, `scripts/test-public-bilingual.mjs`, `scripts/test-public-bilingual-browser.mjs`, `scripts/test-public-automatic-translation.mjs`, `scripts/test-public-cms-sync.mjs`, `package.json`, `docs/public-bilingual.md`, `docs/automatic-public-translations.md` and this report. The existing bilingual browser suite now uses `TEST_PUBLIC_TRANSLATION=1` for its general content-translation coverage.

## Verification

`scripts/test-partner-logos.mjs` covers validation, all categories, deterministic order, draft preview isolation, category changes, independent image replacement, stable IDs, stale-change rejection, atomic batch publication, historical metadata preservation, Trash/recovery (including legacy records without logos), logo-only public output, no partner translation calls and unchanged social records.

`scripts/test-partner-logos-browser.mjs` uses an isolated production build, fake database/provider responses and mocked signed upload responses. It checks desktop/tablet/mobile layout, motion, hover/focus pause, touch scrolling, reduced motion, language switching, logo-only inputs, uploading, drafts, publishing, category edits, reordering and deletion. Screenshots/results are stored in `.sites-runtime/partner-logos-browser/`.

Live production data, production storage permissions and deployment are not modified by these tests. Existing partner categories and the visual quality of actual uploaded logos still require staff review after deployment.

Results:

| Check | Result |
| --- | --- |
| TypeScript (`tsc --noEmit`) | Passed |
| Production build (Prisma generate + Next.js build) | Passed |
| Partner logo lifecycle regression | Passed |
| Production browser, 1440 / 768 / 390 px | Passed; zero runtime exceptions |
| Public CMS sync, automatic translation and bilingual regressions | Passed |
| Direct image upload and upload authentication | Passed |
| Image positioning and public ranking/showcase regressions | Passed |
| User Guide search, links and workflows | Passed |
| Focused lint for new components/helpers and translation integration | Zero errors; three native-image optimisation warnings |
| Full repository lint | Still fails: 296 errors and 266 warnings, including existing unrelated violations; no new lint errors |

Test commands are available as `npm run test:partner-logos` and `npm run test:partner-logos-browser`. Browser tests require an isolated production build under `.sites-runtime/partner-logos-next`, or `ADD_POST_TEST_BUILD` pointing to another isolated build. This environment used the bundled Node executable because npm is not on PATH.
