import type {Dataset} from '../app/model';
import {defaultAnalyticalFilters,type AnalyticalFilters} from './analytical-dashboards';

export function analyticalAccountOptions(data:Dataset,filters:Pick<AnalyticalFilters,'platform'|'brand'>){
 const rows=[...data.config.accounts,...(data.config.followerAccounts||[]),...data.posts.map(p=>({name:p.account,platform:p.platform,brand:p.brand})),...data.followers.map(f=>({name:f.account,platform:f.platform||data.config.accounts.find(a=>a.name===f.account)?.platform||'',brand:f.accountBrand||data.config.accounts.find(a=>a.name===f.account)?.brand}))];
 return [...new Map(rows.filter(a=>['Facebook','Instagram'].includes(a.platform)&&(!filters.platform||a.platform===filters.platform)&&(!filters.brand||a.brand===filters.brand)).map(a=>[a.name,a])).values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function validAnalyticalSelection(data:Dataset,filters:AnalyticalFilters):AnalyticalFilters{
 const next={...filters,platform:['Facebook','Instagram'].includes(filters.platform)?filters.platform:''};
 if(next.brand&&![...data.config.brands,...data.posts.map(p=>p.brand)].includes(next.brand))next.brand='';
 if(next.account&&!analyticalAccountOptions(data,next).some(a=>a.name===next.account))next.account='';
 return next;
}
/** Read each filter independently: a platform-only link must not depend on dates. */
export function analyticalFiltersFromQuery(data:Dataset,query:URLSearchParams,base=defaultAnalyticalFilters(data)):AnalyticalFilters{
 const next={...base};
 for(const key of ['platform','brand','account','location','start','end'] as const)if(query.has(key))next[key]=query.get(key)||'';
 if(next.platform==='All Platforms')next.platform='';
 return next;
}
export function analyticsQuery(filters:AnalyticalFilters,view?:string){
 return new URLSearchParams(Object.entries({...filters,...(view?{view}:{})}).filter((entry):entry is [string,string]=>typeof entry[1]==='string'&&entry[1]!==''));
}
export function legacyAnalyticsDestination(platform:'Facebook'|'Instagram',incoming:Record<string,string|string[]|undefined>){
 const query=new URLSearchParams();
 for(const key of ['brand','account','location','start','end','view']){const value=incoming[key];if(typeof value==='string')query.set(key,value);}
 query.set('platform',platform);
 return '/workspace/analytics?'+query.toString();
}
