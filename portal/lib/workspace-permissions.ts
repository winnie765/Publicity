import type {WorkspaceAccount,StaffPermission} from './workspace-account-types';
import {getStorage} from './storage';

export async function accountRequestAllowed(request:Request,account:WorkspaceAccount){
 const initialPath=new URL(request.url).pathname;if(account.mustChangePassword&&!['/workspace/account','/api/account/password','/api/session'].includes(initialPath))return false;
 if(account.role==='administrator')return true;
 const has=(permission:StaffPermission)=>account.permissions.includes(permission);
 const path=new URL(request.url).pathname,write=!['GET','HEAD'].includes(request.method);
 if(path==='/workspace/account'||path==='/api/account/password'||path==='/api/session')return true;
 if(path==='/workspace/admin/security')return false;
 if(path.startsWith('/api/staff-accounts')||path.startsWith('/api/authorised-users')||path.startsWith('/workspace/settings'))return !write;
 if(path.startsWith('/workspace')){
  if(path==='/workspace'||path==='/workspace/user-guide')return true;
  if(/\/(analytics|top-hits|followers|workvivo|compare|outreach)(\/|$)/.test(path))return has('analytics');
  if(/\/(posts|records|trash)(\/|$)/.test(path))return has('posts');
  if(/\/(assistant|analyst|dashboard-builder|advisor|insights)(\/|$)/.test(path))return has('ai');
  if(/\/content(\/|$)/.test(path))return has('analytics');

  if(/\/industry-trends(\/|$)/.test(path))return has('industry');
  if(/\/(site-manager|publishing)(\/|$)/.test(path))return has('publicSite');
  if(/\/reports(\/|$)/.test(path))return has('reports');
  if(/\/(import|admin)(\/|$)/.test(path))return has('dataManagement');
  return false;
 }
 if(path==='/api/data'&&!write)return true; // Shared analytics/master-data read model, no authentication records.
 if(path==='/api/data'||path==='/api/records'||path==='/api/workspace'){
  if(!write)return path==='/api/records'?has('posts'):has('publicSite');
  let body;try{const raw=await request.clone().text();if(raw.length>2_000_000)return false;body=JSON.parse(raw);}catch{return false;}
  if(['config','configure','deleteAll','clear','upgradeStructure','deleteAllData','setConfig'].includes(body.action)||['retention','purge'].includes(body.operation))return false;
  if(path==='/api/data'){
   if(['associateWorkvivo','followerSnapshot','facebookFollower','deleteFollowerSnapshot','deleteFacebookFollower'].includes(body.action))return has('posts');
   if(body.action==='delete')return ['posts','followers','interactions','kpis'].includes(body.kind)&&has('posts');
   if(body.action==='import')return has('dataManagement');
   if(body.action!=='upsert')return false;
   return ['posts','followers','interactions','kpis'].includes(body.kind)&&has('posts');
  }
  if(path==='/api/workspace')return ['publication','event','partner','programme','impact'].includes(body.kind)&&has('publicSite');
  if(['save','metrics'].includes(body.operation))return body.operation==='metrics'?has('posts'):kindAllowed(body.kind,has);
  if(!['delete','archive','restore','update'].includes(body.operation)||!Array.isArray(body.ids)||body.ids.length>100)return false;
  const store=getStorage(),rows=store.readRecordsByIds?await store.readRecordsByIds(body.ids):await store.readRecords();
  return body.ids.length>0&&body.ids.every((id:string)=>{const row=rows.find(r=>r.id===id);return row&&kindAllowed(['trash','archive'].includes(row.kind)?row.payload.original?.kind:row.kind,has);});
 }
 if(/\/api\/(upload|video|media)(\/|$)/.test(path))return has('posts')||has('publicSite');
 if(/\/api\/(site-manager)(\/|$)/.test(path))return has('publicSite');
 if(/\/api\/(reports|report-management)(\/|$)/.test(path))return has('reports');
 if(/\/api\/(industry-trends|public-post-intelligence)(\/|$)/.test(path))return has('industry');

 if(/\/api\/(intelligence|advisor|content-writing|content-studio|content-intelligence|social-analyst|dashboard-intelligence|dashboard-creator)(\/|$)/.test(path))return has('ai');
 if(/\/api\/(post-content|workvivo-interactions|workvivo-metrics)(\/|$)/.test(path))return has('posts');
 return false;
}
function kindAllowed(kind:string,has:(permission:StaffPermission)=>boolean){
 if(['posts','followers','interactions','workvivo_interaction','kpis'].includes(kind))return has('posts');

 if(['public_content','public_event','public_partner','programme_profile','community_impact'].includes(kind))return has('publicSite');
 return false;
}
