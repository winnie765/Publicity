import {CompactInsightCard,InsightCardGrid} from './compact-insight-card';
import {plainInsightText} from '../lib/insight-language';
import {Trophy,Film,TrendingUp,Info} from 'lucide-react';

// Extract display values from existing findings; no analytics are recalculated.
export function presentGrowthAssociation(finding:string,selection=''){
 const relationship=finding.match(/Pearson r = (-?\d+(?:\.\d+)?)/);
 if(relationship)return {title:'Posting activity and follower changes',metric:'r = '+relationship[1],caption:'Observed relationship',kind:'growth',Icon:TrendingUp,meaning:'Read content activity alongside audience growth to identify patterns worth investigating. Association alone does not establish what caused growth.'};
 const multiple=finding.match(/^Months with multiple .+ Top Hits average (-?\d+(?:\.\d+)?) new followers/);
 if(multiple)return {title:'Follower changes in months with Top Hits',metric:multiple[1],caption:'Average monthly follower change',kind:'top-hits',Icon:Trophy,meaning:'Compare these periods with other measured months when reviewing content plans. The average is a cohort result, not followers attributed to Top Hits.'};
 const format=finding.match(/^Months containing (.+) Top Hits average (-?\d+(?:\.\d+)?) new followers/);
 if(format){const name=selection&&format[1].endsWith(' '+selection)?format[1].slice(0,-selection.length-1):'';return {title:name?name+' Performance':'Content Impact',metric:format[2],caption:'Average monthly follower change',kind:'opportunity',Icon:Film,meaning:'Use this comparison to guide a closer review of content themes and formats. Formats can coexist, so this does not isolate the effect of one format.'};}
 return {title:'Growth Evidence Coverage',metric:null,caption:'Available evidence',kind:'content',Icon:Info,meaning:'Coverage determines whether a relationship can be assessed. Missing evidence is not evidence of no impact.'};
}
export default function FollowerImpactCards({findings,selection}:{findings:string[];selection:string}){
 return <InsightCardGrid>{findings.map((finding,index)=>{const item=presentGrowthAssociation(finding,selection),Icon=item.Icon,relationship=item.metric?.startsWith('r = '),months=finding.match(/^Across (\d+) measured months/)?.[1];return <CompactInsightCard key={index} title={item.title} label="Follower history" observation={relationship&&months?(selection||'The account')+': Top Hit counts and follower changes were compared across '+months+' recorded months.':plainInsightText(finding)} meaning={plainInsightText(item.meaning)} context={item.metric===null?item.caption:item.metric+' / '+item.caption}><article className={'strategic-insight-card follower-impact-card insight-'+item.kind}>
  <header><span className="follower-evidence-icon"><Icon size={28} aria-hidden="true"/></span><h4>{item.title}</h4></header>
  {item.metric!==null&&<div className="follower-impact-kpi"><strong>{relationship?months||'Recorded':item.metric}</strong><span>{relationship?'Measured months compared':item.caption}</span>{relationship&&<small>Supporting statistic: {item.metric}</small>}</div>}
  <div className="follower-impact-finding"><h5>What happened?</h5><p>{relationship&&months?(selection||'The account')+': Top Hit counts and follower changes were compared across '+months+' recorded months.':plainInsightText(finding)}</p></div>
  <div className="follower-impact-meaning"><h5>What does this mean?</h5><p>{plainInsightText(item.meaning)}</p></div>
 </article></CompactInsightCard>})}</InsightCardGrid>;
}
