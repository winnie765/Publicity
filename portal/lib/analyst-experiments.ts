
import type {Dataset,Post} from '../app/model';
import type {Storage} from './storage-contract';
import {loadData} from './data-service';

import {resolveMasterReferences} from './master-data';
import {masterPayload,withMasterRegistry} from './master-relationships';
import {type AnalystCandidate} from './social-analyst';
import {interactionReading,validDate,type AnalyticalFilters} from './analytical-dashboards';
export type AnalystExperiment={id:string;planId:string;createdAt:string;requestKey:string;candidate:AnalystCandidate;filters:AnalyticalFilters;platform:string;account:string;brand:string;format:string;account_id?:string;brand_id?:string;content_type_id?:string;start:string;end:string;minimumPosts:number;minimumAgeDays:number;targetLift:number;baseline:number;basis:string;postIds:string[]};
export function experimentScope(experiment:AnalystExperiment,data:Dataset){const resolved=masterPayload(experiment,withMasterRegistry(data.config).masterRegistry!,false) as AnalystExperiment;resolveMasterReferences(resolved,'posts',data.config);return resolved;}
export function evaluateExperiment(experiment:AnalystExperiment,posts:Post[],asOf=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Singapore'})){
 const eligible:Post[]=[],excluded:{id:string;reason:string}[]=[];
 for(const id of experiment.postIds){const p=posts.find(p=>p.id===id);let reason='';
  if(!p)reason='Post no longer available';else if(p.status==='draft'||p.platform!==experiment.platform||p.account!==experiment.account||p.brand!==experiment.brand||p.type!==experiment.format)reason='Not a published post from the saved account, brand and format';else if(!validDate(p.date)||p.date<experiment.start||p.date>experiment.end||p.date>asOf)reason='Outside the predeclared publication window';else if(interactionReading(p).basis!==experiment.basis||interactionReading(p).value===null)reason='Different or missing measurement basis';else if(!p.metrics_updated_at||!Number.isFinite(Date.parse(p.metrics_updated_at))||Date.parse(p.metrics_updated_at)<Date.parse(p.date+'T00:00:00+08:00')+experiment.minimumAgeDays*86400000||Date.parse(p.metrics_updated_at)>Date.parse(asOf+'T23:59:59+08:00'))reason='Needs a known metrics update after the minimum post age';
  if(reason)excluded.push({id,reason});else eligible.push(p!);
 }
 const observed=eligible.length?eligible.reduce((n,p)=>n+interactionReading(p).value!,0)/eligible.length:null,target=experiment.baseline*(1+experiment.targetLift/100),ready=asOf>=experiment.end&&eligible.length>=experiment.minimumPosts;
 return {status:asOf<experiment.end?'Pending':!ready?'Insufficient data':observed!>=target?'Criteria met':'Criteria not met',observed,target,n:eligible.length,minimumPosts:experiment.minimumPosts,eligibleIds:eligible.map(p=>p.id),excluded,asOf,limitations:['The result evaluates a predefined descriptive criterion, not causal impact or statistical significance.','Metrics were updated after the minimum post age, but exact equal-age measurement cannot be verified. Promotion and audience exposure may differ.','Only explicitly linked posts are evaluated. Review the complete experiment series to avoid cherry-picking.']};
}



export async function linkExperimentPosts(store:Storage,body:{approved:boolean;id:string;expectedUpdatedAt:string;postIds:string[]}){
 if(body.approved!==true)throw Error('Confirm the experiment posts before saving the follow-up.');
 const row=(await store.readRecords(['analyst_experiment'])).find(r=>r.id===body.id);if(!row)throw Error('Choose a saved analyst experiment.');if(body.expectedUpdatedAt!==row.updatedAt)throw Error('This experiment changed. Refresh before linking results.');
 if(!Array.isArray(body.postIds)||body.postIds.length>100||body.postIds.some((id:unknown)=>typeof id!=='string'))throw Error('Choose up to 100 existing result posts.');
 const data=await loadData(store,'social'),experiment=experimentScope({...row.payload,postIds:[...new Set<string>(body.postIds)]},data),result=evaluateExperiment(experiment,data.posts);
 const invalid=result.excluded.filter(e=>!e.reason.startsWith('Needs a known'));if(invalid.length)throw Error(invalid.map(e=>e.id+': '+e.reason).join('; '));
 const now=new Date().toISOString();await store.apply([{type:'upsert',record:{...row,payload:{...row.payload,postIds:experiment.postIds},updatedAt:now}},{type:'audit',entry:{id:crypto.randomUUID(),actor:'Workspace staff',action:'Link AI analyst experiment results',record_id:row.id,date:now}}]);return {ok:true,result};
}
