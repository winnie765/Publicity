'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {databaseImageSource} from '../lib/content-media';
import {publicImageDisplaySource} from '../lib/public-image-source';
import {partnerLogoAlt,sortPartnerLogos,type PartnerLogoRecord} from '../lib/partner-logos';
import {usePublicLanguage} from './public-language';
import './partner-carousel.css';
export default function PartnerCarousel({partners}:{partners:readonly PartnerLogoRecord[]}){
 const {t,preview:staffPreview}=usePublicLanguage(),viewport=useRef<HTMLDivElement>(null),sequence=useRef<HTMLDivElement>(null),position=useRef(0),lastApplied=useRef(0),resumeAt=useRef(0);
 const [failed,setFailed]=useState<ReadonlySet<string>>(new Set()),[derivativeFailed,setDerivativeFailed]=useState<ReadonlySet<string>>(new Set()),[overflow,setOverflow]=useState(false),[reduced,setReduced]=useState(false),[hovered,setHovered]=useState(false),[focused,setFocused]=useState(false),[visible,setVisible]=useState(true);
 const logos=useMemo(()=>sortPartnerLogos(partners).filter(logo=>databaseImageSource(logo.imageUrl)&&!failed.has(logo.id+'|'+logo.imageUrl)),[partners,failed]);
 const signature=logos.map(logo=>logo.id+'|'+logo.imageUrl).join(';');
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{const box=viewport.current,group=sequence.current;if(!box||!group)return;position.current=box.scrollLeft;lastApplied.current=box.scrollLeft;const measure=()=>setOverflow(group.scrollWidth>box.clientWidth+1),observer=new ResizeObserver(measure);observer.observe(box);observer.observe(group);measure();return()=>observer.disconnect();},[signature]);
 useEffect(()=>{const box=viewport.current;if(!box)return;let intersecting=true;const update=()=>setVisible(intersecting&&!document.hidden),observer=new IntersectionObserver(entries=>{intersecting=entries[0]?.isIntersecting??false;update();});observer.observe(box);document.addEventListener('visibilitychange',update);return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};},[signature]);
 useEffect(()=>{
  const box=viewport.current,group=sequence.current;if(!box||!group||!overflow||reduced||hovered||focused||!visible)return;
  let frame=0,last=0;position.current=box.scrollLeft;
  const step=(now:number)=>{const gap=parseFloat(getComputedStyle(group.parentElement!).columnGap)||0,distance=group.offsetWidth+gap;if(last&&distance>0&&now>=resumeAt.current){position.current=(position.current+Math.min(now-last,50)*0.032)%distance;lastApplied.current=position.current;box.scrollLeft=position.current;}else if(now<resumeAt.current)position.current=box.scrollLeft;last=now;frame=requestAnimationFrame(step);};
  frame=requestAnimationFrame(step);return()=>cancelAnimationFrame(frame);
 },[overflow,reduced,hovered,focused,visible,signature]);
 const pauseTouch=()=>{resumeAt.current=performance.now()+2500;};
 const group=(copy=false)=><div className="ps-logo-sequence" ref={copy?undefined:sequence} aria-hidden={copy||undefined} data-copy={copy||undefined}>{logos.map(logo=>{const original=databaseImageSource(logo.imageUrl),key=logo.id+'|'+logo.imageUrl,display=publicImageDisplaySource(original,'logo',!staffPreview&&!derivativeFailed.has(key));return <div className="ps-logo-item" key={logo.id} data-partner-id={logo.id}><img src={display.src} srcSet={display.srcSet||undefined} sizes={display.sizes||undefined} alt={copy?'':partnerLogoAlt(logo)} draggable={false} decoding="async" loading="lazy" referrerPolicy="no-referrer" onError={()=>{if(display.derivative)setDerivativeFailed(current=>new Set([...current,key]));else setFailed(current=>new Set([...current,key]));}}/></div>;})}</div>;
 if(!logos.length)return null;
 return <div className="ps-logo-carousel" data-loop={overflow&&!reduced} data-reduced-motion={reduced}><div ref={viewport} className="ps-logo-viewport" role="region" aria-label={t('Partner logos')} tabIndex={overflow?0:undefined} onPointerEnter={event=>{if(event.pointerType==='mouse')setHovered(true);}} onPointerLeave={event=>{if(event.pointerType==='mouse')setHovered(false);}} onFocus={()=>setFocused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false);}} onPointerDown={pauseTouch} onPointerMove={event=>{if(event.pointerType==='touch'&&event.buttons)pauseTouch();}} onPointerUp={event=>{pauseTouch();if(document.activeElement===event.currentTarget)event.currentTarget.blur();}} onWheel={pauseTouch} onScroll={event=>{const box=event.currentTarget,group=sequence.current;if(group&&overflow&&!reduced){const gap=parseFloat(getComputedStyle(group.parentElement!).columnGap)||0,distance=group.offsetWidth+gap;if(distance>0&&box.scrollLeft>=distance){box.scrollLeft-=distance;position.current=box.scrollLeft;lastApplied.current=box.scrollLeft;return;}}if(Math.abs(box.scrollLeft-lastApplied.current)>2){position.current=box.scrollLeft;pauseTouch();}}}><div className="ps-logo-track">{group()}{overflow&&!reduced&&group(true)}</div></div></div>;
}
