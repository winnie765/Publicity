'use client';
import {plainInsightText,relativeResult} from '../lib/insight-language';
import {useEffect,useMemo,useState} from 'react';
import type {Dataset,Post} from './model';
import {assessPost,type PostAssessment,contentRevision} from '../lib/post-content-intelligence';
import {workvivoPosts} from '../lib/workvivo-posts';
import type {AIResponse} from '../lib/intelligence/types';
import {insightRequest} from './insight-client';

import './post-content-intelligence.css';
const number=(value:number|null)=>value===null?'Unavailable':new Intl.NumberFormat('en-SG',{maximumFractionDigits:2}).format(value);
export default function PostContentIntelligence({post,data}:{post:Post;data:Dataset}){
 const context=post.platform==='Workvivo'?'workvivo':'social',posts=useMemo(()=>context==='workvivo'?workvivoPosts(data.posts):data.posts,[data.posts,context]);
 const calculated=useMemo(()=>assessPost(posts,posts.find(row=>row.id===post.id)||post),[posts,post]),revision=contentRevision(posts),key='post-intelligence:'+JSON.stringify({postId:post.id,context,revision});
 const [state,setState]=useState<{key:string;assessment?:PostAssessment;result?:AIResponse;error?:string}|null>(null);
 useEffect(()=>{const controller=new AbortController();if(!posts.some(row=>row.id===post.id))fetch('/api/content-intelligence?postId='+encodeURIComponent(post.id)+'&context='+context,{signal:controller.signal,cache:'no-store'}).then(async response=>{const result=await response.json() as {assessment?:PostAssessment;error?:string};if(!response.ok)throw Error(result.error||'Post comparisons are unavailable.');if(!controller.signal.aborted)setState({key,assessment:result.assessment});}).catch(()=>{});
  const timer=setTimeout(()=>{insightRequest(key,{postId:post.id,context},controller.signal,'/api/content-intelligence').then(value=>{if(!controller.signal.aborted)setState({key,result:value,assessment:(value as AIResponse&{assessment?:PostAssessment}).assessment})}).catch(()=>{if(!controller.signal.aborted)setState(previous=>({key,assessment:previous?.key===key?previous.assessment:undefined,error:'AI interpretation is unavailable. Recorded comparisons remain available.'}))});},600);return()=>{clearTimeout(timer);controller.abort()};
 },[key]);

 const current=state?.key===key?state:null,assessment=current?.assessment||calculated,generated=current?.result?.mode==='gemini',item=generated&&current.result?.report.insights[0]||assessment.briefing;
 const engagement=assessment.benchmarks.find(r=>r.metric==='engagement'),comparison=engagement?.ratio!==null&&engagement?.ratio!==undefined?engagement:assessment.benchmarks.find(r=>r.ratio!==null&&r.metric!=='reach');
 const observation=generated?plainInsightText(item.finding):comparison?number(comparison.current)+' recorded '+(comparison.metric==='engagement'?'interactions':comparison.metric)+'. '+(comparison.ratio===1?'Equal to the average for':relativeResult(comparison.ratio)+' than the average for')+' '+comparison.sample+' similar posts.':engagement?.current!==null&&engagement?.current!==undefined?number(engagement.current)+' interactions were recorded. A fair percentage comparison is unavailable.':'No interaction total is recorded. A fair comparison is unavailable.';
 return <section className="ci-parent" aria-label="Post performance analysis"><header className="ci-heading"><div><span className="eyebrow">POST PERFORMANCE</span><h3>Post Performance Analysis</h3></div><span className="badge neutral">{generated?'AI-assisted analysis':'Calculated analysis'}</span></header><p className="ci-status">{assessment.platform} / {assessment.account} / {assessment.date}</p><div className="ci-badges"><span className={'badge '+(assessment.classification==='High Performing'?'green':'neutral')}>Engagement ? {assessment.classification}</span>{assessment.lowVisibility&&<span className="badge neutral">Below visibility baseline</span>}</div>
  <div className="ci-benchmarks">{assessment.benchmarks.filter(row=>row.metric!=='reach').map(row=><article key={row.metric}><h4>{row.metric==='reach'?'Reported Reach':row.metric[0].toUpperCase()+row.metric.slice(1)}</h4><dl><div><dt>This post</dt><dd>{number(row.current)}</dd></div><div><dt>Average for similar posts</dt><dd>{number(row.average)}</dd></div><div><dt>Compared with similar posts</dt><dd>{relativeResult(row.ratio)||'Comparison unavailable'}</dd></div></dl><small>{row.sample} similar posts measured · {row.basis}</small></article>)}</div>
  <div className="ci-explanation"><article><h4>What happened?</h4><p>{observation}</p></article><article><h4>What does this mean?</h4><p>{plainInsightText(item.explanation)}</p><small>Possible interpretation; the records do not establish a cause.</small></article><article><h4>Possible reasons to check</h4><ul>{(item.possibleFactors?.length?item.possibleFactors:assessment.briefing.possibleFactors||[]).map(factor=><li key={factor}>{factor}</li>)}</ul><small>Hypotheses to investigate, not observed facts about visuals or calls to action.</small></article><article><h4>What should we do next?</h4><p>{plainInsightText(item.recommendation)}</p></article></div>
  <p className="ci-status" role="status">{current?.error||(!current?.result?'AI analysis runs in the background. Comparisons are available now.':'Confidence: '+(item.confidenceLevel||'Low')+' · '+(item.confidenceReason||'Limited descriptive evidence.'))}</p><div><h4>Recorded details and comparison limits</h4><ul>{assessment.traits.map(trait=><li key={trait}>{trait}</li>)}</ul></div>
 </section>;
}
