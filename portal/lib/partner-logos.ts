export const partnerCategories=['Government','Schools','Others'] as const;
export type PartnerCategory=typeof partnerCategories[number];
export type PartnerLogoRecord={id:string;imageUrl:string;category?:PartnerCategory;sortOrder?:number;logoAlt?:string;title?:string;imageAlt?:string;published?:boolean};
/** Missing historical categories are Others; never infer an organisation's category. */
export function partnerCategory(value:unknown):PartnerCategory{return partnerCategories.includes(value as PartnerCategory)?value as PartnerCategory:'Others';}
export function requirePartnerCategory(value:unknown):PartnerCategory{if(!partnerCategories.includes(value as PartnerCategory))throw Error('Choose Government, Schools or Others.');return value as PartnerCategory;}
export const partnerOrder=(value:unknown)=>Number.isInteger(value)&&Number(value)>=0&&Number(value)<=10000?Number(value):0;
export function sortPartnerLogos<T extends PartnerLogoRecord>(records:readonly T[]):T[]{return [...records].sort((a,b)=>partnerCategories.indexOf(partnerCategory(a.category))-partnerCategories.indexOf(partnerCategory(b.category))||partnerOrder(a.sortOrder)-partnerOrder(b.sortOrder)||a.id.localeCompare(b.id));}
export const partnerLogoAlt=(record:Pick<PartnerLogoRecord,'logoAlt'|'title'|'imageAlt'>)=>record.title?.trim()||record.logoAlt?.trim()||record.imageAlt?.trim()||'Partner logo';
export function logoAltFromFilename(name:string){const label=name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();return !label||/^(?:image|img|logo|screenshot|[a-f0-9 ]{20,})\s*\d*$/i.test(label)?'Partner logo':label.slice(0,150);}
