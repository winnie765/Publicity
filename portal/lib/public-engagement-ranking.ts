import type {Post} from '../app/model';
import type {PublicStory} from '../app/public-components';
import {metricReading} from './post-measurements';
import {platformPostIdentity} from './post-identity';

export const publicEngagementMethod='Recorded likes/reactions + comments. Both readings are required. Shares, saves, views and reach are excluded from this common cross-platform comparison.';
export type PublicRankedPost={storyId:string;postId:string;identity:string;publicationDate:string;score:number};
/** A separate public comparison, never a change to internal KPI definitions. */
export function publicEngagementScore(post:Post):number|null{
 const likes=metricReading(post,'likes'),comments=metricReading(post,'comments');
 return likes!==null&&comments!==null&&likes>=0&&comments>=0&&Number.isFinite(likes+comments)?likes+comments:null;
}
export function rankPublicPosts(stories:PublicStory[],posts:Post[],sourceByStory:Record<string,string>,today:string):PublicRankedPost[]{
 const byId=new Map(posts.filter(p=>p.status==='published'&&['Facebook','Instagram'].includes(p.platform)&&p.show_on_public_site!==false&&/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&Number.isFinite(Date.parse(p.date))&&new Date(p.date+'T00:00:00Z').toISOString().slice(0,10)===p.date&&p.date<=today).map(p=>[p.id,p]));
 const byIdentity=new Map<string,PublicRankedPost>();
 for(const story of [...stories].sort((a,b)=>a.id.localeCompare(b.id))){
  const post=byId.get(sourceByStory[story.id]||(story.id.startsWith('post-')?story.id.slice(5):''));
  if(!post||story.platform!==post.platform||story.date>today)continue;
  const score=publicEngagementScore(post);if(score===null)continue;
  const identity=platformPostIdentity(post)||'record:'+post.id;
  const row={storyId:story.id,postId:post.id,identity,publicationDate:post.date,score},prior=byIdentity.get(identity);
  // One authoritative source per physical publication; never add duplicate readings.
  if(!prior||post.id.localeCompare(prior.postId)<0)byIdentity.set(identity,row);
 }
 return [...byIdentity.values()].sort((a,b)=>b.score-a.score||b.publicationDate.localeCompare(a.publicationDate)||a.postId.localeCompare(b.postId)||a.storyId.localeCompare(b.storyId));
}
