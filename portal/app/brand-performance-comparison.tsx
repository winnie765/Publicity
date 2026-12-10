'use client';
import Link from 'next/link';
import BrandCohortEvidencePanel from './brand-cohort-evidence';
import {Section,number} from './analytics-ui';
import type {brandComparison} from '../lib/brand-comparison';
import './brand-comparison.css';
type Comparison=ReturnType<typeof brandComparison>;
const actions=(basis:string)=>basis.split(' + ').map(key=>key==='likes'?'Likes / reactions':key.charAt(0).toUpperCase()+key.slice(1)).join(' + ');
export default function BrandPerformanceComparison({result,detailHref,previousLabel='Previous period'}:{result:Comparison;detailHref?:string;previousLabel?:string}){
 const platforms=result.platforms.filter(p=>p.groups.length>0);
 return <Section title="Brand Performance Comparison" sub="Source posts keep their original publishing brand and account. Totals describe recorded activity; averages use posts with measurements. Compare performance only within the eligible format groups below.">
  {platforms.map(p=><section className="brand-platform-comparison" key={p.platform} aria-label={p.platform+' brand performance'}><h3>{p.platform}</h3><div className="brand-summary-grid">
   {p.groups.map(b=><article className="brand-summary-card" key={b.name} data-brand={b.name}><h4>{b.name}</h4><dl>
    <div><dt>Published posts</dt><dd>{number(b.posts)}</dd></div><div><dt>Measured posts</dt><dd>{number(b.measured)}</dd></div>
    <div><dt>Total recorded interactions</dt><dd>{number(b.total)}</dd></div><div><dt>Average interactions per measured post</dt><dd>{number(b.average)}<small>{b.measured} measured posts</small></dd></div>
   </dl><p className="brand-recorded-actions"><strong>Recorded actions:</strong> {b.bases.filter(r=>r.measured>0).map(r=>actions(r.basis)+' ('+r.measured+' posts)').join('; ')||'Not recorded'}.</p>
   {b.bases.filter(r=>r.measured>0).length>1&&<p>These summary figures mix recorded actions. Use the matching format groups for comparisons.</p>}
   {b.measured<b.posts&&<p>{b.posts-b.measured} posts lack interaction readings; missing readings are not zero.</p>}
   {b.previous.posts>0&&<p>{previousLabel}: {b.previous.posts} posts / {b.previous.measured} measured; {number(b.previous.total)} interactions; average {number(b.previous.average)}.</p>}
   {(b.changes.total.delta!==null||b.changes.average.delta!==null)&&<p>Compared with the previous period: {b.changes.total.delta!==null&&<>interactions {b.changes.total.delta>0?'+':''}{number(b.changes.total.delta)}. </>}{b.changes.average.delta!==null&&<>Average change {b.changes.average.delta>0?'+':''}{number(b.changes.average.delta)}.</>}</p>}
   </article>)}
  </div>
  {p.formatComparisons.length>0&&<div className="brand-format-comparisons"><h4>Comparable Content Formats</h4>{p.formatComparisons.map(c=><article className="brand-format-comparison" key={JSON.stringify([c.format,c.basis,c.age])}><h5>{c.format}</h5><BrandCohortEvidencePanel evidence={c.evidence}/><ul>{c.brands.map(b=><li key={b.name}><strong>{b.name}:</strong> {number(b.average)} average interactions / {b.measured} measured posts</li>)}</ul></article>)}</div>}
  <p className="brand-platform-conclusion"><strong>What the data shows:</strong> {p.conclusion}</p>
  {p.formatComparisons.length>0&&<p className="brand-comparison-limit">Format groups require at least three measured posts per brand, with the same recorded actions and measurement-age group. Unknown age does not verify equal-age collection. Audience, timing and promotion may differ; these differences do not prove causes.</p>}
  </section>)}
  {!platforms.length&&<p className="empty">No recorded Facebook or Instagram posts match this selection.</p>}
  {detailHref&&<Link className="button" href={detailHref}>Explore Brand Details</Link>}
 </Section>;
}
