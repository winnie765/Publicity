'use client';
import {usePublicLanguage} from './public-language';
import PublicCardGrid from './public-card-grid';
import {HighlightCard,type PublicStory} from './public-components';
import type {PublicShowcases} from '../lib/public-content-showcases';
export default function PublicContentShowcases({stories,showcases,description=''}:{title?:string;description?:string;stories:PublicStory[];showcases:PublicShowcases}){const {t,language}=usePublicLanguage();
 const resolve=(ids:string[])=>[...new Set(ids)].map(id=>stories.find(story=>story.id===id)).filter((story):story is PublicStory=>!!story);
 const featured=resolve(showcases.automatic.featured),monthly=showcases.monthlyTop,monthlyPosts=resolve(monthly?.storyIds||[]);
 const cards=(rows:PublicStory[],className:string)=><PublicCardGrid className={'ps-card-grid '+className}>{rows.map(story=><HighlightCard key={story.id} story={story}/>)}</PublicCardGrid>;
 return <section id="content-showcases" className="ps-section" aria-label={t("Public posts")}><div className="ps-section-heading"><div><span className="ps-eyebrow">{t("FROM OUR COMMUNITY")}</span>{description&&<p>{description}</p>}</div></div>
  <h3>{t("Featured Posts")}</h3>{featured.length>0&&cards(featured,'ps-showcase-featured')}
  <h3>{t("Monthly Top Posts")}</h3>{monthlyPosts.length>0&&<>{monthly&&<p className="ps-ranking-note">{language==='zh-CN'?new Date(monthly.start+'T12:00:00').toLocaleDateString('zh-CN',{year:'numeric',month:'long'}):monthly.label}</p>}{cards(monthlyPosts,'ps-showcase-monthly')}</>}
 </section>;
}
