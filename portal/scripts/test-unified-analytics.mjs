import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/unified-analytics-tests');
const {blankPost,defaultConfig}=await load('app/model.ts');
const a=await load('lib/analytical-dashboards.ts'),u=await load('lib/unified-analytics.ts');
const old=await load('app/analytics-overview.ts');
const {default:Dashboard}=await load('app/analytical-dashboards.tsx');
const {default:Navigation}=await load('app/workspace-navigation.tsx');
const {followerSeries}=await load('app/follower-accounts.ts');
const {linkedBrandScope,collaborationAccounts,internalBrandOptions}=await load('lib/internal-brand-links.ts');
const {calculateEvidence}=await load('lib/intelligence/evidence.ts');
const config={...structuredClone(defaultConfig),types:['Picture','Reel'],accounts:['GLOW','SEEN','Longevity Courtyard'].flatMap(brand=>['Facebook','Instagram'].map(platform=>({name:platform+' '+brand,platform,brand,active:true,profileUrl:platform==='Facebook'?'https://facebook.com/fixture.'+brand.replaceAll(' ',''):'https://instagram.com/fixture.'+brand.replaceAll(' ','')+'/'})))};
const post=(id,platform,brand,likes,extra={})=>({...blankPost(),id,title:id,platform,brand,account:platform+' '+brand,date:'2026-11-10',type:'Picture',topic:'Wellness',status:'published',location:'Bukit Batok',likes,comments:2,shares:1,saves:0,views:platform==='Facebook'?100:80,reportedMetrics:['likes','comments','shares','saves','views'],...extra});
const posts=[post('fb-glow','Facebook','GLOW',10),post('fb-seen','Facebook','SEEN',20),post('ig-glow','Instagram','GLOW',30),post('ig-lc','Instagram','Longevity Courtyard',40),post('zero','Instagram','SEEN',0,{comments:0,shares:0,views:0}),post('missing','Facebook','GLOW',900,{reportedMetrics:[]}),post('draft','Facebook','GLOW',900,{status:'draft'}),post('workvivo','Workvivo','GLOW',900),post('prior','Facebook','GLOW',5,{date:'2026-10-10'})];
const followers=[['2026-09-30',100],['2026-10-31',110],['2026-11-30',120]].map(([date,followers],i)=>({id:'f'+i,date,followers,account:'Facebook GLOW',accountBrand:'GLOW',platform:'Facebook',origin:'manual'}));
const data={posts,followers,interactions:[],config},snapshot=JSON.stringify(data);
const base={platform:'',brand:'',account:'',start:'2026-11-01',end:'2026-11-30'};
for(const platform of ['Facebook','Instagram']){
 const parsed=u.analyticalFiltersFromQuery(data,new URLSearchParams({platform}));assert.equal(parsed.platform,platform);assert.equal(parsed.start,'');assert.equal(parsed.end,'');const resolved=u.resolvedAnalyticalFilters(data,parsed);assert(resolved.start&&resolved.end,'All-history calculation bounds resolve independently');
 const selected=a.analyticalScope(data,{...base,platform}).selected,oldStats=old.overview(selected),now=a.summarisePosts(selected);
 assert.equal(now.posts,oldStats.posts);assert.equal(now.total,oldStats.measured?oldStats.engagement:null);assert.equal(now.average,oldStats.average);
 const trends=a.analyticalTrend(selected,base.start,base.end),before=old.monthlyEngagement(selected);assert.equal(trends[0][platform.toLowerCase()],before[0].engagement);
 for(const account of old.accountPerformance(selected,config.accounts.filter(x=>x.platform===platform))){const current=a.accountComparisons(data,{...base,platform},selected,[]).find(x=>x.name===account.name);assert.equal(current.current.total,account.measured?account.engagement:null);assert.equal(current.current.average,account.average);}
}
assert.equal(a.summarisePosts(a.analyticalScope(data,base).selected).total,112);
const noFilters=u.unfilteredAnalyticalSelection(),all=u.resolvedAnalyticalFilters(data,noFilters,'2026-12-09');
assert.equal(a.analyticalScope(data,all).selected.length,7,'No date selection includes all published history');
assert.equal(a.summarisePosts(a.analyticalScope(data,all).selected).total,120);
const extended={...data,posts:[...data.posts,post('older','Facebook','GLOW',4,{date:'2019-01-02'})]};
assert.equal(a.analyticalScope(extended,u.resolvedAnalyticalFilters(extended,noFilters)).selected.length,8,'All history expands when older records arrive');
const noData={...data,posts:[],followers:[]};assert.deepEqual(a.analyticalScope(noData,u.resolvedAnalyticalFilters(noData,noFilters,'2026-12-09')).errors,[]);
for(const loading of [true,false]){const html=renderToStaticMarkup(React.createElement(Dashboard,{data:noData,onOpen(){},loading}));assert(!html.includes('Choose a valid start and end date.'));assert(html.includes('All recorded dates'));}
const oneBound=u.analyticalFiltersFromQuery(data,new URLSearchParams({start:'2026-11-01'}));assert.equal(a.analyticalScope(data,u.resolvedAnalyticalFilters(data,oneBound)).selected.length,6);
assert(a.analyticalScope(data,u.resolvedAnalyticalFilters(data,{...noFilters,start:'invalid'})).errors.length,'Invalid explicit dates still fail validation');

assert.equal(old.recordedMetric(posts.filter(p=>p.platform==='Instagram'),'views').total,160);
assert.equal(a.analyticalScope(data,{...base,location:'Nanyang'}).selected.length,0);
const invalid=u.validAnalyticalSelection(data,{...base,platform:'Instagram',brand:'GLOW',account:'Facebook GLOW'});assert.equal(invalid.account,'');
assert(u.analyticalAccountOptions(data,{platform:'Facebook',brand:'SEEN'}).every(x=>x.name==='Facebook SEEN'));
assert.equal(a.analyticalScope(data,{...base,brand:'GLOW'}).selected.length,3);
assert.equal(a.analyticalScope(data,{...base,account:'Facebook GLOW'}).selected.length,2);
assert(a.analyticalScope(data,{...base,start:'2026-02-31'}).errors.length);
assert.equal(followerSeries(data,'account','Facebook GLOW',base.end).latest.followers,120);
const growth=a.audienceGrowth(data,base).find(x=>x.name==='Facebook GLOW');assert.equal(growth.rows[0].growth,10);assert.equal(growth.rows[0].followers,120);
for(const platform of ['Facebook','Instagram']){
 const url=u.legacyAnalyticsDestination(platform,{brand:'GLOW',account:platform+' GLOW',start:'2026-11-01',end:'2026-11-30',location:'Bukit Batok',view:'posts',token:'not-forwarded'}),query=new URL(url,'https://fixture.invalid').searchParams;
 assert.equal(query.get('platform'),platform);assert.equal(query.get('account'),platform+' GLOW');assert.equal(query.get('view'),'posts');assert(!query.has('token'));
 assert(u.legacyAnalyticsDestination(platform,{}).includes('platform='+platform));
 const facts=calculateEvidence(data,'social',{...base,platform});assert(!JSON.stringify(facts.facts).includes(platform==='Facebook'?'Instagram':'Facebook'),'AI facts retain platform scope');
}
const participants=collaborationAccounts(config),owner=posts[0],brand=internalBrandOptions(owner,config).find(b=>b.name==='SEEN');
const collaboration={...owner,is_collaboration_post:true,linked_brand_ids:[brand.id],collaborating_account_ids:[participants.find(x=>x.name==='Facebook SEEN').id]};
const shared={...data,posts:[collaboration]};assert.equal(a.analyticalScope(shared,base).selected.length,1);assert.equal(a.analyticalScope(shared,{...base,account:'Facebook SEEN'}).selected.length,1,'collaboration counts for participating account');assert.equal(a.analyticalScope(shared,{...base,brand:'SEEN'}).selected.length,1,'collaboration counts for linked brand');assert.equal(linkedBrandScope(shared,{...base,account:'Facebook SEEN'}).length,1);
const common={data,onOpen(){},initialFilters:base,loading:false};
for(const view of ['executive','posts','patterns','audience','quality','summary']){
 const html=renderToStaticMarkup(React.createElement(Dashboard,{...common,initialView:view}));
 assert(html.includes('Social Media Analytics'));assert.equal((html.match(/aria-label="Dashboard filters"/g)||[]).length,1);assert(!html.includes('NaN'));
 if(view==='executive'){for(const text of ['Average Interactions Per Post','Recorded Views','2026-11-30'])assert(html.includes(text),text);assert(!html.includes('What the Platform Figures Show'),'Below-the-fold analysis cards lazy-render after charts');}
 if(view==='patterns')assert(html.includes('Interactions by Brand'));
 if(view==='audience')for(const text of ['total followers','Monthly Change (%)','Followers Gained or Lost'])assert(html.includes(text),text);
 if(view==='summary')assert(html.includes('Brand Detail Analysis'));
}
const navigation=renderToStaticMarkup(React.createElement(Navigation,{page:11,platform:'Facebook'}));assert(navigation.includes('Social Media Analytics'));assert(!navigation.includes('/analytics/facebook'));assert(!navigation.includes('/analytics/instagram'));
const {computeAnalyticsAggregates}=await load('lib/analytics-aggregates.ts');
const aggregates=computeAnalyticsAggregates(data),defaultScope=a.analyticalScope(data,u.resolvedAnalyticalFilters(data,u.unfilteredAnalyticalSelection(),'2026-12-09'));
assert.deepEqual(aggregates.stats,a.summarisePosts(defaultScope.selected),'Server aggregates match browser-computed stats');
assert.deepEqual(aggregates.trend,a.analyticalTrend(defaultScope.selected,aggregates.start,aggregates.end),'Server monthly totals match browser trend');
for(const row of aggregates.platformRows)assert.deepEqual(row,{platform:row.platform,...a.summarisePosts(defaultScope.selected.filter(p=>p.platform===row.platform))},'Server platform totals match browser');
assert(aggregates.brandRows.length>=3&&aggregates.followerMonthly.length===3,'Brand and follower monthly totals pre-computed');
assert.equal(JSON.stringify(data),snapshot,'Source posts and follower records remain unchanged');
assert(fs.readFileSync('app/portal.tsx','utf8').includes('page===11&&<AnalyticalDashboards'));
assert(!fs.readFileSync('app/portal.tsx','utf8').includes("import('./social-media-analytics')"));
fs.writeFileSync('.sites-runtime/unified-analytics-tests/results.json',JSON.stringify({passed:true,sourceRecordsUnchanged:true,platforms:2,sections:6,liveDatabase:false},null,2));
console.log('PASS unified analytics: old/new metric parity, both platform-only links without dates, all six sections, account/brand/location validation, views, followers, AI evidence scope, one-record collaboration, redirects, sidebar and unchanged fixture records.');
