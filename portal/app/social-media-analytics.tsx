'use client';
import LinkedBrandPosts from './linked-brand-posts';
import {ExecutiveIntelligenceLink} from './executive-intelligence-link';
import type {Filters} from '../lib/intelligence/types';

import type {Dataset,Post} from './model';
import {groups} from './model';
import {followerAccounts,followerSeries} from './follower-accounts';
import {overview,measuredPosts,recordedMetric,formatGroups,monthlyEngagement,performanceFindings,accountPerformance} from './analytics-overview';
import {Section,Kpi,number} from './analytics-ui';
import {Bars,Trend} from './charts';
export default function SocialMediaAnalytics({posts,data,filters={},initialPlatform='Facebook'}:{data?:Dataset;initialPlatform?:'Facebook'|'Instagram';onPlatformChange?:(platform:string)=>void;posts:Post[];onOpen:(p:Post)=>void;filters?:Filters;revision?:string;enabled?:boolean}){
 const platform=initialPlatform;const rows=posts.filter(p=>p.platform===platform&&p.status!=='draft'),stats=overview(rows),findings=performanceFindings(rows).slice(0,4);
 const accountRows=accountPerformance(rows,data?followerAccounts(data).filter(a=>a.platform===platform&&(!filters.account||a.name===filters.account)&&(!filters.brand||a.brand===filters.brand)):[...new Map(rows.map(p=>[p.account,{name:p.account,platform:p.platform,brand:p.brand}])).values()]);
 return <div className="analytics-dashboard platform-analytics"><div className="section-heading"><h2>{platform+' Analytics'}</h2><a className="button" href="/workspace/analytics">Social Media Overview ?</a></div>
 {data&&<LinkedBrandPosts data={data} filters={{...filters,platform}}/>}<section id="platform-analysis" aria-label={platform+' analysis'}><div className="metrics"><Kpi title="Total Posts" value={number(stats.posts)} note={platform+' posts in selected period'}/>{(['views'] as const).map(key=>{const reading=recordedMetric(rows,key);return reading.count?<Kpi key={key} title={platform+' '+(key==='views'?'Views':'Reach')} value={number(reading.total)} note={'Optional; recorded for '+reading.count+' of '+stats.posts+' posts'}/>:null;})}<Kpi title="Total Engagements" value={stats.measured?number(stats.engagement):'Unavailable'} note={'Available interactions across '+stats.measured+' posts'}/><Kpi title="Average Engagement Per Post" value={number(stats.average)} note="Only posts with reported engagement"/></div>
 <Section title={platform+' Account Comparison'} sub="Each account has independent posts, engagement and follower history."><div className="two-col">{accountRows.map(a=>{const history=data?followerSeries(data,'account',a.name,filters.end||undefined):null,latest=history?.latest;return <article className="executive-insight" key={a.name}><h3>{a.name}</h3><dl className="account-comparison-metrics"><div><dt>Posts</dt><dd>{number(a.posts)}</dd></div><div><dt>Engagements</dt><dd>{a.measured?number(a.engagement):'Unavailable'}</dd></div><div><dt>Average engagement</dt><dd>{number(a.average)}</dd></div><div><dt>Followers</dt><dd>{number(latest?.followers)}</dd></div></dl>{latest&&<small>Followers as of {latest.date}</small>}</article>})}</div>{!accountRows.length&&<p className="empty">No accounts match these filters.</p>}</Section>
 <ExecutiveIntelligenceLink filters={{...filters,platform}}/><a className="button" href={"/workspace/analytics?"+new URLSearchParams(Object.entries({...filters,platform}).filter((entry):entry is [string,string]=>typeof entry[1]==='string'&&entry[1].length>0)).toString()+"#growth-analysis"}>Open Growth Analysis &amp; Detailed Benchmarks</a>
 <Section title="Review the Highest-Performing Posts" sub="The complete rankings, detailed table and recurring features are maintained in Top Hits Intelligence."><a className="button" href="/workspace/top-hits">Open Top Hits Intelligence</a></Section>
 <div className="section-heading"><div><span className="eyebrow">CONTENT ANALYSIS</span><h2>{platform+' performance drivers'}</h2></div></div><div className="two-col"><Section title="Engagement by Content Type" sub="Average engagements per post; each format includes its sample size"><Bars data={formatGroups(rows)}/></Section><Section title="Engagement by Brand" sub="Average engagements per post within this platform"><Bars data={groups(measuredPosts(rows),'brand')}/></Section></div><Section title="Monthly Performance Trend" sub="Recorded engagements within the selected platform"><Trend data={monthlyEngagement(rows)} lines={['engagement']} labels={[platform+' engagements']} unit="Reported engagements"/></Section>

 <details className="dashboard-metric-notes"><summary>Calculated platform comparisons</summary>{findings.map(f=><p key={f.title}><strong>{f.title}</strong> {f.detail}</p>)}</details></section>
 </div>;
}
