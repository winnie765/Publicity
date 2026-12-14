'use client';
import {useEffect,useRef} from 'react';
import FieldLabel from './field-label';
import VideoUpload from './video-upload';
import ImageUpload from './image-upload';
import ThemedSelect from './themed-select';
import type {Post} from './model';

/** Shared by post entry, editing and the existing public-content editor. */
export default function PostMediaFields({post,onChange,onBusyChange}:{post:Post;onChange:(patch:Partial<Post>)=>void;onBusyChange?:(busy:boolean)=>void}){
 const previousType=useRef(post.type);
 useEffect(()=>{if(previousType.current!==post.type){previousType.current=post.type;onChange({media_type:/video|reel/i.test(post.type)?'video':'image'});}},[post.type,onChange]);
 const mediaType=post.media_type||(/video|reel/i.test(post.type)?'video':'image');
 return <><label className="field"><FieldLabel>Featured Media</FieldLabel><ThemedSelect value={mediaType} onValueChange={value=>onChange({media_type:value as 'image'|'video'})}><option value="image">Image / Gallery</option><option value="video">Video / Reel</option></ThemedSelect></label>{mediaType==='video'?<><VideoUpload value={post} folder={post.platform.toLowerCase()} onChange={onChange} onBusyChange={onBusyChange}/><details><summary>Poster Image &amp; Optional Gallery</summary><ImageUpload positioning showAltText={false} value={post} folder={post.platform.toLowerCase()} onChange={onChange} onBusyChange={onBusyChange}/></details></>:<ImageUpload positioning showAltText={false} value={post} folder={post.platform.toLowerCase()} onChange={onChange} onBusyChange={onBusyChange}/>}</>;
}
