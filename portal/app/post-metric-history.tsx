'use client';
import {useEffect,useState} from 'react';
import type {StoredRecord} from '../lib/storage-contract';
import {postEntryMetricFields} from './social-post-form';
export default function PostMetricHistory({record}:{record:StoredRecord}){
 const [history,setHistory]=useState<StoredRecord[]|null>(null),[historyError,setHistoryError]=useState('');
 const fields=postEntryMetricFields(record.payload.platform);
 useEffect(()=>{let cancelled=false;setHistory([]);(async()=>{try{const response=await fetch('/api/records?metricHistory='+encodeURIComponent(record.id),{cache:'no-store'}),body=await response.json() as {error?:string;entries?:StoredRecord[]};if(!response.ok)throw Error(body.error||'Metric history could not be loaded.');if(!cancelled)setHistory(body.entries||[]);}catch(error){if(!cancelled)setHistoryError(error instanceof Error?error.message:'Try opening the post again to load its history.');}})();return ()=>{cancelled=true;};},[record.id]);
 return <div className="post-metric-history"><h4>Metric Update History</h4><p className="sp-help">The latest 50 updates are shown. Previous values remain stored for audit and recovery.</p>{historyError&&<p className="error" role="alert">{historyError}</p>}{history?.length?history.map(entry=><section className="sp-review" key={entry.id}><strong>{new Date(entry.updatedAt).toLocaleString('en-SG',{timeZone:'Asia/Singapore'})} / {entry.payload.source}</strong><table className="sp-metric-table"><thead><tr><th>Measurement</th><th>Before</th><th>After</th></tr></thead><tbody>{fields.filter(field=>entry.payload.previous?.[field.key]!==entry.payload.current?.[field.key]).map(field=><tr key={field.key}><td>{field.label}</td><td>{entry.payload.previous?.[field.key]??'Not recorded'}</td><td>{entry.payload.current?.[field.key]??'Not recorded'}</td></tr>)}</tbody></table></section>):<p className="sp-help">No metric update history has been recorded yet.</p>}</div>;
}
