'use client';
import {useMemo} from 'react';
import Link from 'next/link';
import {summarisePosts} from '../lib/analytical-dashboards';
import {brandComparison} from '../lib/brand-comparison';
import {Section,number} from './analytics-ui';
import type {Config,Post} from './model';
import './brand-comparison.css';
import BrandPerformanceComparison from './brand-performance-comparison';
import type {Filters} from '../lib/intelligence/types';
export default function BrandDetailAnalysis({posts,prior,start,end,filters={},onExplorePosts,config}:{config?:Config;filters?:Filters;onExplorePosts?:()=>void;posts:Post[];prior:Post[];start:string;end:string}){
 const result=useMemo(()=>brandComparison(posts,prior,start,end,'custom',config),[posts,prior,start,end,config]);
 const groups=[{title:'Similar Posts on the Same Platform',headers:['Platform','Format','Recorded Actions Included','Measurement Age'],rows:result.formats.flatMap(g=>result.brands.map(b=>{const rows=g.rows.filter(p=>p.brand===b.name);return rows.length?{dimensions:[...g.dimensions.slice(0,3),g.dimensions[3]==='null'?'Unavailable':g.dimensions[3]+' days',b.name],stats:summarisePosts(rows)}:null}).filter((r):r is NonNullable<typeof r>=>!!r)),extra:true},{title:'Monthly recorded brand totals',headers:['Platform','Brand','Month'],rows:result.monthly},{title:'Brand and location',headers:['Platform','Brand','Location'],rows:result.locations},{title:'Account performance',headers:['Platform','Brand','Account'],rows:result.accounts},{title:'Topics within each brand',headers:['Platform','Brand','Topic'],rows:result.topics}];
 const executiveHref='/workspace?'+new URLSearchParams({start,end,...Object.fromEntries(Object.entries(filters).filter(([,value])=>typeof value==='string'&&value))}).toString()+'#brand-comparison';
 return <><BrandPerformanceComparison result={result}/><Section title="Brand Detail Analysis" sub="Detailed tables have their primary location here. The management summary and brand trend are on the Executive Dashboard."><Link className="button" href={executiveHref}>Open Executive Brand Comparison</Link><div className="brand-detail-tables">{groups.map(group=><div key={group.title}><h4>{group.title}</h4><div className="table-wrap"><table><thead><tr>{group.headers.map(h=><th key={h}>{h}</th>)}{'extra' in group&&<th>Brand</th>}<th>Posts / With Measurements</th><th>Recorded interactions</th><th>Average Interactions Per Post</th><th>Source records</th></tr></thead><tbody>{group.rows.map((row,i)=><tr key={JSON.stringify(row.dimensions)+i}>{row.dimensions.map((d,j)=><td key={j}>{d}</td>)}<td>{row.stats.posts} / {row.stats.measured}</td><td>{number(row.stats.total)}</td><td>{number(row.stats.average)}</td><td><button className="text-button" onClick={onExplorePosts}>Post Performance</button></td></tr>)}</tbody></table>{!group.rows.length&&<p>No recorded posts match this selection.</p>}</div></div>)}</div><p>Brand follower counts and account histories remain in <Link href="/workspace/followers">Followers</Link>. Full post rankings remain in <Link href="/workspace/top-hits">Top Hits Intelligence</Link>.</p></Section></>;
}
