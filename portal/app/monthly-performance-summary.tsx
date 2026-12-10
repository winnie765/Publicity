'use client';
import Link from 'next/link';
import type {MonthlyPerformance} from '../lib/performance-trends';
import {number} from './analytics-ui';
import './monthly-performance-summary.css';
export default function MonthlyPerformanceSummary({rows}:{rows:MonthlyPerformance[]}){
 if(!rows.length)return <p className="empty">No published posts in this selection.</p>;
 return <div className="monthly-performance-summary"><div className="table-wrap"><table><caption>Monthly post counts and measurement coverage</caption><thead><tr><th>Month / Coverage</th><th>Brand / Platform</th><th>Published Posts</th><th>Measured Posts</th><th>Average Interactions</th><th>Measurements</th></tr></thead><tbody>{rows.map(r=><tr key={r.month+r.platform+r.brand}><td>{r.month}<small>{r.label}</small></td><td>{r.brand} / {r.platform}{r.accounts.length>0&&<small>{r.accounts.join(', ')}</small>}</td><td>{r.posts}</td><td>{r.measured}</td><td>{r.average===null?'Not recorded':number(r.average)}</td><td>{r.status}{r.missing>0&&r.measured>0&&<small>{r.missing} posts without interactions</small>}{r.futurePosts>0&&<small>{r.futurePosts} future-dated posts: check publication dates</small>}</td></tr>)}</tbody></table></div>
 {rows.filter(r=>r.outlier).map(r=><p className="monthly-concentration-note" key={r.month+r.platform+r.brand}><strong>{r.month} / {r.brand} / {r.platform}:</strong> The average was strongly influenced by one {r.outlier!.tied>1?'joint-leading':'high-interaction'} post: {number(r.outlier!.value)} interactions ({number(r.outlier!.share*100)}% of the recorded monthly total). <Link href={r.outlier!.sourceHref}>View post</Link>. <span>Supplementary average excluding this post: {number(r.outlier!.supplementaryAverage)} across {r.outlier!.otherMeasured} other measured posts. The main average includes it.</span></p>)}
 <p className="monthly-coverage-note">* marks a partial calendar month. Partial months are not complete-month comparisons. Coverage describes the selected calendar dates, not a verified inventory of all published posts. Missing readings are not zero.{rows.some(r=>r.outlier)&&' High contribution means one post supplies at least 50% of recorded monthly interactions, with at least three measured posts.'}{rows.some(r=>r.definitions.length>1)&&' Some monthly averages mix recorded actions; they describe recorded activity, not matched performance.'}</p>
 </div>;
}
