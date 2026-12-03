/** Calendar-only follower periods. No inferred counts or timezone shifts. */
export function followerMonthEnd(month:string){
 if(typeof month!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Choose a valid reporting month.');
 const date=new Date(month+'-01T00:00:00Z');date.setUTCMonth(date.getUTCMonth()+1);date.setUTCDate(0);
 return date.toISOString().slice(0,10);
}
export function latestCompletedFollowerMonth(today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Singapore'})){
 const month=today.slice(0,7);if(followerMonthEnd(month)===today)return month;
 const date=new Date(month+'-01T00:00:00Z');date.setUTCDate(0);return date.toISOString().slice(0,7);
}
export function previousFollowerMonth(month:string){const date=new Date(month+'-01T00:00:00Z');date.setUTCDate(0);return date.toISOString().slice(0,7);}
