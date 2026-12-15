'use client';
import {usePublicLanguage} from './public-language';
import type {PublicPostPerformance} from '../lib/public-post-performance';
export default function PublicPostDetails({performance}:{performance:PublicPostPerformance}){const {t}=usePublicLanguage();
 const metric=(value:number|null)=>value===null?t('Not recorded'):new Intl.NumberFormat('en-SG').format(value);
 return <section className="ps-post-details" aria-label={t("Post performance details")}><h2>{t("Post Details")}</h2><dl className="ps-post-metrics">{[['Content Type',performance.contentType],['Engagement',metric(performance.engagement)],['Views',metric(performance.views)]].map(([label,value])=><div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}</dl><h2>{t("Performance Summary")}</h2><p>{t(performance.summary)}</p><h2>{t("Performance Insights")}</h2><p className="ps-post-insight-source">{t("Calculated insights from recorded public-post performance. AI interpretation is not available for this public record.")}</p><div className="ps-post-insights">{[['Observation',performance.insights.observation],['Why It Matters',performance.insights.whyItMatters],['Recommended Action',performance.insights.recommendedAction]].map(([label,value])=><section key={label}><h3>{t(label)}</h3><p>{t(value)}</p></section>)}</div></section>;
}
