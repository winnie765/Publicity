import {rankPublicPosts,publicEngagementMethod} from './public-engagement-ranking';
import {completedPublicMonth,featuredPublicIds,type MonthlyPublicSelection} from './public-monthly-selection';
import type {Post} from '../app/model';
import type {PublicStory} from '../app/public-components';
import {contentMetricValue} from './post-content-intelligence';
export type ShowcaseRanking='automatic'|'engagement'|'reach'|'views'|'interactions';
export type ShowcasePeriod='30d'|'90d'|'ytd';
export type PublicShowcaseSelection={performance:string[];engagement:string[];reach:string[];views:string[];featured:string[];trending:string[]};
export type PublicShowcases={featuredAdjustment?:boolean;monthlyTop?:MonthlyPublicSelection;engagementMethod?:string;automatic:PublicShowcaseSelection;asOf:string;latestStories:string[];latestHighlights:string[];periods:Record<ShowcasePeriod,PublicShowcaseSelection>};
/** Return only IDs already present in the approved public feed. Private measurements never leave the server. */
export function publicContentShowcases(stories:PublicStory[],posts:Post[],sourceByStory:Record<string,string>,today:string,limit:number=6,featuredIds?:readonly string[]):PublicShowcases{
 // Legacy manual IDs remain accepted for old callers but no longer select Featured Posts.
 void featuredIds;
 limit=[3,6,9,12].includes(limit)?limit:6;
 const approved=stories.filter(story=>story.platform!=='Workvivo'&&story.date<=today),byPost=new Map(posts.filter(post=>post.status!=='draft'&&['Facebook','Instagram'].includes(post.platform)&&post.date<=today).map(post=>[post.id,post]));
 const source=(story:PublicStory)=>byPost.get(sourceByStory[story.id]||(story.id.startsWith('post-')?story.id.slice(5):''));
 const postDate=(story:PublicStory)=>source(story)?.date||story.date;
 const uniquePosts=(rows:PublicStory[])=>{const seen=new Set<string>();return rows.filter(story=>{const key=source(story)?.id||story.id;if(seen.has(key))return false;seen.add(key);return true;});};
 const latest=(rows:PublicStory[])=>uniquePosts([...rows].sort((a,b)=>postDate(b).localeCompare(postDate(a))||a.id.localeCompare(b.id))).slice(0,limit).map(story=>story.id);
 const baselineKeys=(post:Post)=>['platform:'+post.platform,'brand:'+post.platform+'|'+post.brand,'format:'+post.platform+'|'+post.type],baselines=new Map<string,{sum:number;count:number}>();
 for(const post of byPost.values())for(const metric of ['engagement','reach','views'] as const){const value=contentMetricValue(post,metric);if(value===null)continue;for(const dimension of baselineKeys(post)){const key=metric+'|'+dimension,group=baselines.get(key)||{sum:0,count:0};group.sum+=value;group.count++;baselines.set(key,group);}}
 const selections={} as Record<ShowcasePeriod|'all',PublicShowcaseSelection>;
 for(const period of ['30d','90d','ytd','all'] as const){const date=new Date(today+'T00:00:00Z');if(period==='ytd'){date.setUTCMonth(0,1)}else date.setUTCDate(date.getUTCDate()-(period==='30d'?29:89));const start=period==='all'?'0000-01-01':date.toISOString().slice(0,10),rows=uniquePosts(approved.filter(story=>postDate(story)>=start&&postDate(story)<=today));
  const ranked=(key:'engagement'|'reach'|'views'|'shares')=>rows.flatMap(story=>{const post=source(story),value=post?contentMetricValue(post,key):null;return value!==null&&value>0?[{id:story.id,value,date:story.date}]:[]}).sort((a,b)=>b.value-a.value||b.date.localeCompare(a.date)||a.id.localeCompare(b.id)).slice(0,limit).map(row=>row.id);
  const trending=rows.flatMap(story=>{const post=source(story);if(!post||!post.brand||post.brand==='Unclassified'||!post.type||post.type==='Unclassified')return [];const scores=(['engagement','reach','views'] as const).flatMap(metric=>{const value=contentMetricValue(post,metric);if(value===null)return [];const ratios=baselineKeys(post).map(dimension=>{const group=baselines.get(metric+'|'+dimension),count=(group?.count||0)-1,average=group&&count>=3?(group.sum-value)/count:null;return average!==null&&average>0?value/average:null;});return ratios.every(ratio=>ratio!==null&&ratio>=1.5)?[Math.min(...ratios as number[])]:[];});return scores.length?[{id:story.id,score:Math.max(...scores)}]:[];}).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,limit).map(row=>row.id);
  const performance=[...new Set([...ranked('engagement'),...ranked('views'),...ranked('reach')])].slice(0,limit);
  selections[period]={performance,engagement:ranked('engagement'),reach:ranked('reach'),views:ranked('views'),featured:[],trending};
 }
 const {all:automatic,...periods}=selections;
 const ranked=rankPublicPosts(stories,posts,sourceByStory,today),period=completedPublicMonth(today),winner=ranked.find(row=>row.publicationDate>=period.start&&row.publicationDate<=period.end);
 const monthlyTop:MonthlyPublicSelection={...period,storyId:winner?.storyId||null,status:'preview',selectedAt:null};
 automatic.featured=featuredPublicIds(ranked,monthlyTop);automatic.engagement=ranked.slice(0,6).map(row=>row.storyId);automatic.performance=monthlyTop.storyId?[monthlyTop.storyId]:[];
 return {featuredAdjustment:!!monthlyTop.storyId&&ranked.slice(0,6).some(row=>row.storyId===monthlyTop.storyId)&&!automatic.featured.includes(monthlyTop.storyId),monthlyTop,engagementMethod:publicEngagementMethod,automatic,asOf:today,latestStories:latest(approved.filter(story=>story.showInStories!==false)),latestHighlights:latest(approved.filter(story=>story.featured)),periods};
}
