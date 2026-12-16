import type {Dataset} from '../app/model';
import {analyticalScope,analyticalTrend,defaultAnalyticalFilters,summarisePosts} from './analytical-dashboards';
import {postBrands} from './internal-brand-links';

/**
 * Pre-computed monthly / brand / platform totals for the default (unfiltered,
 * all-recorded-dates) analytics view, calculated on the server with the exact
 * same functions the browser used before, so every figure is identical.
 * Filtered views keep computing in the browser from the same records.
 */
export type AnalyticsAggregates={
 start:string;end:string;
 stats:ReturnType<typeof summarisePosts>;
 trend:ReturnType<typeof analyticalTrend>;
 platformRows:{platform:string;posts:number;measured:number;total:number|null;coverage:number|null;complete:number;average:number|null;views:{value:number|null;n:number};reach:{value:number|null;n:number}}[];
 brandRows:{brand:string;posts:number;measured:number;total:number|null;coverage:number|null;average:number|null}[];
 followerMonthly:{month:string;account:string;brand:string;platform:string;followers:number}[];
};

export function computeAnalyticsAggregates(data:Dataset):AnalyticsAggregates|null{
 const bounds=defaultAnalyticalFilters(data);
 if(!bounds.start||!bounds.end)return null;
 const posts=analyticalScope(data,{platform:'',account:'',brand:'',start:bounds.start,end:bounds.end}).selected;
 const platformRows=['Facebook','Instagram'].map(platform=>({platform,...summarisePosts(posts.filter(p=>p.platform===platform))}));
 // Brand rows include linked collaborations in full for each brand; the
 // organisation stats above still count each publication once.
 const brandRows=[...new Set(posts.flatMap(p=>postBrands(p,data.config)).filter(Boolean))].sort().map(brand=>{
  const stats=summarisePosts(posts.filter(p=>postBrands(p,data.config).includes(brand)));
  return {brand,posts:stats.posts,measured:stats.measured,total:stats.total,coverage:stats.coverage,average:stats.average};
 });
 // Latest recorded snapshot per account within each month (gaps stay gaps).
 const latest=new Map<string,AnalyticsAggregates['followerMonthly'][number]&{date:string}>();
 for(const row of data.followers){
  if(!row.date||typeof row.followers!=='number')continue;
  const month=row.date.slice(0,7),key=month+'|'+row.account,prior=latest.get(key);
  if(!prior||row.date>=prior.date)latest.set(key,{month,account:row.account,brand:row.accountBrand||'',platform:row.platform||'',followers:row.followers,date:row.date});
 }
 const followerMonthly=[...latest.values()].map(({date:_date,...row})=>row)
  .sort((a,b)=>a.month.localeCompare(b.month)||a.account.localeCompare(b.account));
 return {start:bounds.start,end:bounds.end,stats:summarisePosts(posts),
  trend:analyticalTrend(posts,bounds.start,bounds.end),platformRows,brandRows,followerMonthly};
}
