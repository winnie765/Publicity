import type {PublicData} from '../app/public-portal';
import {defaultPublicHome} from './public-site-config';
import {publicPostTitle,publicPostTitleLanguage} from './post-titles';
import {publicText,type PublicLanguage} from './public-language';
import {translatedRecord,translationFields} from './public-translations';
/** Display projection only. Never alters saved records, ranking IDs, images or URLs. */
export function localizePublicData(data:PublicData,language:PublicLanguage,preview=false):PublicData{
 const home=translatedRecord(data.home||defaultPublicHome,language,translationFields.home,preview);
 if(home&&language==='zh-CN'){
  home.values=home.values?.map(value=>translatedRecord(value,language,translationFields.value,preview));
  home.additionalValues=home.additionalValues?.map(value=>translatedRecord(value,language,translationFields.value,preview));
  if(home.pageCopy)home.pageCopy=Object.fromEntries(Object.entries(home.pageCopy).map(([key,copy])=>[key,{title:publicText(copy.title,language),subtitle:publicText(copy.subtitle,language)}])) as typeof home.pageCopy;
 }
 return {...data,home,stories:data.stories.map(story=>{
  const social=['Facebook','Instagram'].includes(story.platform),localized=translatedRecord(story,language,social?['summary','body']:translationFields.publication,preview);
  if(social&&language==='zh-CN'){const block=story.translations?.zhCN,candidate=block&&(block.approved||preview)?block.fields.imageAlt:undefined;localized.imageAlt=typeof candidate==='string'&&candidate.trim()?candidate:story.imageAlt;}
  return {...localized,titleLanguage:social?publicPostTitleLanguage(story,language):undefined,title:social?publicPostTitle(story,language):localized.title};
 }),programmes:data.programmes.map(profile=>translatedRecord(profile,language,translationFields.programme,preview)),events:data.events.map(event=>translatedRecord(event,language,translationFields.event,preview)),partners:data.partners.map(partner=>translatedRecord(partner,language,translationFields.partner,preview))};
}
