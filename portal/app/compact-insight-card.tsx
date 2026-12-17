'use client';

import {useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {ArrowUpRight,X} from 'lucide-react';
import './compact-insight-card.css';

export function InsightCardGrid({children,className=''}:{children:ReactNode;className?:string}){
 return <div className={'compact-insight-container '+className}><div className="compact-insight-grid">{children}</div></div>;
}

/** Preview only: complete, unchanged content is supplied as children. */
export function CompactInsightCard({title,label,observation,meaning,action,context,concise=false,children}:{title:string;label?:string;observation:string;meaning?:string|null;action?:string|null;context?:ReactNode;concise?:boolean;children:ReactNode}){
 const [open,setOpen]=useState(false),dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null),titleId=useId();
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal();},[open]);
 const close=()=>{dialog.current?.close();setOpen(false);trigger.current?.focus();};
 return <>
  <article className="compact-insight-card" aria-label={title}>
   {label&&<p className="compact-insight-label">{label}</p>}
   <h3 className="compact-insight-title">{title}</h3>
   {concise?<p className="compact-insight-observation">{observation}</p>:<div className="compact-insight-sections">{[
    ['What happened?',observation],['What does this mean?',meaning],['What should we do next?',action]
   ].map(([heading,text])=>text?<div key={heading}><h4>{heading}</h4><p>{text}</p></div>:null)}</div>}
   <footer>{context&&<div className="compact-insight-context">{context}</div>}<button ref={trigger} type="button" className="compact-insight-open" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-label={'Open details: '+title}>Open details <ArrowUpRight size={16} aria-hidden="true"/></button>{!concise&&<small>Full explanation, evidence and limitations</small>}</footer>
  </article>
  {open&&createPortal(<dialog ref={dialog} className="compact-insight-dialog" aria-labelledby={titleId} onCancel={event=>{event.preventDefault();close();}} onClose={()=>{setOpen(false);trigger.current?.focus();}} onClick={event=>{if(event.target!==dialog.current)return;const rect=dialog.current.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();}}>
   <header className="compact-insight-dialog-heading"><div>{label&&<p className="compact-insight-dialog-label">{label}</p>}<h2 id={titleId}>{title}</h2></div><button type="button" autoFocus onClick={close} aria-label="Close details"><X size={22}/></button></header>
   <div className="compact-insight-full">{children}</div>
  </dialog>,document.body)}
 </>;
}
