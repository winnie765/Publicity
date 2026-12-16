import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/comparison-period-tests');
const {benchmarkPeriod}=await load('lib/benchmark-period.ts'),{blankPost,defaultConfig}=await load('app/model.ts'),{dashboardView,dashboardPosts}=await load('app/dashboard-intelligence.ts'),{brandComparison}=await load('lib/brand-comparison.ts'),{executiveIntelligence,executiveEvidence,executiveHref}=await load('lib/executive-intelligence.ts'),{managementBriefing,managementBriefingText}=await load('lib/analytics-presentation.ts'),{default:Dashboard}=await load('app/executive-dashboard.tsx');
const period=(s,e,m)=>benchmarkPeriod(s,e,m,'2027-03-02');
for(const [start,end,mode,previousStart,previousEnd,eligible] of [
 ['2026-11-01','2026-11-30','mom','2026-10-01','2026-10-31',true],
 ['2026-11-01','2026-11-30','qoq','2026-07-01','2026-09-30',false],
 ['2026-11-01','2026-11-30','yoy','2025-11-01','2025-11-30',true],
 ['2026-04-01','2026-06-30','qoq','2026-01-01','2026-03-31',true],
 ['2026-07-01','2026-09-30','qoq','2026-04-01','2026-06-30',true],
 ['2026-10-01','2026-12-31','qoq','2026-07-01','2026-09-30',true],
 ['2026-07-01','2026-09-30','custom','2026-04-01','2026-06-30',true],
 ['2026-10-01','2026-11-30','qoq','2026-07-01','2026-08-30',true],
 ['2026-01-01','2026-01-10','qoq','2025-10-01','2025-10-10',true],
 ['2024-02-01','2024-02-29','mom','2024-01-01','2024-01-31',true],
 ['2024-02-01','2024-02-29','yoy','2023-02-01','2023-02-28',true],
 ['2024-02-29','2024-02-29','yoy','2023-02-28','2023-02-28',true],
 ['2026-01-01','2026-01-31','mom','2025-12-01','2025-12-31',true],
 ['2026-01-01','2026-12-31','yoy','2025-01-01','2025-12-31',true],
 ['2026-10-10','2026-10-16','custom','2026-10-03','2026-10-09',true],
 ['2026-12-01','2026-12-11','mom','2026-11-01','2026-11-11',true],
 ['2026-03-01','2026-03-30','mom','2026-02-01','2026-02-28',false]
]){const p=period(start,end,mode);assert.deepEqual([p.previousStart,p.previousEnd,p.eligible],[previousStart,previousEnd,eligible],JSON.stringify({start,end,mode}));assert.equal(p.start,start);assert.equal(p.end,end);if(eligible)assert(p.previousEnd<start);}
assert(period('2026-11-01','2026-11-30','mom').summary.includes('November 2026 compared with October 2026'));
assert.equal(period('2026-07-01','2026-09-30','qoq').summary,'Q3 2026 compared with Q2 2026');
assert.equal(period('2026-10-01','2026-11-30','qoq').label,'Quarter-to-Date');
assert(!benchmarkPeriod('2026-12-01','2026-12-31','mom','2026-12-11').eligible);assert(benchmarkPeriod('2026-12-01','2026-12-31','mom','2026-12-11').partial);
assert.throws(()=>period('2026-02-30','2026-03-01','mom'));assert.throws(()=>period('2026-11-30','2026-11-01','mom'));
const posts=[['2025-11-01',5],['2025-11-15',5],['2025-11-30',5],['2026-07-01',7],['2026-08-31',7],['2026-09-30',7],['2026-10-01',10],['2026-10-15',10],['2026-10-31',10],['2026-11-01',30],['2026-11-15',30],['2026-11-30',30],['2026-12-01',999]].map(([date,likes],i)=>({...blankPost(),id:'fixture-'+i,title:'Record '+i,date,likes,comments:0,shares:0,reportedMetrics:['likes','comments','shares'],platform:'Facebook',brand:'GLOW',account:'Facebook GLOW',status:'published',type:'Reel'}));
const data={config:{...defaultConfig,accounts:[{name:'Facebook GLOW',platform:'Facebook',brand:'GLOW'}]},posts,followers:[],interactions:[]},snapshot=JSON.stringify(data),filters={start:'2026-11-01',end:'2026-11-30'},selected=dashboardPosts(data,filters);
for(const mode of ['custom','mom','qoq','yoy']){
 const p=period(filters.start,filters.end,mode),view=dashboardView(data,selected,filters,mode),analysis=executiveIntelligence(data,filters,mode),brands=brandComparison(view.selected,view.prior,view.start,view.end,mode);
 assert.equal(view.stats.posts,3);assert.equal(view.stats.engagement,90);assert.deepEqual([view.previous.start,view.previous.end],[p.previousStart,p.previousEnd]);assert.deepEqual([analysis.period.previousStart,analysis.period.previousEnd],[p.previousStart,p.previousEnd]);assert.equal(analysis.period.eligible,p.eligible);assert.equal(view.changes.engagement.previous,mode==='qoq'?null:mode==='yoy'?15:30);assert.equal(brands.platforms[0].groups[0].changes.total.previous,mode==='qoq'?null:mode==='yoy'?15:30);
 const brief=managementBriefing(view,analysis);assert(brief.period.includes(p.previousStart));assert(managementBriefingText(brief).includes(p.previousEnd));
 for(const finding of analysis.findings){assert.equal(finding.period.previousStart,p.previousStart);assert.equal(finding.period.previousEnd,p.previousEnd);const pack=JSON.parse(executiveEvidence(finding).facts[0].text);assert.equal(pack.period.previousStart,p.previousStart);assert.equal(pack.period.previousEnd,p.previousEnd);assert.equal(new URL(executiveHref(finding,analysis.filters,mode),'https://fixture').searchParams.get('executiveComparison'),mode);if(mode==='qoq')assert.notEqual(finding.kind,'change');}
 const html=renderToStaticMarkup(React.createElement(Dashboard,{data,posts:selected,start:filters.start,end:filters.end,filters,initialComparison:mode,onOpen(){},onNavigate(){}}));assert.equal((html.match(/aria-label="Executive intelligence comparison"/g)||[]).length,1);assert(html.includes(p.previousStart));assert(html.includes(p.previousEnd));assert(html.includes('Management Summary'));assert(html.includes('Performance at a Glance'));assert(html.includes('Brand Performance Comparison'));if(mode==='qoq')assert(html.includes('single selected month is not a quarter'));
}
const none=dashboardView({...data,posts:selected},selected,filters,'yoy');assert.equal(none.prior.length,0);assert.equal(none.changes.engagement.delta,null);assert.equal(none.changes.posts.previous,0);assert.equal(none.changes.posts.percentage,null);
assert.equal(JSON.stringify(data),snapshot);
const parent=fs.readFileSync('app/executive-dashboard.tsx','utf8');assert(parent.includes('dashboardView(data,posts,selectedFilters,mode)'));assert(parent.includes('comparisonMode={mode}'));assert(parent.includes('ExecutiveBrandComparison config={data.config} mode={mode}'));assert(parent.includes("url.searchParams.set('comparison',next)"));
console.log('PASS: November MoM/QoQ/YoY, all quarter boundaries, QTD elapsed days, Q3 custom auto-quarter, leap February, January rollover, custom/partial/future/invalid dates, one dashboard-wide mode, unchanged current metrics, aligned KPI/brand/findings/summary exports/AI evidence, zero baselines, source dates inclusive and immutable records. Fixtures only.');
