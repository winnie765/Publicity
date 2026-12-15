import {publicText,type PublicLanguage} from './public-language';
export type TranslationBlock={approved:boolean;fields:Record<string,string|string[]>;generated?:Record<string,{source:string;target:string}>;retryFields?:string[]};
export type PublicTranslations={sourceLanguage?:'en'|'zh-CN';en?:TranslationBlock;zhCN:TranslationBlock};
export type Translatable={translations?:PublicTranslations};
export const translationFields:Record<string,readonly string[]>={
 home:['heroTitle','heroSubtitle','heroImageAlt','heroButtonText','secondaryButtonText','valuesTitle','respectTitle','respectDescription','gratitudeTitle','gratitudeDescription','loveTitle','loveDescription','brandsTitle','socialTitle','socialDescription','footerText','invitationTitle','invitationDescription','highlightsTitle','highlightsDescription','storiesTitle','storiesDescription','activitiesTitle','activitiesDescription','partnersTitle','partnersDescription','impactTitle','impactDescription','showcaseTitle','showcaseDescription'],
 page:['title','subtitle'],post:['summary','body','imageAlt'],programme:['displayName','title','subtitle','overview','focusAreas','buttonText','imageAlt'],publication:['title','summary','body','imageAlt'],event:['title','summary','location','imageAlt'],partner:['title','description'],value:['title','description']
};
export function validatePublicTranslations(value:unknown,kind:string):PublicTranslations|undefined{
 if(value===undefined)return undefined;
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Check the public translations.');
 const input=value as PublicTranslations;
 if(input.sourceLanguage!==undefined&&!['en','zh-CN'].includes(input.sourceLanguage))throw Error('Choose the source language.');
 const allowed=translationFields[kind]||[];
 function block(value:TranslationBlock):TranslationBlock{
  if(!value||typeof value.approved!=='boolean'||!value.fields||typeof value.fields!=='object'||Array.isArray(value.fields))throw Error('Check the translated text and review status.');
  const fields:Record<string,string|string[]>={};
  for(const [key,entry]of Object.entries(value.fields)){
   if(!allowed.includes(key))throw Error('This field cannot be translated here.');
   if(key==='focusAreas'){if(!Array.isArray(entry)||entry.length>20||entry.some(text=>typeof text!=='string'||text.length>150))throw Error('Use up to twenty translated focus areas.');fields[key]=entry.map(text=>text.trim());}
   else{if(typeof entry!=='string'||entry.length>translationLength(key))throw Error('Check the length of the translated public text.');fields[key]=entry.trim();}
  }
  const generated:NonNullable<TranslationBlock['generated']>={};
  if(value.generated!==undefined){if(!value.generated||typeof value.generated!=='object'||Array.isArray(value.generated))throw Error('Check translation history.');for(const [key,entry]of Object.entries(value.generated)){if(!allowed.includes(key)||!entry||typeof entry.source!=='string'||typeof entry.target!=='string'||entry.source.length>25000||entry.target.length>25000)throw Error('Check translation history.');generated[key]={source:entry.source,target:entry.target};}}
  if(value.retryFields!==undefined&&(!Array.isArray(value.retryFields)||value.retryFields.some(key=>typeof key!=='string'||!allowed.includes(key))))throw Error('Check translation retry fields.');
  return {approved:value.approved,fields,...(Object.keys(generated).length?{generated}:{}),...(value.retryFields?.length?{retryFields:[...new Set(value.retryFields)]}:{})};
 }
 return {...(input.sourceLanguage?{sourceLanguage:input.sourceLanguage}:{}),zhCN:block(input.zhCN),...(input.en?{en:block(input.en)}:{})};
}
export const translationLength=(key:string)=>key==='body'?20000:key==='overview'?5000:key.endsWith('Title')||key==='title'||key==='displayName'?300:1800;
export function publicTranslations(value:PublicTranslations|undefined,preview=false):PublicTranslations|undefined{
 if(!value)return undefined;if(preview)return value;
 if(!value.zhCN.approved&&!value.en?.approved&&value.sourceLanguage!=='zh-CN')return undefined;
 const approvedFields=(block:TranslationBlock)=>Object.fromEntries(Object.entries(block.fields).filter(([key])=>!block.retryFields?.includes(key)));
 return {...(value.sourceLanguage?{sourceLanguage:value.sourceLanguage}:{}),zhCN:value.zhCN.approved?{approved:true,fields:approvedFields(value.zhCN)}:{approved:false,fields:{}},...(value.en?.approved?{en:{approved:true,fields:approvedFields(value.en)}}:{})};
}
export function translatedRecord<T extends object>(record:T,language:PublicLanguage,keys:readonly string[],preview=false):T{
 const data=(record as Translatable).translations,source=data?.sourceLanguage||'en';
 if(language===source)return record;
 const out={...record},saved=language==='en'?data?.en:data?.zhCN,block=saved&&(saved.approved||preview)?saved:undefined;
 for(const key of keys){const original=(record as Record<string,unknown>)[key],candidate=block?.retryFields?.includes(key)?undefined:block?.fields[key],properName=key==='displayName'||key==='title'&&(keys.includes('focusAreas')||keys===translationFields.partner);
  if(Array.isArray(original)) (out as Record<string,unknown>)[key]=original.map((entry,index)=>typeof entry==='string'?(Array.isArray(candidate)&&candidate[index]?.trim()?candidate[index]:publicText(entry,language)):entry);
  else if(typeof original==='string') (out as Record<string,unknown>)[key]=typeof candidate==='string'&&candidate.trim()?candidate:properName?original:publicText(original,language);
 }
 return out;
}
