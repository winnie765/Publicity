'use client';
import {brandEvidenceRows,type BrandCohortEvidence} from '../lib/brand-cohort-evidence';
import {csvText} from '../lib/analytical-dashboards';
import './brand-cohort-evidence.css';
const month=(value:string)=>new Date(value.slice(0,7)+'-01T12:00:00Z').toLocaleDateString('en-SG',{month:'short',year:'numeric',timeZone:'Asia/Singapore'});
export function downloadBrandEvidence(evidence:BrandCohortEvidence){
 if(!evidence.verified)return;
 const blob=new Blob([csvText(brandEvidenceRows(evidence,typeof window==='undefined'?undefined:window.location.origin))],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='brand-evidence-'+evidence.id+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function BrandCohortEvidencePanel({evidence}:{evidence?:BrandCohortEvidence}){
 if(!evidence)return null;
 if(!evidence.verified)return <p className="brand-cohort-evidence">The comparison definition needs source review.</p>;
 return <div className="brand-cohort-evidence" aria-label="Brand comparison evidence">
  <p><strong>{evidence.platform} / {evidence.format}</strong> · {evidence.label}</p>
  <p><strong>Reporting period:</strong> {evidence.start} to {evidence.end}. <strong>Measurement age:</strong> {evidence.age===null?'Unavailable':evidence.age+' days after publication'}.</p>
  <ul>{evidence.brands.flatMap(b=>b.accounts.map(a=><li key={b.name+a.name}><strong>{b.name}:</strong> {a.name} · published {month(a.firstDate)}{a.firstDate.slice(0,7)!==a.lastDate.slice(0,7)&&<> to {month(a.lastDate)}</>} ({a.measured} measured posts; {a.months.length} publication {a.months.length===1?'month':'months'}).</li>))}</ul>
  <p className="brand-cohort-reference">Evidence {evidence.id}</p><button type="button" className="brand-evidence-download" onClick={()=>downloadBrandEvidence(evidence)}>Download source records (CSV)</button>
 </div>;
}
