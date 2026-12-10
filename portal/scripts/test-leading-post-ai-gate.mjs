import assert from 'node:assert/strict';
import {testCompiler} from './test-support/compiler.mjs';
let runtimeCalls=0;globalThis.leadingGate={deny:false,focus:{revision:'fixture',finding:{peers:0,leadingPost:{comparisonEligible:false}},evidence:{scope:'social-analyst',facts:[],limitations:[]}},runtime:()=>{runtimeCalls++;return {config:{provider:'none'},cache:{},dailyLimit:1};}};
const load=testCompiler('.sites-runtime/leading-post-ai-gate',{transform:(source,file)=>{
 if(file!=='app/api/social-analyst/route.ts')return source;
 return source.replace("import {workspaceGuard} from '../../../lib/workspace-security';","const workspaceGuard=async()=>globalThis.leadingGate.deny?Response.json({error:'Authentication required.'},{status:401}):null;")
 .replace("import {getStorage} from '../../../lib/storage';",'const getStorage=()=>({});')
 .replace("import {loadData} from '../../../lib/data-service';",'const loadData=async()=>({});')
 .replace("import {resolveExecutiveFocus} from '../../../lib/executive-insight-context';",'const resolveExecutiveFocus=async()=>globalThis.leadingGate.focus;')
 .replace("import {getAIRuntime} from '../../../lib/ai-runtime';",'const getAIRuntime=()=>globalThis.leadingGate.runtime();');
}});
const api=await load('app/api/social-analyst/route.ts'),request=(revision='fixture')=>new Request('https://fixture.invalid/api/social-analyst',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'interpret-executive',id:'fixture',revision,filters:{},mode:'custom'})});
globalThis.leadingGate.deny=true;assert.equal((await api.POST(request())).status,401);assert.equal(runtimeCalls,0);
globalThis.leadingGate.deny=false;assert.equal((await api.POST(request('stale'))).status,409);assert.equal(runtimeCalls,0);
const noPeers=await api.POST(request()),body=await noPeers.json();assert.equal(noPeers.status,200);assert.equal(body.mode,'calculated');assert.equal(body.reason,'no_data');assert.deepEqual(body.insights,[]);assert(body.message.includes('Not enough similar posts for a fair comparison'));assert.equal(runtimeCalls,0,'Do not call Gemini or reuse an AI cache for an unmatched leading post');
globalThis.leadingGate.focus.finding={peers:3,leadingPost:{comparisonEligible:false}};const zero=await(await api.POST(request())).json();assert(zero.message.includes('positive matched-peer baseline'));assert.equal(runtimeCalls,0);
globalThis.leadingGate.focus.finding={peers:5,platform:'Instagram',leadingPost:{comparisonEligible:true}};await api.POST(request());assert.equal(runtimeCalls,1,'Eligible matched findings keep the existing provider path');
delete globalThis.leadingGate;
console.log('PASS: unmatched leading-post AI gate, no model/cache calls, preserved authentication and revision guards, zero-baseline handling and retained eligible-provider path. Mock boundaries; no live AI calls.');
