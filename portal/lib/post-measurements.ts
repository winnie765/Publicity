/** Recorded-value semantics shared by entry, analytics, AI evidence and reporting. */
export const postMetricKeys=['views','reach','likes','comments','shares','saves','engagementTotal','followersGenerated','incentiveCost'] as const;
export type PostMetricKey=typeof postMetricKeys[number];
type MeasuredPost=Record<string,unknown>;
const components=['likes','comments','shares','saves'] as const;
export function metricReading(post:MeasuredPost,key:PostMetricKey):number|null{
 if(key==='reach'&&!Array.isArray(post.reportedMetrics)&&post.reach===0)return null;
 if(key!=='engagementTotal'&&Array.isArray(post.reportedMetrics)&&!post.reportedMetrics.includes(key))return null;
 const value=post[key];return typeof value==='number'&&Number.isFinite(value)?value:null;
}
export function interactionReading(post:MeasuredPost){
 const total=metricReading(post,'engagementTotal'),known=components.filter(key=>metricReading(post,key)!==null);
 return {value:total??(known.length?known.reduce((sum,key)=>sum+metricReading(post,key)!,0):null),basis:total!==null?'Reported total':known.join(' + ')||'Not recorded',complete:Array.isArray(post.reportedMetrics)&&total===null&&known.length===4};
}
/** Display only the components actually supplied by the reading, never platform defaults. */
export function recordedInteractionLabel(basis:string,platform?:string){
 if(basis==='Reported total')return 'Recorded platform total (components unspecified)';
 const keys=basis.split(' + '),names:Record<string,string>={likes:platform==='Facebook'?'Likes / Reactions':'Likes',comments:'Comments',shares:'Shares',saves:'Saves'};
 return keys.length&&keys.every(key=>Object.hasOwn(names,key))?'Recorded '+keys.map(key=>names[key]).join(' + '):'Interaction definition unavailable';
}
export function rateReading(post:MeasuredPost){
 const denominator=post.platform==='Facebook'?'views':'reach',exposure=metricReading(post,denominator),complete=Array.isArray(post.reportedMetrics)&&components.every(key=>metricReading(post,key)!==null);
 const numerator=complete?components.reduce((sum,key)=>sum+metricReading(post,key)!,0):null;
 return {denominator,numerator,exposure,value:numerator!==null&&exposure!==null&&exposure>0?numerator/exposure*100:null,formula:'(Likes / Reactions + Comments + Shares + Saves) ÷ '+(denominator==='views'?'Facebook Views':'Instagram Reach')+' × 100'};
}

export function summariseValues(values:(number|null)[]){const known=values.filter((value):value is number=>value!==null&&Number.isFinite(value));const total=known.length?known.reduce((sum,value)=>sum+value,0):null;return {total,average:total===null?null:total/known.length,count:known.length,eligible:values.length};}
