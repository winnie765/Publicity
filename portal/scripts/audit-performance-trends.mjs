import fs from 'node:fs';
import nextEnv from '@next/env';
import {testCompiler} from './test-support/compiler.mjs';
nextEnv.loadEnvConfig(process.cwd(),false,{info(){},error(){}});
const load=testCompiler('.sites-runtime/performance-trends-audit');
const {loadData}=await load('lib/data-service.ts'),{dashboardPosts}=await load('app/dashboard-intelligence.ts'),{metricReading,interactionReading}=await load('lib/post-measurements.ts');
try{
 let rows;
 if(process.env.DATABASE_PROVIDER==='supabase'){const {getSupabaseStorage}=await load('lib/storage-supabase.ts');rows=await getSupabaseStorage(process.env).readRecords(['config','posts']);}
 else if(process.env.DATABASE_URL){const {getPrismaClient}=await load('lib/prisma-client.ts'),client=getPrismaClient();try{rows=(await client.record.findMany({where:{kind:{in:['config','posts']}}})).map(r=>({...r,payload:{...r.payload,...(r.recordDate?{date:r.recordDate.toISOString().slice(0,10)}:{})},updatedAt:r.updatedAt.toISOString()}));}finally{await client.$disconnect();}}
 else throw Error('Unavailable');

 const store={readRecords:async()=>rows,readAudit:async()=>[],apply:async()=>{throw Error('Read-only audit: writes prohibited.');}},data=await loadData(store);
 const {monthlyPerformance}=await load('lib/performance-trends.ts'),{summarisePosts}=await load('lib/analytical-dashboards.ts');
 const posts=dashboardPosts(data,{}),start='2026-10-01',end='2026-12-31',now=new Date(process.env.AUDIT_AS_OF||Date.now()),monthly=monthlyPerformance(posts,start,end,now);
 const source=posts.filter(p=>p.date>=start&&p.date<=end).map(p=>({id:p.id,date:p.date,brand:p.brand,platform:p.platform,account:p.account,type:p.type,reading:interactionReading(p),reportedMetrics:p.reportedMetrics,likes:metricReading(p,'likes'),comments:metricReading(p,'comments'),shares:metricReading(p,'shares'),saves:metricReading(p,'saves')}));
 const october=posts.filter(p=>p.platform==='Facebook'&&p.brand==='GLOW'&&p.date>='2026-10-01'&&p.date<='2026-10-31'),octoberLegacy=summarisePosts(october),file=process.env.AUDIT_OUTPUT||'.sites-runtime/performance-trends-audit.json';
 fs.writeFileSync(file,JSON.stringify({asOf:now.toISOString(),start,end,octoberLegacy,monthly,source},null,2));
 console.log(JSON.stringify({readOnly:true,file,octoberLegacy,october:monthly.find(r=>r.platform==='Facebook'&&r.brand==='GLOW'&&r.month==='2026-10'),december:monthly.filter(r=>r.month==='2026-12').map(r=>Object.fromEntries(Object.entries(r).filter(([key])=>key!=='sourceIds')))}));
}catch{console.error('Read-only monthly trend audit unavailable. No records changed.');process.exitCode=1;}
