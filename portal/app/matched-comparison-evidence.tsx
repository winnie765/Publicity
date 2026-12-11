'use client';
import {plainInsightText} from '../lib/insight-language';
import type {Finding} from '../lib/executive-intelligence';
import {comparisonEvidenceRows} from '../lib/matched-comparison-evidence';
import {csvText} from '../lib/analytical-dashboards';

const monthLabel=(month:string)=>new Date(month+'-01T12:00:00Z').toLocaleDateString('en-SG',{month:'short',year:'numeric',timeZone:'Asia/Singapore'});
const basisLabel=(basis:string)=>basis.split(' + ').map(part=>part==='likes'?'Likes / reactions':part.charAt(0).toUpperCase()+part.slice(1)).join(' + ');
const number=(value:number)=>new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(value);
export function downloadComparisonEvidence(finding:Finding){
 const evidence=finding.matchedEvidence?.details;if(!evidence)return;
 const blob=new Blob([csvText(comparisonEvidenceRows(evidence,finding.period.start,finding.period.end,typeof window==='undefined'?undefined:window.location.origin).map(row=>({...row,'Recorded total for used posts':evidence.recordedInteractions,'Similar-post reference total':evidence.expectedInteractions})))],{type:'text/csv;charset=utf-8;'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='comparison-evidence-'+finding.id+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function MatchedComparisonEvidence({finding}:{finding:Finding}){
 const evidence=finding.matchedEvidence?.details;if(!evidence)return null;
 const groups=[...new Map(evidence.cohorts.map(group=>[JSON.stringify([group.account,group.basis,group.age]),group])).values()];
 return <div className="epi-matched-evidence" aria-label="Comparison evidence">
  <p><strong>Reporting period:</strong> {finding.period.start} to {finding.period.end}</p>
  <p><strong>Recorded actions:</strong> {evidence.bases.map(basisLabel).join('; ')}. {evidence.bases.length>1&&'Each matching group uses its own recorded actions.'}</p>
  <p><strong>Recorded {evidence.name} actions:</strong> {evidence.componentTotals.filter(c=>c.value!==null).map(c=>basisLabel(c.key)+' '+number(c.value!)+(c.count===evidence.eligibleTargets?'':' ('+c.count+'/'+evidence.eligibleTargets+' posts recorded)')).join('; ')}.</p>
  <p><strong>Publishing accounts and months:</strong></p>
  <ul>{groups.map((group,i)=><li key={i}>{group.account}: {evidence.cohorts.filter(c=>c.account===group.account&&c.basis===group.basis&&c.age===group.age).map(c=>monthLabel(c.month)).join(', ')}{evidence.bases.length>1&&<> / {basisLabel(group.basis)}</>}{evidence.ages.length>1&&<> / {group.age===null?'age unavailable':group.age+' days after publication'}</>}</li>)}</ul>
  <p><strong>Measurement age:</strong> {evidence.ages.length>0&&<>{evidence.ages.join(', ')} days after publication{evidence.unknownAge?'; ':'. '}</>}{evidence.unknownAge>0&&<>{evidence.unknownAge} compared posts have no verified measurement date. We cannot confirm that they were measured at the same age.</>}</p>
  <p><strong>Comparison requirements:</strong> At least 3 posts in each group, matched by platform, publishing account, month, recorded actions and measurement-age group.{evidence.dimension==='topic'&&' Topics also match post type.'}</p>
  {evidence.excludedTargets>0&&<><p><strong>Not used in this comparison:</strong> {evidence.excludedTargets} of {evidence.totalTargets} recorded {evidence.name} posts.</p><ul>{evidence.exclusions.map(item=><li key={item.code}>{item.count}: {plainInsightText(item.reason)}</li>)}</ul></>}
  {evidence.recordedZeros>0&&<p>{evidence.recordedZeros} used posts recorded zero interactions. Zero is a recorded value; missing readings remain blank.</p>}
  <button type="button" className="epi-evidence-export" onClick={()=>downloadComparisonEvidence(finding)}>Download comparison records (CSV)</button>
 </div>;
}
