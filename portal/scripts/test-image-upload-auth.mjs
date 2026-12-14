import assert from 'node:assert/strict';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/image-upload-auth-tests');
const {createImageUploadTicket,readImageUploadTicket}=await load('lib/image-upload-ticket.ts');
const names=['WORKSPACE_AUTH_MODE','WORKSPACE_PASSWORD','WORKSPACE_SESSION_SECRET','SUPABASE_SECRET_KEY','SUPABASE_SERVICE_ROLE_KEY'];
const saved=Object.fromEntries(names.map(name=>[name,process.env[name]]));
const ticket={key:'general/fixture.png',name:'fixture.png',size:100,mimeType:'image/png',folder:'general',expiresAt:Date.now()+60000};
try{
 for(const name of names)delete process.env[name];
 for(const mode of ['legacy','accounts','supabase']){
  process.env.WORKSPACE_AUTH_MODE=mode;
  delete process.env.WORKSPACE_PASSWORD;delete process.env.WORKSPACE_SESSION_SECRET;delete process.env.SUPABASE_SECRET_KEY;delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(mode==='legacy')process.env.WORKSPACE_PASSWORD=crypto.randomUUID();
  else process.env.WORKSPACE_SESSION_SECRET=crypto.randomUUID();
  const signed=await createImageUploadTicket(ticket);
  assert.deepEqual(await readImageUploadTicket(signed),ticket);
  assert(!signed.includes(process.env.WORKSPACE_SESSION_SECRET||process.env.WORKSPACE_PASSWORD));
  const altered=Buffer.from(JSON.stringify({...ticket,key:'general/other.png'})).toString('base64url')+'.'+signed.split('.')[1];
  await assert.rejects(()=>readImageUploadTicket(altered),/invalid/);
  await assert.rejects(()=>readImageUploadTicket(signed.slice(0,-1)+'z'),/invalid/);
  await assert.rejects(async()=>readImageUploadTicket(await createImageUploadTicket({...ticket,expiresAt:Date.now()-1000})),/expired/);
  if(mode!=='legacy')assert.equal(process.env.WORKSPACE_PASSWORD,undefined,'Email login uploads must not require a legacy password');
  if(mode==='supabase'){
   delete process.env.WORKSPACE_SESSION_SECRET;
   for(const key of ['SUPABASE_SECRET_KEY','SUPABASE_SERVICE_ROLE_KEY']){
    process.env[key]=crypto.randomUUID();
    assert.deepEqual(await readImageUploadTicket(await createImageUploadTicket(ticket)),ticket);
    delete process.env[key];
   }
  }
 }
 process.env.WORKSPACE_PASSWORD=crypto.randomUUID();
 delete process.env.WORKSPACE_SESSION_SECRET;
 for(const mode of ['accounts','supabase']){
  process.env.WORKSPACE_AUTH_MODE=mode;
  await assert.rejects(()=>createImageUploadTicket(ticket),/temporarily unavailable/,'Email account modes must never fall back to the shared password');
 }
 process.env.WORKSPACE_AUTH_MODE='accounts';
 process.env.WORKSPACE_SESSION_SECRET=crypto.randomUUID();const signed=await createImageUploadTicket(ticket);
 process.env.WORKSPACE_SESSION_SECRET=crypto.randomUUID();await assert.rejects(()=>readImageUploadTicket(signed),/invalid/);
 console.log('PASS upload signing in legacy, work-email and Supabase modes; no legacy password required after migration; key rotation, tampering, expiry and missing server configuration fail safely.');
}finally{for(const name of names){if(saved[name]===undefined)delete process.env[name];else process.env[name]=saved[name];}}
