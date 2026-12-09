'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {managementBriefingText,type ManagementBriefing} from '../lib/analytics-presentation';
import './management-summary.css';
function SummaryContent({briefing}:{briefing:ManagementBriefing}){return <><h2>Management Summary</h2><p className="management-summary-scope">{briefing.period} | {briefing.scope}</p><div className="management-summary-grid">{briefing.items.map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.text}</p>{item.source&&<small>{item.source.platform}{item.source.account?' / '+item.source.account:''} · Recorded comparison; causes are not established.</small>}</article>)}</div><small>Calculated from saved records. Check measurement coverage and source records before presenting a comparison.</small></>;}
export default function ManagementSummary({briefing}:{briefing:ManagementBriefing}){
 const [mounted,setMounted]=useState(false),[message,setMessage]=useState('');useEffect(()=>setMounted(true),[]);
 return <><section className="management-summary" aria-label="Management Summary"><SummaryContent briefing={briefing}/><div className="management-summary-actions"><button type="button" className="button" onClick={async()=>{try{await navigator.clipboard.writeText(managementBriefingText(briefing));setMessage('Summary copied.');}catch{setMessage('Copy is unavailable in this browser. Use Print Summary to save a PDF.');}}}>Copy Summary</button><button type="button" className="button" onClick={()=>window.print()}>Print Summary</button><span role="status">{message}</span></div></section>{mounted&&createPortal(<div id="management-summary-print" aria-hidden="true"><h1>Tzu Chi Community Care</h1><SummaryContent briefing={briefing}/></div>,document.body)}</>;
}
