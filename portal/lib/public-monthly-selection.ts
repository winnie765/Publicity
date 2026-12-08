import type {Storage} from './storage-contract';
import type {PublicRankedPost} from './public-engagement-ranking';
export const monthlySelectionKind='public_monthly_selection';
const prefix='public-monthly-selection-';
export const isMonthlySelectionId=(id:unknown)=>typeof id==='string'&&id.startsWith(prefix);
export function singaporeDate(now=new Date()){return now.toLocaleDateString('en-CA',{timeZone:'Asia/Singapore'});}
export function completedPublicMonth(today:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||!Number.isFinite(Date.parse(today))||new Date(today+'T00:00:00Z').toISOString().slice(0,10)!==today)throw Error('Invalid public reporting date.');
 const displayMonth=today.slice(0,7),first=new Date(displayMonth+'-01T00:00:00Z');first.setUTCDate(0);
 const end=first.toISOString().slice(0,10),publicationMonth=end.slice(0,7),start=publicationMonth+'-01';
 return {displayMonth,publicationMonth,start,end,label:new Intl.DateTimeFormat('en-SG',{month:'long',year:'numeric',timeZone:'Asia/Singapore'}).format(new Date(start+'T00:00:00Z'))};
}
export type MonthlyPublicSelection=ReturnType<typeof completedPublicMonth>&{storyIds:string[];/** First visible selection, retained for older consumers. */storyId:string|null;withdrawnCount?:number;status:'selected'|'empty';selectedAt:string|null};
export function monthlyCandidates(ranked:PublicRankedPost[],period:ReturnType<typeof completedPublicMonth>){return ranked.filter(row=>row.publicationDate>=period.start&&row.publicationDate<=period.end).slice(0,6);}
/** Ranked live on every check, like Featured Posts: the previous completed month's top six by recorded likes/reactions plus comments. No snapshot is read or saved, so new posts and updated figures change the list, and an empty month fills in as soon as eligible posts appear. Older saved monthly selections stay in storage but no longer control what is shown. The `persist` argument is kept for older callers and is ignored. */
export async function monthlyPublicSelection(_store:Storage,ranked:PublicRankedPost[],today:string,_persist=false):Promise<MonthlyPublicSelection>{
 void _store;void _persist;
 const period=completedPublicMonth(today),candidates=monthlyCandidates(ranked,period),storyIds=candidates.map(r=>r.storyId);
 return {...period,storyIds,storyId:storyIds[0]||null,status:storyIds.length?'selected':'empty',selectedAt:null,withdrawnCount:0};
}
export function featuredPublicIds(ranked:PublicRankedPost[],monthly:MonthlyPublicSelection){
 const all=ranked.map(row=>row.storyId),monthlyIds=new Set(monthly.storyIds||[monthly.storyId].filter(Boolean)),without=all.filter(id=>!monthlyIds.has(id));
 return (monthlyIds.size&&without.length>=6?without:all).slice(0,6);
}
