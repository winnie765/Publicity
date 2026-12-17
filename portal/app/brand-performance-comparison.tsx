'use client';
import FindingExplanation from './finding-explanation';
import Link from 'next/link';
import BrandCohortEvidencePanel from './brand-cohort-evidence';
import {Section,number} from './analytics-ui';
import type {brandComparison} from '../lib/brand-comparison';
import './brand-comparison.css';
type Comparison=ReturnType<typeof brandComparison>;
const actions=(basis:string)=>basis.split(' + ').map(key=>key==='likes'?'Likes / reactions':key.charAt(0).toUpperCase()+key.slice(1)).join(' + ');
export default function BrandPerformanceComparison({result,detailHref,previousLabel='Previous period',concise=false}:{result:Comparison;detailHref?:string;previousLabel?:string;concise?:boolean}){
 const platforms=result.platforms.filter(p=>p.groups.length>0);
 return <Section title={concise?"Brand Comparison":"Brand Performance Comparison"} sub={concise?"Collaboration posts count for each linked brand. Compare within format groups.":"Collaboration posts count in full for every linked brand, so brand totals can sum to more than the organisation total. Averages use posts with measurements. Compare performance only within the eligible format groups below."}>
  {platforms.map(p=><section className="brand-platform-comparison" key={p.platform} aria-label={p.platform+' brand performance'}><h3>{p.platform}</h3><div className="brand-summary-grid">
   {p.groups.map(b=><article className="brand-summary-card" key={b.name} data-brand={b.name}><h4>{b.name}</h4><dl>
    <div><dt>Published posts</dt><dd>{number(b.posts)}</dd></div><div><dt>Measured posts</dt><dd>{number(b.measured)}</dd></div>
    <div><dt>Total recorded interactions</dt><dd>{number(b.total)}</dd></div><div><dt>Average interactions per measured post</dt><dd>{number(b.average)}<small>{b.measured} measured posts</small></dd></div>
   </dl><p className="brand-recorded-actions"><strong>Recorded actions:</strong> {b.bases.filter(r=>r.measured>0).map(r=>actions(r.basis)+' ('+r.measured+' posts)').join('; ')||'Not recorded'}.</p>
   {b.bases.filter(r=>r.measured>0).length>1&&<p>{concise?'Mixed recorded actions — compare in format groups.':'These summary figures mix recorded actions. Use the matching format groups for comparisons.'}</p>}
   {b.measured<b.posts&&<p>{b.posts-b.measured} unmeasured (not zero).</p>}
   {b.previous.posts>0&&<p>{previousLabel}: {b.previous.posts} posts / {b.previous.measured} measured; {number(b.previous.total)} interactions; average {number(b.previous.average)}.</p>}
   {(b.changes.total.delta!==null||b.changes.average.delta!==null)&&<p>Compared with the previous period: {b.changes.total.delta!==null&&<>interactions {b.changes.total.delta>0?'+':''}{number(b.changes.total.delta)}. </>}{b.changes.average.delta!==null&&<>Average change {b.changes.average.delta>0?'+':''}{number(b.changes.average.delta)}.</>}</p>}
   </article>)}
  </div>
  {p.formatComparisons.length>0&&<div className="brand-format-comparisons"><h4>Comparable Content Formats</h4>{p.formatComparisons.map(c=><article className="brand-format-comparison" key={JSON.stringify([c.format,c.basis,c.age])}><h5>{c.format}: {c.brands.map(b=>b.average).every(v=>v===c.brands[0].average)?'the same average interactions':(c.brands.filter(b=>b.average===Math.max(...c.brands.map(v=>v.average!))).map(b=>b.name).join(' and ')+' recorded the highest average in this group')}</h5><BrandCohortEvidencePanel evidence={c.evidence}/><ul>{c.brands.map(b=><li key={b.name}><strong>{b.name}:</strong> {number(b.average)} average interactions / {b.measured} measured posts</li>)}</ul></article>)}</div>}
  <FindingExplanation observation={p.conclusion} meaning={concise?"Compare within same platform + post type.":"Posting more often and receiving more interactions per post are different results. Compare brands within the same platform and post type."} action={p.formatComparisons.length?(concise?'Test one content idea from the stronger brand.':'Review source posts from the compared brands and choose one content idea to test.'):null}/>
  {p.formatComparisons.length>0&&<p className="brand-comparison-limit">{concise?"Format groups: ≥3 measured posts/brand, same actions + age group. Differences do not prove causes.":"Format groups require at least three measured posts per brand, with the same recorded actions and measurement-age group. Unknown age does not verify equal-age collection. Audience, timing and promotion may differ; these differences do not prove causes."}</p>}
  </section>)}
  {!platforms.length&&<p className="empty">No posts match this selection.</p>}
  {detailHref&&<Link className="button" href={detailHref}>Explore Brand Details</Link>}
 </Section>;
}
