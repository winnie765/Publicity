import type {Config,Post} from '../app/model';
import {participatingAccounts,postBrands} from './internal-brand-links';
import {publicationAnalyticsPosts} from './post-identity';
import {interactionReading,recordedInteractionLabel,summariseValues} from './post-measurements';

// Descriptive concentration flag, not a statistical test or a matched-peer score.
export const highContributionRule={minimumMeasured:3,minimumShare:0.5} as const;
const valid=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function singaporeToday(now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
export function monthCoverage(month:string,start:string,end:string,now=new Date()){
 const first=month+'-01',last=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7)),0)).toISOString().slice(0,10),today=singaporeToday(now),from=start>first?start:first,to=end<last?end:last;
 const full=from===first&&to===last&&last<today;
 const label=full?'Full Month':month===today.slice(0,7)&&from===first&&to<=today?'Month to Date':'Partial Month';
 return {label,full,from,to,today,hasFutureDates:to>today};
}
export function monthlyPerformance(posts:Post[],start:string,end:string,now=new Date(),config?:Config){
 const brandsOf=(p:Post)=>config?postBrands(p,config):[p.brand];
 if(!valid(start)||!valid(end)||start>end)return [];
 const seen=new Set<string>(),source=publicationAnalyticsPosts(posts).filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return ['Facebook','Instagram'].includes(p.platform)&&p.status!=='draft'&&valid(p.date);});
 const groups=[...new Map(source.flatMap(p=>brandsOf(p).map(brand=>({platform:p.platform,brand}))).map(g=>[JSON.stringify([g.platform,g.brand]),g])).values()].sort((a,b)=>a.platform.localeCompare(b.platform)||a.brand.localeCompare(b.brand));
 const months:string[]=[];for(let month=start.slice(0,7);month<=end.slice(0,7)&&months.length<2400;){months.push(month);const d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);month=d.toISOString().slice(0,7);}
 return months.flatMap(month=>groups.map(group=>{
  const rows=source.filter(p=>p.platform===group.platform&&brandsOf(p).includes(group.brand)&&p.date.startsWith(month)&&p.date>=start&&p.date<=end),measured=rows.flatMap(p=>{const reading=interactionReading(p);return reading.value===null?[]:[{post:p,...reading,value:reading.value}];}),stats=summariseValues(measured.map(r=>r.value));
  const sorted=[...measured].sort((a,b)=>b.value-a.value||a.post.id.localeCompare(b.post.id)),leader=sorted[0],share=leader&&stats.total!==null&&stats.total>0?leader.value/stats.total:null;
  const outlier=leader&&measured.length>=highContributionRule.minimumMeasured&&share!==null&&share>=highContributionRule.minimumShare?{id:leader.post.id,date:leader.post.date,account:leader.post.account,value:leader.value,share,otherMeasured:measured.length-1,supplementaryAverage:(stats.total!-leader.value)/(measured.length-1),sourceHref:'/workspace/posts?view='+encodeURIComponent(leader.post.id),tied:measured.filter(r=>r.value===leader.value).length}:null;
  const definitions=[...new Set(measured.map(r=>recordedInteractionLabel(r.basis,group.platform)))];
  return {...group,month,...monthCoverage(month,start,end,now),posts:rows.length,measured:measured.length,missing:rows.length-measured.length,total:stats.total,average:stats.average,accounts:[...new Set(rows.map(r=>config?participatingAccounts(r,config).find(a=>a.brand===group.brand)?.name||r.account:r.account))].sort(),definitions,sourceIds:rows.map(r=>r.id),futurePosts:rows.filter(r=>r.date>singaporeToday(now)).length,status:!rows.length?'No published posts':!measured.length?'Posts saved; interactions not recorded':measured.length<rows.length?'Incomplete measurements':'All saved posts measured',outlier};
 }));
}
export type MonthlyPerformance=ReturnType<typeof monthlyPerformance>[number];
export function monthlyPointDescription(rows:MonthlyPerformance[],month:string,platform?:string,brand?:string){return rows.filter(r=>r.month===month&&(!platform||r.platform===platform)&&(!brand||r.brand===brand)).map(r=>`${r.month} | ${r.platform} / ${r.brand} | ${r.posts} published posts | ${r.measured} measured | Total recorded interactions: ${r.total===null?'Not recorded':r.total} | Average interactions: ${r.average===null?'Not recorded':new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(r.average)} | ${r.label} | ${r.status} | ${r.accounts.join(', ')} | ${r.definitions.join('; ')}`).join('\n');}
