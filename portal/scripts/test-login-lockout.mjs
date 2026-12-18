import assert from 'node:assert/strict';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/login-lockout-tests');
const {loginAttempt,clearLoginFailures,loginFailureLimit,loginLockoutMs}=await load('lib/workspace-auth-state.ts');
assert.equal(loginFailureLimit,5);
assert.equal(loginLockoutMs,15*60*1000);

// In-memory server-side store with insert-only slot semantics, like production storage.
const records=new Map();
const store={
 readRecords:async kinds=>[...records.values()].filter(r=>!kinds||kinds.includes(r.kind)),
 readRecordsByIds:async ids=>ids.map(id=>records.get(id)).filter(Boolean),
 apply:async changes=>{
  for(const change of changes)if(change.type==='insert'&&records.has(change.record.id))throw Error('duplicate insert');
  for(const change of changes){
   if(change.type==='insert')records.set(change.record.id,change.record);
   if(change.type==='purge')records.delete(change.id);
  }
 }
};
const t0=Date.parse('2026-12-18T01:45:00Z');
const alice='alice@tzuchi.example',bob='bob@tzuchi.example';

// Five failed attempts for one account are allowed to be checked; the next is locked out.
for(let i=0;i<5;i++)assert.deepEqual(await loginAttempt(alice,t0+i*1000,store),{allowed:true},'failure '+(i+1));
const locked=await loginAttempt(alice,t0+5000,store);
assert.equal(locked.allowed,false);
assert(locked.retryAfterSeconds>14*60&&locked.retryAfterSeconds<=15*60,'wait is about 15 minutes: '+locked.retryAfterSeconds);

// A different account on the same laptop/client is unaffected.
assert.deepEqual(await loginAttempt(bob,t0+5000,store),{allowed:true});
await clearLoginFailures(bob,t0+5000,store);

// Email matching is case-insensitive, so changing case does not bypass the lockout.
assert.equal((await loginAttempt('ALICE@tzuchi.example',t0+6000,store)).allowed,false);

// Still locked just before the window passes; unlocked after it.
assert.equal((await loginAttempt(alice,t0+loginLockoutMs-1000,store)).allowed,false);
assert.deepEqual(await loginAttempt(alice,t0+loginLockoutMs+1000,store),{allowed:true});

// Success (clear) resets the counter: four failures, clear, then five more are checked.
records.clear();
for(let i=0;i<4;i++)assert.equal((await loginAttempt(alice,t0+i*1000,store)).allowed,true);
await clearLoginFailures(alice,t0+4000,store);
for(let i=0;i<5;i++)assert.equal((await loginAttempt(alice,t0+5000+i*1000,store)).allowed,true,'after clear '+(i+1));
assert.equal((await loginAttempt(alice,t0+10000,store)).allowed,false);

// Admin reset / password change uses the same clear and unlocks immediately.
await clearLoginFailures(alice,t0+10000,store);
assert.deepEqual(await loginAttempt(alice,t0+10000,store),{allowed:true});

// Concurrent guesses for one account cannot exceed the limit.
records.clear();
const burst=await Promise.all(Array.from({length:12},()=>loginAttempt(alice,t0,store)));
assert.equal(burst.filter(r=>r.allowed).length,5);
assert.equal([...records.values()].filter(r=>r.kind==='workspace_login_attempt').length,5);

console.log('login lockout tests passed: 5 failures lock one account for 15 minutes, other accounts unaffected, success/reset clears, expiry unlocks');
