# Professional public colour refresh

Reviewed 10 December 2026.

The public website now uses professional blue as its primary colour, with pale blue, cream and restrained gold accents. The hero, section headings, buttons, links, brand cards, social links, invitation and footer follow the blue palette. The existing official Tzu Chi logo and uploaded photographs remain unchanged. The staff workspace now has a matching blue theme, documented in workspace-blue.md.

All selectors are scoped to `.public-site`. The public stylesheet is separate from workspace-blue.css; public previews inside Public Site Manager intentionally show the public palette. Accents are decorative, not new brand identities, ranking indicators or status labels. No animations, replacement photographs or dependencies were added.

The existing public sections, featured/monthly selection, order, original media, image proportions, full-image viewer, content, links and publishing controls are unchanged. No production database operations or deployment were performed.

## Files

- `app/public-colours.css`: isolated palette, section backgrounds, card accents, buttons and focus colours.
- `app/layout.tsx`: loads the public palette.
- `lib/user-guide.ts`: explains the public presentation and unchanged publishing behaviour.
- `scripts/test-public-colours-browser.mjs` and `scripts/test-support/public-colour-browser.mjs`: isolated fixture/browser verification and screenshots.
- `package.json`: `test:public-colours-browser` command.

The earlier removal of the Executive Dashboard filter header is separate and retained.

## Validation

The browser test uses isolated public-post fixtures. The initial before/after preview applies the exact new stylesheet to the same page DOM; the production check runs the compiled stylesheet. It checks desktop (1440), tablet (768) and mobile (390) widths, existing showcase order, image layout, populated sections, palette colours, the full-image viewer and runtime errors. It never writes to the production database.

Selected blue-palette text contrasts passed: white on blue buttons 6.99:1, dark text on pale blue 10.37:1, muted text on cream 5.44:1 and footer text on navy 11.20:1. These checks concern the new palette, not complete accessibility certification.

Preview artifacts are listed in [preview results](../.sites-runtime/public-colour-browser-preview.json). Final compiled-build screenshots and results are listed in [production-build browser results](../.sites-runtime/public-colour-browser-production.json). They use test content and existing local image fixtures, not a live production content audit.

| Preview | Before | After (compiled production build) |
| --- | --- | --- |
| Homepage | [Desktop](../.sites-runtime/public-colour-browser-preview-1796864300325/before-home-1440.png) | [Desktop](../.sites-runtime/public-colour-browser-production-1796864354868/after-home-1440.png) / [Mobile](../.sites-runtime/public-colour-browser-production-1796864354868/after-home-390.png) |
| Our Brands | [Desktop](../.sites-runtime/public-colour-browser-preview-1796864300325/before-brands-1440.png) | [Desktop](../.sites-runtime/public-colour-browser-production-1796864354868/after-brands-1440.png) / [Mobile](../.sites-runtime/public-colour-browser-production-1796864354868/after-brands-390.png) |
| Public posts | [Desktop](../.sites-runtime/public-colour-browser-preview-1796864300325/before-posts-1440.png) | [Desktop](../.sites-runtime/public-colour-browser-production-1796864354868/after-posts-1440.png) / [Mobile](../.sites-runtime/public-colour-browser-production-1796864354868/after-posts-390.png) |

TypeScript, targeted ESLint, the production build and browser checks passed. Public ranking regression tests and User Guide checks passed. The original general corporate-preview runner encountered a subprocess permission error in restricted execution; the dedicated colour browser checks were run successfully with subprocess permission and cover the same responsive image presentation. No production credentials or records were used.

Deploy through the existing Vercel workflow after review. No new environment variables, services or database migrations are needed.

Compiled blue theme: [Desktop homepage](../.sites-runtime/public-colour-browser-production-1796865286169/after-home-1440.png), [Brands](../.sites-runtime/public-colour-browser-production-1796865286169/after-brands-1440.png), [Mobile homepage](../.sites-runtime/public-colour-browser-production-1796865286169/after-home-390.png). The full-image viewer controls and overlay also follow the public blue theme; staff image dialogs keep their existing styling.
