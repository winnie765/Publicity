import {unstable_cache} from 'next/cache.js';
import {publishedPublicSnapshot,publicSiteCacheTag} from './public-site-cache';
import {getMediaStorage} from './media-storage';
import {publicMediaUrls} from './public-media-urls';
import {assetKey} from './content-media';
export async function buildPublicMediaLinks(data:Parameters<typeof publicMediaUrls>[0],bucket:{previewUrls:(keys:string[])=>Promise<Record<string,{renderedUrl:string}>>}){
 const keys=[...new Set(publicMediaUrls(data).map(assetKey).filter(key=>key&&!key.startsWith('workvivo/')&&!/\.(mp4|mov|webm)$/.test(key)))];
 const previews=await bucket.previewUrls(keys);
 return Object.fromEntries(keys.flatMap(key=>previews[key]?.renderedUrl?[[key,previews[key].renderedUrl]]:[]));
}
/** Only approved public references; one batch signature request, shared across image requests.
 * Signed links last an hour; this projection refreshes every minute and on publishing. */
let collecting:Promise<Record<string,string>>|undefined;
export const publishedMediaLinks=unstable_cache(async()=>{if(!collecting)collecting=(async()=>buildPublicMediaLinks((await publishedPublicSnapshot()).data,getMediaStorage()))().finally(()=>{collecting=undefined;});return collecting;},['published-media-links-v1'],{tags:[publicSiteCacheTag],revalidate:60});
