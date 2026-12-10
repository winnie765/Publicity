import type {Post} from '../app/model';
import {interactionDefinition,recordedMeasurementAge} from './comparison-policy';
import {interactionReading,metricReading,recordedInteractionLabel} from './post-measurements';
import {originalPostUrl} from './original-post-url';
const reference=(value:unknown)=>{let a=2166136261,b=5381;for(const char of JSON.stringify(value)){a=Math.imul(a^char.charCodeAt(0),16777619);b=Math.imul(b,33)^char.charCodeAt(0);}return 'BC-'+(a>>>0).toString(36)+(b>>>0).toString(36);};
export function brandCohortEvidence(input:Post[],start:string,end:string){
 const seen=new Set<string>(),posts=input.filter(post=>{if(seen.has(post.id))return false;seen.add(post.id);return true;}).sort((a,b)=>a.id.localeCompare(b.id));
 const bases=[...new Set(posts.map(p=>interactionReading(p).basis))],platforms=[...new Set(posts.map(p=>p.platform))],formats=[...new Set(posts.map(p=>p.type))],ages=[...new Set(posts.map(recordedMeasurementAge))];
 const verified=posts.length>0&&bases.length===1&&platforms.length===1&&formats.length===1&&ages.length===1&&posts.every(p=>interactionDefinition(p).comparable&&p.date>=start&&p.date<=end);
 const basis=bases.length===1?bases[0]:'Mixed definitions',platform=platforms[0]||'',format=formats[0]||'';
 const records=posts.map(p=>({id:p.id,platform:p.platform,brand:p.brand,account:p.account,date:p.date,month:p.date.slice(0,7),format:p.type,basis:interactionReading(p).basis,value:interactionReading(p).value,age:recordedMeasurementAge(p),likes:metricReading(p,'likes'),comments:metricReading(p,'comments'),shares:metricReading(p,'shares'),saves:metricReading(p,'saves'),reportedMetrics:Array.isArray(p.reportedMetrics)?[...p.reportedMetrics]:[],observedAt:{...p.metric_observed_at},measuredAt:p.metrics_measured_at||null,updatedAt:p.metrics_updated_at||null,url:originalPostUrl(p),sourceHref:'/workspace/posts?view='+encodeURIComponent(p.id)}));
 const brands=[...new Set(records.map(r=>r.brand))].sort().map(brand=>{
  const rows=records.filter(r=>r.brand===brand),values=rows.flatMap(r=>r.value===null?[]:[r.value]),total=values.length?values.reduce((a,b)=>a+b,0):null;
  const evidenceId=reference([start,end,brand,rows]);
  return {name:brand,evidenceId,measured:values.length,total,average:values.length?total!/values.length:null,sourceIds:rows.map(r=>r.id),accounts:[...new Set(rows.map(r=>r.account))].sort().map(account=>{const source=rows.filter(r=>r.account===account),months=[...new Set(source.map(r=>r.month))].sort();return {name:account,measured:source.length,months,firstDate:source.map(r=>r.date).sort()[0],lastDate:source.map(r=>r.date).sort().at(-1)!};})};
 });
 return {id:reference([start,end,platform,format,basis,brands.map(b=>b.evidenceId)]),verified,start,end,platform,format,basis,label:verified?recordedInteractionLabel(basis,platform):'Interaction definition needs review',age:ages.length===1?ages[0]:null,brands,records};
}
export type BrandCohortEvidence=ReturnType<typeof brandCohortEvidence>;
export function brandEvidenceRows(evidence:BrandCohortEvidence,origin?:string){return evidence.records.map(r=>({
 'Comparison Evidence ID':evidence.id,'Brand Evidence ID':evidence.brands.find(b=>b.name===r.brand)!.evidenceId,'Reporting Start':evidence.start,'Reporting End':evidence.end,'Record ID':r.id,Platform:r.platform,Brand:r.brand,'Publishing Account':r.account,'Post Type':r.format,'Publication Date':r.date,'Publication Month':r.month,'Actual Definition':recordedInteractionLabel(r.basis,r.platform),'Recorded Interactions':r.value,'Likes / Reactions':r.likes,Comments:r.comments,Shares:r.shares,Saves:r.saves,'Explicit Recorded Metrics':r.reportedMetrics.join(' + '),'Measurement Age (Days)':r.age,'Likes Observed At':r.observedAt.likes??null,'Comments Observed At':r.observedAt.comments??null,'Shares Observed At':r.observedAt.shares??null,'Saves Observed At':r.observedAt.saves??null,'Metrics Measured At':r.measuredAt,'Last Metric Update':r.updatedAt,'Original Post URL':r.url,'Source Record':origin?new URL(r.sourceHref,origin).href:r.sourceHref,
}));}
