import {publicText,type PublicLanguage} from './public-language';
export type PublicTranslations={zhCN:{approved:boolean;fields:Record<string,string|string[]>}};
export type Translatable={translations?:PublicTranslations};
export const translationFields:Record<string,readonly string[]>={
 home:['heroTitle','heroSubtitle','heroImageAlt','heroButtonText','secondaryButtonText','valuesTitle','respectTitle','respectDescription','gratitudeTitle','gratitudeDescription','loveTitle','loveDescription','brandsTitle','socialTitle','socialDescription','footerText','invitationTitle','invitationDescription','highlightsTitle','highlightsDescription','storiesTitle','storiesDescription','activitiesTitle','activitiesDescription','partnersTitle','partnersDescription','impactTitle','impactDescription','showcaseTitle','showcaseDescription'],
 post:['summary','body','imageAlt'],programme:['displayName','title','subtitle','overview','focusAreas','buttonText','imageAlt'],publication:['title','summary','body','imageAlt'],event:['title','summary','location','imageAlt'],partner:['title','description'],value:['title','description']
};
export function validatePublicTranslations(value:unknown,kind:string):PublicTranslations|undefined{
 if(value===undefined)return undefined;
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Check the Chinese public content.');
 const block=(value as PublicTranslations).zhCN;if(!block||typeof block.approved!=='boolean'||!block.fields||typeof block.fields!=='object'||Array.isArray(block.fields))throw Error('Check the Chinese content and review status.');
 const allowed=translationFields[kind]||[],fields:Record<string,string|string[]>={};
 for(const [key,entry] of Object.entries(block.fields)){
  if(!allowed.includes(key))throw Error('This field cannot be translated here.');
  if(key==='focusAreas'){if(!Array.isArray(entry)||entry.length>20||entry.some(text=>typeof text!=='string'||text.length>150))throw Error('Use up to twenty translated focus areas.');fields[key]=entry.map(text=>text.trim());}
  else{if(typeof entry!=='string'||entry.length>(key==='body'?20000:key==='overview'?5000:key.endsWith('Title')||key==='title'||key==='displayName'?300:1800))throw Error('Check the length of the Chinese public text.');fields[key]=entry.trim();}
 }
 return {zhCN:{approved:block.approved,fields}};
}
export function publicTranslations(value:PublicTranslations|undefined,preview=false){return value&&(value.zhCN.approved||preview)?value:undefined;}
export function translatedRecord<T extends object>(record:T,language:PublicLanguage,keys:readonly string[],preview=false):T{
 if(language==='en')return record;
 const out={...record},saved=(record as Translatable).translations?.zhCN,block=saved&&(saved.approved||preview)?saved:undefined;
 for(const key of keys){const original=(record as Record<string,unknown>)[key],candidate=block?.fields[key];
  if(Array.isArray(original)) (out as Record<string,unknown>)[key]=original.map((entry,index)=>typeof entry==='string'?(Array.isArray(candidate)&&candidate[index]?.trim()?candidate[index]:publicText(entry,language)):entry);
  else if(typeof original==='string') (out as Record<string,unknown>)[key]=typeof candidate==='string'&&candidate.trim()?candidate:(key==='displayName'||key==='title'&&keys.includes('focusAreas'))?original:publicText(original,language);
 }
 return out;
}
