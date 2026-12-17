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
import {ArrowRight,ArrowUpRight,ArrowDownRight,Minus} from 'lucide-react';
import type {Dataset,Post} from './model';
import type {Filters} from '../lib/intelligence/types';
import {comparisonMode,type PeriodMode} from '../lib/benchmark-period';
import {dashboardView,change} from './dashboard-intelligence';
import {Section,number} from './analytics-ui';
import SocialAnalyst from './social-analyst';
import {workspaceFeatures as features} from '../lib/workspace-features';
type Props={initialComparison?:PeriodMode;decisionSupport?:React.ReactNode;data:Dataset;posts:Post[];start:string;end:string;onOpen:(p:Post)=>void;onNavigate:(page:number)=>void;aiSummary?:React.ReactNode;filters?:Filters;revision?:string;enabled?:boolean;onQuickAction?:(kind:'posts'|'followers'|'interactions',platform?:string)=>void};
function Delta({value,label}:{value:ReturnType<typeof change>;label:string}){const Icon=value.delta===null||value.delta===0?Minus:value.delta>0?ArrowUpRight:ArrowDownRight;return <div className={'dashboard-delta '+(value.delta===null||value.delta===0?'neutral':value.delta>0?'up':'down')}><Icon size={14}/><span>{value.delta===null?'Comparison unavailable':(value.delta>0?'+':'')+number(value.delta)+(value.percentage===null?' · no positive baseline': ' ('+(value.percentage>0?'+':'')+number(value.percentage)+'%)')}<small>{label}</small></span></div>}
function Metric({title,value,note,delta,label}:{title:string;value:React.ReactNode;note:string;delta?:ReturnType<typeof change>;label?:string}){return <article className="metric executive-presentation-metric"><span>{title}</span><strong className={typeof value==='string'&&value.length>10?'word-metric':''}>{value}</strong><small>{note}</small>{delta&&<Delta value={delta} label={label||'Previous period'}/>}</article>}

export default function ExecutiveDashboard({data,posts,start,end,filters={},initialComparison='custom'}:Props){
 const [mode,setMode]=useState<PeriodMode>(initialComparison);
 useEffect(()=>{const sync=()=>setMode(comparisonMode(new URLSearchParams(window.location.search).get('comparison')));sync();window.addEventListener('popstate',sync);return()=>window.removeEventListener('popstate',sync);},[]);
 const chooseMode=(next:PeriodMode)=>{setMode(next);const url=new URL(window.location.href);for(const key of ['start','end','platform','brand','account','location'] as const){if(selectedFilters[key])url.searchParams.set(key,selectedFilters[key]!);else url.searchParams.delete(key);}if(next==='custom')url.searchParams.delete('comparison');else url.searchParams.set('comparison',next);window.history.replaceState(null,'',url);};
 const selectedFilters=useMemo(()=>({...filters,...(start?{start}:{}),...(end?{end}:{})}),[filters,start,end]),view=useMemo(()=>dashboardView(data,posts,selectedFilters,mode),[data,posts,selectedFilters,mode]);
 const intelligence=useMemo(()=>{try{return executiveIntelligence(data,{...selectedFilters,start:view.start,end:view.end},mode);}catch{return undefined;}},[data,selectedFilters,view.start,view.end,mode]);
 const briefing=useMemo(()=>managementBriefing(view,intelligence),[view,intelligence]);
 return <div className="executive-page executive-presentation analytics-dashboard"><div className="epi-control-bar"><ExecutiveComparisonControls mode={mode} setMode={chooseMode}/><p role="status">{view.previous.summary}. {view.previous.note.replace('The selected period extends beyond today in Singapore; a completed-period comparison is unavailable.','Period extends beyond today — comparison unavailable.')}</p></div><ManagementSummary briefing={briefing}/><LinkedBrandPosts data={data} filters={selectedFilters}/>

 <div className="section-heading" id="dashboard-overview"><div><span className="eyebrow">WHAT HAPPENED?</span><h2>Performance at a Glance</h2><p>{view.start} to {view.end}. {view.previous.label}: {view.previous.start} to {view.previous.end}</p></div><Link className="button" href={features.analytics.href}>Analytics <ArrowRight size={14}/></Link></div>
 <div className="executive-kpis"><Metric title="Total Posts" value={number(view.stats.posts)} note="Facebook + Instagram" delta={view.changes.posts} label={view.previous.label}/><Metric title="Total Recorded Interactions" value={view.stats.measured?number(view.stats.engagement):'Unavailable'} note={view.stats.measured+' of '+view.stats.posts+' measured'} delta={view.changes.engagement} label={view.previous.label}/><Metric title="Total Followers" value={number(view.followers.total)} note="Latest totals; people may follow multiple accounts" delta={view.changes.followers} label="vs comparison end"/><Metric title="Average Interactions Per Post" value={number(view.stats.average)} note="Measured posts only" delta={view.changes.average} label={view.previous.label}/></div>
 
 <p className="method-note">Interactions = likes/reactions + comments + shares + saves. Missing ≠ zero.</p>
 <Section title="Platform Summary"><div className="platform-performance-grid">{view.platforms.map(p=><PlatformPerformanceCard key={p.platform} platform={p.platform} stats={p.stats} reported={p.reported} metric={p.metric} href={features.analytics.href+'?'+new URLSearchParams({...selectedFilters,platform:p.platform}).toString()}/>)}</div></Section>
 <ExecutivePerformanceIntelligence comparisonMode={mode} initialAnalysis={intelligence} data={data} filters={{...selectedFilters,start:view.start,end:view.end}}/><div id="ai-insights"><SocialAnalyst embedded/></div>
 <div id="brand-comparison" className="dashboard-metric-notes"><ExecutiveBrandComparison config={data.config} mode={mode} filters={selectedFilters} posts={view.selected} prior={view.prior} start={view.start} end={view.end} previousLabel={view.previous.label}/></div>
 <Section title="Explore the Detail"><div className="dashboard-quick-actions">{(['analytics','followers'] as const).map(id=><Link className="button" key={id} href={features[id].href}>{features[id].label} <ArrowRight size={14}/></Link>)}<a className="button" href="#ai-insights">AI Insights <ArrowRight size={14}/></a></div></Section>
 </div>;
}
