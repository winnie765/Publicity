'use client';
import {useMemo,useState} from 'react';
import Link from 'next/link';
import {Section,number} from './analytics-ui';
import {Trend} from './charts';
import FieldLabel from './field-label';
import ThemedSelect from './themed-select';
import {brandComparison} from '../lib/brand-comparison';
import type {Filters} from '../lib/intelligence/types';
import type {Post} from './model';
import './brand-comparison.css';
export default function ExecutiveBrandComparison({posts,prior,start,end,previousLabel,filters={}}:{filters?:Filters;posts:Post[];prior:Post[];start:string;end:string;previousLabel:string}){
 const result=useMemo(()=>brandComparison(posts,prior,start,end),[posts,prior,start,end]),[platform,setPlatform]=useState(''),activePlatform=filters.platform==='Facebook'||filters.platform==='Instagram'?filters.platform:platform||result.platforms.find(p=>p.groups.some(b=>b.measured>0))?.platform||'Facebook',chosen=result.platforms.find(p=>p.platform===activePlatform)!;
 const detailUrl='/workspace/analytics?'+new URLSearchParams({view:'brands',start,end,...(filters.platform?{platform:filters.platform}:{}),...(filters.account?{account:filters.account}:{}),...(filters.brand?{brand:filters.brand}:{})}).toString();
 return <>
 <Section title="GLOW vs SEEN Brand Comparison" sub="Directly published activity for the selected period. Linked collaborations retain their original account ownership and are listed separately. Averages use measured posts."><div className="brand-summary-grid">{result.brands.filter(b=>['GLOW','SEEN'].includes(b.name)).map(b=><article className={'brand-summary-card brand-'+b.name.toLowerCase()} key={b.name}><h3>{b.name}</h3><dl><div><dt>Posts</dt><dd>{number(b.current.posts)}</dd></div><div><dt>Recorded interactions</dt><dd>{number(b.current.total)}</dd></div><div><dt>Average / measured post</dt><dd>{number(b.current.average)}</dd></div></dl><p>{b.current.measured} / {b.current.posts} posts measured. {previousLabel}: {b.previous.measured} / {b.previous.posts}.</p><p>Previous interactions: {number(b.previous.total)}; average: {number(b.previous.average)}. Post change: {number(b.changes.posts.delta)}.</p><p>Interaction change: {b.changes.total.delta===null?'Unavailable':(b.changes.total.delta>0?'+':'')+number(b.changes.total.delta)+(b.changes.total.percentage===null?' (percentage unavailable)': ' ('+number(b.changes.total.percentage)+'%)')}. Average change: {number(b.changes.average.delta)}.</p></article>)}</div><p className="brand-context">{result.volume}</p><Link className="button" href={detailUrl}>Explore Brand Details</Link></Section>
 <Section title="Performance Trends" sub="One management trend: monthly interactions per measured post, separated by platform."><label className="brand-platform-field"><FieldLabel>Comparison Platform</FieldLabel><ThemedSelect disabled={!!filters.platform} value={activePlatform} onValueChange={setPlatform}><option>Facebook</option><option>Instagram</option></ThemedSelect></label>{chosen.trend.some(row=>row.GLOW!==null||row.SEEN!==null)?<Trend data={chosen.trend} lines={['GLOW','SEEN']} labels={['GLOW','SEEN']} unit="Recorded interactions per measured post" precision={1} showValuesTable={false}/>:<p className="empty">No measured GLOW or SEEN posts for this platform and period.</p>}<div className="brand-trend-values"><h4>Monthly values and coverage</h4><div className="table-wrap"><table><thead><tr><th>Month</th><th>GLOW average (measured / posts)</th><th>SEEN average (measured / posts)</th></tr></thead><tbody>{chosen.trend.map(row=><tr key={row.month}><td>{row.month}</td><td>{number(row.GLOW)} ({row.GLOWMeasured} / {row.GLOWPosts})</td><td>{number(row.SEEN)} ({row.SEENMeasured} / {row.SEENPosts})</td></tr>)}</tbody></table></div></div></Section>
 </>;
}
