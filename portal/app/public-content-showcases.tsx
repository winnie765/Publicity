'use client';
import PublicCardGrid from './public-card-grid';
import {HighlightCard,type PublicStory} from './public-components';
import type {PublicShowcases} from '../lib/public-content-showcases';
export default function PublicContentShowcases({stories,showcases,description=''}:{title?:string;description?:string;stories:PublicStory[];showcases:PublicShowcases}){
 const selection=showcases.automatic,monthly=showcases.monthlyTop,winner=monthly?.storyId?stories.find(story=>story.id===monthly.storyId):undefined;
 const cards=(ids:string[])=>{const rows=ids.map(id=>stories.find(story=>story.id===id)).filter((story):story is PublicStory=>!!story);return rows.length?<PublicCardGrid className="ps-card-grid ps-showcase-featured">{rows.map(story=><HighlightCard key={story.id} story={story}/>)}</PublicCardGrid>:<p className="ps-showcase-empty">No posts available.</p>};
 return <section id="content-showcases" className="ps-section" aria-label="Public posts"><div className="ps-section-heading"><div><span className="ps-eyebrow">FROM OUR COMMUNITY</span>{description&&<p>{description}</p>}</div></div>
  <h3>Featured Posts</h3><p className="ps-ranking-note">All-time leaders by recorded likes/reactions plus comments. {showcases.featuredAdjustment?'The monthly winner appears below; the next ranked post takes its featured place.':''}</p>{cards(selection.featured)}
  <h3>Monthly Top Post</h3>{monthly&&<p className="ps-ranking-note">Recognising {monthly.label}. {monthly.status==='preview'?'Preview only: this selection is not yet saved.':'The selected winner is retained throughout the display month.'}</p>}{winner?<div className="ps-monthly-feature"><HighlightCard story={winner}/></div>:<p className="ps-showcase-empty">{monthly?.status==='unavailable'?'The monthly selection is temporarily unavailable. Please check again later.':monthly?.status==='withdrawn'?'The selected post is unavailable or no longer eligible. No substitute winner has been chosen.':'No eligible posts with both engagement readings were available for '+(monthly?.label||'the previous completed month')+'.'}</p>}
  <details className="ps-ranking-method"><summary>How posts are selected</summary><p>{showcases.engagementMethod} Recorded totals can reflect different audience sizes and measurement ages; this is not an engagement rate or proof of impact. Monthly selection is saved at the first public source check of the display month, not reconstructed from unavailable historical month-end readings.</p></details>
 </section>;
}
