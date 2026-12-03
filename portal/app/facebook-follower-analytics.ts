import {verifiedFollowerDate} from './follower-snapshots';
import {topHits,observed} from './top-hits';
import type {Post,Follower} from './model';
import type {AccountSnapshot} from '../lib/storage-contract';
const previous=(key:string,offset:number)=>{const d=new Date(key+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()-offset);return d.toISOString().slice(0,7)};
const percent=(change:number,base:number)=>base>0?change/base*100:null;
export function accountFollowerAnalytics(snapshots:AccountSnapshot[],posts:Post[],raw:Follower[]=[],label="Selected account",periodEnd?:string,periodStart?:string){
 raw=raw.filter(verifiedFollowerDate);
 const published=posts.filter(p=>['Facebook','Instagram'].includes(p.platform)&&p.status!=='draft'),hits=topHits(published).hits;
 const recordedDates=[...snapshots.map(r=>r.date),...raw.map(r=>r.date)];const dates=[...recordedDates,...(recordedDates.length&&periodEnd?[periodEnd]:[]),...(recordedDates.length&&periodStart?[periodStart]:[])].sort(),months:string[]=[];
 if(dates.length){let key=dates[0].slice(0,7);const last=dates.at(-1)!.slice(0,7);for(let i=0;key<=last&&i<2400;i++){months.push(key);const d=new Date(key+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);key=d.toISOString().slice(0,7);}}
 const byMonth=new Map(months.map(key=>{const records=snapshots.filter(r=>r.date.startsWith(key)).sort((a,b)=>b.date.localeCompare(a.date)),latestRaw=raw.filter(r=>r.date.startsWith(key)).sort((a,b)=>b.date.localeCompare(a.date))[0];return [key,records[0]&&(!latestRaw||records[0].date>=latestRaw.date)?records[0]:undefined];}));
 const rows=months.map(key=>{const current=byMonth.get(key),prior=byMonth.get(previous(key,1)),year=byMonth.get(previous(key,12)),older=byMonth.get(previous(key,2)),last=snapshots.filter(r=>r.date<(current?.date||'')).sort((a,b)=>b.date.localeCompare(a.date))[0];const growth=current&&prior?current.followers-prior.followers:null,priorGrowth=prior&&older?prior.followers-older.followers:null;return {key,month:new Date(key+'-02T12:00:00Z').toLocaleDateString('en-SG',{month:'short',year:'numeric'}),date:current?.date,followers:current?.followers,growth,growthPercentage:growth!==null&&prior?percent(growth,prior.followers):null,sincePrevious:current&&last?current.followers-last.followers:null,sincePreviousPercentage:current&&last?percent(current.followers-last.followers,last.followers):null,momChange:growth!==null&&priorGrowth!==null?growth-priorGrowth:null,yoyGrowth:current&&year?current.followers-year.followers:null,yoyPercentage:current&&year?percent(current.followers-year.followers,year.followers):null,topHits:hits.filter(p=>p.date.startsWith(key)).length};});
 const measured=rows.filter(r=>r.growth!==null),latest=rows.at(-1),six=latest?byMonth.get(previous(latest.key,6)):undefined;
 const findings:string[]=[];
 if(latest?.followers!==undefined&&six){const change=latest.followers-six.followers,pct=percent(change,six.followers);findings.push(''+label+' followers changed by '+change+' ('+(pct===null?'percentage unavailable':pct.toFixed(1)+'%')+') over six calendar months.');}
 if(measured.length){const avg=measured.reduce((n,r)=>n+r.growth!,0)/measured.length,best=[...measured].sort((a,b)=>b.growth!-a.growth!)[0];findings.push('Average monthly '+label+' follower change is '+avg.toFixed(1)+' across '+measured.length+' consecutive-month comparisons.');findings.push('The largest measured monthly change was '+best.growth+' in '+best.month+'.');}
 if(!measured.length)findings.push('Consecutive monthly saved records are needed to calculate monthly growth. Missing and conflicting months are not treated as zero.');
 const paired=measured.filter(r=>published.some(p=>p.date.startsWith(r.key)&&observed(p))),correlation:{n:number;r:number|null}={n:paired.length,r:null};
 if(paired.length>=4){const mx=paired.reduce((n,r)=>n+r.topHits,0)/paired.length,my=paired.reduce((n,r)=>n+r.growth!,0)/paired.length;let xy=0,xx=0,yy=0;for(const row of paired){const x=row.topHits-mx,y=row.growth!-my;xy+=x*y;xx+=x*x;yy+=y*y;}if(xx&&yy)correlation.r=xy/Math.sqrt(xx*yy);}
 const associations:string[]=[];
 if(correlation.r!==null)associations.push('Across '+correlation.n+' measured months with post records, '+label+' Top Hit count and follower change have Pearson r = '+correlation.r.toFixed(2)+'. This is an association, not evidence that the posts caused growth.');
 else associations.push('At least four paired months with varying Top Hit counts and follower changes are needed for a correlation estimate. Months with no recorded post activity are excluded.');
 const multi=paired.filter(r=>r.topHits>=2),other=paired.filter(r=>r.topHits<2);if(multi.length>=2&&other.length>=2)associations.push('Months with multiple '+label+' Top Hits average '+(multi.reduce((n,r)=>n+r.growth!,0)/multi.length).toFixed(1)+' new followers ('+multi.length+' months), versus '+(other.reduce((n,r)=>n+r.growth!,0)/other.length).toFixed(1)+' in '+other.length+' other measured months.');
 for(const key of ['type','topic'] as const)for(const name of [...new Set(hits.map(p=>p[key]))].filter(n=>n&&n!=='Unclassified')){const withContent=paired.filter(r=>hits.some(p=>p.date.startsWith(r.key)&&p[key]===name)),without=paired.filter(r=>!hits.some(p=>p.date.startsWith(r.key)&&p[key]===name));if(withContent.length>=3&&without.length>=3)associations.push('Months containing '+name+' '+label+' Top Hits average '+(withContent.reduce((n,r)=>n+r.growth!,0)/withContent.length).toFixed(1)+' new followers ('+withContent.length+' months), compared with '+(without.reduce((n,r)=>n+r.growth!,0)/without.length).toFixed(1)+' across '+without.length+' other measured months. Formats can coexist; this does not isolate their effect.');}
 const attributed=hits.filter(p=>p.followersGenerated>0&&(!p.reportedMetrics||p.reportedMetrics.includes('followersGenerated'))).sort((a,b)=>b.followersGenerated-a.followersGenerated);
 return {rows,latest,findings,associations,correlation,attributed};
}

// Compatibility for existing report consumers; calculations are account-independent.
export const facebookFollowerAnalytics=accountFollowerAnalytics;
