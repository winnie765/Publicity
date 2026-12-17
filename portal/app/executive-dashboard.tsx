'use client';
import './executive-dashboard-pro.css';
import LinkedBrandPosts from './linked-brand-posts';
import ManagementSummary from './management-summary';
import {managementBriefing} from '../lib/analytics-presentation';
import {executiveIntelligence} from '../lib/executive-intelligence';
import PlatformPerformanceCard from './platform-performance-card';
import ExecutiveBrandComparison from './executive-brand-comparison';
import ExecutivePerformanceIntelligence,{ExecutiveComparisonControls} from './executive-performance-intelligence';
import {useMemo,useState,useEffect} from 'react';
import Link from 'next/link';
import {ArrowUpRight,ArrowDownRight,Minus} from 'lucide-react';
import type {Dataset,Post} from './model';
import type {Filters} from '../lib/intelligence/types';
import {comparisonMode,reportingLabel,type PeriodMode} from '../lib/benchmark-period';
import {dashboardView,change} from './dashboard-intelligence';
import {Section,number} from './analytics-ui';
import SocialAnalyst from './social-analyst';
import {workspaceFeatures as features} from '../lib/workspace-features';
type Props={initialComparison?:PeriodMode;decisionSupport?:React.ReactNode;data:Dataset;posts:Post[];start:string;end:string;onOpen:(p:Post)=>void;onNavigate:(page:number)=>void;aiSummary?:React.ReactNode;filters?:Filters;revision?:string;enabled?:boolean;onQuickAction?:(kind:'posts'|'followers'|'interactions',platform?:string)=>void};
function Delta({value,label}:{value:ReturnType<typeof change>;label:string}){const Icon=value.delta===null||value.delta===0?Minus:value.delta>0?ArrowUpRight:ArrowDownRight;return <div className={'dashboard-delta '+(value.delta===null||value.delta===0?'neutral':value.delta>0?'up':'down')}><Icon size={14}/><span>{value.delta===null?'Comparison unavailable':(value.delta>0?'+':'')+number(value.delta)+(value.percentage===null?' · no positive baseline': ' ('+(value.percentage>0?'+':'')+number(value.percentage)+'%)')}<small>{label}</small></span></div>}
function Metric({title,value,note,delta,label}:{title:string;value:React.ReactNode;note:string;delta?:ReturnType<typeof change>;label?:string}){return <article className="metric executive-presentation-metric"><span>{title}</span><strong className={typeof value==='string'&&value.length>10?'word-metric':''}>{value}</strong><small>{note}</small>{delta&&<Delta value={delta} label={label||'Previous period'}/>}</article>}

type ReportPreset='all'|'month'|'quarter';
function reportRange(preset:Exclude<ReportPreset,'all'>){const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),y=+today.slice(0,4),m=+today.slice(5,7),iso=(yy:number,mm:number,dd:number)=>yy+'-'+String(mm).padStart(2,'0')+'-'+String(dd).padStart(2,'0'),lastDay=(yy:number,mm:number)=>new Date(Date.UTC(yy,mm,0)).getUTCDate();
 if(preset==='month'){const pm=m===1?12:m-1,py=m===1?y-1:y;return {start:iso(py,pm,1),end:iso(py,pm,lastDay(py,pm))};}
 const q=Math.floor((m-1)/3),pq=q===0?3:q-1,py=q===0?y-1:y,sm=pq*3+1;return {start:iso(py,sm,1),end:iso(py,sm+2,lastDay(py,sm+2))};}
export default function ExecutiveDashboard({data,posts,start,end,filters={},initialComparison='custom'}:Props){
 const [mode,setMode]=useState<PeriodMode>('custom'),[preset,setPreset]=useState<ReportPreset>('all');
 useEffect(()=>{const q=new URLSearchParams(window.location.search);if(q.has('start')||q.has('end')||q.has('comparison')){setPreset('all');setMode(comparisonMode(q.get('comparison')));}},[]);
 const choosePreset=(next:ReportPreset)=>{setPreset(next);setMode(next==='month'?'mom':next==='quarter'?'qoq':'custom');};
 const chooseMode=(next:PeriodMode)=>{setPreset('all');setMode(next);const url=new URL(window.location.href);for(const key of ['start','end','platform','brand','account','location'] as const){if(selectedFilters[key])url.searchParams.set(key,selectedFilters[key]!);else url.searchParams.delete(key);}if(next==='custom')url.searchParams.delete('comparison');else url.searchParams.set('comparison',next);window.history.replaceState(null,'',url);};
 const selectedFilters=useMemo(()=>({...filters,...(start?{start}:{}),...(end?{end}:{})}),[filters,start,end]),range=preset==='all'?null:reportRange(preset),reportFilters=useMemo(()=>range?{...filters,start:range.start,end:range.end}:selectedFilters,[filters,selectedFilters,range?.start,range?.end]),reportPosts=useMemo(()=>range?posts.filter(p=>p.date>=range.start&&p.date<=range.end):posts,[posts,range?.start,range?.end]),view=useMemo(()=>dashboardView(data,reportPosts,reportFilters,mode),[data,reportPosts,reportFilters,mode]);
 const intelligence=useMemo(()=>{try{return executiveIntelligence(data,{...reportFilters,start:view.start,end:view.end},mode);}catch{return undefined;}},[data,reportFilters,view.start,view.end,mode]);
 const briefing=useMemo(()=>managementBriefing(view,intelligence),[view,intelligence]);
 const updated=new Intl.DateTimeFormat('en-SG',{timeZone:'Asia/Singapore',day:'numeric',month:'short',year:'numeric'}).format(new Date());
 return <div className="executive-page executive-presentation analytics-dashboard"><header className="executive-report-header"><div><span className="eyebrow">TZU CHI COMMUNITY CARE · SOCIAL MEDIA</span><h2>Executive Report — {preset==='all'?'All Records':reportingLabel(view.start,view.end)}</h2><p>{preset==='all'?reportingLabel(view.start,view.end)+' · ':''}{view.previous.summary} · Updated {updated} from saved records</p></div><div className="executive-report-controls"><div className="epi-segmented" role="group" aria-label="Report period">{([['all','ALL'],['month','Last Month'],['quarter','Last Quarter']] as const).map(([id,label])=><button key={id} type="button" className={'button '+(preset===id?'primary':'')} aria-pressed={preset===id} onClick={()=>choosePreset(id)}>{label}</button>)}</div>{preset==='all'&&<details className="executive-staff-comparison"><summary>Staff: comparison period</summary><ExecutiveComparisonControls mode={mode} setMode={chooseMode}/></details>}</div></header><ManagementSummary briefing={briefing}/><LinkedBrandPosts data={data} filters={reportFilters}/>

 <div className="section-heading" id="dashboard-overview"><div><span className="eyebrow">HEADLINE RESULTS</span><h2>{preset==='month'?'Last Month at a Glance':preset==='quarter'?'Last Quarter at a Glance':'All Records at a Glance'}</h2><p>{reportingLabel(view.start,view.end)} vs {reportingLabel(view.previous.start,view.previous.end)}</p></div></div>
 <div className="executive-kpis"><Metric title="Total Posts" value={number(view.stats.posts)} note="Facebook + Instagram" delta={view.changes.posts} label={view.previous.label}/><Metric title="Total Recorded Interactions" value={view.stats.measured?number(view.stats.engagement):'Unavailable'} note={view.stats.measured+' of '+view.stats.posts+' measured'} delta={view.changes.engagement} label={view.previous.label}/><Metric title="Total Followers" value={number(view.followers.total)} note="Latest totals; people may follow multiple accounts" delta={view.changes.followers} label="vs comparison end"/><Metric title="Average Interactions Per Post" value={number(view.stats.average)} note="Measured posts only" delta={view.changes.average} label={view.previous.label}/></div>
 
 <p className="method-note">Interactions = likes/reactions + comments + shares + saves. Missing ≠ zero.</p>
 <Section title="Platform Summary"><div className="platform-performance-grid">{view.platforms.map(p=><PlatformPerformanceCard key={p.platform} platform={p.platform} stats={p.stats} reported={p.reported} metric={p.metric} href={features.analytics.href+'?'+new URLSearchParams({...selectedFilters,platform:p.platform}).toString()}/>)}</div></Section>
 <ExecutivePerformanceIntelligence comparisonMode={mode} initialAnalysis={intelligence} data={data} filters={{...reportFilters,start:view.start,end:view.end}}/>
 <div id="brand-comparison" className="dashboard-metric-notes"><ExecutiveBrandComparison config={data.config} mode={mode} filters={reportFilters} posts={view.selected} prior={view.prior} start={view.start} end={view.end} previousLabel={view.previous.label}/></div>
 <div id="ai-insights"><SocialAnalyst embedded reportFilters={{start:view.start,end:view.end,brand:reportFilters.brand,platform:reportFilters.platform,account:reportFilters.account}}/></div>
 <p className="method-note">Staff detail: <Link href={features.analytics.href}>Analytics</Link> · <Link href={features.followers.href}>Followers</Link>. Figures recomputed from saved records on every load.</p>
 </div>;
}
