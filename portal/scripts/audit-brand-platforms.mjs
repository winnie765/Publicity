import fs from 'node:fs';
import nextEnv from '@next/env';
import {testCompiler} from './test-support/compiler.mjs';
nextEnv.loadEnvConfig(process.cwd(),false,{info(){},error(){}});
const load=testCompiler('.sites-runtime/brand-platform-audit');
const {loadData}=await load('lib/data-service.ts'),{dashboardPosts,dashboardView}=await load('app/dashboard-intelligence.ts'),{brandComparison}=await load('lib/brand-comparison.ts'),{analyticalScope,summarisePosts}=await load('lib/analytical-dashboards.ts'),{interactionReading}=await load('lib/post-measurements.ts');
try{
 let rows;
 if(process.env.DATABASE_PROVIDER==='supabase'){const {getSupabaseStorage}=await load('lib/storage-supabase.ts');rows=await getSupabaseStorage(process.env).readRecords(['config','posts']);}
 else if(process.env.DATABASE_URL){const {getPrismaClient}=await load('lib/prisma-client.ts'),client=getPrismaClient();try{rows=(await client.record.findMany({where:{kind:{in:['config','posts']}}})).map(r=>({...r,payload:{...r.payload,...(r.recordDate?{date:r.recordDate.toISOString().slice(0,10)}:{})},updatedAt:r.updatedAt.toISOString()}));}finally{await client.$disconnect();}}
 else throw Error('Unavailable');
 const store={readRecords:async()=>rows,readAudit:async()=>[],apply:async()=>{throw Error('Read-only audit: writes prohibited.');}},data=await loadData(store);
 const filters={...process.env.AUDIT_START?{start:process.env.AUDIT_START}:{},...process.env.AUDIT_END?{end:process.env.AUDIT_END}:{},...process.env.AUDIT_BRAND?{brand:process.env.AUDIT_BRAND}:{},...process.env.AUDIT_PLATFORM?{platform:process.env.AUDIT_PLATFORM}:{}};
 const selected=dashboardPosts(data,filters),view=dashboardView(data,selected,filters),scope={platform:'',account:'',brand:'',...filters,start:view.start,end:view.end},analytics=analyticalScope(data,scope),result=brandComparison(view.selected,view.prior,view.start,view.end);
 const groups=['Facebook','Instagram'].flatMap(platform=>[...new Set(view.selected.filter(p=>p.platform===platform).map(p=>p.brand))].sort().map(brand=>{const source=view.selected.filter(p=>p.platform===platform&&p.brand===brand);return {platform,brand,...summarisePosts(source),ids:source.map(p=>p.id),bases:[...new Set(source.map(p=>interactionReading(p).basis))]};}));
 const trace=view.selected.map(p=>({id:p.id,platform:p.platform,account:p.account,brand:p.brand,date:p.date,type:p.type,value:interactionReading(p).value,basis:interactionReading(p).basis}));
 const file=process.env.AUDIT_OUTPUT||'.sites-runtime/brand-platform-audit.json';
 fs.writeFileSync(file,JSON.stringify({filters:scope,groups,pooled:result.brands,displayPlatforms:result.platforms.map(p=>({platform:p.platform,groups:p.groups,formatComparisons:p.formatComparisons,conclusion:p.conclusion})),comparisons:result.platforms.map(p=>({platform:p.platform,comparisons:p.comparisons})),trace,executiveIds:view.selected.map(p=>p.id).sort(),analyticsIds:analytics.selected.map(p=>p.id).sort()},null,2));
 console.log(JSON.stringify({readOnly:true,file,selected:selected.length,pooled:result.brands.map(b=>({brand:b.name,posts:b.current.posts,measured:b.current.measured,total:b.current.total,average:b.current.average})),platforms:groups.map(({ids,...g})=>({...g,ids:ids.length})),reels:result.platforms.flatMap(p=>p.comparisons.filter(c=>c.format==='Reel').map(c=>({platform:p.platform,basis:c.basis,glow:c.glow.average,glowMeasured:c.glow.measured,seen:c.seen.average,seenMeasured:c.seen.measured})))}));
}catch{console.error('Read-only brand audit unavailable. No records changed; live figures remain unverified.');process.exitCode=1;}
