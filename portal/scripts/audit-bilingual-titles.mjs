import fs from 'node:fs';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/bilingual-readonly-audit');
const {supabaseRPC}=await load('lib/supabase-client.ts');
const {postTitleKeys}=await load('lib/post-duplicate-policy.ts');
const env={...process.env,SUPABASE_URL:process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY:process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY};
try{
 const rpc=supabaseRPC(env,async(url,init)=>{if(new URL(url).pathname!=='/rest/v1/rpc/portal_read_records_scoped')throw Error('Only the read-only scoped-record operation is allowed.');return fetch(url,init);});
 const records=[];let after='';
 for(let page=0;page<100;page++){const rows=await rpc('portal_read_records_scoped',{record_kinds:['posts'],after_id:after,page_size:500});records.push(...rows);if(rows.length<500)break;after=rows.at(-1).id;}
 const posts=records.filter(row=>['Facebook','Instagram'].includes(row.payload.platform)),groups=new Map();
 for(const row of posts)for(const key of postTitleKeys(row.payload)){const ids=groups.get(key)||new Set();ids.add(row.id);groups.set(key,ids);}
 const conflicts=[...groups.values()].filter(ids=>ids.size>1).map(ids=>[...ids].sort());
 const result={readOnly:true,totalSocialPosts:posts.length,englishTitles:posts.filter(row=>row.payload.title_en?.trim()).length,chineseTitles:posts.filter(row=>row.payload.title_zh?.trim()).length,conflictGroups:conflicts.length,conflictingRecordIds:conflicts};
 fs.writeFileSync('.sites-runtime/bilingual-readonly-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify({...result,conflictingRecordIds:undefined}));
}catch{console.log('Live read-only audit unavailable. No database changes were attempted. Run scripts/audit-bilingual-titles.sql before deployment.');process.exitCode=1;}
