# Blue workspace UI

Reviewed 10 December 2026.

The staff workspace now matches the public site's blue theme. Shared blue tokens cover the sidebar, current navigation item, primary buttons, filters, fields, calendars, dropdowns and login page. Light mode uses blue-grey surfaces; Dark mode uses navy surfaces with light blue accents. Existing System, Light and Dark appearance options and saved preferences are retained.

The shared brand token is still named `--green` for compatibility with existing components, but its workspace value is blue. This does not rename or repurpose chart series: chart colour tokens are unchanged. Red errors/destructive actions, amber warnings, green positive-growth indicators and confidence/quality meanings remain separate from the blue brand accent. No data, calculations, authentication behaviour, routes, form validation or permissions were changed. The official logo remains unchanged.

`app/workspace-blue.css` is the shared override, loaded by `app/layout.tsx`. The foundation comment in `app/globals.css` and the User Guide's appearance/sidebar/calendar/public-theme notes were reviewed. `package.json` exposes `test:workspace-blue-browser`; its script uses synthetic data and isolated local storage.

Browser checks cover dashboard, Social Media Analytics and Followers in Light and Dark modes at 1440, 768 and 390 pixels, plus login, calendar opening/closing and Previous Month/Next Month. Checks assert blue primary controls, unchanged chart/error tokens, green positive results, no page overflow, no runtime exceptions and unchanged saved source-post records. The preview applies the new stylesheet to the previous build; production verification uses the compiled stylesheet. No live database writes or live AI requests are used.

Selected normal-text contrasts: white on primary blue 6.99:1, white on the dark-mode blue control 5.78:1, active-navigation text on navy tint 6.58:1, Dark-mode body text 12.18:1, and Light-mode body text 10.69:1. This is palette validation, not complete accessibility certification.

Preview screenshots: [Light dashboard](../.sites-runtime/workspace-blue-browser/preview/dashboard-light-1440.png), [Dark dashboard](../.sites-runtime/workspace-blue-browser/preview/dashboard-dark-1440.png), [Mobile](../.sites-runtime/workspace-blue-browser/preview/dashboard-light-390.png), [Dark calendar](../.sites-runtime/workspace-blue-browser/preview/calendar-dark.png).

Compiled-build screenshots and results are in `.sites-runtime/workspace-blue-browser/production`. No new dependencies, environment variables or database migrations are needed. Redeploy the application through the existing Vercel workflow to publish the theme.

Verification passed: production build, TypeScript, targeted ESLint, User Guide, themed-select regression, compiled workspace browser checks and public-site browser regression. The browser runs use isolated fixtures; login checks cover form appearance in test authentication mode, not live Supabase credentials.

Compiled workspace: [Light dashboard](../.sites-runtime/workspace-blue-browser/production/dashboard-light-1440.png), [Dark dashboard](../.sites-runtime/workspace-blue-browser/production/dashboard-dark-1440.png), [Mobile](../.sites-runtime/workspace-blue-browser/production/dashboard-light-390.png), [Calendar](../.sites-runtime/workspace-blue-browser/production/calendar-dark.png).
