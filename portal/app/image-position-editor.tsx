'use client';
import {useEffect,useRef,useState} from 'react';
import ContentImage from './content-image';
import FieldLabel from './field-label';
import {Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription} from '../components/ui/dialog';
import {centeredImagePosition,dragImagePosition,imageOverflow,imagePositionStyle,type ImagePosition} from '../lib/image-position';
import './image-position-editor.css';

export default function ImagePositionEditor({src,label,value,onSave,disabled=false}:{src:string;label:string;value?:ImagePosition;onSave:(value:ImagePosition)=>void;disabled?:boolean}){
 const [open,setOpen]=useState(false),[position,setPosition]=useState(value||centeredImagePosition),[size,setSize]=useState({width:0,height:0}),[frameWidth,setFrameWidth]=useState(0),[failed,setFailed]=useState(false);
 const trigger=useRef<HTMLButtonElement>(null),frame=useRef<HTMLDivElement>(null),drag=useRef<{id:number;x:number;y:number;position:ImagePosition;overflow:ImagePosition}|null>(null);
 useEffect(()=>{if(!open||!frame.current)return;const observer=new ResizeObserver(()=>setFrameWidth(frame.current?.clientWidth||0));observer.observe(frame.current);return()=>observer.disconnect();},[open,size.width]);
 const overflow=imageOverflow(size.width,size.height,frameWidth),ready=!!size.width&&!failed;
 function show(){setPosition(value||centeredImagePosition);setSize({width:0,height:0});setFailed(false);setOpen(true);}
 return <><button ref={trigger} className="button" type="button" disabled={disabled} onClick={show}>Adjust Image<span className="sr-only">: {label}</span></button>
 <Dialog open={open} onOpenChange={setOpen}><DialogContent className="image-position-dialog" onCloseAutoFocus={event=>{event.preventDefault();trigger.current?.focus();}}><DialogHeader><DialogTitle>Adjust Image</DialogTitle><DialogDescription>Drag the image to choose which part appears on the public website.</DialogDescription></DialogHeader>
 <p className="image-position-name">{label}</p>
 <div ref={frame} className="image-position-frame" role="group" aria-label="16:9 image position preview" tabIndex={0}
 onPointerDown={event=>{if(!ready)return;const width=event.currentTarget.clientWidth;setFrameWidth(width);drag.current={id:event.pointerId,x:event.clientX,y:event.clientY,position,overflow:imageOverflow(size.width,size.height,width)};event.currentTarget.setPointerCapture(event.pointerId);}}
 onPointerMove={event=>{const current=drag.current;if(current?.id===event.pointerId)setPosition(dragImagePosition(current.position,event.clientX-current.x,event.clientY-current.y,current.overflow));}}
 onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}
 onKeyDown={event=>{const steps:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};const step=steps[event.key];if(!step||!ready)return;event.preventDefault();const width=event.currentTarget.clientWidth;setFrameWidth(width);setPosition(dragImagePosition(position,step[0]*(event.shiftKey?10:2),step[1]*(event.shiftKey?10:2),imageOverflow(size.width,size.height,width)));}}>
 <ContentImage src={src} alt={label} loading="eager" draggable={false} style={imagePositionStyle(position)} onLoad={event=>{setSize({width:event.currentTarget.naturalWidth,height:event.currentTarget.naturalHeight});setFrameWidth(frame.current?.clientWidth||0);}} onUnavailable={()=>setFailed(true)}/>
 </div>
 {failed?<p role="alert">This image could not load. Cancel and retry when its preview is available.</p>:!ready?<p role="status">Loading image preview...</p>:<p className="image-position-help">Use the sliders or focus the preview and use arrow keys. Movement is available only where the photo extends beyond the frame.</p>}
 <div className="image-position-controls">{(['x','y'] as const).map(axis=><label key={axis}><FieldLabel>{axis==='x'?'Horizontal Position':'Vertical Position'}</FieldLabel><input type="range" min="0" max="100" step="1" value={position[axis]} disabled={!ready||overflow[axis]<.5} onChange={event=>setPosition({...position,[axis]:Number(event.target.value)})}/></label>)}</div>
 <div className="image-position-actions"><button type="button" className="button" onClick={()=>setPosition({...centeredImagePosition})} disabled={!ready}>Reset Position</button><button type="button" className="button" onClick={()=>setOpen(false)}>Cancel</button><button type="button" className="button primary" disabled={!ready} onClick={()=>{onSave(position);setOpen(false);}}>Save Position</button></div><small>Save or publish the post to apply this preview position. The original photo stays unchanged.</small>
 </DialogContent></Dialog></>;
}
