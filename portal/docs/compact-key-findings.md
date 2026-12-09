# Compact Executive Key Findings

Reviewed 9 December 2026.

## Presentation changes

Each Key Findings card now shows the platform/account, a short title, one result, the important figures and measured post counts, and one next step when an action is supported. Small evidence text retains the selected dates, applicable comparison dates, measurement definitions and finding-specific limitations. Direct links open the relevant analytics/source posts and the existing AI Social Media Analyst.

Removed from these cards: Influenced badges, repeated question labels, nested Current/Comparison/Sample boxes and repeated causal disclaimers. Findings remain visible without an accordion. One note below the group states: “Comparisons show differences in recorded performance, not proven causes.” A shared coverage note explains potential effects of audience, promotion, measurement age and missing figures.

The default three-card priority and deduplication remain unchanged. Other executive results and the existing action list remain available below; this change does not remove their data.

## Accurate numerical translation

| Supplied example | Compact result | Evidence retained |
| --- | --- | --- |
| Photo Album 1.1 times matched performance | Around 10% more interactions than expected from similar posts | 45 Photo Album posts and 59 comparison posts |
| Picture 0.3 times matched performance | Around 70% fewer interactions than expected from similar posts | 6 Picture posts and 15 comparison posts |
| Facebook Photo Album: GLOW 12.4; SEEN 25.2 | SEEN recorded more average interactions per post than GLOW | Both averages, 31 GLOW posts, 46 SEEN posts and the actual recorded action types |

Percentages are formatted from the original unrounded matched ratio, not parsed from its rounded narrative. This is a display conversion, `(ratio - 1) × 100`, rather than an engagement rate or a new ranking. It is used only for the existing recognised matched-content finding with sufficient recorded sample counts and a unit baseline. Missing, invalid or conflicting values do not produce a directional percentage claim. Recorded zero remains valid.

Matched results across Facebook and Instagram explicitly say the platforms were compared separately. These comparisons match within platform/account/month/measurement groups; the UI does not claim that unlike platform metrics are equivalent. Brand averages are interpreted only for the known GLOW/SEEN source finding, with its original measurement basis and sample ownership. Other finding types retain their original narrative and evidence.

The concise, calculated next-step wording encourages reviewing source posts and testing one observed idea. It promises no outcome. The original analytical action remains unchanged in the source finding, detailed action list and AI drilldown. No Gemini-generated recommendation is rewritten.

## Files

- `lib/key-finding-presentation.ts`: pure display adapter and shared notes.
- `app/executive-performance-intelligence.tsx`: compact cards, original source links and shared notes.
- `app/executive-performance-intelligence.css`: responsive typography, spacing and subtle visual accents.
- `lib/user-guide.ts`: reviewed Executive Dashboard instructions and actions; review date remains 9 December 2026.
- `scripts/test-key-findings.mjs`, `scripts/test-key-findings-browser.mjs`: new fixture regressions and screenshot checks.
- `scripts/test-executive-intelligence.mjs`: presentation expectation updated; calculation assertions retained.
- `package.json`: repeatable `test:key-findings` and `test:key-findings-browser` commands.

No changes to database records, analytical calculations, eligibility, thresholds, minimum samples, missing-data rules, collaboration attribution, filters, Gemini configuration, AI validation or confidence assessments. No migrations, dependencies, environment variables or additional model requests.

## Verification

The three numerical examples above are tested using isolated Finding fixtures. A separate synthetic dataset generates actual Executive Intelligence findings for before/after browser screenshots. These are not the original production records behind the user's examples; a complete original screenshot dataset was not provided. No production database access or live Gemini request is claimed.

Passed: TypeScript (`tsc --noEmit`), production build, ESLint on every source/test file changed for this task, Key Findings tests, executive intelligence regressions, analytics presentation, analytical dashboards, unified analytics, analytics decisions and User Guide tests. Existing comparison rules and their numerical assertions were retained. The build uses the project's existing separate lint step; no rules or checks were disabled for this change.

Browser verification passed at 1440, 768 and 390 pixels, with no runtime errors or horizontal page overflow. The main findings and supporting counts remain visible without a disclosure. Comparison buttons still work. Before/after serialized findings are exactly equal, including original measurements, recommendations, limitations, IDs and references. The isolated saved post records were also checked after testing and remained unchanged. This is a presentation and functional check, not a real staff comprehension study.

Before/after screenshot artifacts:

| Width | Before | After |
| --- | --- | --- |
| Desktop, 1440 pixels | [Original cards](../.sites-runtime/key-findings-browser/before/key-findings-1440.png) | [Compact cards](../.sites-runtime/key-findings-browser/after/key-findings-1440.png) |
| Tablet, 768 pixels | [Original cards](../.sites-runtime/key-findings-browser/before/key-findings-768.png) | [Compact cards](../.sites-runtime/key-findings-browser/after/key-findings-768.png) |
| Mobile, 390 pixels | [Original cards](../.sites-runtime/key-findings-browser/before/key-findings-390.png) | [Compact cards](../.sites-runtime/key-findings-browser/after/key-findings-390.png) |

Deploy through the existing Vercel workflow after review. The implementation is local until deployed.
