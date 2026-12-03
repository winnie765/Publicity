import type {Storage,StoredRecord} from './storage-contract';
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
export type MonthlyPublicSelection=ReturnType<typeof completedPublicMonth>&{storyIds:string[];/** First visible selection, retained for older consumers. */storyId:string|null;withdrawnCount?:number;status:'selected'|'empty'|'withdrawn'|'unavailable'|'preview';selectedAt:string|null};
type FrozenPost=Pick<PublicRankedPost,'postId'|'identity'|'storyId'|'score'>;
type FrozenSelection={version:2;displayMonth:string;publicationMonth:string;start:string;end:string;posts:FrozenPost[];selectedAt:string};
function validSnapshot(row:StoredRecord|undefined,period:ReturnType<typeof completedPublicMonth>):row is StoredRecord&{payload:FrozenSelection}{
 const p=row?.payload;return row?.kind===monthlySelectionKind&&p?.version===2&&p.displayMonth===period.displayMonth&&p.publicationMonth===period.publicationMonth&&p.start===period.start&&p.end===period.end&&typeof p.selectedAt==='string'&&Array.isArray(p.posts)&&p.posts.length<=6&&new Set(p.posts.map((r:FrozenPost)=>r?.postId)).size===p.posts.length&&new Set(p.posts.map((r:FrozenPost)=>r?.identity)).size===p.posts.length&&p.posts.every((r:FrozenPost)=>r&&typeof r.postId==='string'&&typeof r.storyId==='string'&&typeof r.identity==='string'&&typeof r.score==='number'&&Number.isFinite(r.score)&&r.score>=0);
}
export function monthlyCandidates(ranked:PublicRankedPost[],period:ReturnType<typeof completedPublicMonth>){return ranked.filter(row=>row.publicationDate>=period.start&&row.publicationDate<=period.end).slice(0,6);}
/** INSERT-only v2 list; old single-winner snapshots remain unchanged for rollback. */
export async function monthlyPublicSelection(store:Storage,ranked:PublicRankedPost[],today:string,persist=false):Promise<MonthlyPublicSelection>{
 const period=completedPublicMonth(today),id=prefix+'top-six-'+period.displayMonth;
 const result=(storyIds:string[],status:MonthlyPublicSelection['status'],selectedAt:string|null,withdrawnCount=0):MonthlyPublicSelection=>({...period,storyIds,storyId:storyIds[0]||null,status,selectedAt,withdrawnCount});
 const read=async()=>store.readRecord?await store.readRecord(id):(await store.readRecords([monthlySelectionKind])).find(r=>r.id===id);
 let existing:StoredRecord|null|undefined;
 try{existing=await read();}catch{return result([],'unavailable',null);}
 const candidates=monthlyCandidates(ranked,period);
 if(!existing&&!persist)return result(candidates.map(r=>r.storyId),'preview',null);
 if(!existing){
  const payload:FrozenSelection={version:2,...period,posts:candidates.map(({postId,identity,storyId,score})=>({postId,identity,storyId,score})),selectedAt:new Date().toISOString()};
  try{const record={id,kind:monthlySelectionKind,payload,updatedAt:payload.selectedAt};if(store.insertPublicMonthlySelection)existing=await store.insertPublicMonthlySelection(record);else {await store.apply([{type:'insert',record}]);existing=record;}}
  catch{try{existing=await read();}catch{/* Fail closed when persistence cannot be confirmed. */}}
 }
 if(!validSnapshot(existing||undefined,period))return result([],'unavailable',null);
 const p=existing!.payload as FrozenSelection;
 if(!p.posts.length)return result([],'empty',p.selectedAt);
 const visible=p.posts.flatMap(saved=>{const current=ranked.find(row=>row.postId===saved.postId&&row.identity===saved.identity&&row.publicationDate>=period.start&&row.publicationDate<=period.end);return current?[current.storyId]:[];});
 return result(visible,visible.length?'selected':'withdrawn',p.selectedAt,p.posts.length-visible.length);
}
export function featuredPublicIds(ranked:PublicRankedPost[],monthly:MonthlyPublicSelection){
 const all=ranked.map(row=>row.storyId),monthlyIds=new Set(monthly.storyIds||[monthly.storyId].filter(Boolean)),without=all.filter(id=>!monthlyIds.has(id));
 return (monthlyIds.size&&without.length>=6?without:all).slice(0,6);
}
