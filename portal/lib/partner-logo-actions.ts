import {databaseImageSource} from './content-media';
import {partnerCategory,requirePartnerCategory,sortPartnerLogos,type PartnerLogoRecord} from './partner-logos';
import type {Change,Storage,StoredRecord} from './storage-contract';
export function effectivePartnerLogos(rows:StoredRecord[]):PartnerLogoRecord[]{
 const map=new Map<string,PartnerLogoRecord>(rows.filter(row=>row.kind==='public_partner').map(row=>[row.id,{...row.payload,id:row.id}]));
 for(const row of rows.filter(row=>row.kind==='cms_draft'&&row.payload.kind==='partner'))if(row.payload.record?.id)map.set(row.payload.record.id,row.payload.record);
 return sortPartnerLogos([...map.values()]);
}
type OrderEntry={id:string;baseUpdatedAt:string;draftUpdatedAt:string};
export async function reorderPartnerDrafts(store:Storage,body:{category?:unknown;order?:unknown}){
 const category=requirePartnerCategory(body.category),rows=await store.readRecords(),order=body.order;
 if(!Array.isArray(order)||!order.length||order.length>500||order.some(item=>!item||typeof item.id!=='string'||typeof item.baseUpdatedAt!=='string'||typeof item.draftUpdatedAt!=='string')||new Set(order.map(item=>item.id)).size!==order.length)throw Error('Choose a valid logo order within one category.');
 const current=effectivePartnerLogos(rows).filter(logo=>partnerCategory(logo.category)===category&&databaseImageSource(logo.imageUrl));
 if(current.length!==order.length||current.some(logo=>!order.some(item=>item.id===logo.id)))throw Error('Logo categories changed. Refresh the list before reordering.');
 const entries=order as OrderEntry[];
 for(const item of entries){const published=rows.find(row=>row.id===item.id&&row.kind==='public_partner'),draft=rows.find(row=>row.kind==='cms_draft'&&row.payload.kind==='partner'&&row.payload.record?.id===item.id);if(item.baseUpdatedAt!==(published?.updatedAt||'')||item.draftUpdatedAt!==(draft?.payload.savedAt||draft?.updatedAt||''))throw Error('A logo changed in another editor. Refresh before reordering; nothing was overwritten.');}
 const now=new Date().toISOString(),changes:Change[]=entries.map((item,index)=>({type:'upsert',record:{id:'cms-draft-partner-'+item.id,kind:'cms_draft',payload:{kind:'partner',record:{...current.find(logo=>logo.id===item.id),category,sortOrder:index},baseUpdatedAt:item.baseUpdatedAt,savedAt:now},updatedAt:now}}));
 changes.push({type:'audit',entry:{id:crypto.randomUUID(),actor:'Workspace staff',action:'Save partner logo order draft',record_id:category,date:now}});await store.apply(changes);return {ok:true,updatedAt:now};
}
