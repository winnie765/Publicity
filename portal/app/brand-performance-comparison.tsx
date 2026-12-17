'use client';
import FindingExplanation from './finding-explanation';
import Link from 'next/link';
import BrandCohortEvidencePanel from './brand-cohort-evidence';
import {Section,number} from './analytics-ui';
import type {brandComparison} from '../lib/brand-comparison';
import './brand-comparison.css';
type Comparison=ReturnType<typeof brandComparison>;
const actions=(basis:string)=>basis.split(' + ').map(key=>key==='likes'?'Likes / reactions':key.charAt(0).toUpperCase()+key.slice(1)).join(' + ');
const signed=(value:number)=>((value>0?'+':'')+number(value));
export default function BrandPerformanceComparison({result,detailHref,previousLabel='Previous period',concise=false}:{result:Comparison;detailHref?:string;previousLabel?:string;concise?:boolean}){
 const platforms=result.platforms.filter(p=>p.groups.length>0);
 if(concise)return <Section title="Brand Comparison" sub="Collaboration posts count for each brand.">
  {platforms.map(p=><section className="brand-platform-comparison concise" key={p.platform} aria-label={p.platform+' brand performance'}><h3>{p.platform}</h3>
  <div className="table-wrap"><table className="brand-compare-table"><thead><tr><th>Brand</th><th>Posts</th><th>Measured</th><th>Interactions</th><th>Avg / post</th><th>{previousLabel}</th><th>Change</th></tr></thead><tbody>
   {p.groups.map(b=><tr key={b.name}><td><strong>{b.name}</strong>{b.measured<b.posts&&<small>{b.posts-b.measured} unmeasured (not zero)</small>}</td><td>{number(b.posts)}</td><td>{number(b.measured)}</td><td>{number(b.total)}</td><td>{number(b.average)}</td><td>{b.previous.posts>0?number(b.previous.total)+' interactions · avg '+number(b.previous.average):'—'}</td><td>{b.changes.total.delta!==null||b.changes.average.delta!==null?<>{b.changes.total.delta!==null&&<>{signed(b.changes.total.delta)} interactions</>}{b.changes.total.delta!==null&&b.changes.average.delta!==null&&<br/>}{b.changes.average.delta!==null&&<>{signed(b.changes.average.delta)} avg</>}</>:'—'}</td></tr>)}
  </tbody></table></div>
  <p className="brand-compare-note">Recorded actions: {[...new Set(p.groups.flatMap(b=>b.bases.filter(r=>r.measured>0).map(r=>actions(r.basis))))].join('; ')||'Not recorded'}.{p.groups.some(b=>b.bases.filter(r=>r.measured>0).length>1)&&' Mixed actions — compare in format groups below.'}</p>
  {p.formatComparisons.length>0&&<div className="brand-format-comparisons"><h4>Comparable Content Formats</h4>
  <div className="table-wrap"><table className="brand-compare-table"><thead><tr><th>Format</th>{p.formatComparisons[0].brands.map(b=><th key={b.name}>{b.name} avg</th>)}<th>Highest</th></tr></thead><tbody>
   {p.formatComparisons.map(c=>{const best=Math.max(...c.brands.map(b=>b.average??-Infinity));return <tr key={JSON.stringify([c.format,c.basis,c.age])}><td><strong>{c.format}</strong><small>{actions(c.basis)}{c.age!==null?' · measured at '+c.age+' days':''}</small></td>{c.brands.map(b=><td key={b.name} className={b.average===best?'brand-best':undefined}>{number(b.average)}<small>{b.measured} posts</small></td>)}<td>{c.brands.filter(b=>b.average===best).map(b=>b.name).join(' and ')}</td></tr>;})}
  </tbody></table></div>
  {p.formatComparisons.map(c=><details className="brand-evidence-details" key={'evidence'+JSON.stringify([c.format,c.basis,c.age])}><summary>Evidence — {c.format}</summary><BrandCohortEvidencePanel evidence={c.evidence}/></details>)}
  <p className="brand-comparison-limit">Same platform, format and actions · ≥3 measured posts/brand. Differences do not prove causes.</p></div>}
  <p className="brand-platform-conclusion">{p.conclusion.startsWith('Not enough data')?'Not enough data for a fair format comparison (≥3 measured posts/brand, same type, actions and age).':p.conclusion}{p.formatComparisons.length>0&&<> <strong>Next:</strong> test one content idea from the stronger brand.</>}</p>
  </section>)}
  {!platforms.length&&<p className="empty">No posts match this selection.</p>}
  {detailHref&&<Link className="button" href={detailHref}>Explore Brand Details</Link>}
 </Section>;
 return <Section title="Brand Performance Comparison" sub="Collaboration posts count in full for every linked brand, so brand totals can sum to more than the organisation total. Averages use posts with measurements. Compare performance only within the eligible format groups below.">
  {platforms.map(p=><section className="brand-platform-comparison" key={p.platform} aria-label={p.platform+' brand performance'}><h3>{p.platform}</h3><div className="brand-summary-grid">
   {p.groups.map(b=><article className="brand-summary-card" key={b.name} data-brand={b.name}><h4>{b.name}</h4><dl>
    <div><dt>Published posts</dt><dd>{number(b.posts)}</dd></div><div><dt>Measured posts</dt><dd>{number(b.measured)}</dd></div>
    <div><dt>Total recorded interactions</dt><dd>{number(b.total)}</dd></div><div><dt>Average interactions per measured post</dt><dd>{number(b.average)}<small>{b.measured} measured posts</small></dd></div>
   </dl><p className="brand-recorded-actions"><strong>Recorded actions:</strong> {b.bases.filter(r=>r.measured>0).map(r=>actions(r.basis)+' ('+r.measured+' posts)').join('; ')||'Not recorded'}.</p>
   {b.bases.filter(r=>r.measured>0).length>1&&<p>These summary figures mix recorded actions. Use the matching format groups for comparisons.</p>}
   {b.measured<b.posts&&<p>{b.posts-b.measured} unmeasured (not zero).</p>}
   {b.previous.posts>0&&<p>{previousLabel}: {b.previous.posts} posts / {b.previous.measured} measured; {number(b.previous.total)} interactions; average {number(b.previous.average)}.</p>}
   {(b.changes.total.delta!==null||b.changes.average.delta!==null)&&<p>Compared with the previous period: {b.changes.total.delta!==null&&<>interactions {b.changes.total.delta>0?'+':''}{number(b.changes.total.delta)}. </>}{b.changes.average.delta!==null&&<>Average change {b.changes.average.delta>0?'+':''}{number(b.changes.average.delta)}.</>}</p>}
   </article>)}
  </div>
  {p.formatComparisons.length>0&&<div className="brand-format-comparisons"><h4>Comparable Content Formats</h4>{p.formatComparisons.map(c=><article className="brand-format-comparison" key={JSON.stringify([c.format,c.basis,c.age])}><h5>{c.format}: {c.brands.map(b=>b.average).every(v=>v===c.brands[0].average)?'the same average interactions':(c.brands.filter(b=>b.average===Math.max(...c.brands.map(v=>v.average!))).map(b=>b.name).join(' and ')+' recorded the highest average in this group')}</h5><BrandCohortEvidencePanel evidence={c.evidence}/><ul>{c.brands.map(b=><li key={b.name}><strong>{b.name}:</strong> {number(b.average)} average interactions / {b.measured} measured posts</li>)}</ul></article>)}</div>}
  <FindingExplanation observation={p.conclusion} meaning="Posting more often and receiving more interactions per post are different results. Compare brands within the same platform and post type." action={p.formatComparisons.length?'Review source posts from the compared brands and choose one content idea to test.':null}/>
  {p.formatComparisons.length>0&&<p className="brand-comparison-limit">Format groups require at least three measured posts per brand, with the same recorded actions and measurement-age group. Unknown age does not verify equal-age collection. Audience, timing and promotion may differ; these differences do not prove causes.</p>}
  </section>)}
  {!platforms.length&&<p className="empty">No posts match this selection.</p>}
  {detailHref&&<Link className="button" href={detailHref}>Explore Brand Details</Link>}
 </Section>;
}
