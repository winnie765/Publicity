import type {Post} from '../app/model';
import {interactionDefinition,recordedMeasurementAge} from './comparison-policy';
import {interactionReading,metricReading} from './post-measurements';
import {originalPostUrl} from './original-post-url';

/** This is the existing matching key, shared by calculation and explanation. */
export function contentPatternKey(post:Post,dimension:'type'|'topic'){
 if(!interactionDefinition(post).comparable||!post[dimension]||post[dimension]==='Unclassified')return null;
 return JSON.stringify([post.platform,post.account,post.date.slice(0,7),interactionReading(post).basis,recordedMeasurementAge(post),...(dimension==='topic'?[post.type]:[])]);
}
export function matchedComparisonEvidence(posts:Post[],dimension:'type'|'topic',platform:string,name:string,targetIds:string[],comparisonIds:string[]){
 const unique=[...new Map(posts.map(post=>[post.id,post])).values()],targetSet=new Set(targetIds),peerSet=new Set(comparisonIds);
 const strata=new Map<string,Post[]>();
 for(const post of unique){if(post.platform!==platform)continue;const key=contentPatternKey(post,dimension);if(key!==null)strata.set(key,[...(strata.get(key)||[]),post]);}
 const records=unique.map(post=>{
  const target=post[dimension]===name,role=target?'Target':'Peer',reading=interactionReading(post),key=contentPatternKey(post,dimension),group=key===null?[]:strata.get(key)||[];
  const targets=group.filter(p=>p[dimension]===name).length,peers=group.filter(p=>p[dimension]!==name).length;
  const included=(target?targetSet:peerSet).has(post.id);
  let code='included',reason='Used in this comparison.';
  if(!included){
   if(post.platform!==platform){code='other-platform';reason=post.platform+' posts are assessed separately from '+platform+'.';}
   else if(reading.value===null){code='missing-measurements';reason='No recorded interaction measurements; missing readings are not zero.';}
   else if(!interactionDefinition(post).comparable){code='unknown-components';reason='The recorded interaction components are not defined for comparison.';}
   else if(!post[dimension]||post[dimension]==='Unclassified'){code='unclassified';reason='No recorded '+(dimension==='type'?'post type':'topic')+' for this comparison.';}
   else if(targets<3&&peers<3){code='small-both';reason='Fewer than 3 '+name+' posts and fewer than 3 similar posts in this matching group.';}
   else if(targets<3){code='small-target';reason='Fewer than 3 '+name+' posts in this matching group.';}
   else if(peers<3){code='small-peer';reason='Fewer than 3 similar posts in this matching group.';}
   else{code='not-selected';reason='Not used in the recorded comparison; review the source cohort.';}
  }
  return {id:post.id,role,included,code,reason,platform:post.platform,account:post.account,date:post.date,format:post.type,topic:post.topic,basis:reading.basis,value:reading.value,age:recordedMeasurementAge(post),targetGroupSize:targets,peerGroupSize:peers,likes:metricReading(post,'likes'),comments:metricReading(post,'comments'),shares:metricReading(post,'shares'),saves:metricReading(post,'saves'),updatedAt:post.metrics_updated_at||null,url:originalPostUrl(post),sourceHref:'/workspace/posts?view='+encodeURIComponent(post.id)};
 });
 const targets=records.filter(r=>r.role==='Target'),used=records.filter(r=>r.included),excluded=targets.filter(r=>!r.included);
 const exclusions=[...new Set(excluded.map(r=>r.code))].map(code=>({code,count:excluded.filter(r=>r.code===code).length,reason:excluded.find(r=>r.code===code)!.reason}));
 const cohorts=[...strata.values()].flatMap(group=>{const target=group.filter(p=>targetSet.has(p.id)),peer=group.filter(p=>peerSet.has(p.id));if(!target.length)return [];const post=target[0];return [{platform,account:post.account,month:post.date.slice(0,7),basis:interactionReading(post).basis,age:recordedMeasurementAge(post),targets:target.length,peers:peer.length,recorded:target.reduce((sum,p)=>sum+interactionReading(p).value!,0),expected:peer.length?peer.reduce((sum,p)=>sum+interactionReading(p).value!,0)/peer.length*target.length:0}];}).sort((a,b)=>a.account.localeCompare(b.account)||a.month.localeCompare(b.month)||a.basis.localeCompare(b.basis));
 const targetReadings=records.filter(r=>r.role==='Target'&&r.included);
 const componentTotals=(['likes','comments','shares','saves'] as const).map(key=>{const readings=targetReadings.filter(r=>r[key]!==null);return {key,count:readings.length,value:readings.length?readings.reduce((sum,r)=>sum+r[key]!,0):null};});
 return {recordedInteractions:cohorts.reduce((sum,c)=>sum+c.recorded,0),expectedInteractions:cohorts.reduce((sum,c)=>sum+c.expected,0),componentTotals,dimension,platform,name,totalTargets:targets.length,platformTargets:targets.filter(r=>r.platform===platform).length,eligibleTargets:targets.filter(r=>r.included).length,eligiblePeers:records.filter(r=>r.role==='Peer'&&r.included).length,excludedTargets:excluded.length,exclusions,cohorts,bases:[...new Set(used.map(r=>r.basis))],unknownAge:used.filter(r=>r.age===null).length,ages:[...new Set(used.flatMap(r=>r.age===null?[]:[r.age]))].sort((a,b)=>a-b),recordedZeros:used.filter(r=>r.value===0).length,records};
}
export type MatchedComparisonEvidence=ReturnType<typeof matchedComparisonEvidence>;
export function comparisonEvidenceRows(evidence:MatchedComparisonEvidence,start:string,end:string,sourceOrigin?:string){return evidence.records.map(r=>({
 'Reporting Start':start,'Reporting End':end,'Comparison Platform':evidence.platform,'Comparison Group':evidence.name,'Record ID':r.id,'Role':r.role,'Used':r.included?'Yes':'No','Reason':r.reason,'Publishing Platform':r.platform,'Publishing Account':r.account,'Publication Date':r.date,'Publication / Matching Month':r.date.slice(0,7),'Post Type':r.format,'Topic':r.topic,'Recorded Actions':r.basis,'Interactions':r.value,'Likes / Reactions':r.likes,'Comments':r.comments,'Shares':r.shares,'Saves':r.saves,'Measurement Age (Days)':r.age,'Last Metric Update':r.updatedAt,'Targets In Matching Group':r.targetGroupSize,'Peers In Matching Group':r.peerGroupSize,'Original Post URL':r.url,'Source Record':sourceOrigin?new URL(r.sourceHref,sourceOrigin).href:r.sourceHref,
}));}
