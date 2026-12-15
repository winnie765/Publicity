import type {Post} from '../app/model';
import {normalisedPostUrl,samePublishedPost} from './post-identity';

/** A validation key, never an analytics identity or a collaboration relationship. */
export const duplicateText=(value:string|undefined)=>String(value||'').trim().replace(/\s+/gu,' ').toLowerCase();
export function postTitleKey(post:Pick<Post,'title'|'brand'|'platform'>):string|null{
 const platform=duplicateText(post.platform),brand=duplicateText(post.brand),title=duplicateText(post.title);
 return ['facebook','instagram'].includes(platform)&&brand&&title?JSON.stringify([brand,platform,title]):null;
}
export function postTitleKeys(post:Pick<Post,'title'|'brand'|'platform'|'title_en'|'title_zh'>):string[]{return [...new Set([post.title,post.title_en,post.title_zh].map(title=>postTitleKey({...post,title:title||''})).filter((key):key is string=>!!key))];}
export function sameOriginalPost(a:Post,b:Post){const url=normalisedPostUrl(a);return samePublishedPost(a,b)||!!url&&url===normalisedPostUrl(b);}
export function duplicatePostReason(post:Post,other:Post,previous?:Post):'title'|'url'|null{
 if(post.id===other.id)return null;
 if(sameOriginalPost(post,other)&&(!previous||!sameOriginalPost(previous,post)))return 'url';
 const old=previous?postTitleKeys(previous):[],otherKeys=postTitleKeys(other);
 if(postTitleKeys(post).some(key=>!old.includes(key)&&otherKeys.includes(key)))return 'title';
 return null;
}
export function duplicatePostMessage(reason:'title'|'url',existing?:Post){
 const message=reason==='title'?'A post with this title already exists for the same brand and platform. Please edit the existing record or use a different title.':'This social media post has already been recorded. Please edit the existing record instead.';
 return message+(existing?' Existing record: '+existing.title+' / '+existing.brand+' / '+existing.platform+' / '+existing.account+' / '+existing.date+' (ID: '+existing.id+').':' Refresh the posts to find the existing matching record.');
}
