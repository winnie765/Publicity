import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/matched-evidence-tests');
const {contentPatterns,csvText}=await load('lib/analytical-dashboards.ts');
const {matchedComparisonEvidence,comparisonEvidenceRows,contentPatternKey}=await load('lib/matched-comparison-evidence.ts');
const {blankPost,defaultConfig}=await load('app/model.ts');
const {executiveIntelligence,executiveEvidence}=await load('lib/executive-intelligence.ts');
const {KeyFindingCard}=await load('app/executive-performance-intelligence.tsx');
const {default:Evidence,downloadComparisonEvidence}=await load('app/matched-comparison-evidence.tsx');
const batch=(prefix,n,type,account,date,likes=3,extra={})=>Array.from({length:n},(_,i)=>({...blankPost(),id:prefix+i,title:prefix+i,type,platform:account.split(' ')[0],brand:account.endsWith('SEEN')?'SEEN':'GLOW',account,date,topic:'Unclassified',status:'published',likes,comments:0,shares:0,reportedMetrics:['likes','comments','shares'],...extra}));
const posts=[...batch('seen-target',3,'Picture','Facebook SEEN','2025-09-15'),...batch('seen-peer',9,'Reel','Facebook SEEN','2025-09-15',10),...batch('glow-target',3,'Picture','Facebook GLOW','2026-04-15'),...batch('glow-peer',6,'Reel','Facebook GLOW','2026-04-15',10)];
for(const [i,n] of [2,2,1].entries()){const date='2026-0'+(i+1)+'-15';posts.push(...batch('small-target-'+i+'-',n,'Picture','Facebook GLOW',date),...batch('available-peer-'+i+'-',3,'Reel','Facebook GLOW',date,10));}
for(let i=0;i<5;i++){const date='2026-0'+(i+5)+'-15';posts.push(...batch('small-both-'+i+'-',2,'Picture','Facebook SEEN',date),...batch('small-peer-'+i+'-',1,'Reel','Facebook SEEN',date,10));}
posts.push(...batch('instagram',3,'Picture','Instagram SEEN','2026-11-15'));
const config={...structuredClone(defaultConfig),accounts:['Facebook SEEN','Facebook GLOW','Instagram SEEN'].map(name=>({name,platform:name.split(' ')[0],brand:name.endsWith('SEEN')?'SEEN':'GLOW'}))},data={config,posts,followers:[],interactions:[]},filters={start:'2025-09-01',end:'2026-11-30'},snapshot=JSON.stringify(data);
const analysis=executiveIntelligence(data,filters),finding=analysis.findings.find(f=>f.platform==='Facebook'&&f.cohort==='type:Picture');assert(finding);
const evidence=finding.matchedEvidence.details,targets=evidence.records.filter(r=>r.role==='Target');
assert.equal(finding.current,0.3);assert.equal(finding.n,6);assert.equal(finding.peers,15);
assert.equal(evidence.totalTargets,24);assert.equal(evidence.platformTargets,21);assert.equal(evidence.eligibleTargets,6);assert.equal(evidence.eligiblePeers,15);assert.equal(evidence.excludedTargets,18);
assert.equal(targets.length,24);assert.equal(targets.filter(r=>r.included).length+targets.filter(r=>!r.included).length,24);
assert.equal(new Set(evidence.records.map(r=>r.id)).size,posts.length);assert.equal(evidence.records.length,posts.length,'Each selected source record has exactly one audit row');
assert.deepEqual(Object.fromEntries(evidence.exclusions.map(e=>[e.code,e.count])),{'small-target':5,'small-both':10,'other-platform':3});
assert.equal(evidence.exclusions.reduce((sum,e)=>sum+e.count,0),18,'Exclusive reasons account for all exclusions');
assert.deepEqual(evidence.bases,['likes + comments + shares']);assert.equal(evidence.unknownAge,21);assert.deepEqual(evidence.ages,[]);
assert.equal(evidence.recordedInteractions,18);assert.equal(evidence.expectedInteractions,60);assert.equal(evidence.recordedInteractions/evidence.expectedInteractions,finding.current);assert.equal(evidence.componentTotals.find(c=>c.key==='likes').value,18);assert.equal(evidence.componentTotals.find(c=>c.key==='saves').value,null);
assert.deepEqual(evidence.cohorts.map(c=>[c.account,c.month,c.targets,c.peers]),[['Facebook GLOW','2026-04',3,6],['Facebook SEEN','2025-09',3,9]]);
for(const record of evidence.records){if(record.included){assert(record.targetGroupSize>=3&&record.peerGroupSize>=3);assert.equal(record.platform,'Facebook');}if(record.code==='small-both')assert(record.targetGroupSize<3&&record.peerGroupSize<3);if(record.code==='small-target')assert(record.targetGroupSize<3&&record.peerGroupSize>=3);}
const html=renderToStaticMarkup(React.createElement(KeyFindingCard,{finding,analysis,mode:'custom'}));
for(const text of ['6 suitable Picture posts compared with 15 similar posts','Recorded actions','Likes / reactions + Comments + Shares','Facebook GLOW','Apr 2026','Facebook SEEN','Sept 2025','21 compared posts have no verified measurement date','18 of 24','Instagram posts are assessed separately','Download comparison records (CSV)',filters.start,filters.end])assert(html.includes(text),text);
assert(!html.includes('<table'));assert(!html.includes('<details'));assert(!html.includes('18 posts have missing'));
const rows=comparisonEvidenceRows(evidence,filters.start,filters.end);assert.equal(rows.length,posts.length);assert.equal(new Set(rows.map(r=>r['Record ID'])).size,posts.length);assert(rows.every(r=>r['Source Record'].includes(encodeURIComponent(r['Record ID']))));assert(rows.every(r=>r['Reporting Start']===filters.start&&r['Reporting End']===filters.end));
assert(comparisonEvidenceRows(evidence,filters.start,filters.end,'https://portal.fixture').every(r=>r['Source Record'].startsWith('https://portal.fixture/workspace/posts?view=')));
// Zero values and absent readings remain distinct, including in downloads.
const zeroRows=[...batch('zero',3,'Picture','Facebook GLOW','2026-04-15',0),...batch('known-peer',3,'Reel','Facebook GLOW','2026-04-15',10),...batch('missing',1,'Picture','Facebook GLOW','2026-04-15',999,{reportedMetrics:[]}),...batch('undefined-basis',1,'Picture','Facebook GLOW','2026-04-15',999,{engagementTotal:100})];
const p=contentPatterns(zeroRows,'type').find(r=>r.name==='Picture'),zero=matchedComparisonEvidence(zeroRows,'type','Facebook','Picture',p.targetIds,p.comparisonIds);
assert.equal(p.ratio,0);assert.equal(zero.recordedZeros,3);assert.equal(zero.records.find(r=>r.id==='missing0').value,null);assert.equal(zero.records.find(r=>r.id==='missing0').code,'missing-measurements');assert.equal(zero.records.find(r=>r.id==='undefined-basis0').code,'unknown-components');assert.equal(zero.records.find(r=>r.id==='zero0').value,0);
assert(csvText(comparisonEvidenceRows(zero,'2026-04-01','2026-04-30')).includes('"0"'));assert.equal(comparisonEvidenceRows(zero,'a','b').find(r=>r['Record ID']==='missing0')['Likes / Reactions'],null);
const knownAge=zeroRows.slice(0,6).map(r=>({...r,metric_observed_at:{likes:'2026-04-22T00:00:00Z',comments:'2026-04-22T00:00:00Z',shares:'2026-04-22T00:00:00Z'}})),knownPattern=contentPatterns(knownAge,'type').find(r=>r.name==='Picture'),known=matchedComparisonEvidence(knownAge,'type','Facebook','Picture',knownPattern.targetIds,knownPattern.comparisonIds);
assert.deepEqual(known.ages,[7]);assert.equal(known.unknownAge,0);assert.equal(contentPatternKey(knownAge[0],'type'),JSON.stringify(['Facebook','Facebook GLOW','2026-04','likes + comments + shares',7]));
assert.equal(renderToStaticMarkup(React.createElement(Evidence,{finding:{...finding,matchedEvidence:undefined}})),'','Never invent details for an older finding without source evidence');
const pack=JSON.stringify(executiveEvidence(finding));assert(!pack.includes('seen-target'));assert(!pack.includes('small-both'));assert(!pack.includes('Download'));assert.equal(JSON.parse(JSON.parse(pack).facts[0].text).current,0.3,'Gemini evidence facts and validation inputs remain unchanged');
let blob,clicked=false,filename;const oldDoc=globalThis.document,oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL;
try{URL.createObjectURL=value=>{blob=value;return 'blob:fixture';};URL.revokeObjectURL=()=>{};globalThis.document={createElement:()=>({set download(value){filename=value;},click(){clicked=true;}})};downloadComparisonEvidence(finding);assert(clicked);assert(filename.endsWith('.csv'));assert((await blob.text()).includes('small-target-0-0'));}finally{globalThis.document=oldDoc;URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;}
assert.equal(JSON.stringify(data),snapshot,'Rendering and evidence downloads never change source records');
console.log('PASS: all 24 Picture records accounted for once (6 used, 18 excluded: 10/5/3), 15 distinct peers, exact accounts/months/components, unknown/known age, minimum-size reasons, null versus zero, source CSV/download, compact visible evidence and unchanged calculation/AI facts. Fixtures only.');
