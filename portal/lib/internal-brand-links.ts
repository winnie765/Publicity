import type {Config,Post} from '../app/model';
import {withMasterRegistry} from './master-relationships';
import type {Dataset} from '../app/model';
import type {Filters} from './intelligence/types';
import {publicationAnalyticsPosts} from './post-identity';
import {locationMatches} from './post-locations';
export function publishingBrand(post:Post,config:Config):string{
 const account=config.accounts.find(a=>a.platform===post.platform&&(post.account_id?config.masterRegistry?.accounts.find(e=>e.id===post.account_id)?.name===a.name:a.name===post.account));
 return account?.brand||post.brand;
}
export function internalBrandOptions(post:Post,config:Config){
 const registry=withMasterRegistry(config).masterRegistry!,owner=publishingBrand(post,config);
 return registry.brands.filter(b=>config.brands.includes(b.name)&&b.name!==owner&&b.name!=='Unclassified').sort((a,b)=>a.name.localeCompare(b.name,'en-SG'));
}
export function linkedBrandNames(post:Post,config:Config):string[]{
 const registry=withMasterRegistry(config).masterRegistry!;
 const names=(Array.isArray(post.linked_brand_ids)?post.linked_brand_ids:[]).map(id=>registry.brands.find(b=>b.id===id)?.name||'Unavailable brand ('+id+')');return [...new Set([...names,...collaborationAccounts(config).filter(a=>post.is_collaboration_post&&a.platform===post.platform&&post.collaborating_account_ids?.includes(a.id)).map(a=>a.brand).filter((name):name is string=>!!name)])];
}
export function postBrandAttribution(post:Post,brand:string,config:Config):'direct'|'linked'|null{
 if(publishingBrand(post,config)===brand)return 'direct';
 return post.is_collaboration_post&&(post.collaborating_account_ids===undefined&&linkedBrandNames(post,config).includes(brand)||participatingAccounts(post,config).some(a=>a.brand===brand&&postAccountAttribution(post,a.id,config)==='linked'))?'linked':null;
}
/** Every brand a post counts for in insights: the publishing brand plus each
 * linked collaboration brand (16 Dec 2026 decision: collaborations count in
 * full for both brands). Organisation-wide totals still count the post once
 * because they iterate publications, not brand attributions. */
export function postBrands(post:Post,config:Config):string[]{
 const candidates=[...new Set([publishingBrand(post,config),...config.brands])];
 return candidates.filter(brand=>postBrandAttribution(post,brand,config)!==null);
}
/** Insight-scope match: platform plus brand/account attribution, so a
 * collaboration counts for the linked brand and, where the participating
 * account is recorded, for that account too. Brand-only legacy links count
 * at brand level only. Unconfigured account names fall back to the recorded
 * account so historical records keep matching their own filter. */
export function matchesInsightScope(post:Post,config:Config,filters:{brand?:string;account?:string;platform?:string}):boolean{
 if(filters.platform&&post.platform!==filters.platform)return false;
 if(filters.account){
  const account=collaborationAccounts(config).find(a=>a.name===filters.account||a.id===filters.account);
  if(account){if(filters.brand&&account.brand!==filters.brand)return false;if(!postAccountAttribution(post,filters.account,config))return false;}
  else if(post.account!==filters.account)return false;
 }
 return !filters.brand||postBrandAttribution(post,filters.brand,config)!==null;
}
export function accountAttributionOrRecorded(post:Post,account:string,config:Config):boolean{
 return collaborationAccounts(config).some(a=>a.name===account||a.id===account)?postAccountAttribution(post,account,config)!==null:post.account===account;
}
export function linkedBrandScope(data:Dataset,filters:Filters):Post[]{
 return filters.brand||filters.account?publicationAnalyticsPosts(data.posts).filter(p=>(filters.account?postAccountAttribution(p,filters.account,data.config)==='linked':postBrandAttribution(p,filters.brand!,data.config)==='linked')&&locationMatches(p.location,filters.location)&&(!filters.platform||p.platform===filters.platform)&&matchesPostVisibility(p,data.config,filters)&&(!filters.start||p.date>=filters.start)&&(!filters.end||p.date<=filters.end)):[];
}
export function validateInternalBrandLinks(post:Post,config:Config,previous?:Post){
 if(post.linked_brand_ids===undefined)return;
 if(!Array.isArray(post.linked_brand_ids)||post.linked_brand_ids.length>100||new Set(post.linked_brand_ids).size!==post.linked_brand_ids.length||post.linked_brand_ids.some(id=>typeof id!=='string'||id.length>500))throw Error('Choose valid, distinct configured internal brands.');
 const allowed=new Set(internalBrandOptions(post,config).map(b=>b.id));
 for(const id of post.linked_brand_ids)if(!previous?.linked_brand_ids?.includes(id)&&(!post.is_collaboration_post||!allowed.has(id)))throw Error('Enable Collaboration Post and select another brand from Configuration.');
}

/** Configured account identities, shared by staff lists and explicit collaboration editors. */
export function collaborationAccounts(config:Config){const registry=withMasterRegistry(config).masterRegistry!;return config.accounts.flatMap(account=>{const entry=registry.accounts.find(e=>e.name===account.name);return entry?[{...account,id:entry.id}]:[];});}
export function participatingAccounts(post:Post,config:Config){return collaborationAccounts(config).filter(a=>a.platform===post.platform&&(a.id===post.account_id||a.name===post.account||post.is_collaboration_post===true&&post.collaborating_account_ids?.includes(a.id)));}
export function postAccountAttribution(post:Post,account:string,config:Config):'direct'|'linked'|null{const selected=collaborationAccounts(config).find(a=>a.name===account||a.id===account);if(!selected||selected.platform!==post.platform)return null;if(selected.id===post.account_id||selected.name===post.account)return 'direct';return post.is_collaboration_post&&post.collaborating_account_ids?.includes(selected.id)?'linked':null;}
export function matchesPostVisibility(post:Post,config:Config,filters:{brand?:string;account?:string;platform?:string}){const account=filters.account&&collaborationAccounts(config).find(a=>a.name===filters.account||a.id===filters.account);if(filters.platform&&post.platform!==filters.platform)return false;if(filters.account&&(!account||filters.brand&&account.brand!==filters.brand||!postAccountAttribution(post,filters.account,config)))return false;return !filters.brand||!!postBrandAttribution(post,filters.brand,config);}
export function collaborationNeedsReview(post:Post,config:Config){const brands=linkedBrandNames(post,config),accounts=participatingAccounts(post,config).filter(a=>postAccountAttribution(post,a.id,config)==='linked');const legacyNames=(post.collaborating_with||'').split(';').map(name=>name.trim().replace(/^collaboration with\s+/i,''));const legacyInternal=legacyNames.some(name=>config.brands.some(brand=>brand.toLowerCase()===name.toLowerCase()));return !!post.is_collaboration_post&&(brands.some(brand=>!accounts.some(a=>a.brand===brand))||(post.collaborating_account_ids||[]).some(id=>!accounts.some(a=>a.id===id))||!accounts.length&&(!post.collaborating_with?.trim()||legacyInternal));}
export function validateAccountCollaborations(post:Post,config:Config,previous?:Post){
 const ids=post.collaborating_account_ids;if(ids===undefined)return;
 if(!Array.isArray(ids)||ids.length>100||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||id.length>500))throw Error('Choose distinct configured collaboration accounts.');
 if(ids.length&&!['Facebook','Instagram'].includes(post.platform))throw Error('Account collaborations are supported only for Facebook and Instagram publications.');
 const all=collaborationAccounts(config);for(const id of ids){const a=all.find(a=>a.id===id),unchanged=previous?.collaborating_account_ids?.includes(id)&&previous.platform===post.platform&&previous.account===post.account;if(unchanged)continue;if(!post.is_collaboration_post||!a||a.active===false||a.platform!==post.platform||a.name===post.account||a.id===post.account_id)throw Error('Choose another active account on the same platform for this collaboration.');}
 const registry=withMasterRegistry(config).masterRegistry!;for(const id of post.linked_brand_ids||[]){if(previous?.linked_brand_ids?.includes(id))continue;const brand=registry.brands.find(b=>b.id===id)?.name;if(!ids.some(id=>all.some(a=>a.id===id&&a.brand===brand&&a.platform===post.platform)))throw Error('Select the exact collaborating account for each newly linked brand.');}
}
