'use client';
import {usePublicLanguage} from './public-language';
import AdaptivePublicImage from './adaptive-public-image';
import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';
import type {GalleryImage} from '../lib/content-media';
export default function HeroSlideshow({slides}:{slides:GalleryImage[]}){const {t}=usePublicLanguage();
 const [visited,setVisited]=useState<number[]>([0]),[index,setIndex]=useState(0),[paused,setPaused]=useState(false),[interacting,setInteracting]=useState(false);
 const signature=slides.map(slide=>slide.url).join('|');useEffect(()=>{setIndex(0);setVisited([0]);},[signature]);
 useEffect(()=>{if(slides.length<2||paused||interacting||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setInterval(()=>{if(document.visibilityState==='visible')setIndex(current=>(current+1)%slides.length)},6000);return()=>clearInterval(timer)},[slides.length,paused,interacting]);
 const active=Math.min(index,slides.length-1);useEffect(()=>{setVisited(previous=>previous.includes(active)?previous:[...previous,active]);},[active]);if(active<0)return null;
 return <div className="ps-hero-slideshow" role="region" aria-roledescription="carousel" aria-label={t("Hero banner images")} onMouseEnter={()=>setInteracting(true)} onMouseLeave={()=>setInteracting(false)} onFocusCapture={()=>setInteracting(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setInteracting(false)}}><div className="ps-hero-slides">{slides.map((slide,i)=>(i===active||visited.includes(i))?<div key={slide.url+'-'+i} className={i===active?'active':''} aria-hidden={i!==active} inert={i!==active}><AdaptivePublicImage src={slide.url} alt={slide.alt||'Community banner '+(i+1)} variant="banner" loading={i===active?'eager':'lazy'} fetchPriority={i===0?'high':'auto'}/></div>:null)}</div>{slides.length>1&&<div className="ps-hero-carousel-controls"><button type="button" aria-label={t("Previous banner")} onClick={()=>setIndex((active-1+slides.length)%slides.length)}><ChevronLeft size={20}/></button><span aria-live={paused?'polite':'off'}>{active+1} {t("/")}{slides.length}</span><button type="button" aria-label={t("Next banner")} onClick={()=>setIndex((active+1)%slides.length)}><ChevronRight size={20}/></button><button type="button" aria-label={t(paused?'Play slideshow':'Pause slideshow')} aria-pressed={paused} onClick={()=>setPaused(!paused)}>{paused?<Play size={18}/>:<Pause size={18}/>}</button></div>}</div>;
}
