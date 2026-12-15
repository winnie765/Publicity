'use client';
import {useContext,useEffect,useRef,useState,type ImgHTMLAttributes} from 'react';
import './content-image.css';
import {PublicImageDimensionsContext} from './public-image-metadata';
import {assetKey,databaseImageSource} from '../lib/content-media';
import {publicImageDerivativeWidths} from '../lib/public-image-source';
/**
 * Internally generated display-sized copies (see public-image-source.ts) are
 * accepted only when the nested source is itself a declared public image and
 * the width is allow-listed. Anything else keeps the existing validation.
 */
function imageSource(value:string){
 const direct=databaseImageSource(value);if(direct)return direct;
 try{
  const url=new URL(value,'http://localhost');
  if(url.pathname!=='/_next/image')return '';
  const nested=url.searchParams.get('url')||'',width=Number(url.searchParams.get('w'));
  return databaseImageSource(nested)&&!assetKey(nested).startsWith('workvivo/')&&publicImageDerivativeWidths.includes(width)&&url.searchParams.get('q')==='75'?value:'';
 }catch{return '';}
}
export default function ContentImage({src,alt='',className='',onError,onLoad,onUnavailable,missingLabel='No Image Available',fallbackSrc,fallbackSrcs,srcSet,sizes,...props}:ImgHTMLAttributes<HTMLImageElement>&{missingLabel?:string;fallbackSrc?:string;fallbackSrcs?:string[];onUnavailable?:()=>void}){
 const candidates=[...new Set([typeof src==='string'?src:'',fallbackSrc||'',...(fallbackSrcs||[])].map(imageSource).filter(Boolean))];
 const candidateKey=candidates.join('\n');
 const imageRef=useRef<HTMLImageElement>(null),loadTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [failure,setFailure]=useState({key:'',urls:[] as string[]});
 const failed=failure.key===candidateKey?failure.urls:[];
 const source=candidates.find(candidate=>!failed.includes(candidate))||'';
 const primary=candidates[0]||'';
 // Cached SSR failures may finish before React attaches onError. Inspect the
 // mounted element as well as events, and retain failures for this source set.
 useEffect(()=>setFailure(current=>{
  const same=current.key===candidateKey;
  let urls=same?current.urls:[];const image=imageRef.current,loaded=image?.dataset.imageSource||'';
  if(image?.complete&&!image.naturalWidth&&loaded&&candidates.includes(loaded)&&!urls.includes(loaded))urls=[...urls,loaded];
  return same&&urls===current.urls?current:{key:candidateKey,urls};
 }),[candidateKey,source]);
 useEffect(()=>{if(!source&&candidates.length)onUnavailable?.();},[source,candidateKey,onUnavailable]);
 useEffect(()=>{const image=imageRef.current;if(!image||!source||image.complete&&image.naturalWidth)return;let observer:IntersectionObserver|undefined;const start=()=>{clearTimeout(loadTimer.current);loadTimer.current=setTimeout(()=>{if(image.complete&&image.naturalWidth)return;setFailure(current=>({key:candidateKey,urls:[...(current.key===candidateKey?current.urls:[]),source]}));},30000);};if(image.loading==='lazy'&&typeof IntersectionObserver!=='undefined'){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){start();observer?.disconnect();}},{rootMargin:'300px'});observer.observe(image.closest(".ps-adaptive-stage")||image);}else start();return()=>{clearTimeout(loadTimer.current);observer?.disconnect();};},[source,candidateKey]);
 const known=useContext(PublicImageDimensionsContext)[source];
 if(!source)return <span className={'data-image-empty '+className} role="img" aria-label={missingLabel}>{missingLabel}</span>;
 // srcSet belongs to the primary (display-sized) source only. Once that
 // fails and an original/thumbnail fallback is in use, the derivative
 // candidates must not be offered again.
 const responsive=source===primary&&srcSet?{srcSet,sizes}:{};
 return <img {...(known?{width:known.width,height:known.height}:{})} {...props} {...responsive} ref={imageRef} src={source} alt={alt} className={'cc-adaptive-image '+className} data-image-source={source} decoding={props.decoding||'async'} loading={props.loading||(props.fetchPriority==='high'?'eager':'lazy')} onLoad={event=>{clearTimeout(loadTimer.current);const image=event.currentTarget;image.dataset.imageOrientation=image.naturalHeight>image.naturalWidth*1.25?'portrait':image.naturalWidth>image.naturalHeight*1.25?'landscape':'square';onLoad?.(event);}} onError={event=>{clearTimeout(loadTimer.current);setFailure(current=>({key:candidateKey,urls:[...(current.key===candidateKey?current.urls:[]),source]}));onError?.(event)}}/>;
}
