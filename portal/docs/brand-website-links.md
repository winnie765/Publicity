# Official brand website links

Reviewed 4 December 2026. This change is local until deployed. No production records or uploaded files were changed.

## Staff workflow

Open Public Site Manager → What We're Doing → Edit on the existing brand card. Enter the optional **Official Website URL**, then choose **Publish Changes** and confirm. Reopening Edit retains the saved URL. Replacing it changes that brand's destination after publication. Clearing it and publishing removes the public button. Brands without a URL have no button. Do not create another brand page just to add a link.

Where a saved draft is used, the website URL stays in the draft and is included in private previews; public visitors continue to see the published value. The existing publishing permissions, confirmation and cache invalidation are retained.

## Implementation

`officialWebsiteUrl` is an optional field on the existing programme-profile payload. It is separate from social-media account links and legacy Learn More fields; none is used as a fallback. No schema migration, new dependency, environment variable or separate management page is required. Existing brand identities, imagery, descriptions and ordering remain intact. The shared card supports all configured brands.

The editor and server validate HTTPS links, trim surrounding whitespace and reject malformed URLs, unsafe schemes, credentials, backslashes and embedded whitespace/control characters. Explicit blank values are saved as empty strings. Public projection and rendering also validate the saved value defensively. The server does not fetch or verify ownership of a destination: staff must supply the actual approved official website; no website URL is invented or seeded.

The green Visit Our Website link uses an external-link icon, keyboard focus styling, a brand-specific accessible name, `target="_blank"` and `rel="noopener noreferrer"`.

## Files

- `lib/brand-website.ts`: shared optional HTTPS validation and safe public projection.
- `lib/brand-pages.ts`, `lib/cms-fields.ts`, `lib/workspace-service.ts`: existing profile typing, validated persistence and public data.
- `app/cms-content-editor.tsx`, `app/public-site-manager.tsx`: optional field/helper and validation before saving.
- `app/programme-showcase.tsx`, `app/programme-showcase.css`: conditional secure public button and styling.
- `lib/user-guide.ts`: reviewed publishing/editing/removal instructions, review date 4 December 2026.
- `scripts/test-brand-websites.mjs`, `scripts/test-brand-websites-browser.mjs`: isolated storage and component browser regressions.

## Validation

The new storage regression passes adding independent SEEN/GLOW links, draft isolation/reopening, publishing, replacement, clearing, no empty buttons, unsafe inputs, stable IDs, no duplicate profile creation and future configured brands. Existing Content Intelligence tests pass protected API/origin checks, public privacy, CMS controls and ranking regressions. User Guide checks pass.

The component browser test passes 1440/768/390-pixel widths with two fixture website buttons, secure link attributes and no horizontal overflow. Desktop/mobile screenshots are under `.sites-runtime/brand-website-review/brands-{1440,768,390}.png`. This is an isolated component rendering with shared card CSS, not a live production editing/publishing test. Fixture URLs are never stored in production. The destination websites were not opened or claimed to be verified official sites.

New validator/regression-file and public-card lint passes. Existing edited CMS/service files have 28 legacy lint errors and 20 warnings; these were not suppressed. See `.sites-runtime/brand-website-existing-lint.json`. TypeScript passes. The final production build passes, including type validation and generation of 34 static pages.

Deploy the normal application build to make the feature available. No production data migration is needed. Add real approved links through existing brand cards after deployment.
