import {mergeGeneratedTranslations,translationPlan,type TranslationSource} from './public-translation-plan';
import type {PublicTranslations} from './public-translations';
import {validatePublicTranslation,type PublicTranslationInput} from './public-content-translation';
type PublicRecord=Record<string,unknown>&{translations?:PublicTranslations};
/** Display copy only. No post identities, metrics, URLs or name fields are supplied to AI. */
export async function preparePublicTranslations(kind:string,input:PublicRecord,generate:(input:PublicTranslationInput,timeoutMs?:number)=>Promise<{fields:TranslationSource;cached?:boolean}>){
 if(kind==='partner')return {record:{...input},warnings:[] as string[]};
 const warnings:string[]=[],started=Date.now();let requests=0;
 async function prepare(kind:string,original:PublicRecord):Promise<PublicRecord>{
  const record={...original},actual=kind==='publication'&&record.postId?'post':kind,plan=translationPlan(actual,record,record.translations);
  if(Object.keys(plan.fields).length){try{
   if(Date.now()-started>45000||requests>=10)throw Error('Translate the remaining sections on the next save.');requests++;
   const input={kind:actual,sourceLanguage:plan.sourceLanguage,fields:plan.fields},translated=await generate(input,Math.max(1000,45000-(Date.now()-started)));if(translated.cached)requests--;record.translations=mergeGeneratedTranslations(record.translations,plan.fields,validatePublicTranslation(translated.fields,input));
  }catch{const target=plan.target,block=record.translations?.[target]||{approved:false,fields:{}};record.translations={...record.translations,zhCN:record.translations?.zhCN||{approved:false,fields:{}},[target]:{...block,retryFields:Object.keys(plan.fields)}};warnings.push('Some '+actual+' text needs translation retry or review. The original text was kept.');}}
  if(kind==='home'){
   for(const key of ['values','additionalValues'])if(Array.isArray(record[key])){const items:PublicRecord[]=[];for(const item of record[key] as PublicRecord[])items.push(await prepare('value',item));record[key]=items;}
   if(record.pageCopy&&typeof record.pageCopy==='object'){const pages:Record<string,unknown>={};for(const [key,page]of Object.entries(record.pageCopy))pages[key]=await prepare('page',page as PublicRecord);record.pageCopy=pages;}
  }
  return record;
 }
 return {record:await prepare(kind,input),warnings:[...new Set(warnings)]};
}
