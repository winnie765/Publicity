import type {Dataset,Follower} from './model';
import {dimensions} from './account-structure';
import {latestFollower,verifiedFollowerDate} from './follower-snapshots';
export type FollowerAccount={name:string;platform:string;brand?:string};
export const defaultFollowerAccounts:FollowerAccount[]=['Facebook','Instagram'].flatMap(platform=>['SEEN','GLOW','Longevity Courtyard'].map(brand=>({name:platform+' '+brand,platform,brand})));
export function followerAccount(platform:string,label:string){const brand=dimensions(label).brand;return brand==='Unclassified'?{name:label,platform}:{name:platform+' '+brand,platform,brand};}
export function followerAccounts(data:Dataset){
 const historical=data.followers.map(f=>({name:f.account,platform:f.platform||data.config.accounts.find(a=>a.name===f.account)?.platform||'',brand:f.accountBrand||dimensions(f.account).brand}));
 const configured=[...data.config.accounts,...(data.config.followerAccounts||[])].filter(a=>['Facebook','Instagram'].includes(a.platform));
 const seeds=configured.length||historical.length?[]:defaultFollowerAccounts;
 return Array.from(new Map([...seeds,...configured,...historical].map(a=>[a.name,a])).values()).filter(a=>a.platform==='Facebook'||a.platform==='Instagram');
}
export function accountSnapshots(rows:Follower[]){if(new Set(rows.map(f=>f.account)).size>1)throw Error("Select one account before calculating follower history.");return [...new Set(rows.map(f=>f.date))].sort().flatMap(date=>{const f=latestFollower(rows.filter(f=>f.date===date));return f?[{id:f.id,date,followers:f.followers,createdAt:'',updatedAt:(f as Follower&{updatedAt?:string}).updatedAt||'',account:f.account}]:[];});}
// Brand totals use the latest known count for each component account as of a date.
// Before every component has an observation, the total is unavailable.
export function followerSeries(data:Dataset,view:'account'|'brand',selection:string,cutoff='9999-12-31'){
 const accounts=followerAccounts(data).filter(a=>view==='account'?a.name===selection:a.brand===selection);
 const raw=data.followers.filter(f=>accounts.some(a=>a.name===f.account&&(!f.platform||a.platform===f.platform))&&f.date<=cutoff);
 const coverage=accounts.map(a=>({...a,snapshot:latestFollower(raw.filter(f=>f.account===a.name),cutoff)}));
 const snapshots=view==='account'?accountSnapshots(raw):[...new Set(raw.filter(verifiedFollowerDate).map(f=>f.date))].sort().flatMap(date=>{const parts=accounts.map(a=>latestFollower(raw.filter(f=>f.account===a.name),date));return accounts.length&&parts.every(Boolean)?[{id:selection+'-'+date,date,followers:parts.reduce((n,f)=>n+f!.followers,0),createdAt:'',updatedAt:'',account:selection}]:[];});
 return {accounts,raw,snapshots,coverage,latest:snapshots.at(-1),complete:!!accounts.length&&coverage.every(c=>!!c.snapshot)};
}

/** Monthly charts never carry a missing component into a different month.
 * Existing as-of dashboard/report totals retain their explicitly labelled policy. */
export function monthlyFollowerSeries(data:Dataset,view:'account'|'brand',selection:string,cutoff='9999-12-31'){
 const history=followerSeries(data,view,selection,cutoff);if(view==='account')return history;
 const months=[...new Set(history.raw.filter(verifiedFollowerDate).map(f=>f.date.slice(0,7)))].sort();
 const snapshots=months.flatMap(month=>{const parts=history.accounts.map(account=>latestFollower(history.raw.filter(f=>f.account===account.name&&f.date.startsWith(month))));return parts.length&&parts.every(Boolean)?[{id:selection+'-'+month,date:parts.map(p=>p!.date).sort().at(-1)!,followers:parts.reduce((sum,p)=>sum+p!.followers,0),createdAt:'',updatedAt:'',account:selection}]:[];});
 return {...history,snapshots,latest:snapshots.at(-1)};
}
