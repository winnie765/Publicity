# Public image positioning

Reviewed 14 December 2026.

## Staff workflow

In Add Social Media Post or Edit Social Media Post, go to Step 3 / Media Upload. Upload a photo or use an existing photo, then select **Adjust Image** beside the featured image or a gallery image.

Drag the photo inside the fixed 16:9 preview. Alternatively use Horizontal Position and Vertical Position, or focus the preview and use arrow keys. Shift plus an arrow moves farther. Movement is disabled on an axis where the image already fills the frame exactly. **Reset Position** restores the centred crop. **Cancel** discards adjustments. **Save Position** keeps the selected framing in the form; the post must still be saved, including the existing public-publishing confirmation where applicable.

Public Site Manager uses the same controls for publication images. Draft framing remains preview-only until published. Matching images in linked public copies and source posts share framing. Different public images keep their own positions. Neither publishing nor adjustment changes engagement figures or gallery order.

## Implementation

- Optional `featured_image_position: {x, y}` on post content and optional `position: {x, y}` on each gallery image. Coordinates are finite percentages from 0 to 100, validated on the server and in the form.
- Public publication records retain the equivalent `imagePosition` in their existing JSON payload. No table or column migrations are required.
- One shared editor and cover-geometry helper support mouse, touch and keyboard. Pointer capture keeps dragging within valid bounds; CSS `object-fit: cover` prevents distortion and empty borders.
- No zoom is added. The minimum cover size stays fixed for a simple, reproducible preview.
- Public 16:9 cards apply saved percentages as `object-position`. A custom position uses the original image rather than a potentially pre-cropped legacy thumbnail.
- The full-image viewer and natural-ratio galleries retain original proportions. Uploaded bytes are never cropped, rewritten or reduced in quality.
- Unchanged positions survive metric-only edits and imports. Replacing the featured photo explicitly restores the centre position; gallery adjustments remain independent and follow their images when reordered.
- Source-post matching is by the existing post relationship and image URL, never by a title match. CMS position updates touch only matching position metadata; original URLs, titles, metrics, collaboration and Workvivo data remain intact.
- Existing authenticated saves, publishing restrictions and public-cache invalidation remain in place. No dependency, environment variable or paid service is added.

## Files

New implementation: `lib/image-position.ts`, `lib/linked-image-position.ts`, `app/image-position-editor.tsx`, `app/image-position-editor.css`.

Updated integration: `lib/content-media.ts`, `lib/workspace-service.ts`, `lib/site-manager-service.ts`, `app/image-upload.tsx`, `app/post-media-fields.tsx`, `app/adaptive-public-image.tsx`, `app/public-components.tsx`, `app/public-gallery.tsx`, `app/public-story-media.tsx`, `app/cms-content-editor.tsx`, `app/public-site-manager.tsx`.

Documentation and tests: `lib/user-guide.ts`, `scripts/test-image-position.mjs`, `scripts/test-image-position-browser.mjs`, and this report.

## Verification

The position regression suite covers portrait, square, poster, landscape and exact 16:9 geometry; horizontal and vertical dragging; bounds and invalid values; independent gallery metadata; new-record and edit persistence; metric-only preservation; CMS draft/preview/publish separation; matching public-copy synchronization; and unchanged source IDs, URLs and engagement values.

Existing image-publishing and direct-upload suites pass, including authenticated access, format/size checks, large files, preview delivery, private/public restrictions, gallery registration and safe failure handling. User Guide, public ranking, monthly top-six and CMS synchronization checks pass.

New-code lint passes. Full-repository ESLint reports the existing 298 errors and 265 warnings; legacy consumer files already contain explicit-any and unused-variable findings. No lint rules were disabled.

Two broader legacy suites remain blocked by earlier product changes: `test-public-site-manager.mjs` attempts to create a standalone Workvivo post, which the current application already forbids; `test-adaptive-public-images.mjs` expects the retired public-card label Read More instead of Visit Post. These checks were not disabled or changed. The new image-position suite, existing image-publishing suite, public ranking suites and focused CMS synchronization checks exercise the affected paths.

The first production build passed. A later build hit a OneDrive `EINVAL readlink` error in a generated diagnostics file; final verification uses a fresh local build directory. Browser fixtures use synthetic images with visible top/bottom markers and isolated post records, not production writes or live AI.

Final production build passed in `.sites-runtime/image-position-verified-next`, including TypeScript checks. Final Edge browser verification passed at 1440px, 768px and 390px. It checked mouse dragging, a real touch gesture changing the position, keyboard adjustments, Cancel, Reset Position, Save Position, disabled movement for exact-fit photos, independent gallery positions/order, the existing Save & Publish confirmation, record reopening, public computed `object-position`/`object-fit`, and the original 1200px-tall uncropped viewer image. Source post IDs, metrics and unrelated fixture records remained unchanged. No browser runtime errors occurred.

Screenshots and machine-readable results are in `.sites-runtime/image-position-browser/`:

- `position-editor-1440.png`, `position-editor-768.png`, `position-editor-390.png`
- `public-framing-mobile.png`
- `original-image-viewer.png`
- `results.json`

Normal Vercel deployment is required to make these changes live. No database migration or new environment variables are required.
