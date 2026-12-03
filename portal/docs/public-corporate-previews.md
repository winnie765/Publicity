# Public website 16:9 previews - 3 December 2026

Public post previews now use a reserved 16:9 landscape frame and object-fit: cover. Portrait, square and poster previews crop without stretching; View image retains the full original, Zoom, Escape, accessible close and focus restoration. Hero banners, logos, galleries and original article images retain their purpose-specific layouts.

## Design and loading
- Shared public post cards use a responsive, row-major CSS Grid rather than post masonry/absolute positioning. Card ordering is unchanged. Desktop supports three columns when enough content width is available; tablet uses two and phones one.
- White cards, subtle borders, restrained green actions, 14px corners, clearer metadata, readable bilingual titles, consistent Read More labels and aligned actions. Image-free cards remain compact text-first entries.
- Public content width is capped at 1320px, with consistent responsive section spacing. No homepage sections were removed.
- Preview frames reserve their final ratio before image metadata loads, eliminating orientation-driven resizing within these cards. Below-fold images remain native lazy-loaded, with async decoding and existing browser/source caching. No duplicate blurred image is requested.
- A failed original still attempts its verified saved fallback. Intermediate primary-source errors no longer mark the card failed while its fallback is loading. Exhausted sources show compact Retry image and Open image source controls. Existing visibility-aware timeouts prevent indefinite network waiting. The original viewer uses the original declared URL, or explicitly identifies the available fallback.
- No new image optimisation service, dependency, thumbnail generation or permanent image transformation was added. The existing storage URLs and access checks remain unchanged. Native previews may still download the full source; server-side responsive variants were not introduced because the existing private signing path supplies original objects. A fixed preview frame improves layout stability, not network speed or source resolution.

## Read-only production investigation
The public feed returned HTTP 200. Six sampled published images returned HTTP 200 with image content types after the existing redirect; response sizes ranged from 180682 to 1048335 bytes. Initial response times were roughly 6.2-9.4 seconds in this environment. This demonstrates reachable sources, not guaranteed Vercel cold-start or image decode performance. No production writes were made. Network/storage latency remains separate from the preview redesign.

## Files
- app/adaptive-public-image.tsx: explicit preview mode and fallback state/viewer handling.
- app/public-post-preview.css (new): scoped previews, post grid, cards, typography and public spacing.
- app/public-post-card.tsx: shared stylesheet.
- app/public-card-grid.tsx: normal CSS Grid for post cards; existing non-post arrangements remain.
- app/public-masonry.css: removed obsolete portrait-post composition breakpoints.
- app/public-components.tsx: consistent Read More labels and verified thumbnail/original handling for story cards.
- app/public-story-media.tsx, app/public-portal.tsx: preview mode support; full article remains natural.
- app/public-landing.tsx, app/community-highlights-carousel.tsx: image-free fallback and applicable preview composition.
- lib/user-guide.ts: reviewed current preview/viewer workflows; guideLastUpdated is 2026-12-03.
- scripts/test-adaptive-public-images.mjs, scripts/test-content-intelligence.mjs: updated presentation expectations, preserved source/selection checks.
- scripts/test-public-corporate-preview.mjs and scripts/test-support/corporate-image-browser.mjs (new): isolated real-public-photo plus synthetic orientation/failure browser fixtures.
- package.json: test:public-corporate-preview command.

## Validation
Passing automated checks: adaptive images, original-source selection, public-only image metadata, image dimensions/header parsing, media previews/access controls, bilingual title preservation, retained non-post layout algorithm, Content Intelligence/public ranking regressions, CMS sync, Add/Edit Post, monthly reports and User Guide search/routes/workflows. Public selection and ranking service files were not edited.

Focused ESLint: zero errors and 19 existing unused-import/variable warnings across nine reviewed files. Full repository lint contains unrelated existing errors; see final validation below. No rules were disabled.

Final standalone TypeScript and production build passed. The final frozen build resolved an intermediate server/client text mismatch observed while earlier sources were still changing; the passing browser rerun reported zero runtime/hydration errors. Desktop/tablet/mobile browser checks passed at 1440/768/390 pixels: every loaded card preview has the expected 16:9 ratio and cover fit, no horizontal overflow, long bilingual titles remain complete, failed originals use saved fallbacks, exhausted sources show recovery controls, and the original viewer supports Zoom, Escape and focus restoration.

Measured fixture layout (not a speed benchmark): maximum card height changed from 779 to 516px at desktop, 839 to 455px at tablet, and 1161 to 462px at mobile. The new arrangement uses three, two and one columns respectively. Source order remained unchanged. Screenshots and detailed geometry are under .sites-runtime/corporate-preview-before.json and corporate-preview-after.json.

Full ESLint was run and remains failing with 299 existing repository errors. Two warnings in the newly copied browser harness were corrected and its focused rerun passed with zero errors/warnings. The broader nine-file frontend check passes with 19 existing unused-variable warnings; no lint rules or tests were disabled. Fixtures use four previously downloaded public website photos plus synthetic square/poster/low-resolution/missing-source cases. No confidential content or production mutations are involved. These are visual correctness tests, not controlled real-user performance benchmarks.

## Deployment
Deploy the code through the existing Vercel workflow. No database migration, environment changes or media replacement is needed. This work has not been deployed. Earlier uncommitted authentication and planner-retirement work remains separate and preserved.
