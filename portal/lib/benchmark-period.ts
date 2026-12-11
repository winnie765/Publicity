export type PeriodMode='custom'|'mom'|'qoq'|'yoy';
const iso=(d:Date)=>d.toISOString().slice(0,10),day=86400000;
const valid=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&iso(new Date(s))===s;
const last=(s:string)=>iso(new Date(Date.UTC(Number(s.slice(0,4)),Number(s.slice(5,7)),0)));
const addDays=(s:string,n:number)=>iso(new Date(Date.parse(s)+n*day));
function shift(s:string,months:number){const d=new Date(s+'T00:00:00Z'),n=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-months);d.setUTCDate(Math.min(n,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));return iso(d);}
const quarterStart=(s:string)=>s.slice(0,4)+'-'+String(Math.floor((Number(s.slice(5,7))-1)/3)*3+1).padStart(2,'0')+'-01';
export const comparisonMode=(value:unknown):PeriodMode=>value==='mom'||value==='qoq'||value==='yoy'?value:'custom';
export function reportingLabel(start:string,end:string){
 if(start.endsWith('-01-01')&&end===start.slice(0,4)+'-12-31')return start.slice(0,4);
 if(start===quarterStart(start)&&end===last(shift(start,-2)))return 'Q'+(Math.floor((Number(start.slice(5,7))-1)/3)+1)+' '+start.slice(0,4);
 if(start.endsWith('-01')&&start.slice(0,7)===end.slice(0,7)&&end===last(end))return new Intl.DateTimeFormat('en-SG',{month:'long',year:'numeric',timeZone:'Asia/Singapore'}).format(new Date(start+'T12:00:00Z'));
 return start+' to '+end;
}
/** Inclusive civil dates. UTC arithmetic represents Singapore calendar dates, not instants. */
export function benchmarkPeriod(start:string,end:string,mode:PeriodMode='custom',asOf=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())){
 if(!['custom','mom','qoq','yoy'].includes(mode))throw Error('Choose a supported comparison mode.');
 if(!valid(start)||!valid(end)||start>end||!valid(asOf))throw Error('Choose a valid reporting date range.');
 const duration=(Date.parse(end)-Date.parse(start))/day+1,fullMonth=start.endsWith('-01')&&start.slice(0,7)===end.slice(0,7)&&end===last(end),fullYear=start.endsWith('-01-01')&&end===start.slice(0,4)+'-12-31',fullQuarter=start===quarterStart(start)&&end===last(shift(start,-2));
 const effective=mode==='custom'?(fullQuarter?'qoq':fullYear?'yoy':fullMonth||start.endsWith('-01')&&start.slice(0,7)===end.slice(0,7)?'mom':'custom'):mode;
 let previousStart:string,previousEnd:string,label:string,calendar=false,reason='';
 if(effective==='qoq'){
  const first=quarterStart(start);previousStart=shift(first,3);previousEnd=addDays(first,-1);label='Quarter-on-Quarter';
  if(fullQuarter)calendar=true;
  else if(start===first&&quarterStart(end)===first){previousEnd=addDays(previousStart,duration-1);label='Quarter-to-Date';if(previousEnd>=first)reason='The preceding quarter has fewer elapsed days; comparison withheld.';}
  else reason='Select a complete calendar quarter or a quarter-to-date range starting on 1 January, 1 April, 1 July or 1 October. A single selected month is not a quarter.';
 }else if(effective==='custom'){previousStart=addDays(start,-duration);previousEnd=addDays(start,-1);label='Previous equal-length period';}
 else {const months=effective==='yoy'?12:1;previousStart=shift(start,months);previousEnd=shift(end,months);calendar=effective==='yoy'?(fullMonth||fullQuarter||fullYear):fullMonth;if(calendar)previousEnd=last(previousEnd);label=effective==='yoy'?'Year-on-Year':'Month-on-Month';}
 calendar=calendar&&end<asOf;
 const previousDuration=(Date.parse(previousEnd)-Date.parse(previousStart))/day+1;
 if(end>asOf)reason='The selected period extends beyond today in Singapore; a completed-period comparison is unavailable.';
 if(previousEnd>=start)reason='Comparison withheld: reporting periods overlap.';
 if(!calendar&&duration!==previousDuration&&!reason)reason='Comparison withheld: corresponding partial dates produce unequal observation windows, including shorter-month clipping.';
 const eligible=!reason,partial=!calendar,labelWithPartial=partial&&effective!=='custom'&&label!=='Quarter-to-Date'?label+' (partial period)':label;
 const summary=reportingLabel(start,end)+' compared with '+reportingLabel(previousStart,previousEnd)+(partial?' (partial periods)':'')+(!eligible?' - comparison unavailable':'');
 return {start,end,previousStart,previousEnd,label:labelWithPartial,duration,previousDuration,eligible,calendar,partial,summary,note:reason|| (calendar?'Full calendar periods; calendar day counts can differ.':'Matching elapsed observation windows; accumulated measurement ages can still differ.')};
}
