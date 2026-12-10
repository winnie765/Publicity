import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/matched-platform-tests');
const {contentPatterns}=await load('lib/analytical-dashboards.ts');
const {blankPost,defaultConfig}=await load('app/model.ts');
const {executiveIntelligence,executiveEvidence,executiveHref}=await load('lib/executive-intelligence.ts');
const {default:Executive,KeyFindingCard}=await load('app/executive-performance-intelligence.tsx');
const {calculateEvidence}=await load('lib/intelligence/evidence.ts');
const accounts=['Facebook','Instagram'].flatMap(platform=>['GLOW','SEEN'].map(brand=>({name:platform+' '+brand,platform,brand})));
const config={...structuredClone(defaultConfig),accounts,types:['Photo Album','Picture','Reel']};
const batch=(prefix,n,platform,brand,type,likes,extra={})=>Array.from({length:n},(_,i)=>({...blankPost(),id:prefix+i,title:'Independent source '+prefix+i,platform,brand,account:platform+' '+brand,date:'2026-11-15',type,topic:'Unclassified',status:'published',reportedMetrics:['likes','comments'],likes,comments:0,metric_observed_at:{likes:'2026-11-22T04:00:00Z',comments:'2026-11-22T04:00:00Z'},...extra}));
const fb=[...batch('album',45,'Facebook','GLOW','Photo Album',11),...batch('album-peer',59,'Facebook','GLOW','Reel',10),...batch('picture',6,'Facebook','SEEN','Picture',3),...batch('picture-peer',15,'Facebook','SEEN','Reel',10)];
const unqualifiedIG=[...batch('ig-target',1,'Instagram','GLOW','Photo Album',900),...batch('ig-peer',1,'Instagram','GLOW','Reel',1)];
const posts=[...fb,...unqualifiedIG],data={config,posts,followers:[],interactions:[]},filters={start:'2026-11-01',end:'2026-11-30'},snapshot=JSON.stringify(data);
const patterns=contentPatterns(posts,'type'),find=(rows,platform,name)=>rows.find(p=>p.platform===platform&&p.name===name);
for(const [name,n,peers,ratio] of [['Photo Album',45,59,1.1],['Picture',6,15,0.3]]){
 const p=find(patterns,'Facebook',name);assert.equal(p.matched,n);assert.equal(p.peers,peers);assert.equal(p.ratio,ratio);
 assert.deepEqual(p,find(contentPatterns(fb,'type'),'Facebook',name),'Unqualified Instagram cannot change Facebook numbers');
 const ig=find(patterns,'Instagram',name);assert.equal(ig.matched,0);assert.equal(ig.peers,0);assert.equal(ig.ratio,null);
 assert(p.targetIds.every(id=>fb.some(p=>p.id===id)));assert(p.comparisonIds.every(id=>fb.some(p=>p.id===id)));
}
const analysis=executiveIntelligence(data,filters),matched=analysis.findings.filter(f=>f.metric==='Matched relative interactions');
for(const name of ['Photo Album','Picture']){
 const f=matched.find(f=>f.cohort==='type:'+name);assert(f);assert.equal(f.platform,'Facebook');assert.equal(f.filters.platform,'Facebook');
 const p=find(patterns,'Facebook',name);assert.equal(f.current,p.ratio);assert.equal(f.n,p.matched);assert.equal(f.peers,p.peers);
 assert.deepEqual(f.matchedEvidence.targetIds,p.targetIds);assert.deepEqual(f.matchedEvidence.comparisonIds,p.comparisonIds);
 const evidence=executiveEvidence(f);assert.equal(evidence.filters.platform,'Facebook');assert.equal(JSON.parse(evidence.facts[0].text).platform,'Facebook');assert(!JSON.stringify(evidence).includes('Instagram'));
 const href=new URL(executiveHref(f,analysis.filters,'custom'),'https://example.invalid');assert.equal(href.searchParams.get('platform'),'Facebook');
 const recomputed=executiveIntelligence(data,{...filters,platform:'Facebook'});assert(recomputed.findings.some(row=>row.id===f.id),'Scoped AI deep links resolve the same stable finding');
 const card=renderToStaticMarkup(React.createElement(KeyFindingCard,{finding:f,analysis,mode:'custom'}));assert(card.includes('platform=Facebook'));assert(!card.includes('Facebook and Instagram'));
}
assert(matched.every(f=>f.platform==='Facebook'));
const html=renderToStaticMarkup(React.createElement(Executive,{data,filters}));assert(html.includes('Not enough comparable Instagram posts'));assert(!html.includes('Facebook and Instagram (compared separately)'));
const igOnly=executiveIntelligence(data,{...filters,platform:'Instagram'});assert(!igOnly.findings.some(f=>f.metric==='Matched relative interactions'));assert(igOnly.matchedComparisonAvailability.every(v=>v.platform==='Instagram'));
assert(!executiveIntelligence(data,{...filters,platform:'Facebook'}).matchedComparisonAvailability.some(v=>v.platform==='Instagram'));
assert(!executiveIntelligence(data,{...filters,account:'Facebook GLOW'}).matchedComparisonAvailability.some(v=>v.platform==='Instagram'));
// Both platforms qualify, with opposite results: retain two ratios, never a pool.
const ig=[...batch('ig-good',3,'Instagram','GLOW','Photo Album',2),...batch('ig-other',3,'Instagram','GLOW','Reel',10)];
const both=contentPatterns([...fb,...ig],'type');assert.equal(find(both,'Facebook','Photo Album').ratio,1.1);assert.equal(find(both,'Instagram','Photo Album').ratio,0.2);
const separated=executiveIntelligence({...data,posts:[...fb,...ig]},filters).findings.filter(f=>f.cohort==='type:Photo Album');assert.equal(separated.length,2);assert.equal(new Set(separated.map(f=>f.id)).size,2);
// Sub-minimum strata cannot become eligible by adding another platform.
const small=[...batch('sfb',2,'Facebook','GLOW','Picture',20),...batch('sfb-peer',2,'Facebook','GLOW','Reel',10),...batch('sig',2,'Instagram','GLOW','Picture',20),...batch('sig-peer',2,'Instagram','GLOW','Reel',10)];assert(contentPatterns(small,'type').every(p=>p.ratio===null));
// Existing account/month/measurement-basis/age safeguards remain unchanged.
for(const extra of [{account:'Facebook SEEN'},{date:'2026-10-15'},{reportedMetrics:['likes']},{metric_observed_at:{likes:'2026-11-29T04:00:00Z',comments:'2026-11-29T04:00:00Z'}}]){
 const rows=[...batch('target',3,'Facebook','GLOW','Picture',20),...batch('peer',3,'Facebook','GLOW','Reel',10,extra)];assert.equal(find(contentPatterns(rows,'type'),'Facebook','Picture').ratio,null);
}
const topics=[...batch('topic',3,'Facebook','GLOW','Picture',20,{topic:'Wellness'}),...batch('other-topic',3,'Facebook','GLOW','Reel',10,{topic:'Learning'})];assert(contentPatterns(topics,'topic').every(p=>p.ratio===null),'Topic matching still requires the same format');
const topicPlatforms=[...topics.map(p=>({...p,type:'Picture'})),...batch('ig-topic',3,'Instagram','GLOW','Picture',2,{topic:'Wellness'}),...batch('ig-other-topic',3,'Instagram','GLOW','Picture',10,{topic:'Learning'})];
assert.equal(find(contentPatterns(topicPlatforms,'topic'),'Facebook','Wellness').ratio,2);
assert.equal(find(contentPatterns(topicPlatforms,'topic'),'Instagram','Wellness').ratio,0.2);
const noData=executiveIntelligence({...data,posts:[]},filters);assert.equal(noData.findings.length,0);assert(noData.matchedComparisonAvailability.some(v=>v.platform==='Instagram'));
const pack=calculateEvidence({...data,posts:[...fb,...ig]},'executive',filters),facts=pack.facts.filter(f=>f.label.includes('matched content comparison'));assert(facts.length);assert(facts.every(f=>/^(Facebook|Instagram) matched content comparison$/.test(f.label)));
assert.equal(JSON.stringify(data),snapshot,'All source posts, metrics and associations remain untouched');
console.log('PASS: 45/59 at 1.1x and 6/15 at 0.3x, Facebook-only attribution, Instagram 0/0 notice, two eligible platforms kept separate, scoped AI evidence/deep links, source IDs, unchanged matching safeguards, empty data and immutable records. Synthetic fixtures; no model calls.');
