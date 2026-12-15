import type {PublicLanguage} from './public-language';
export type PostTitles={title?:string;title_en?:string;title_zh?:string};
/** Staff-entered text only: no translation, script detection or bilingual-title splitting. */
export function publicPostTitle(post:PostTitles,language:PublicLanguage='en'){
 return (language==='zh-CN'?post.title_zh?.trim()||post.title_en?.trim():post.title_en?.trim()||post.title_zh?.trim())||post.title||'';
}
export function publicPostTitleLanguage(post:PostTitles,language:PublicLanguage='en'):PublicLanguage|undefined{if(language==='zh-CN'&&post.title_zh?.trim())return 'zh-CN';if(language==='en'&&post.title_en?.trim())return 'en';return post.title_en?.trim()?'en':post.title_zh?.trim()?'zh-CN':undefined;}
export function validatePostTitles(post:PostTitles){for(const key of ['title_en','title_zh'] as const){const value=post[key];if(value!==undefined&&(typeof value!=='string'||value.length>300))throw Error('Post titles must be text of 300 characters or fewer.');}}
export function titleTranslationStatus(post:PostTitles){const en=!!post.title_en?.trim(),zh=!!post.title_zh?.trim();return en&&zh?'Both Titles Available':en?'Chinese Title Missing':zh?'English Title Missing':'Both Titles Missing';}
