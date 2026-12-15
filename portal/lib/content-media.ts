import {validatePostTitles} from './post-titles';
import {validatePublicTranslations,type PublicTranslations} from './public-translations';
import {validateImagePosition,type ImagePosition} from './image-position';
import {validateWorkvivoMetrics,validWorkvivoDate} from './workvivo-metrics';
import type {PostRelationships} from './post-standard';
import {validateOriginalPostUrl} from './original-post-url';
export type GalleryImage={position?:ImagePosition;url:string;alt:string;thumbnail?:string};
export type PostContent=PostRelationships & {title_en?:string;title_zh?:string;public_translations?:PublicTranslations;featured_image_position?:ImagePosition;workvivo_metrics?:import('./workvivo-metrics').WorkvivoMetrics;workvivo_publication_date?:string;workvivo_unlink_confirmed?:boolean;is_workvivo_associated?:boolean;workvivo_category?:string;workvivo_url?:string;workvivo_caption?:string;original_post_url?:string;media_type?:'image'|'video';media_url?:string;featured_image_url?:string;featured_image_alt_text?:string;thumbnail_url?:string;gallery_images?:GalleryImage[];show_on_public_site?:boolean;show_on_home_page?:boolean;show_in_community_highlights?:boolean;show_in_stories?:boolean;show_on_programme_page?:boolean;public_summary?:string;public_article?:string;public_category?:string};
export const mediaFolders=['facebook','instagram','workvivo','stories','events','community-highlights','homepage','programmes','partners','general'] as const;
export const contentFields=['title_en','title_zh','public_translations','linked_brand_ids','collaborating_account_ids','workvivo_metrics','workvivo_publication_date','workvivo_record_id','content_type','is_shared_content','shared_from','is_collaboration_post','collaborating_with','workvivo_sync_mode','workvivo_snapshot','is_workvivo_associated','workvivo_category','workvivo_url','workvivo_caption','original_post_url','media_type','media_url','featured_image_url','featured_image_position','featured_image_alt_text','thumbnail_url','gallery_images','show_on_public_site','show_on_home_page','show_in_community_highlights','show_in_stories','show_on_programme_page','public_summary','public_article','public_category'] as const;
export const visibilityFields=['show_on_public_site','show_on_home_page','show_in_community_highlights','show_in_stories','show_on_programme_page'] as const;
export const maxImageBytes=10*1024*1024;
export const maxGalleryImages=20;
export function assetKey(value:string){const match=/^\/api\/media\?key=([^&]+)$/.exec(value);if(!match)return '';try{const key=decodeURIComponent(match[1]);return /^(facebook|instagram|workvivo|stories|events|community-highlights|homepage|programmes|partners|general)\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|mov|webm)$/.test(key)?key:''}catch{return ''}}
export function safeContentImage(value:string){if(!value)return '';if(/^\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(value))return value;if(assetKey(value))return /\.(mp4|mov|webm)$/.test(assetKey(value))?'':value;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
export function validateGallery(value:unknown):GalleryImage[]{if(value===undefined)return [];if(!Array.isArray(value)||value.length>maxGalleryImages)throw Error('Choose up to twenty gallery images.');return value.map(v=>{if(!v||typeof v.url!=='string'||v.url.length>2000||!safeContentImage(v.url)||typeof v.alt!=='string'||v.alt.length>500||v.thumbnail!==undefined&&(typeof v.thumbnail!=='string'||!safeContentImage(v.thumbnail)))throw Error('Check gallery image paths and descriptions.');return {url:v.url,alt:v.alt.trim(),...(v.position!==undefined?{position:validateImagePosition(v.position)}:{}),...(v.thumbnail?{thumbnail:v.thumbnail}:{})}})}
export function validateContent(value:PostContent,platform?:string,_status?:string){
 // Keep the existing call signature; image descriptions no longer depend on publishing status.
 void _status;
 validatePostTitles(value);validatePublicTranslations(value.public_translations,'post');
 validateImagePosition(value.featured_image_position);
 validateOriginalPostUrl(value.original_post_url);
 if(value.is_workvivo_associated!==undefined&&typeof value.is_workvivo_associated!=='boolean')throw Error('Choose a valid Workvivo association.');
 validateOriginalPostUrl(value.workvivo_url);if(value.workvivo_metrics!==undefined)validateWorkvivoMetrics(value.workvivo_metrics);if(value.workvivo_publication_date!==undefined&&value.workvivo_publication_date!==''&&!validWorkvivoDate(value.workvivo_publication_date))throw Error('Choose a valid Workvivo Publication Date.');
 for(const key of ['workvivo_category','workvivo_caption'] as const)if(value[key]!==undefined&&(typeof value[key]!=='string'||value[key]!.length>(key==='workvivo_caption'?12000:100)))throw Error('Check the Workvivo fields.');
 if(value.is_workvivo_associated&&(!['Facebook','Instagram'].includes(platform||'')||!['Partner Collaboration','Programme Update','Volunteer Recognition','Community Impact','Staff Engagement','General Update'].includes(value.workvivo_category||'')))throw Error('Choose a Workvivo category for this Facebook or Instagram post.');
 if(value.media_type!==undefined&&!['image','video'].includes(value.media_type))throw Error('Choose image or video media.');
 if(value.media_url!==undefined&&(typeof value.media_url!=='string'||value.media_url.length>2000||value.media_url&&!/\.(mp4|mov|webm)$/.test(assetKey(value.media_url))))throw Error('Choose an uploaded video.');
 if(platform!=='Workvivo'&&value.media_url&&assetKey(value.media_url).startsWith('workvivo/'))throw Error('Workvivo videos remain private.');
 for(const key of ['featured_image_url','thumbnail_url'] as const)if(value[key]!==undefined&&(typeof value[key]!=='string'||value[key]!.length>2000||value[key]&&!safeContentImage(value[key]!)))throw Error('Choose an uploaded image or a public HTTPS image URL.');
 for(const key of visibilityFields)if(value[key]!==undefined&&typeof value[key]!=='boolean')throw Error('Choose a valid public visibility setting.');
 for(const [key,max] of [['featured_image_alt_text',500],['public_summary',1800],['public_article',20000],['public_category',100]] as const)if(value[key]!==undefined&&(typeof value[key]!=='string'||value[key]!.length>max))throw Error('Check the length of the public text fields.');
 const gallery=validateGallery(value.gallery_images);
 if(platform==='Workvivo'&&visibilityFields.some(k=>value[k]))throw Error('Workvivo posts and images remain private.');
 if(platform!=='Workvivo'&&[value.featured_image_url,value.thumbnail_url,...gallery.map(g=>g.url)].some(v=>v&&assetKey(v).startsWith('workvivo/')))throw Error('Workvivo images cannot be published as external content.');
}
export function validatePublicImages(urls:string[]){if(urls.some(v=>assetKey(v).startsWith('workvivo/')))throw Error('Workvivo images remain private.');}

/** Bundled legacy/demo artwork is never live CMS content. */
export function databaseImageSource(value:string){return /^\/(?:images|brand)\//i.test(value)?'':safeContentImage(value);}
