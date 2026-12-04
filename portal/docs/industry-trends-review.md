# Industry Trends review

Reviewed: 4 December 2026, Singapore. Implementation is local; deployment and publisher approval are separate steps. No production records or environment variables were changed.

## Previous behaviour and root causes

The registry contained WHO, HelpAge International, SCIE, MOH, HPB and CSA RSS feeds. It had no Straits Times or Zaobao integration. The default view was Singapore, last 30 days, newest first, without publisher balancing. Broad Singapore keyword matches included general health and medical announcements; international entries did not have the same relevance gate. The word “senior” also matched job titles such as Senior Minister. MOH consequently had many more matching entries than other sources. This was source availability and permissive relevance matching, not evidence that those topics were popular with audiences.

Publisher publication dates, rather than retrieval dates, already controlled ordering. Timestamp and date-only precision were distinguished. URL-based deduplication and cached article retention already existed. These mechanisms are retained, with Singapore calendar-day filtering corrected for date-only records.

The existing collector checks due sources on a six-hour cycle, retains articles for 180 days with existing per-source limits, uses conditional requests and a five-minute collection cooldown/lease, honours rate limits and retries unavailable feeds later. GitHub Actions runs at `17 */6 * * *`; the existing Vercel daily fallback remains. Opening or focusing Industry Trends reads cached data; it does not force external collection. Temporary source failures preserve cached articles and show the last successful refresh.

## Sources and authorised access

| Publisher | Retrieval | Current implementation |
| --- | --- | --- |
| MOH Singapore | Existing official RSS | Retained; contextual relevance gate |
| HPB | Existing official RSS | Retained; general health alone insufficient |
| CSA Singapore | Existing official RSS | Retained; older-person digital/safety connection required |
| WHO | Existing official RSS | Retained; international relevance gate |
| HelpAge International | Existing RSS | Retained |
| SCIE | Existing RSS | Retained; international view |
| The Straits Times | Official Singapore RSS, permission-gated | Ready but disabled by default pending approval; administrator-verified metadata entry also supported |
| Lianhe Zaobao | Administrator-verified original URL, headline and publication date | Manual only; no authorised automatic feed established |

The [ST RSS directory](https://www.straitstimes.com/RSS-Feeds) links the verified [Singapore RSS endpoint](https://www.straitstimes.com/news/singapore/rss.xml). [SPH terms](https://www.sph.com.sg/legal/website_tnc/) restrict reuse, including RSS. A reachable endpoint does not establish permission to republish it. Do not enable collection until the organisation has the necessary written permission. No paywalls, authentication or anti-bot restrictions are bypassed.

ST collection stores headline, source, original link, publisher date and classification metadata, without copying feed descriptions. Manual entry has no article-body or summary field and never fetches an article page. Staff must verify the original headline/date and their authority to include metadata. Links are restricted to direct HTTPS ST/Zaobao article URLs, with credentials, misleading hosts, redirects and non-article paths rejected. URL canonicalisation and stable identifiers make corrections idempotent. The server restricts submission to administrators, including an actual role check in account-based authentication.

## Relevance and display

The shared deterministic classifier uses headline, available permitted description and actual publisher tags. It recognises English and simplified/traditional Chinese older-person terminology, including 乐龄, 年长者, 长者, 老龄化, 原地养老, 失智症, 防跌 and 数码学习. Original Chinese titles are preserved.

High relevance includes explicit active ageing, community/home care, dementia/caregiving, intergenerational participation, and older-person wellness/activity or digital inclusion. Medium relevance includes general healthy ageing, older-person policies/housing/financial issues, relevant technology/scam prevention, social care and community volunteering. General health, medical business, unrelated technical alerts and official job titles do not establish older-person relevance. Audience/topic context is checked together; youth loneliness alone is insufficient. Low-relevance records are excluded from the presentation without destructively rewriting historical cached data.

Six topics are available: Singapore Ageing News; Active Ageing and Community Care; Senior Health and Wellness; Technology and Digital Inclusion; Caregiving and Dementia; International Ageing Developments. Each card shows publisher, original date, topic and an evidence-limited reason for relevance. Reasons describe available metadata, not unseen article contents or Tzu Chi outcomes.

The balanced overview selects up to 12 relevant articles per region, preferring high relevance and limiting a publisher to three when alternatives exist. The selected overview is displayed newest publication first. A single-source result set is not artificially padded. Show All Matching Articles and Show 12 More keep every matching article accessible. Explicit publisher filtering allows all of that publisher's qualifying records. Filters cover publisher, topic, region, language and 24 hours/7 days/30 days/180 days.

Date-only records retain their precision: no invented publication hour is assigned. They are excluded from the rolling 24-hour view and use Singapore calendar days in longer windows. Retrieval and verification timestamps never make old articles newly published.

## AI and data boundaries

Existing Gemini safeguards, provider configuration and staff review remain. Automatic article choice for content opportunities prefers up to three distinct publishers; explicit staff selections are respected. Instructions clarify that evidence is metadata, not a full article, and suggestions must identify the supporting original source. The evidence version changes to invalidate incompatible cached analysis. No additional model calls, subscriptions or automatic publishing were introduced. Live Gemini output quality was not tested in this task.

Public Post Intelligence remains a separate component and data model. News counts are source mentions, not social engagement or benchmark evidence. Internal analytics formulas were not changed.

Manual article metadata uses the existing generic record store, under `industry_manual_article`, with nested article payloads to preserve publisher date precision. Audit records use existing storage. No schema migration or separate database is required.

## Live read-only source checks

All seven probed RSS endpoints returned HTTP 200 with RSS on 4 December 2026. The same response from each source was passed through old and new selection rules. No article pages were fetched, and no collected records were written to production.

| Source | Old retained candidates | New retained candidates | New last-30-day candidates |
| --- | ---: | ---: | ---: |
| WHO | 1 | 0 | 0 |
| HelpAge | 0 | 0 | 0 |
| SCIE | 12 | 2 | 1 |
| MOH | 73 | 14 | 0 |
| HPB | 2 | 0 | 0 |
| CSA | 6 | 0 | 0 |
| ST | Not previously configured | 1 | 1 |

These are feed-snapshot results within the existing retention rules, not guaranteed daily supply. ST was probed to verify the official endpoint, not activated for production collection. Its qualifying recent reference was [HIP 2 could ease burden of home repairs for elderly residents](https://www.straitstimes.com/singapore/housing/hip-2-could-ease-burden-of-home-repairs-for-elderly-residents), published 3 December 2026.

Genuine references used in classification/manual-entry tests also include [ST senior exercise coverage](https://www.straitstimes.com/singapore/health/age-is-just-a-number-seniors-take-on-hyrox-style-race), [Zaobao senior exercise coverage](https://www.zaobao.com.sg/news/singapore/story20261203-10091451), [Zaobao intergenerational dementia coverage](https://www.zaobao.com.sg/news/singapore/story20260905-9631107), and [HPB brisk walking coverage](https://www.hpb.gov.sg/newsroom/sembawang-central-launches-brisk-walking-movement/). The HPB fixture uses a short source-supported senior/family context; the original April publication date remains unchanged. Tests do not imply all these older articles qualify for the default 30-day view.

## Validation and screenshots

Passed: TypeScript; full production build (34 static pages); Industry Trends regression; new ageing relevance/security/storage regression (22 bilingual cases plus HPB context); Content Intelligence regression; Monthly Reports regression; User Guide checks; focused lint for changed Industry Trends files. Full repository lint remains at the existing 295 errors and 250 warnings; it is not a clean repository-wide result.

The isolated browser regression passed at 1440, 768 and 390 pixels: no runtime exceptions or horizontal overflow; overview/all-results and language/topic/publisher/region/date filters; administrator manual metadata saving and deduplication; refresh of six mocked supported feeds; no unauthorised newspaper fetching; unrelated post sentinel unchanged. Screenshots were visually reviewed for desktop cards, mobile Chinese titles and the mobile administrator form. Browser data combines clearly labelled fixtures and genuine article references; it is not a production-data end-to-end test. Before screenshots are comparisons only, not claims that new controls existed in the old build.

Artifacts are in `.sites-runtime/industry-ageing-review/`: `live-source-audit.json`, `full-lint.json`, and `browser/after-results.json`. Screenshots include `browser/before-industry-{1440,768,390}.png`, `after-industry-{1440,768,390}.png`, `before-articles-{1440,390}.png`, `after-articles-{1440,390}.png`, `after-chinese-{1440,390}.png` and `after-manual-{1440,390}.png`.

## Changed files

- `lib/industry-trends.ts`, new `lib/industry-relevance.ts`, new `lib/industry-manual-articles.ts`
- `lib/industry-opportunities.ts`, Industry Trends instructions in `lib/intelligence/provider.ts`
- `app/industry-trends.tsx`, `app/industry-article-card.tsx`, new `app/industry-manual-article.tsx`, `app/industry-trends.css`
- `app/api/industry-trends/route.ts`, `app/api/industry-trends/refresh/route.ts`
- `.env.example`, affected Industry Trends guidance in `lib/user-guide.ts`, this review
- `scripts/test-industry-trends.mjs`, `scripts/test-content-intelligence.mjs`
- New `scripts/test-industry-ageing.mjs`, `scripts/test-industry-ageing-browser.mjs`, `scripts/test-support/industry-ageing-preload.mjs`, `scripts/audit-industry-sources.mjs`

Existing unrelated workspace changes were preserved.

## Deployment and limitations

Deploy normally to Vercel; no migration or new package dependency is required. Keep existing scheduled-refresh credentials and workflow configuration. `INDUSTRY_ST_RSS_APPROVED` defaults to false. Only after organisational/publisher approval, set it to `true` in the appropriate Vercel environment and redeploy; then use Refresh Now to verify its source status. Otherwise use approved administrator metadata submission for newspaper references. Zaobao remains manual. Do not interpret a source's “manual” or “approval required” state as a successful automatic integration.

Metadata can be insufficient even when a full article discusses seniors: the system deliberately avoids unauthorised extraction to discover that connection. Rules can therefore miss ambiguous headlines, and future editorial review may refine them. Working feeds may have no eligible recent items; no articles or descriptions are fabricated to fill gaps. No live Gemini generation, production deployment, or production database mutation was performed.
