import {previousFollowerMonth} from '../lib/follower-months';
import {followerAccounts,followerSeries} from './follower-accounts';
import {accountFollowerAnalytics} from './facebook-follower-analytics';
import type {Dataset} from './model';

export function followerComparison(data:Dataset,start?:string,end?:string){
 return followerAccounts(data).map(account=>{
  const history=followerSeries(data,'account',account.name,end),analytics=accountFollowerAnalytics(history.snapshots,[],history.raw,account.name,end,start);

  const rows=analytics.rows.filter(r=>(!start||r.key>=start.slice(0,7))&&(!end||r.key<=end.slice(0,7)));
  const latest=rows.at(-1),snapshot=latest?.date?history.snapshots.find(s=>s.date===latest.date):undefined,previousMonth=latest?analytics.rows.find(r=>r.key===previousFollowerMonth(latest.key)):undefined,previous=previousMonth?.date?history.snapshots.find(s=>s.date===previousMonth.date):undefined;
  const prior=latest?analytics.rows.filter(r=>r.key<latest.key).at(-1):undefined;
  const momentum=latest?.growthPercentage!=null&&prior?.growthPercentage!=null?latest.growthPercentage-prior.growthPercentage:null;
  return {...account,snapshot,previous,growth:latest?.growth,growthPercentage:latest?.growthPercentage,monthlyRate:latest?.growthPercentage,momentum,rows};
 });
}
