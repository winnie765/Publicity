import type {Finding} from './executive-intelligence';
import {analyticsLabel} from './insight-language';

const number=(n:number)=>new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(n);
const available=(n:number|null):n is number=>n!==null&&Number.isFinite(n)&&n>=0;
const commonLimits=new Set([
 'Recorded associations do not establish causes or statistical significance.',
 'Audience, promotion, recording age and incomplete coverage may affect a comparison.',
 'Format comparisons match platform, account, calendar month and measurement basis. Topic comparisons also match format.',
 'Matched ratio = target interactions / the sum of each stratum peer mean times target post count. This is an internal matched ratio, not an engagement rate.',
]);
export const keyFindingComparisonNote='Differences shown, not proven causes.';
export const keyFindingCoverageNote='Audience, timing and missing figures can affect results.';

/** Display adapter only. Original findings, evidence, actions and analytical rules are untouched. */
export function keyFindingPresentation(f:Finding){
 const platform=f.platform==='Facebook / Instagram'?'Facebook and Instagram':f.platform;
 const scope=[platform,f.account].filter(Boolean).join(' / ');
 const limitations=f.limitations.filter(text=>!commonLimits.has(text));
 const period=f.period.start+' to '+f.period.end;
 const previous=f.baselineType==='Previous selected period'?'Compared with '+f.period.previousStart+' to '+f.period.previousEnd:null;
 const result={title:analyticsLabel(f.metric),result:f.observation,short:'',numbers:'',sample:f.metric==='Followers'?'Verified account follower records':f.metric==='Logged stakeholder actions'?`${f.n} logged actions and ${f.peers} comparison logged actions`:`${f.n} posts and ${f.peers} comparison posts`,action:f.action||null,scope,period,previous,limitations,tone:'neutral'};
 if(!f.conflict&&f.kind==='change'&&f.n>0&&f.peers>0&&f.metric==='Followers'&&available(f.current)&&available(f.benchmark)&&f.baselineType==='Previous selected period'){
  result.title=(f.account||f.platform)+' followers '+(f.current>f.benchmark?'increased':f.current<f.benchmark?'decreased':'were unchanged');
  result.action=f.action?"Record next month's follower total and check whether this change continues.":null;
 }
 if(f.conflict){return {...result,result:'The recorded comparison needs review before a conclusion can be presented.',short:'Needs review',action:null,numbers:'Conflicting measurements',tone:'neutral'};}
 if(f.leadingPost)return {...result,title:f.leadingPost.comparisonEligible&&f.leadingPost.ratio!==null&&f.leadingPost.ratio>=1.5?'Leading post compared with similar posts':'Highest recorded post',short:available(f.current)?`${number(f.current)} interactions`:'Highest recorded',sample:`${f.peers} similar posts compared; this post is excluded.`,tone:f.leadingPost.comparisonEligible&&f.leadingPost.ratio!==null&&f.leadingPost.ratio>=1.5?'positive':'neutral'};
 if(f.metric==='Leading post relative interactions'&&f.baselineType==='Selected platform average')return {...result,title:'Highest recorded post',result:available(f.current)?`${number(f.current)} recorded interactions. Not enough similar posts for a fair comparison.`:'Not enough similar posts for a fair comparison.',short:available(f.current)?`${number(f.current)} interactions`:'Not enough similar posts',sample:'No verified matched-peer comparison supplied.',action:null};
 if(f.baselineType==='Matched internal content groups'&&f.metric==='Matched relative interactions'){
  if(!['Facebook','Instagram'].includes(f.platform))return {...result,title:'Comparison needs review',result:'Not enough platform-specific evidence for a fair comparison.',short:'Not enough evidence',scope:'Platform needs review',action:null,numbers:'',sample:''};
  const [dimension,...parts]=f.cohort.split(':'),name=parts.join(':');
  if(!name||!['type','topic'].includes(dimension)||!available(f.current)||f.benchmark!==1||f.n<3||f.peers<3)return {...result,short:result.result};
  const subject=dimension==='type'?name+' posts':'Posts about '+name,percent=Math.abs(f.current-1)*100;
  const amount=percent>0&&percent<0.05?'less than 0.1':number(percent);
  return {...result,title:f.current===1?name+' posts had the same average':name+' posts received '+(f.current>1?'more':'fewer')+' interactions',
   result:f.current===1?`${subject} recorded the same interactions as expected from similar posts.`:`${subject} recorded around ${amount}% ${f.current>1?'more':'fewer'} interactions than expected from similar posts.`,short:f.current===1?'Same as similar posts':`${amount}% ${f.current>1?'above':'below'} similar posts`,
   sample:f.matchedEvidence?.details?`${f.n} suitable ${dimension==='type'?name:'topic'} posts compared with ${f.peers} similar posts.`:`Based on ${f.n} ${dimension==='type'?name:'topic'} posts and ${f.peers} comparison posts.`,
   limitations:dimension==='topic'?['Topic comparisons also match post type.',...limitations]:limitations,
   action:!f.action?null:f.current>1?`Review the stronger ${name} source posts and test one observed content idea within the same account.`:`Review the ${name} source posts alongside similar posts from the same account. Test one change before changing the content mix.`,
   tone:f.current>1?'positive':f.current<1?'attention':'neutral'};
 }
 if(f.baselineType==='Within-period brand cohort'&&f.metric==='GLOW vs SEEN average interactions'){
  const [format,basis]=f.cohort.split('|');
  if(!format||!basis||!available(f.current)||!available(f.benchmark)||f.n<3||f.peers<3)return result;
  const stronger=f.current>f.benchmark?'GLOW':'SEEN',other=stronger==='GLOW'?'SEEN':'GLOW';
  return {...result,title:f.current===f.benchmark?format+' posts had the same average':stronger+"'s "+f.platform+' '+format+' posts received more interactions',
   result:f.current===f.benchmark?`GLOW and SEEN ${f.platform} ${format} posts recorded the same average interactions per post.`:`${stronger}'s ${f.platform} ${format} posts recorded more average interactions per post than ${other}.`,
   short:`GLOW ${number(f.current)} vs SEEN ${number(f.benchmark)} avg interactions`,numbers:`GLOW: ${number(f.current)} average interactions | SEEN: ${number(f.benchmark)}`,
   sample:`Based on ${f.n} GLOW posts and ${f.peers} SEEN posts.`,
   action:f.action&&f.current!==f.benchmark?`Review ${stronger}'s ${format} posts and identify content ideas worth testing for ${other}.`:f.action||null,
   limitations:[...(!f.brandEvidence?['Recorded actions: '+basis.split(' + ').map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join(' + ')]:[]),...limitations],tone:'neutral'};
 }
 if(available(f.current)&&available(f.benchmark)){result.short=`${number(f.current)} vs ${number(f.benchmark)}`;result.numbers=`Current: ${number(f.current)} | ${f.baselineType==='Previous selected period'?'Previous period':'Comparison'}: ${number(f.benchmark)}`;}
 if(f.baselineType==='Internal historical average')result.sample=`Based on ${f.n} current posts and ${f.peers} earlier posts.`;
 if(f.baselineType==='Selected platform average')result.sample=`One source post; ${f.peers} posts in the platform average (including this post).`;
 if(!result.short)result.short=result.numbers||result.result;
 return result;
}
