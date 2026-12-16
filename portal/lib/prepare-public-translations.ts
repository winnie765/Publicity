import {mergeGeneratedTranslations,translationPlan,type TranslationSource} from './public-translation-plan';
import type {PublicTranslations} from './public-translations';
import {validatePublicTranslation,type PublicTranslationInput} from './public-content-translation';
type PublicRecord=Record<string,unknown>&{translations?:PublicTranslations};
/** Our Values only. Other Public Site Manager sections no longer generate translations on save; stored translations are preserved untouched. Display copy only. No post identities, metrics, URLs or name fields are supplied to AI. */
const homeValueFields=['valuesTitle','respectTitle','gratitudeTitle','loveTitle'];
export async function preparePublicTranslations(kind:string,input:PublicRecord,generate:(input:PublicTranslationInput,timeoutMs?:number)=>Promise<{fields:TranslationSource;cached?:boolean}>){
 if(kind!=='home'&&kind!=='value')return {record:{...input},warnings:[] as string[]};
 const warnings:string[]=[],started=Date.now();let requests=0;
 async function prepare(kind:string,original:PublicRecord):Promise<PublicRecord>{
  const record={...original},plan=translationPlan(kind,record,record.translations,false,kind==='home'?homeValueFields:['title']);
  if(Object.keys(plan.fields).length){try{
   if(Date.now()-started>45000||requests>=10)throw Error('Translate the remaining sections on the next save.');requests++;
   const input={kind,sourceLanguage:plan.sourceLanguage,fields:plan.fields},translated=await generate(input,Math.max(1000,45000-(Date.now()-started)));if(translated.cached)requests--;record.translations=mergeGeneratedTranslations(record.translations,plan.fields,validatePublicTranslation(translated.fields,input));
  }catch{const target=plan.target,block=record.translations?.[target]||{approved:false,fields:{}};record.translations={...record.translations,zhCN:record.translations?.zhCN||{approved:false,fields:{}},[target]:{...block,retryFields:Object.keys(plan.fields)}};warnings.push('Some '+kind+' text needs translation retry or review. The original text was kept.');}}
  if(kind==='home'){
   for(const key of ['values','additionalValues'])if(Array.isArray(record[key])){const items:PublicRecord[]=[];for(const item of record[key] as PublicRecord[])items.push(await prepare('value',item));record[key]=items;}
  }
  return record;
 }
 return {record:await prepare(kind,input),warnings:[...new Set(warnings)]};
}
