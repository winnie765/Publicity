'use client';
import FindingExplanation from './finding-explanation';
import MatchedComparisonEvidence from './matched-comparison-evidence';
import {keyFindingPresentation} from '../lib/key-finding-presentation';
import {findingMeaning} from '../lib/analytics-presentation';
import {plainInsightText} from '../lib/insight-language';
import BrandCohortEvidencePanel from './brand-cohort-evidence';
import {useState} from 'react';
import Link from 'next/link';
import type {ExecutiveFocus} from '../lib/executive-insight-context';
import type {StrategyInsight} from '../lib/intelligence/types';

import './executive-performance-intelligence.css';
type Interpretation={mode:string;message?:string;insights:StrategyInsight[];cached?:boolean};
export default function ExecutiveInsightFocus({focus,onInterpret}:{focus:ExecutiveFocus;onInterpret:(body:unknown)=>Promise<Interpretation>}){
 const [result,setResult]=useState<Interpretation|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),f=focus.finding,card=keyFindingPresentation(f);
 return <section className="epi-focus" aria-labelledby="epi-focus-title"><span className="badge neutral">Calculated executive evidence</span><h2 id="epi-focus-title">Selected Executive Finding</h2><h3>{card.title}</h3><p>{card.scope}</p><FindingExplanation observation={f.baselineType==='Within-period brand cohort'&&card.numbers?card.numbers:card.result} meaning={findingMeaning(f)} action={card.action}/><MatchedComparisonEvidence finding={f}/><BrandCohortEvidencePanel evidence={f.brandEvidence}/><p>{f.period.start} to {f.period.end}. Benchmark: {f.baselineType}.</p>{card.numbers&&f.baselineType!=='Within-period brand cohort'&&<p>{card.numbers}</p>}<small>{card.sample}</small><div><h4>Supporting evidence and limitations</h4><ul>{f.limitations.map(line=><li key={line}>{plainInsightText(line)}</li>)}</ul><p>Measurement criterion: {plainInsightText(f.successMetric)}</p>{f.sources.map(s=><p key={s.href}><Link href={s.href}>{s.label}</Link></p>)}</div><button type="button" className="button primary" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{setResult(await onInterpret({action:'interpret-executive',id:f.id,filters:focus.filters,mode:focus.mode,revision:focus.revision}));}catch(e){setError(e instanceof Error?e.message:'Analysis is unavailable. Refresh to review the calculated evidence.');}finally{setBusy(false);}}}>{busy?'Reviewing Selected Evidence...':'Ask Gemini About This Finding'}</button>{error&&<p role="alert" className="error">{error}</p>}{result?.message&&<p role="status">{result.message}</p>}{result?.insights.length? <div className="epi-focus-hypothesis"><h3>AI Interpretation and Suggested Tests</h3><p>These are hypotheses and recommendations, separate from the calculated observations above.</p>{result.insights.map((item,i)=><article key={i}><h4>{item.title||'Suggested interpretation'}</h4><FindingExplanation observation={item.finding} meaning={item.explanation} action={item.recommendation}/><p><strong>Measure the result:</strong> {f.successMetric}</p></article>)}</div>:null}<p><Link href="/workspace#executive-performance-intelligence">Return to Executive Performance Intelligence</Link></p></section>;
}
