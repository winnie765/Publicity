'use client';
import PublicCardGrid from './public-card-grid';
import {HighlightCard,type PublicStory} from './public-components';
import type {PublicShowcases} from '../lib/public-content-showcases';
export default function PublicContentShowcases({stories,showcases,description=''}:{title?:string;description?:string;stories:PublicStory[];showcases:PublicShowcases}){
 const resolve=(ids:string[])=>[...new Set(ids)].map(id=>stories.find(story=>story.id===id)).filter((story):story is PublicStory=>!!story);
 const featured=resolve(showcases.automatic.featured),monthly=showcases.monthlyTop,monthlyPosts=resolve(monthly?.storyIds||[]);
 if(!featured.length&&!monthlyPosts.length)return null;
 const cards=(rows:PublicStory[],className:string)=><PublicCardGrid className={'ps-card-grid '+className}>{rows.map(story=><HighlightCard key={story.id} story={story}/>)}</PublicCardGrid>;
 return <section id="content-showcases" className="ps-section" aria-label="Public posts"><div className="ps-section-heading"><div><span className="ps-eyebrow">FROM OUR COMMUNITY</span>{description&&<p>{description}</p>}</div></div>
  {featured.length>0&&<><h3>Featured Posts</h3>{cards(featured,'ps-showcase-featured')}</>}
  {monthlyPosts.length>0&&<><h3>Monthly Top Posts</h3>{monthly&&<p className="ps-ranking-note">{monthly.label}</p>}{cards(monthlyPosts,'ps-showcase-monthly')}</>}
 </section>;
}
