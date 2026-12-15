'use client';
import {usePublicLanguage} from './public-language';
import {useRef,useState,useEffect,lazy,Suspense} from 'react';
import {Expand} from 'lucide-react';
import {publicImageDisplaySource,publicImageSources,type PublicImageDisplay} from '../lib/public-image-source';
import {imagePositionStyle,type ImagePosition} from '../lib/image-position';
import ContentImage from './content-image';
import {usePublicImageDimensions,rememberPublicImageDimensions,usePublicImageMemoryAllowed} from './public-image-metadata';
import './adaptive-public-image.css';

function PreviewUnavailable({src,onClose}:{src:string;onClose:()=>void}){const {t}=usePublicLanguage();useEffect(()=>{const close=(event:KeyboardEvent)=>{if(event.key==='Escape')onClose();};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[onClose]);return <div className="ps-image-opening" role="alert">{t("Preview could not open.")}<a href={src} target="_blank" rel="noopener noreferrer">{t("Open original")}</a> <button autoFocus onClick={onClose}>{t("Close")}</button></div>;}
const ImagePreview=lazy(()=>import('./public-image-preview').catch(()=>({default:PreviewUnavailable})));

/** Dedicated cropped previews; originals and galleries retain their own proportions. */
export default function AdaptivePublicImage({src,originalSrc,alt,variant='card',layout,width,height,loading,fetchPriority,previewable=true,position}:{position?:ImagePosition;previewable?:boolean;src:string;originalSrc?:string;alt:string;variant?:'card'|'banner'|'gallery';layout?:'natural'|'framed'|'preview';width?:number;height?:number;loading?:'lazy'|'eager';fetchPriority?:'high'|'low'|'auto'}){const {t,preview:staffPreview}=usePublicLanguage();
 // Public visitors see the photo as part of the post: no "View image" button
 // and no full-image viewer. Only staff previews keep the viewer access.
 const canPreview=previewable&&staffPreview;
 // Homepage card photos are small display copies now, so public cards load
 // promptly instead of waiting for scroll; hero keeps high priority and
 // staff previews keep the previous lazy behaviour exactly.
 const effectiveLoading=loading??(!staffPreview&&variant==='card'?'eager':'lazy');
 const host=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),[failed,setFailed]=useState(false),[open,setOpen]=useState(false),[retry,setRetry]=useState(0);
 const classify=(w:number,h:number)=>h>w*2.2?'poster':h>w*1.15?'portrait':w>h*1.15?'landscape':'square';
 const presentation=layout||(variant==='banner'?'framed':variant==='card'?'preview':'natural');
 const plan=publicImageSources(position&&originalSrc?originalSrc:src,originalSrc||''),source=plan.primary,original=plan.original||source;
 // Public pages download a display-sized copy; staff previews keep the
 // declared original exactly as before. The stored file is never changed.
 const display:PublicImageDisplay=variant==='banner'?'banner':presentation==='preview'?'card':variant==='gallery'?'gallery':'natural';
 const displaySource=publicImageDisplaySource(source,display,!staffPreview);
 const cacheAllowed=usePublicImageMemoryAllowed(),recorded=usePublicImageDimensions(source),known=width&&height?{width,height}:recorded;
 const knownWidth=known?.width,knownHeight=known?.height;
 const [orientation,setOrientation]=useState(()=>known?classify(known.width,known.height):'unknown');
 const [imageInfo,setImageInfo]=useState({source:'',width:0,height:0,derivative:false});
 const usingFallback=!!plan.fallback&&imageInfo.source===plan.fallback;
 const loadedOriginal=imageInfo.width>0&&!imageInfo.derivative;
 const smallSource=known?known.width<480:loadedOriginal&&imageInfo.width<480;
 const smallDimensions=known||imageInfo;
 useEffect(()=>{const image=host.current?.querySelector('img');setFailed(!!host.current?.querySelector('.data-image-empty'));if(image?.complete&&image.naturalWidth){const loaded=image.dataset.imageSource||displaySource.src,derivative=loaded.startsWith('/_next/image');setImageInfo({source:loaded,width:image.naturalWidth,height:image.naturalHeight,derivative});if(cacheAllowed&&!derivative)rememberPublicImageDimensions(loaded,{width:image.naturalWidth,height:image.naturalHeight});setOrientation(classify(image.naturalWidth,image.naturalHeight));}else{setImageInfo({source:'',width:0,height:0,derivative:false});setOrientation(knownWidth&&knownHeight?classify(knownWidth,knownHeight):'unknown');}},[displaySource.src,knownWidth,knownHeight,cacheAllowed,retry]);
 // A derivative's pixel size is the display copy, not the stored original:
 // never reserve space, warn about a "small source", or remember dimensions
 // from it. Known/original dimensions keep the existing behaviour.
 const reservation=known||(loadedOriginal?imageInfo:undefined);
 const dimensions=reservation?{width:reservation.width,height:reservation.height}:{};
 const loadingImage=!imageInfo.width&&!failed;
 if(!source&&!original)return <div className="ps-adaptive-stage ps-adaptive-empty" data-layout={presentation} role="img" aria-label={t("No image available")}>{t("No Image Available")}</div>;
 const imageContent=<>
    <ContentImage key={displaySource.src+retry} {...dimensions} src={displaySource.src} srcSet={displaySource.srcSet||undefined} sizes={displaySource.sizes||undefined} fallbackSrc={displaySource.derivative?source:plan.fallback} fallbackSrcs={displaySource.derivative&&plan.fallback?[plan.fallback]:undefined} style={presentation==='preview'?imagePositionStyle(position):presentation==='natural'&&reservation?{maxWidth:reservation.width,maxHeight:reservation.height}:undefined} missingLabel={t("Image unavailable")} alt={alt} loading={effectiveLoading} fetchPriority={fetchPriority} decoding="async" referrerPolicy="no-referrer" onLoad={event=>{const image=event.currentTarget,loaded=image.dataset.imageSource||displaySource.src,derivative=loaded.startsWith('/_next/image');setFailed(false);setImageInfo({source:loaded,width:image.naturalWidth,height:image.naturalHeight,derivative});if(cacheAllowed&&!derivative)rememberPublicImageDimensions(loaded,{width:image.naturalWidth,height:image.naturalHeight});setOrientation(classify(image.naturalWidth,image.naturalHeight));}} onUnavailable={()=>setFailed(true)}/>
    {loadingImage&&(presentation==='preview'||presentation==='natural'&&!reservation)&&<span className="ps-image-load-placeholder">{t("Loading image...")}</span>}
    {canPreview&&!failed&&<span className="ps-adaptive-expand" aria-hidden="true"><Expand size={16}/> {t("View image")}</span>}
 </>;
 return <>
  <div ref={host} className="ps-adaptive-stage" data-previewable={canPreview} data-background="neutral" data-variant={variant} data-layout={presentation} data-orientation={orientation} data-reserve-space="true" data-image-state={failed?'failed':loadingImage?'loading':'loaded'} data-small-source={smallSource} data-source-kind={usingFallback?'fallback':plan.kind} data-display-source={displaySource.derivative?'derivative':'original'} style={presentation==='natural'?{width:reservation?'min(100%, '+reservation.width+'px)':'100%',maxWidth:reservation?.width}:undefined}>
   {canPreview?<button ref={trigger} type="button" className="ps-adaptive-trigger" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-expanded={open} disabled={failed} aria-label={t('View full image')+': '+alt} style={presentation==='natural'&&reservation?{aspectRatio:reservation.width+' / '+reservation.height}:undefined} data-known-size={!!reservation}>
    {imageContent}
   </button>:<div className="ps-adaptive-trigger" style={presentation==='natural'&&reservation?{aspectRatio:reservation.width+' / '+reservation.height}:undefined} data-known-size={!!reservation}>{imageContent}</div>}
   {failed&&<div className="ps-image-recovery" role="status"><span>{t("This image could not be loaded.")}</span> <button type="button" onClick={()=>{setFailed(false);setImageInfo({source:'',width:0,height:0,derivative:false});setRetry(value=>value+1);}}>{t("Retry image")}</button>{staffPreview&&<a href={original||source} target="_blank" rel="noopener noreferrer">{t("Open image source")}</a>}</div>}
   {presentation==='natural'&&!failed&&(smallSource||usingFallback)&&<small className="ps-image-source-note">{t(usingFallback?'Original unavailable. Saved image shown.':'Small source: '+smallDimensions.width+' x '+smallDimensions.height+' pixels.')}</small>}
  </div>
  {canPreview&&open&&<Suspense fallback={<div className="ps-image-opening" role="status">{t("Opening image preview...")}</div>}><ImagePreview src={usingFallback?imageInfo.source:original||imageInfo.source||source} fallbackSrc={plan.fallback} notice={usingFallback?'The original could not load. This is the available saved image; missing detail cannot be restored.':smallSource?'Small source image: '+smallDimensions.width+' x '+smallDimensions.height+' pixels. Zoom cannot restore missing detail.':undefined} availableOnly={!plan.original||usingFallback} alt={alt} onClose={()=>{setOpen(false);requestAnimationFrame(()=>trigger.current?.focus());}}/></Suspense>}
 </>;
}
