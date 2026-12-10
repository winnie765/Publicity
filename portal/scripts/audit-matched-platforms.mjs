import fs from 'node:fs';
import nextEnv from '@next/env';
import {testCompiler} from './test-support/compiler.mjs';
nextEnv.loadEnvConfig(process.cwd(),false,{info(){},error(){}});
const load=testCompiler('.sites-runtime/matched-platform-audit');
const {loadData}=await load('lib/data-service.ts');
const {dashboardPosts}=await load('app/dashboard-intelligence.ts');
const {contentPatterns}=await load('lib/analytical-dashboards.ts');
const {matchedComparisonEvidence}=await load('lib/matched-comparison-evidence.ts');
const {interactionDefinition,recordedMeasurementAge}=await load('lib/comparison-policy.ts');
const {interactionReading}=await load('lib/post-measurements.ts');
const {topHits}=await load('app/top-hits.ts');
const {assessPost}=await load('lib/post-content-intelligence.ts');
const {publicationAnalyticsPosts}=await load('lib/post-identity.ts');
const {matchedPeers}=await load('lib/comparison-policy.ts');
const {executiveIntelligence}=await load('lib/executive-intelligence.ts');
try{
 let rows;
 if(process.env.DATABASE_PROVIDER==='supabase'){
  const {getSupabaseStorage}=await load('lib/storage-supabase.ts');
  rows=await getSupabaseStorage(process.env).readRecords(['config','posts']);
 }else if(process.env.DATABASE_URL){
  const {getPrismaClient}=await load('lib/prisma-client.ts'),client=getPrismaClient();
  try{rows=(await client.record.findMany({where:{kind:{in:['config','posts']}}})).map(r=>({...r,payload:{...r.payload,...(r.recordDate?{date:r.recordDate.toISOString().slice(0,10)}:{})},updatedAt:r.updatedAt.toISOString()}));}finally{await client.$disconnect();}
 }else throw Error('Unavailable');
 const store={readRecords:async()=>rows,readAudit:async()=>[],apply:async()=>{throw Error('Read-only audit: writes prohibited.');}};
 const data=await loadData(store),filters={...process.env.AUDIT_START?{start:process.env.AUDIT_START}:{},...process.env.AUDIT_END?{end:process.env.AUDIT_END}:{}};
 const posts=dashboardPosts(data,filters);
 const trace=['Photo Album','Picture'].map(name=>{
  const strata=new Map();
  for(const p of posts){if(!interactionDefinition(p).comparable||!p.type||p.type==='Unclassified')continue;
   const key=JSON.stringify([p.platform,p.account,p.date.slice(0,7),interactionReading(p).basis,recordedMeasurementAge(p)]);
   strata.set(key,[...(strata.get(key)||[]),p]);
  }
  const describe=p=>({id:p.id,platform:p.platform,account:p.account,brand:p.brand,type:p.type,date:p.date,value:interactionReading(p).value,basis:interactionReading(p).basis,measurementAge:recordedMeasurementAge(p)});
  return {name,groups:[...strata.entries()].flatMap(([key,group])=>{const target=group.filter(p=>p.type===name),peers=group.filter(p=>p.type!==name);return target.length>=3&&peers.length>=3?[{key,target:target.map(describe),peers:peers.map(describe)}]:[];})};
 });
 const patterns=contentPatterns(posts,'type').filter(p=>['Photo Album','Picture'].includes(p.name));
 const evidence=patterns.filter(p=>p.ratio!==null).map(p=>matchedComparisonEvidence(posts,'type',p.platform,p.name,p.targetIds,p.comparisonIds));
 const executive=executiveIntelligence(data,filters);
 const leaders=topHits(posts).sections.filter(s=>s.hits.length).map(s=>{const post=s.hits[0],assessment=assessPost(publicationAnalyticsPosts(data.posts),post).benchmarks[0],finding=executive.findings.find(f=>f.leadingPost&&f.cohort===post.id);return {platform:s.platform,id:post.id,account:post.account,format:post.type,date:post.date,value:interactionReading(post).value,measured:s.measured,platformAverage:s.baseline,platformMultiple:s.baseline>0?interactionReading(post).value/s.baseline:null,peerIds:matchedPeers(publicationAnalyticsPosts(data.posts),post).map(p=>p.id),individual:assessment,executive:finding?{metric:finding.metric,current:finding.current,benchmark:finding.benchmark,peers:finding.peers,leadingPost:finding.leadingPost,observation:finding.observation}:null};});
 const file=process.env.AUDIT_OUTPUT||'.sites-runtime/matched-platform-audit.json';
 fs.writeFileSync(file,JSON.stringify({filters,postCount:posts.length,patterns,trace,evidence,leaders},null,2));
 console.log(JSON.stringify({leaders}));
 console.log(JSON.stringify({evidence:evidence.map(e=>({name:e.name,platform:e.platform,totalTargets:e.totalTargets,platformTargets:e.platformTargets,eligibleTargets:e.eligibleTargets,eligiblePeers:e.eligiblePeers,excludedTargets:e.excludedTargets,exclusions:e.exclusions,cohorts:e.cohorts,unknownAge:e.unknownAge,bases:e.bases}))}));
 console.log(JSON.stringify({readOnly:true,file,postCount:posts.length,patterns:patterns.map(p=>Object.fromEntries(Object.entries(p).filter(([key])=>!['targetIds','comparisonIds'].includes(key)))),cohorts:trace.map(t=>({name:t.name,platforms:[...new Set(t.groups.flatMap(g=>g.target.map(p=>p.platform)))],target:t.groups.reduce((n,g)=>n+g.target.length,0),peers:new Set(t.groups.flatMap(g=>g.peers.map(p=>p.id))).size}))}));
}catch{console.error('Read-only database audit unavailable. No records changed; live source cohorts remain unverified.');process.exitCode=1;}
