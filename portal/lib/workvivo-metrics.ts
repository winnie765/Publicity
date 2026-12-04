import type {Post} from '../app/model';
import type {Change} from './storage-contract';
import {metricReading} from './post-measurements';
import {safeOriginalPostUrl} from './original-post-url';
export function workvivoUrlIdentity(value:unknown){const safe=safeOriginalPostUrl(value);if(!safe)return '';const u=new URL(safe);if(u.protocol!=='https:'||!u.hostname.endsWith('.workvivo.com')||u.pathname==='/')return '';u.hash='';u.pathname=u.pathname.replace(/\/+$/,'');for(const key of [...u.searchParams.keys()])if(/^utm_|^(ref|fbclid)$/i.test(key))u.searchParams.delete(key);u.searchParams.sort();return u.href;}
export const workvivoMetricKeys=['likes','comments','shares','views','impressions'] as const;
export type WorkvivoMetrics={recordedAsOf?:string;likes?:number|null;comments?:number|null;shares?:number|null;views?:number|null;impressions?:number|null};
export function validWorkvivoDate(value:unknown){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;}
export function validateWorkvivoMetrics(value:unknown):WorkvivoMetrics{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Check the Workvivo engagement statistics.');
 const raw=value as Record<string,unknown>,out:WorkvivoMetrics={};
 if(Object.keys(raw).some(key=>![...workvivoMetricKeys,'recordedAsOf'].includes(key)))throw Error('Choose supported Workvivo measurements.');
 for(const key of workvivoMetricKeys){const n=raw[key];if(n!==undefined&&n!==null&&(!Number.isSafeInteger(n)||Number(n)<0))throw Error('Workvivo measurements must be non-negative whole numbers, or blank.');out[key]=n===undefined||n===null?null:Number(n);}
 if(raw.recordedAsOf!==undefined&&raw.recordedAsOf!==''&&!validWorkvivoDate(raw.recordedAsOf))throw Error('Choose a valid Workvivo Metrics Recorded As Of date.');
 if(workvivoMetricKeys.some(key=>out[key]!==null)&&!raw.recordedAsOf)throw Error('Choose Metrics Recorded As Of for the Workvivo measurements.');
 out.recordedAsOf=typeof raw.recordedAsOf==='string'?raw.recordedAsOf:'';return out;
}
export function workvivoAudienceValues(post:Post,posts:Post[]=[]):WorkvivoMetrics{
 if(post.workvivo_metrics)return post.workvivo_metrics;
 const native=post.platform==='Workvivo'?post:posts.find(p=>p.platform==='Workvivo'&&p.id===post.workvivo_record_id);
 if(!native)return {};
 return {likes:metricReading(native,'likes'),comments:metricReading(native,'comments'),shares:metricReading(native,'shares'),views:metricReading(native,'views'),impressions:null,recordedAsOf:native.metrics_measured_at?.slice(0,10)||''};
}
export const hasWorkvivoMeasurements=(post:Post)=>!!post.workvivo_metrics&&workvivoMetricKeys.some(key=>post.workvivo_metrics?.[key]!=null);
export function validateWorkvivoPublication(post:Post,posts:Post[],previous?:Post){
 const identity=workvivoUrlIdentity(post.workvivo_url);if(!post.is_workvivo_associated||!identity||!['Facebook','Instagram'].includes(post.platform))return;
 const current=[...new Map(posts.map(row=>[row.id,row])).values()],other=current.find(row=>row.id!==post.id&&row.is_workvivo_associated&&['Facebook','Instagram'].includes(row.platform)&&workvivoUrlIdentity(row.workvivo_url)===identity);
 if(other&&(!previous?.is_workvivo_associated||workvivoUrlIdentity(previous.workvivo_url)!==identity))throw Error('This Workvivo publication is already linked to '+other.title+'. Edit Workvivo Details & Metrics on that original post instead.');
}
export function prepareWorkvivoMeasurements(post:Post,previous?:Post,importing=false):Post{
 const next={...post};
 for(const key of ['workvivo_metrics','workvivo_publication_date','workvivo_record_id','is_workvivo_associated','workvivo_category','workvivo_url','workvivo_caption'] as const){if(previous&&(importing||next[key]===undefined))Object.assign(next,{[key]:previous[key]});}
 if(next.workvivo_publication_date!==undefined&&next.workvivo_publication_date!==''&&!validWorkvivoDate(next.workvivo_publication_date))throw Error('Choose a valid Workvivo Publication Date.');
 if(next.workvivo_metrics!==undefined)next.workvivo_metrics=validateWorkvivoMetrics(next.workvivo_metrics);
 if(previous?.is_workvivo_associated&&next.is_workvivo_associated===false&&(hasWorkvivoMeasurements(previous)||previous.workvivo_record_id)&&next.workvivo_unlink_confirmed!==true)throw Error('Confirm removal from Workvivo reporting. Saved measurements and history will be retained.');
 if(previous?.is_workvivo_associated&&next.is_workvivo_associated===false){next.workvivo_metrics=previous.workvivo_metrics;next.workvivo_record_id=previous.workvivo_record_id;}
 delete next.workvivo_unlink_confirmed;return next;
}
export function workvivoMetricHistory(post:Post,previous:Post|undefined,now:string):Change[]{
 if(!['Facebook','Instagram'].includes(post.platform)||!post.workvivo_metrics&&!previous?.workvivo_metrics&&post.is_workvivo_associated===previous?.is_workvivo_associated)return [];
 if(JSON.stringify(post.workvivo_metrics)===JSON.stringify(previous?.workvivo_metrics)&&post.is_workvivo_associated===previous?.is_workvivo_associated)return [];
 const id='workvivo-metrics-'+crypto.randomUUID();return [{type:'upsert',record:{id,kind:'workvivo_metric_snapshot',payload:{id,postId:post.id,recordedAt:now,previous:previous?.workvivo_metrics||null,current:post.workvivo_metrics||null,associated:post.is_workvivo_associated===true,previouslyAssociated:previous?.is_workvivo_associated===true},updatedAt:now}}];
}
