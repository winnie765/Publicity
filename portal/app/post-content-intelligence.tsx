'use client';
import {useEffect,useMemo,useState} from 'react';
import type {Dataset,Post} from './model';
import {assessPost,type PostAssessment,contentRevision} from '../lib/post-content-intelligence';
import {workvivoPosts} from '../lib/workvivo-posts';
import type {AIResponse} from '../lib/intelligence/types';
import {insightRequest} from './insight-client';

import './content-intelligence.css';
const number=(value:number|null)=>value===null?'Unavailable':new Intl.NumberFormat('en-SG',{maximumFractionDigits:2}).format(value);
export default function PostContentIntelligence({post,data}:{post:Post;data:Dataset}){
 const context=post.platform==='Workvivo'?'workvivo':'social',posts=useMemo(()=>context==='workvivo'?workvivoPosts(data.posts):data.posts,[data.posts,context]);
 const calculated=useMemo(()=>assessPost(posts,posts.find(row=>row.id===post.id)||post),[posts,post]),revision=contentRevision(posts),key='post-intelligence:'+JSON.stringify({postId:post.id,context,revision});
 const [state,setState]=useState<{key:string;assessment?:PostAssessment;result?:AIResponse;error?:string}|null>(null);
 useEffect(()=>{const controller=new AbortController();if(!posts.some(row=>row.id===post.id))fetch('/api/content-intelligence?postId='+encodeURIComponent(post.id)+'&context='+context,{signal:controller.signal,cache:'no-store'}).then(async response=>{const result=await response.json() as {assessment?:PostAssessment;error?:string};if(!response.ok)throw Error(result.error||'Post comparisons are unavailable.');if(!controller.signal.aborted)setState({key,assessment:result.assessment});}).catch(()=>{});
  const timer=setTimeout(()=>{insightRequest(key,{postId:post.id,context},controller.signal,'/api/content-intelligence').then(value=>{if(!controller.signal.aborted)setState({key,result:value,assessment:(value as AIResponse&{assessment?:PostAssessment}).assessment})}).catch(()=>{if(!controller.signal.aborted)setState(previous=>({key,assessment:previous?.key===key?previous.assessment:undefined,error:'AI interpretation is unavailable. Recorded comparisons remain available.'}))});},600);return()=>{clearTimeout(timer);controller.abort()};
 },[key]);

 const current=state?.key===key?state:null,assessment=current?.assessment||calculated,generated=current?.result?.mode==='gemini',item=generated&&current.result?.report.insights[0]||assessment.briefing;
 return <section className="ci-parent" aria-label="Post performance analysis"><header className="ci-heading"><div><span className="eyebrow">CONTENT INTELLIGENCE</span><h3>Post Performance Analysis</h3></div><span className="badge neutral">{generated?'AI-assisted analysis':'Calculated analysis'}</span></header><div className="ci-badges"><span className={'badge '+(assessment.classification==='High Performing'?'green':'neutral')}>Engagement ? {assessment.classification}</span>{assessment.lowVisibility&&<span className="badge neutral">Below visibility baseline</span>}</div>
  <div className="ci-benchmarks">{assessment.benchmarks.filter(row=>row.metric!=='reach').map(row=><article key={row.metric}><h4>{row.metric==='reach'?'Reported Reach':row.metric[0].toUpperCase()+row.metric.slice(1)}</h4><dl><div><dt>This post</dt><dd>{number(row.current)}</dd></div><div><dt>Peer average</dt><dd>{number(row.average)}</dd></div><div><dt>Relative performance</dt><dd>{row.ratio===null?'Unavailable':number(row.ratio)+'x'}</dd></div></dl><small>{row.sample} measured peers · {row.basis}</small></article>)}</div>
  <div className="ci-explanation"><article><h4>Observation</h4><p>{item.finding}</p></article><article><h4>Why It Performed This Way</h4><p>{item.explanation}</p><small>Possible interpretation; the records do not establish a cause.</small></article><article><h4>Possible Contributing Factors</h4><ul>{(item.possibleFactors?.length?item.possibleFactors:assessment.briefing.possibleFactors||[]).map(factor=><li key={factor}>{factor}</li>)}</ul><small>Hypotheses to investigate, not observed facts about visuals or calls to action.</small></article><article><h4>Recommended Actions</h4><p>{item.recommendation}</p></article></div>
  <p className="ci-status" role="status">{current?.error||(!current?.result?'AI analysis runs in the background. Comparisons are available now.':'Confidence: '+(item.confidenceLevel||'Low')+' · '+(item.confidenceReason||'Limited descriptive evidence.'))}</p><details><summary>Verified metadata &amp; comparison method</summary><ul>{assessment.traits.map(trait=><li key={trait}>{trait}</li>)}</ul><p>Comparisons exclude this post and later publication dates. At least three measured peers are required. High performing means at least 1.5x the baseline; below average means less than 0.75x. A missing or zero baseline cannot support a ratio. These are internal review thresholds, not industry standards or statistical significance tests.</p></details>
 </section>;
}
