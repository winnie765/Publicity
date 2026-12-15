import {translationFields,type PublicTranslations,type TranslationBlock} from './public-translations';
export type TranslationSource=Record<string,string|string[]>;
export const translationTarget=(value?:PublicTranslations):'en'|'zhCN'=>value?.sourceLanguage==='zh-CN'?'en':'zhCN';
export function automaticFields(kind:string){return (kind==='partner'?[]:Object.hasOwn(translationFields,kind)?translationFields[kind]:[]).filter(key=>!(['partner','programme'].includes(kind)&&['title','displayName'].includes(key))&&!(kind==='post'&&key==='imageAlt')&&!(kind==='home'&&['partnersTitle','partnersDescription'].includes(key)));}
export function translationPlan(kind:string,source:Record<string,unknown>,value?:PublicTranslations,regenerate=false,keys:readonly string[]=automaticFields(kind)){
 const target=translationTarget(value),block=value?.[target],fields:TranslationSource={};
 for(const key of keys.filter(key=>automaticFields(kind).includes(key))){const raw=source[key],text=typeof raw==='string'?raw.trim():Array.isArray(raw)?raw.map(entry=>typeof entry==='string'?entry.trim():entry):raw;if(!(typeof text==='string'&&text.trim()||Array.isArray(text)&&text.some(entry=>typeof entry==='string'&&entry.trim())))continue;
  const current=block?.fields[key],history=block?.generated?.[key],blank=current===undefined||typeof current==='string'&&!current.trim()||Array.isArray(current)&&!current.some(Boolean);
  if(regenerate||blank||history&&JSON.stringify(current)===history.target&&JSON.stringify(text)!==history.source)fields[key]=text as string|string[];
 }
 return {target,fields,sourceLanguage:value?.sourceLanguage||'en' as const};
}
export function mergeGeneratedTranslations(value:PublicTranslations|undefined,source:TranslationSource,result:TranslationSource):PublicTranslations{
 const target=translationTarget(value),block:TranslationBlock=value?.[target]||{approved:false,fields:{}},generated={...block.generated};
 for(const key of Object.keys(result))generated[key]={source:JSON.stringify(source[key]),target:JSON.stringify(result[key])};
 return {...value,zhCN:value?.zhCN||{approved:false,fields:{}},[target]:{...block,approved:false,fields:{...block.fields,...result},generated,retryFields:block.retryFields?.filter(key=>!(key in result))}};
}
