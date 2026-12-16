import {unstable_cache,revalidateTag} from 'next/cache.js';
import {getStorage} from './storage';
import {loadData} from './data-service';
import {computeAnalyticsAggregates} from './analytics-aggregates';

export const workspaceDataCacheTag='workspace-data-v1';
/** Analytics/followers API data is cached for ten minutes; any data write
 * invalidates it immediately (see invalidateWorkspaceDataCache callers), so
 * staff never see stale numbers after importing, uploading or editing. */
export const workspaceDataCacheSeconds=600;

export type WorkspaceDataScope='core'|'config'|'followers'|'social';

const cachedWorkspaceSnapshot=unstable_cache(async(scope:WorkspaceDataScope)=>{
 const store=getStorage();
 const auditRead=scope==='config'?Promise.resolve([] as Awaited<ReturnType<typeof store.readAudit>>):store.readAudit();
 const [data,audit]=await Promise.all([loadData({...store,readAudit:()=>auditRead},scope),auditRead]);
 return {...data,
  aggregates:scope==='config'?null:computeAnalyticsAggregates(data),
  dataGeneratedAt:new Date().toISOString(),
  lastSuccessfulImportAt:audit.filter(a=>a.action==='Import workbook configuration').map(a=>a.date).sort().at(-1),
  audit:audit.filter(a=>!a.action.startsWith('Security: ')).map(a=>({...a,actor:a.action.toLowerCase().includes('import')?'Workbook upload':'Data update'}))};
},['workspace-data-v1'],{tags:[workspaceDataCacheTag],revalidate:workspaceDataCacheSeconds});

export function cachedWorkspaceData(scope:WorkspaceDataScope){return cachedWorkspaceSnapshot(scope);}

/** Called only after an authorised successful data write. */
export function invalidateWorkspaceDataCache(){
 try{revalidateTag(workspaceDataCacheTag);}catch{
  // Non-Next test/alternate runtimes have no incremental cache. TTL remains the fallback.
  console.warn('Workspace data cache invalidation unavailable in this runtime.');
 }
}
