import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/leading-post-peer-tests');
const {blankPost,defaultConfig}=await load('app/model.ts');
const {topHits}=await load('app/top-hits.ts');
const {assessPost}=await load('lib/post-content-intelligence.ts');
const {executiveIntelligence,executiveEvidence}=await load('lib/executive-intelligence.ts');
const {KeyFindingCard}=await load('app/executive-performance-intelligence.tsx');
const {keyFindingPresentation}=await load('lib/key-finding-presentation.ts');
const config={...structuredClone(defaultConfig),accounts:['Facebook GLOW','Facebook SEEN','Instagram GLOW','Instagram SEEN'].map(name=>({name,platform:name.split(' ')[0],brand:name.endsWith('GLOW')?'GLOW':'SEEN'}))};
const post=(id,value,extra={})=>({...blankPost(),id,title:'Recorded source '+id,platform:'Facebook',account:'Facebook GLOW',brand:'GLOW',type:'Reel',date:'2026-10-16',status:'published',reportedMetrics:['likes','comments','shares'],likes:value,comments:0,shares:0,...extra});
const fb=post('facebook-leader',1168),ig=post('instagram-leader',23,{platform:'Instagram',account:'Instagram SEEN',brand:'SEEN',date:'2026-01-14'});
const posts=[fb,...Array.from({length:315},(_,i)=>post('fb-other-'+i,i===0?171:20,{account:'Facebook SEEN',brand:'SEEN',type:'Picture',date:'2025-09-15'})),ig,...[9,9,9,8,8].map((v,i)=>post('ig-peer-'+i,v,{platform:'Instagram',account:'Instagram SEEN',brand:'SEEN',date:'2026-01-15'})),...Array.from({length:20},(_,i)=>post('ig-other-'+i,i<15?6:5,{platform:'Instagram',account:'Instagram GLOW',brand:'GLOW',type:'Picture',date:'2026-02-15'}))];
const data={config,posts,followers:[],interactions:[]},filters={start:'2025-09-01',end:'2026-10-31'},snapshot=JSON.stringify(data),ranked=topHits(posts),analysis=executiveIntelligence(data,filters);
const lead=(a,id)=>a.findings.find(f=>f.leadingPost&&f.cohort===id);
assert.equal(ranked.sections[0].hits[0].id,fb.id);assert.equal(ranked.sections[1].hits[0].id,ig.id);
assert(Math.abs(1168/ranked.sections[0].baseline-48.443102769392304)<1e-10);assert(Math.abs(23/ranked.sections[1].baseline-3.303867403314917)<1e-10,'Old unmatched dashboard examples reproduced');
const f=lead(analysis,fb.id),i=lead(analysis,ig.id);assert(f&&i);
assert.equal(f.current,1168);assert.equal(f.benchmark,null);assert.equal(f.peers,0);assert.equal(f.leadingPost.ratio,null);assert.equal(f.leadingPost.comparisonEligible,false);assert.equal(f.metric,'Highest recorded post interactions');assert.equal(f.leadingPost.rank,1);assert.equal(f.leadingPost.measured,316);assert(f.observation.includes('Not enough similar posts for a fair comparison'));
assert.equal(i.current,23);assert.equal(i.peers,5);assert.equal(i.benchmark,8.6);assert.equal(i.leadingPost.ratio,23/8.6);assert.equal(i.leadingPost.comparisonEligible,true);assert(!i.leadingPost.peerIds.includes(ig.id));assert.equal(new Set(i.leadingPost.peerIds).size,5);
for(const [finding,target] of [[f,fb],[i,ig]]){
 const individual=assessPost(posts,target).benchmarks[0];assert.equal(finding.peers,individual.sample);assert.equal(finding.benchmark,individual.average);assert.equal(finding.leadingPost.ratio,individual.ratio);
 const pack=executiveEvidence(finding),fact=JSON.parse(pack.facts[0].text);assert.equal(fact.comparisonEligible,finding.leadingPost.comparisonEligible);assert.equal(fact.matchedRatio,individual.ratio);assert.equal(fact.ranking.position,1);assert(!JSON.stringify(pack).includes(target.id),'Private IDs are not sent in AI facts');
 const card=renderToStaticMarkup(React.createElement(KeyFindingCard,{finding,analysis,mode:'custom'}));assert(!card.includes('48.4x'));assert(!card.includes('3.3x'));assert(card.includes('eligible peers'));assert(card.includes('Source post'));
}
assert(!analysis.findings.some(f=>f.metric==='Leading post relative interactions'&&f.platform==='Facebook'));
// A stored old platform-average finding must not survive as AI/display proof.
const legacy={...f,leadingPost:undefined,metric:'Leading post relative interactions',baselineType:'Selected platform average',benchmark:24.110759493670887,peers:316,observation:'48.4x the platform average'};
assert(!keyFindingPresentation(legacy).result.includes('48.4'));assert.equal(keyFindingPresentation(legacy).action,null);
const legacyFact=JSON.parse(executiveEvidence(legacy).facts[0].text);assert.equal(legacyFact.benchmark,null);assert.equal(legacyFact.comparisonEligible,false);assert.equal(legacyFact.matchedRatio,null);assert.equal(legacyFact.comparisonSampleSize,0);
for(const count of [0,1,2,3,4]){
 const rows=[fb,...Array.from({length:count},(_,n)=>post('peer-'+n,10))],set={...data,posts:rows},finding=lead(executiveIntelligence(set,filters),fb.id),individual=assessPost(rows,fb).benchmarks[0];
 assert.equal(individual.sample,count);assert.equal(finding.peers,count);assert(!finding.leadingPost.peerIds.includes(fb.id));assert.equal(finding.leadingPost.ratio,count>=3?116.8:null);assert.equal(finding.benchmark,count>=3?10:null);assert.equal(finding.leadingPost.ratio,individual.ratio);
}
// All matching dimensions retain their existing eligibility rules.
const aged=post('aged-leader',1168,{metric_observed_at:{likes:'2026-10-23T00:00:00Z',comments:'2026-10-23T00:00:00Z',shares:'2026-10-23T00:00:00Z'}});
const eligible=Array.from({length:3},(_,n)=>({...aged,id:'aged-peer-'+n,likes:10}));
for(const changed of [{platform:'Instagram'},{account:'Facebook SEEN',brand:'SEEN'},{type:'Picture'},{date:'2026-09-16'},{reportedMetrics:['likes']},{metric_observed_at:{likes:'2026-10-30T00:00:00Z',comments:'2026-10-30T00:00:00Z',shares:'2026-10-30T00:00:00Z'}},{reportedMetrics:[]}]){
 const rows=[aged,...eligible.map(p=>({...p,...changed}))],finding=lead(executiveIntelligence({...data,posts:rows},filters),aged.id);assert.equal(finding.peers,0);assert.equal(finding.leadingPost.ratio,null);assert.equal(assessPost(rows,aged).benchmarks[0].sample,0);
}
const fullMonth=[fb,...Array.from({length:3},(_,n)=>post('later-month-peer-'+n,10,{date:'2026-10-20'}))],partial=lead(executiveIntelligence({...data,posts:fullMonth},{start:'2026-10-16',end:'2026-10-16'}),fb.id);assert.equal(partial.peers,3);assert.equal(partial.leadingPost.ratio,assessPost(fullMonth,fb).benchmarks[0].ratio);assert(partial.limitations.some(l=>l.includes('full recorded publication month')));
const zeroRows=[fb,...Array.from({length:3},(_,n)=>post('zero-peer-'+n,0))],zero=lead(executiveIntelligence({...data,posts:zeroRows},filters),fb.id);assert.equal(zero.peers,3);assert.equal(zero.benchmark,0);assert.equal(zero.leadingPost.ratio,null);assert(zero.observation.includes('average is zero'));assert.equal(JSON.parse(executiveEvidence(zero).facts[0].text).benchmark,0);
const tieRows=[fb,{...fb,id:'z-tied'}],tie=lead(executiveIntelligence({...data,posts:tieRows},filters),fb.id);assert.equal(tie.leadingPost.ties,2);assert(tie.observation.includes('tied for highest'));
assert.equal(JSON.stringify(data),snapshot,'Metrics, source identities and historical records remain unchanged');
console.log('PASS: exact 1168/48.4x and 23/3.3x reproduction, preserved rank/totals, shared individual/dashboard peers, Instagram 23/8.6, 0/1/2/3/4-peer cases, all matching keys, full-month scope, zero baseline, ties, legacy AI/display rejection and immutable source records. Fixtures; no model calls.');
