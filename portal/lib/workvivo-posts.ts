import {postUrlValue} from './original-post-url';
import type {Post} from '../app/model';
import {workvivoAudienceValues,workvivoMetricKeys,workvivoUrlIdentity} from './workvivo-metrics';
/** Reporting projection only; no new post records or external metric copying. */
export function workvivoPosts(posts:Post[]):Post[]{
 const owned=new Set(posts.filter(p=>['Facebook','Instagram'].includes(p.platform)).map(p=>p.workvivo_record_id).filter(Boolean));
 const projected=posts.flatMap(p=>{
  if(p.platform==='Workvivo')return owned.has(p.id)?[]:[p];
  if(!p.is_workvivo_associated||!['Facebook','Instagram'].includes(p.platform))return [];
  const native=posts.find(n=>n.id===p.workvivo_record_id&&n.platform==='Workvivo'),m=workvivoAudienceValues(p,posts);
  return [{...p,platform:'Workvivo',account:'Workvivo associated content',date:p.workvivo_publication_date||native?.date||p.date,topic:p.workvivo_category||'General Update',ecosystemCategory:p.workvivo_category,description:p.workvivo_caption||p.description,original_post_url:p.workvivo_url!==undefined?p.workvivo_url:native?postUrlValue(native):'',url:'',workvivo_metrics:m,likes:m.likes??0,comments:m.comments??0,shares:m.shares??0,views:m.views??undefined,reach:0,saves:0,followersGenerated:0,incentiveCost:0,engagementTotal:m.likes!=null&&m.comments!=null&&m.shares!=null?m.likes+m.comments+m.shares:undefined,reportedMetrics:workvivoMetricKeys.filter(k=>k!=='impressions'&&m[k]!=null),featuresKnown:false,taggedKnown:false,notes:'Workvivo audience measurements only. External engagement is excluded.'}];
 });
 const originalIds=new Set(posts.filter(p=>['Facebook','Instagram'].includes(p.platform)).map(p=>p.id)),chosen=new Map<string,Post>();
 const key=(p:Post)=>{const uri=workvivoUrlIdentity(postUrlValue(p));return uri?'url:'+uri:p.workvivo_record_id?'native:'+p.workvivo_record_id:'record:'+p.id;};
 for(const row of projected){const identity=key(row),prior=chosen.get(identity);if(!prior||originalIds.has(row.id)&&!originalIds.has(prior.id)||originalIds.has(row.id)===originalIds.has(prior.id)&&row.id.localeCompare(prior.id)<0)chosen.set(identity,row);}
 const selected=new Set([...chosen.values()].map(p=>p.id));return projected.filter(p=>selected.has(p.id));
}

