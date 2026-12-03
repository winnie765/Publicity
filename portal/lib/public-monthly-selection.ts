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
export type MonthlyPublicSelection=ReturnType<typeof completedPublicMonth>&{storyId:string|null;status:'selected'|'empty'|'withdrawn'|'unavailable'|'preview';selectedAt:string|null};
type FrozenSelection={version:1;displayMonth:string;publicationMonth:string;start:string;end:string;postId:string|null;identity:string|null;storyId:string|null;score:number|null;selectedAt:string};
function validSnapshot(row:StoredRecord|undefined,period:ReturnType<typeof completedPublicMonth>):row is StoredRecord&{payload:FrozenSelection}{
 const p=row?.payload;return row?.kind===monthlySelectionKind&&p?.version===1&&p.displayMonth===period.displayMonth&&p.publicationMonth===period.publicationMonth&&p.start===period.start&&p.end===period.end&&typeof p.selectedAt==='string'&&(p.postId===null&&p.identity===null&&p.score===null||typeof p.postId==='string'&&typeof p.identity==='string'&&typeof p.score==='number'&&Number.isFinite(p.score)&&p.score>=0);
}
/** INSERT-only persistence arbitrates concurrent serverless instances. Never overwrite a winner. */
export async function monthlyPublicSelection(store:Storage,ranked:PublicRankedPost[],today:string,persist=false):Promise<MonthlyPublicSelection>{
 const period=completedPublicMonth(today),id=prefix+period.displayMonth;
 const read=async()=>store.readRecord?await store.readRecord(id):(await store.readRecords([monthlySelectionKind])).find(r=>r.id===id);
 let existing:StoredRecord|null|undefined;
 try{existing=await read();}catch{return {...period,storyId:null,status:'unavailable',selectedAt:null};}
 const winner=ranked.find(row=>row.publicationDate>=period.start&&row.publicationDate<=period.end);
 if(!existing&&!persist)return {...period,storyId:winner?.storyId||null,status:'preview',selectedAt:null};
 if(!existing){
  const payload:FrozenSelection={version:1,...period,postId:winner?.postId||null,identity:winner?.identity||null,storyId:winner?.storyId||null,score:winner?.score??null,selectedAt:new Date().toISOString()};
  try{const record={id,kind:monthlySelectionKind,payload,updatedAt:payload.selectedAt};if(store.insertPublicMonthlySelection)existing=await store.insertPublicMonthlySelection(record);else {await store.apply([{type:'insert',record}]);existing=record;}}
  catch{try{existing=await read();}catch{/* Fail closed: an unpersisted winner must not appear frozen. */}}
 }
 if(!validSnapshot(existing||undefined,period))return {...period,storyId:null,status:'unavailable',selectedAt:null};
 const p=existing!.payload as FrozenSelection;
 if(p.postId===null)return {...period,storyId:null,status:'empty',selectedAt:p.selectedAt};
 const current=ranked.find(row=>row.postId===p.postId&&row.identity===p.identity&&row.publicationDate>=period.start&&row.publicationDate<=period.end);
 return {...period,storyId:current?.storyId||null,status:current?'selected':'withdrawn',selectedAt:p.selectedAt};
}
export function featuredPublicIds(ranked:PublicRankedPost[],monthly:MonthlyPublicSelection){
 const all=ranked.map(row=>row.storyId),without=all.filter(id=>id!==monthly.storyId);
 return (monthly.storyId&&without.length>=6?without:all).slice(0,6);
}
