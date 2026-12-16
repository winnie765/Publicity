// October-like fixture: 16 SEEN direct + 15 GLOW direct + 5 GLOW-published collaborations linked to SEEN + 5 Longevity.
import assert from 'node:assert/strict';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/collab-counting-proof');
const {blankPost,defaultConfig}=await load('app/model.ts');
const {withMasterRegistry}=await load('lib/master-relationships.ts');
const {collaborationAccounts}=await load('lib/internal-brand-links.ts');
const {analyticalScope,summarisePosts}=await load('lib/analytical-dashboards.ts');
const {dashboardPosts}=await load('app/dashboard-intelligence.ts');
const {brandComparison}=await load('lib/brand-comparison.ts');
const {computeAnalyticsAggregates}=await load('lib/analytics-aggregates.ts');
const {calculateMonthlyReport}=await load('lib/monthly-report.ts');
const {calculateEvidence}=await load('lib/intelligence/evidence.ts');
const {decisionAnalysis}=await load('lib/analytics-decision.ts');
const brands=['SEEN','GLOW','Longevity Courtyard'];
const config=withMasterRegistry({...structuredClone(defaultConfig),brands,types:['Picture'],accounts:brands.map(brand=>({name:'Facebook '+brand,platform:'Facebook',brand,active:true,profileUrl:'https://facebook.com/'+brand.replaceAll(' ','')}))});
const accounts=collaborationAccounts(config),seenAccount=accounts.find(a=>a.name==='Facebook SEEN'),seenBrandId=config.masterRegistry.brands.find(b=>b.name==='SEEN').id;
let n=0;
const post=(brand,likes,extra={})=>({...blankPost(),id:'p'+(++n),platform:'Facebook',brand,account:'Facebook '+brand,account_id:accounts.find(a=>a.name==='Facebook '+brand).id,type:'Picture',title:'Post '+n,date:'2026-10-'+String((n%28)+1).padStart(2,'0'),status:'published',likes,comments:0,shares:0,reportedMetrics:['likes','comments','shares'],original_post_url:'https://facebook.com/x/posts/'+n,...extra});
const posts=[
 ...Array.from({length:16},()=>post('SEEN',10)),
 ...Array.from({length:15},()=>post('GLOW',10)),
 ...Array.from({length:5},()=>post('GLOW',100,{is_collaboration_post:true,linked_brand_ids:[seenBrandId],collaborating_account_ids:[seenAccount.id]})),
 ...Array.from({length:5},()=>post('Longevity Courtyard',10)),
];
const data={config,posts,followers:[],interactions:[],programmes:[],stories:[],events:[],stakeholders:[]};
const filters={platform:'',account:'',brand:'',start:'2026-10-01',end:'2026-10-31'};
const org=analyticalScope(data,filters).selected;
const seen=analyticalScope(data,{...filters,brand:'SEEN'}).selected;
const glow=analyticalScope(data,{...filters,brand:'GLOW'}).selected;
const seenAccountScope=analyticalScope(data,{...filters,account:'Facebook SEEN'}).selected;
assert.equal(org.length,41);assert.equal(summarisePosts(org).total,860);
assert.equal(seen.length,21);assert.equal(summarisePosts(seen).total,660);
assert.equal(glow.length,20);assert.equal(summarisePosts(glow).total,650);
assert.equal(seenAccountScope.length,21);
assert.equal(dashboardPosts(data,{brand:'SEEN',start:'2026-10-01',end:'2026-10-31'}).length,21);
assert.equal(dashboardPosts(data,{start:'2026-10-01',end:'2026-10-31'}).length,41);
const comparison=brandComparison(org,[],'2026-10-01','2026-10-31','custom',config);
assert.equal(comparison.brands.find(b=>b.name==='SEEN').current.posts,21);
assert.equal(comparison.brands.find(b=>b.name==='GLOW').current.posts,20);
const agg=computeAnalyticsAggregates(data);
assert.equal(agg.stats.posts,41);assert.equal(agg.brandRows.find(b=>b.brand==='SEEN').posts,21);
const report=calculateMonthlyReport(data,2026,10);
assert.equal(report.current.posts,41);assert.equal(report.brands.find(b=>b.brand==='SEEN').stats.posts,21);
const evidence=calculateEvidence(data,'executive',{brand:'SEEN',start:'2026-10-01',end:'2026-10-31'});
assert.match(evidence.facts.find(f=>f.label==='Recorded performance').text,/^21 published posts/);
const decision=decisionAnalysis(data,'executive',{brand:'SEEN',start:'2026-10-01',end:'2026-10-31'});
assert.equal(decision.metrics.find(m=>m.id==='facebook-posts').current,21);
console.log('PASS: collaborations count in full for both brands and participating account; organisation total counts each publication once (SEEN 21, GLOW 20, org 41).');
