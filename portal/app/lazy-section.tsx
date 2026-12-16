'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';

/**
 * Defers rendering below-the-fold tables and analysis cards until they are
 * near the viewport, so charts and headline numbers paint first. Content is
 * identical once rendered; the placeholder only reserves space.
 */
export default function LazySection({children,minHeight=320}:{children:ReactNode;minHeight?:number}){
 const ref=useRef<HTMLDivElement>(null),[visible,setVisible]=useState(false);
 useEffect(()=>{
  if(visible)return;
  const node=ref.current;if(!node)return;
  if(typeof IntersectionObserver==='undefined'){setVisible(true);return;}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){setVisible(true);observer.disconnect();}
  },{rootMargin:'800px 0px'});
  observer.observe(node);
  return()=>observer.disconnect();
 },[visible]);
 return <div ref={ref}>{visible?children:<div aria-hidden="true" style={{minHeight}}/>}</div>;
}
