'use client';
import {useContext,useEffect,useRef,useState,type ImgHTMLAttributes} from 'react';
import './content-image.css';
import {PublicImageDimensionsContext} from './public-image-metadata';
import {databaseImageSource} from '../lib/content-media';
export default function ContentImage({src,alt='',className='',onError,onLoad,onUnavailable,missingLabel='No Image Available',fallbackSrc,...props}:ImgHTMLAttributes<HTMLImageElement>&{missingLabel?:string;fallbackSrc?:string;onUnavailable?:()=>void}){
 const primary=databaseImageSource(typeof src==='string'?src:''),fallback=databaseImageSource(fallbackSrc||'');
 const imageRef=useRef<HTMLImageElement>(null),loadTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const [failure,setFailure]=useState({primary,fallback,urls:[] as string[]});
 const failed=failure.primary===primary&&failure.fallback===fallback?failure.urls:[];
 const source=primary&&!failed.includes(primary)?primary:fallback&&!failed.includes(fallback)?fallback:'';
 // Cached SSR failures may finish before React attaches onError. Inspect the
 // mounted element as well as events, and retain failures for this source pair.
 useEffect(()=>setFailure(current=>{
  const same=current.primary===primary&&current.fallback===fallback;
  let urls=same?current.urls:[];const image=imageRef.current,loaded=image?.getAttribute('src')||'';
  if(image?.complete&&!image.naturalWidth&&loaded&&(loaded===primary||loaded===fallback)&&!urls.includes(loaded))urls=[...urls,loaded];
  return same&&urls===current.urls?current:{primary,fallback,urls};
 }),[primary,fallback,source]);
 useEffect(()=>{if(!source&&(primary||fallback))onUnavailable?.();},[source,primary,fallback,onUnavailable]);
 useEffect(()=>{const image=imageRef.current;if(!image||!source||image.complete&&image.naturalWidth)return;let observer:IntersectionObserver|undefined;const start=()=>{clearTimeout(loadTimer.current);loadTimer.current=setTimeout(()=>{if(image.complete&&image.naturalWidth)return;setFailure(current=>({primary,fallback,urls:[...(current.primary===primary&&current.fallback===fallback?current.urls:[]),source]}));},30000);};if(image.loading==='lazy'&&typeof IntersectionObserver!=='undefined'){observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){start();observer?.disconnect();}},{rootMargin:'300px'});observer.observe(image.closest(".ps-adaptive-stage")||image);}else start();return()=>{clearTimeout(loadTimer.current);observer?.disconnect();};},[source,primary,fallback]);
 const known=useContext(PublicImageDimensionsContext)[source];
 if(!source)return <span className={'data-image-empty '+className} role="img" aria-label={missingLabel}>{missingLabel}</span>;
 return <img {...(known?{width:known.width,height:known.height}:{})} {...props} ref={imageRef} src={source} alt={alt} className={'cc-adaptive-image '+className} data-image-source={source} decoding={props.decoding||'async'} loading={props.loading||(props.fetchPriority==='high'?'eager':'lazy')} onLoad={event=>{clearTimeout(loadTimer.current);const image=event.currentTarget;image.dataset.imageOrientation=image.naturalHeight>image.naturalWidth*1.25?'portrait':image.naturalWidth>image.naturalHeight*1.25?'landscape':'square';onLoad?.(event);}} onError={event=>{clearTimeout(loadTimer.current);setFailure(current=>({primary,fallback,urls:[...(current.primary===primary&&current.fallback===fallback?current.urls:[]),source]}));onError?.(event)}}/>;
}
