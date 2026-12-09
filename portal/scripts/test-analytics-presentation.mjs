import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/analytics-presentation-tests');
const {blankPost,defaultConfig}=await load('app/model.ts');
const {dashboardView,dashboardPosts}=await load('app/dashboard-intelligence.ts');
const {executiveIntelligence}=await load('lib/executive-intelligence.ts');
const {managementBriefing,managementBriefingText,followerMonthExplanation,analyticsLabel}=await load('lib/analytics-presentation.ts');
const {default:Summary}=await load('app/management-summary.tsx');
const accounts=['GLOW','SEEN','Longevity Courtyard'].flatMap(brand=>['Facebook','Instagram'].map(platform=>({name:platform+' '+brand,platform,brand,active:true})));
const config={...structuredClone(defaultConfig),accounts,types:['Picture','Reel']};
const posts=accounts.flatMap(a=>['10','11'].flatMap(month=>Array.from({length:4},(_,i)=>({...blankPost(),id:a.name+month+i,title:'Independent story '+i,brand:a.brand,account:a.name,platform:a.platform,date:'2026-'+month+'-12',status:'published',type:'Picture',likes:month==='11'?20:10,comments:2,shares:1,saves:0,reportedMetrics:['likes','comments','shares','saves']}))));
const followers=accounts.flatMap(a=>['10','11'].map((month,i)=>({id:a.name+month,date:'2026-'+month+'-'+(month==='10'?'31':'30'),account:a.name,accountBrand:a.brand,platform:a.platform,followers:100+i*10,origin:'manual'})));
const data={config,posts,followers,interactions:[]},snapshot=JSON.stringify(data),base={start:'2026-11-01',end:'2026-11-30'};
function brief(d,filters=base){const view=dashboardView(d,dashboardPosts(d,filters),filters),analysis=executiveIntelligence(d,filters);return {view,analysis,result:managementBriefing(view,analysis)};}
for(const filters of [base,{...base,platform:'Instagram'},{...base,brand:'SEEN'},{...base,account:'Facebook GLOW',brand:'GLOW',platform:'Facebook'}]){
 const {view,analysis,result}=brief(data,filters),overall=result.items[0].text;
 assert(overall.includes(String(view.stats.posts)+' Facebook and Instagram posts'));
 assert(overall.includes(new Intl.NumberFormat('en-SG').format(view.stats.engagement)+' interactions'));
 for(const item of result.items.filter(i=>i.source)){
  assert(analysis.findings.some(f=>f.id===item.source.id));
  assert.equal(item.text,item.title==='Recommended Next Steps'?item.source.action:item.source.observation);
  assert(!item.source.conflict);assert.notEqual(item.source.platform,'Workvivo');
 }
 assert(result.period.includes(base.start));assert(managementBriefingText(result).includes(result.scope));
 const html=renderToStaticMarkup(React.createElement(Summary,{briefing:result}));
 for(const label of ['Management Summary','Overall Performance','Main Achievements','Areas for Improvement','Recommended Next Steps','Copy Summary','Print Summary'])assert(html.includes(label));
 assert(!html.includes('<details'));assert(!html.includes('NaN'));
}
const empty=brief({...data,posts:[],followers:[]}).result;
assert(empty.items[0].text.includes('No published'));assert(empty.items[0].text.includes('cannot be reported'));
const missing=brief({...data,posts:posts.map(p=>({...p,reportedMetrics:[]}))}).result;
assert(missing.items[0].text.includes('No interaction counts'));assert(!missing.items[0].text.includes('0 interactions'));
const zero=brief({...data,posts:posts.map(p=>({...p,likes:0,comments:0,shares:0,saves:0}))}).result;
assert(zero.items[0].text.includes('0 interactions'));assert(!zero.items[0].text.includes('increased'));
const noPrevious=brief({...data,posts:posts.filter(p=>p.date.startsWith('2026-11')),followers:[]}).result;
assert(!noPrevious.items[0].text.includes('increased by'));assert(noPrevious.items[1].text.includes('No improvement met'));
const incompatible=brief({...data,posts:posts.map(p=>p.date.startsWith('2026-10')?{...p,reportedMetrics:['likes']}:p)});
assert.equal(incompatible.view.changes.engagement.delta,null);
assert(!incompatible.result.items[0].text.includes('increased by'),'Different metric definitions cannot support a summary change');
const original=brief(data),conflict={...original.analysis,findings:original.analysis.findings.map(f=>({...f,conflict:true}))};
assert(!managementBriefing(original.view,conflict).items.some(i=>i.source));
assert(!managementBriefing(original.view,{...original.analysis,findings:original.analysis.findings.map(f=>({...f,platform:'Workvivo'}))}).items.some(i=>i.source),'Workvivo findings cannot become Facebook/Instagram achievements');
assert.equal(JSON.stringify(data),snapshot,'Presentation must not mutate source data');
assert(followerMonthExplanation('SEEN Facebook','2026-02',1100,100,10).includes('100 more followers'));
assert(followerMonthExplanation('SEEN Facebook','2026-03',1050,-50,-4.55).includes('50 fewer'));
assert(followerMonthExplanation('SEEN Facebook','2026-03',0,0,null).includes('unchanged'));
assert(followerMonthExplanation('SEEN Facebook','2026-03',null,null,null).includes('No verified'));
assert.equal(analyticsLabel('Average Engagement Per Measured Post'),'Average Interactions Per Post');
assert.equal(analyticsLabel('Original story title'),'Original story title');
console.log('PASS: filter-aware recorded totals, source-grounded conclusions, absent/zero/incompatible evidence, no unsupported achievements, immutable source records, visible summary actions and follower explanations. No live AI calls.');
