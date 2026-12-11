import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import nextEnv from '@next/env';
import {testCompiler} from './test-support/compiler.mjs';
nextEnv.loadEnvConfig(process.cwd(),false,{info(){},error(){}});
const load=testCompiler('.sites-runtime/comparison-period-audit');
const {loadData}=await load('lib/data-service.ts'),{dashboardPosts,dashboardView}=await load('app/dashboard-intelligence.ts');
try{
 let rows;
 if(process.env.DATABASE_PROVIDER==='supabase'){const {getSupabaseStorage}=await load('lib/storage-supabase.ts');rows=await getSupabaseStorage(process.env).readRecords(['config','posts']);}
 else if(process.env.DATABASE_URL){const {getPrismaClient}=await load('lib/prisma-client.ts'),client=getPrismaClient();try{rows=(await client.record.findMany({where:{kind:{in:['config','posts']}}})).map(r=>({...r,payload:{...r.payload,...(r.recordDate?{date:r.recordDate.toISOString().slice(0,10)}:{})},updatedAt:r.updatedAt.toISOString()}));}finally{await client.$disconnect();}}
 else throw Error('Unavailable');

 const store={readRecords:async()=>rows,readAudit:async()=>[],apply:async()=>{throw Error('Read-only audit: writes prohibited.');}},data=await loadData(store),{executiveIntelligence}=await load('lib/executive-intelligence.ts'),{brandComparison}=await load('lib/brand-comparison.ts');
 const snapshot=JSON.stringify(data.posts),results=[];
 for(const [start,end,mode] of [['2026-11-01','2026-11-30','mom'],['2026-11-01','2026-11-30','qoq'],['2026-11-01','2026-11-30','yoy'],['2026-07-01','2026-09-30','custom'],['2026-07-01','2026-09-30','qoq'],['2026-10-01','2026-11-30','qoq']]){
 const filters={start,end},selected=dashboardPosts(data,filters),view=dashboardView(data,selected,filters,mode),analysis=executiveIntelligence(data,filters,mode),brands=brandComparison(view.selected,view.prior,start,end,mode);
 assert.equal(view.previous.start,analysis.period.previousStart);assert.equal(view.previous.end,analysis.period.previousEnd);assert.equal(view.previous.eligible,analysis.period.eligible);assert(analysis.findings.every(f=>f.period.previousStart===view.previous.start&&f.period.previousEnd===view.previous.end));if(!view.previous.eligible)assert.equal(view.changes.posts.delta,null);
 results.push({start,end,mode,previous:view.previous,current:view.stats.posts,measured:view.stats.measured,interactions:view.stats.engagement,comparisonPosts:view.prior.length,currentIds:selected.map(p=>p.id).sort(),comparisonIds:view.prior.map(p=>p.id).sort(),brandComparisonPeriodsAligned:brands.brands.every(b=>!view.previous.eligible?b.changes.posts.delta===null:true),periodFindings:analysis.findings.filter(f=>f.kind==='change').length});}
 assert.equal(JSON.stringify(data.posts),snapshot);const digest=createHash('sha256').update(snapshot).digest('hex'),file=process.env.AUDIT_OUTPUT||'.sites-runtime/comparison-period-audit.json';fs.writeFileSync(file,JSON.stringify({readOnly:true,sourceHash:digest,results},null,2));console.log(JSON.stringify({file,readOnly:true,results:results.map(r=>Object.fromEntries(Object.entries(r).filter(([key])=>!key.endsWith('Ids'))))}));
}catch{console.error('Read-only comparison-period audit unavailable or did not reconcile. No records changed.');process.exitCode=1;}
