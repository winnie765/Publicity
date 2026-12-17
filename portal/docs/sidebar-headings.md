# Consistent blue sidebar headings

Reviewed 10 December 2026.

Private Workspace, Analytics, Reports & Site and Administration now share one heading rule in `app/workspace-navigation.css`: 14px, weight 700, 1.5 line height and 0.04em letter spacing. The rule uses the existing primary-blue theme value, including its readable Dark-mode variant. No new blue shade is introduced. The theme's legacy variable name is `--green`, but workspace-blue.css already defines it as blue.

One grouped selector covers `.workspace-label` and `.workspace-nav-section`, so future navigation categories inherit the same styling. Old category-specific heading colours were removed. Section spacing is consistently 8px above and 4px below; the Private Workspace label aligns with the other heading text without adding a navigation icon.

Navigation labels, hrefs, SVG icons, grouping, active-page highlighting and event handlers are unchanged. No authentication, analytics, AI, database or public-site behaviour was modified. The User Guide's sidebar instructions were reviewed with the same labels and routes.

`npm run test:sidebar-headings-browser` uses isolated fixture data. It checks computed heading colours against the current primary-blue value, exact 14px font size, weight, spacing, alignment, clipping, active-row appearance, unchanged labels/links/icons, inheritance by a temporary future category, keyboard scrolling, Settings access and mobile drawer navigation. Both Light and Dark modes are tested at 1440, 768 and 390 pixels. It performs no production writes.

Preview: [Before](../.sites-runtime/sidebar-headings-browser/preview/before-desktop.png), [Light](../.sites-runtime/sidebar-headings-browser/preview/light-1440.png), [Dark](../.sites-runtime/sidebar-headings-browser/preview/dark-1440.png), [Mobile](../.sites-runtime/sidebar-headings-browser/preview/light-390.png).

Files changed: `app/workspace-navigation.css`, `lib/user-guide.ts`, `scripts/test-sidebar-headings-browser.mjs`, `package.json` and this report. There are no dependency, environment or database changes. Publish through the normal Vercel deployment workflow.

Verified: TypeScript, production build, targeted ESLint, sidebar layout regression, User Guide tests and the compiled browser suite all passed. The browser suite checked every current heading and a temporary future category in both modes, plus desktop/tablet/mobile, scrolling, Settings access and mobile link navigation.

Compiled preview: [Light](../.sites-runtime/sidebar-headings-browser/production/light-1440.png), [Dark](../.sites-runtime/sidebar-headings-browser/production/dark-1440.png), [Mobile](../.sites-runtime/sidebar-headings-browser/production/light-390.png). These screenshots use isolated test records. The changes are local until deployed.
