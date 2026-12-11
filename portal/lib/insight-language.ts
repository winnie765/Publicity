/** Presentation only: never apply to source titles, stored data, prompts or evidence IDs. */
const wording:[RegExp,string][]=[
 [/\bInsufficient eligible matched peers\b/gi,'Not enough similar posts for a fair comparison'],
 [/\bInsufficient comparable posts\b/gi,'Not enough similar posts for a fair comparison'],
 [/\bInsufficient comparable evidence\b/gi,'Not enough data for a fair comparison'],
 [/\bmatched peer(?:s)?\b/gi,'similar posts'],
 [/\beligible peers\b/gi,'similar posts with suitable data'],
 [/\bpeer average\b/gi,'average for similar posts'],
 [/\bmeasurement coverage\b/gi,'posts with recorded measurements'],
 [/\bmeasurement basis\b/gi,'recorded actions used'],
 [/\bmatched groups\b/gi,'similar post groups'],
 [/\bcohorts\b/gi,'comparison groups'],
 [/\bcohort\b/gi,'comparison group'],
 [/\bannotation(?:s)?\b/gi,'recorded content details'],
 [/\bzero baseline\b/gi,'a previous result of zero'],
 [/\bpartial observation windows\b/gi,'partial reporting periods'],
 [/\bcausal evidence\b/gi,'evidence of a cause'],
 [/\bdescriptive comparison\b/gi,'comparison of recorded results'],
 [/\bTest another (.+?) item against comparable content within one account\./g,'Try another $1 post and compare its interactions with similar posts from the same account.'],
];
export function plainInsightText(text:string){
 // Structured evidence must remain exact, including property names and values.
 if(/^\s*[\[{]/.test(text))return text;
 return wording.reduce((value,[pattern,replacement])=>value.replace(pattern,replacement),text);
}
export const insightHeadings={happened:'What happened?',meaning:'What does this mean?',next:'What should we do next?'} as const;
/** The caller supplies an already qualified comparison. This function never establishes eligibility. */
export function relativeResult(ratio:number|null|undefined){
 if(typeof ratio!=='number'||!Number.isFinite(ratio)||ratio<0)return null;
 if(ratio===1)return 'The same average';
 const difference=Math.abs(ratio-1)*100,formatted=difference<0.05?'less than 0.1':new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(difference);
 return (difference<0.05?'':'Around ')+formatted+'% '+(ratio>1?'more':'fewer');
}
export const plainAnalysisStyle='Write for staff with no analytics training. Use simple, professional English, short sentences and specific finding titles. Each insight answers What happened?, What does this mean?, and What should we do next? Use one or two short sentences per field, normally no more than thirty-five words; avoid repeating the observation as the explanation. Name the platform, brand, format and reporting period only when supplied and permitted by the evidence privacy/schema rules. Exact dates and figures may be displayed separately by the application: never override a rule forbidding numbers or private names in model prose. Replace technical terms with familiar words: similar posts, recorded interactions, posts with measurements and previous period. Do not calculate new ratios or percentages; use only supplied calculated comparisons. Combined Facebook and Instagram brand averages describe a recorded mix, not fair brand outperformance. Rank performance only when the supplied same-platform comparison is eligible. Recommend one specific review, small test or missing-data update, only when evidence supports it. If the records do not explain why a result changed, say so. Do not invent a cause, achievement, audience preference or expected improvement to make a finding useful. Keep source references, confidence and material limitations. Proposed reasons must remain explicitly untested. Do not repeat the same finding across cards.';

const labels:Record<string,string>={
 'Total Engagements':'Total Recorded Interactions',
 'Engagements':'Recorded Interactions',
 'Average Engagement':'Average Interactions Per Post',
 'Average Engagement Per Post':'Average Interactions Per Post',
 'Average Engagement Per Measured Post':'Average Interactions Per Post',
 'Average recorded interactions':'Average Interactions Per Post',
 'Average / measured post':'Average Interactions Per Post',
 'Month-on-Month':'Compared With Last Month',
 'Quarter-on-Quarter':'Compared With the Previous Quarter',
 'Year-on-Year':'Compared With Last Year',
 'Matched relative interactions':'Results Compared With Similar Posts',
 'Leading post relative interactions':'Leading Post Compared With Similar Posts',
 'Highest recorded post interactions':'Highest Recorded Post',
 'Measurement Coverage':'Posts With Recorded Measurements',
 'Interaction Coverage':'Posts With Recorded Measurements',
 'Insufficient matched evidence':'Not enough data for a fair comparison',
 'Insufficient comparable posts':'Not enough data for a fair comparison',
 'Not comparable':'Not enough data for a fair comparison',
};
export const analyticsLabel=(value:string)=>labels[value]||value;
