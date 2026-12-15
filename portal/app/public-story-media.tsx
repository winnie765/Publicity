'use client';
import {usePublicLanguage} from './public-language';
import ContentImage from './content-image';
import AdaptivePublicImage from './adaptive-public-image';
import {useEffect,useState} from 'react';
import {Play} from 'lucide-react';
import {publicImageDisplaySource,publicImageSources} from '../lib/public-image-source';
import type {PublicStory} from './public-components';
export default function PublicStoryMedia({story,active=true,layout}:{story:PublicStory;active?:boolean;layout?:'natural'|'framed'|'preview'}){
 const {t,preview:staffPreview}=usePublicLanguage();
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{if(!active)setPlaying(false)},[active]);
 if(story.media_type!=='video'||!story.media_url)return <AdaptivePublicImage position={story.imagePosition} layout={layout} src={story.thumbnailUrl||story.imageUrl} originalSrc={story.imageUrl} alt={story.imageAlt||story.title}/>;
 const plan=publicImageSources(story.thumbnailUrl||story.imageUrl,story.imageUrl);
 const poster=publicImageDisplaySource(plan.primary,layout==='natural'?'natural':'card',!staffPreview);
 return <div className="public-video-media">{playing?<video controls autoPlay playsInline preload="metadata" poster={poster.src||undefined} src={story.media_url} onError={()=>setPlaying(false)} aria-label={story.title}/>:<button type="button" onClick={()=>setPlaying(true)} aria-label={'Play video: '+story.title}>{plan.primary?<ContentImage src={poster.src} srcSet={poster.srcSet||undefined} sizes={poster.sizes||undefined} fallbackSrc={poster.derivative?plan.primary:plan.fallback} fallbackSrcs={poster.derivative&&plan.fallback?[plan.fallback]:undefined} alt={story.imageAlt||story.title} loading="lazy"/>:<video preload="metadata" muted playsInline src={story.media_url} aria-hidden="true" tabIndex={-1}/>}<span className="public-video-play"><Play size={30}/><span>{t("Play video")}</span></span></button>}<small>{t("Video playback depends on your browser.")}<a href={story.media_url} target="_blank" rel="noopener noreferrer">{t("Open video")}</a></small></div>;
}
