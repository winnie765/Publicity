import {assetKey,databaseImageSource} from './content-media';
function publicCandidate(value:string){
 const url=databaseImageSource(value);if(!url)return '';
 let local=url;try{const parsed=new URL(url);if(parsed.pathname==='/api/media')local=parsed.pathname+parsed.search;}catch{/* Relative managed media URL. */}
 return assetKey(local).startsWith('workvivo/')?'':url;
}
/** Only declared sources. Never guess an original URL or strip resizing parameters. */
export function publicImageSources(src:string,originalSrc=''){
 const original=publicCandidate(originalSrc),saved=publicCandidate(src);
 return {primary:original||saved,fallback:original&&saved!==original?saved:'',original,kind:original?'original':'saved'};
}

export type PublicImageDisplay='card'|'banner'|'gallery'|'natural'|'logo';
/**
 * Display slots measured from the public CSS. Widths are the allow-listed
 * Next.js image-optimizer widths configured in next.config.ts; each profile
 * covers the slot at 1x and high-DPI without downloading the stored original.
 * The optimizer resizes proportionally (no crop is requested), so the
 * photograph keeps its own aspect ratio and the existing CSS framing is
 * unchanged.
 */
const displayProfiles:Record<PublicImageDisplay,{widths:number[];sizes:string}> = {
 card:{widths:[384,640,828],sizes:'(max-width: 580px) calc(100vw - 40px), (max-width: 900px) calc(50vw - 42px), 400px'},
 banner:{widths:[640,828,1080,1440],sizes:'(max-width: 900px) calc(100vw - 40px), 620px'},
 gallery:{widths:[384,640,828,1080],sizes:'(max-width: 700px) calc(100vw - 40px), 600px'},
 natural:{widths:[640,828,1080,1440],sizes:'(max-width: 900px) calc(100vw - 40px), 900px'},
 logo:{widths:[192,256,384],sizes:'(max-width: 480px) 128px, (max-width: 800px) 144px, 168px'},
};
export const publicImageDerivativeWidths=[...new Set(Object.values(displayProfiles).flatMap(profile=>profile.widths))].sort((a,b)=>a-b);
function derivativeEligible(source:string){
 if(!source)return false;
 if(assetKey(source))return !/\.(mp4|mov|webm)$/.test(assetKey(source));
 try{
  const url=new URL(source);
  // Animated/vector sources keep their original delivery: resizing them
  // through the optimizer could change how they render. External hosts are
  // allow-listed to match next.config.ts remotePatterns, so the optimizer
  // does not become an open image proxy; other declared sources simply keep
  // their existing original/thumbnail delivery.
  const host=url.hostname.toLowerCase();
  const allowedHost=['static.wixstatic.com','cdn.prod.website-files.com','dronesoccersg.org','lookaside.fbsbx.com'].includes(host)||['.fbcdn.net','.cdninstagram.com','.supabase.co','.gov.sg','.edu.sg'].some(suffix=>host.endsWith(suffix));
  return url.protocol==='https:'&&allowedHost&&!/\.(svg|gif)$/i.test(url.pathname);
 }catch{return false;}
}
export function publicImageDerivativeUrl(source:string,width:number){
 if(!derivativeEligible(source)||!publicImageDerivativeWidths.includes(width))return '';
 return '/_next/image?url='+encodeURIComponent(source)+'&w='+width+'&q=75';
}
/**
 * A display-sized copy for public rendering. `src` is the middle candidate;
 * browsers choose from `srcSet` using `sizes`. If no derivative can be made
 * (or derivatives are disabled for staff previews), the declared source is
 * returned unchanged so existing fallback behaviour is preserved.
 */
export function publicImageDisplaySource(source:string,display:PublicImageDisplay,enabled=true){
 const profile=displayProfiles[display];
 if(!enabled||!derivativeEligible(source))return {src:source,srcSet:'',sizes:'',derivative:false};
 const candidates=profile.widths.map(width=>[publicImageDerivativeUrl(source,width),width] as const).filter(([url])=>url);
 if(!candidates.length)return {src:source,srcSet:'',sizes:'',derivative:false};
 return {
  src:candidates[Math.min(1,candidates.length-1)][0],
  srcSet:candidates.map(([url,width])=>url+' '+width+'w').join(', '),
  sizes:profile.sizes,
  derivative:true,
 };
}
