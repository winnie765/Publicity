import assert from 'node:assert/strict';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/password-policy-tests');
const {validateAccountPassword,validatePasswordConfirmation,passwordExpired,PASSWORD_MAX_AGE_MS}=await load('lib/workspace-passwords.ts');
const {accountRequestAllowed}=await load('lib/workspace-permissions.ts');

// Policy: at least 12 characters, letters + numbers + special characters.
validateAccountPassword('Abcdef12345!');
validatePasswordConfirmation('Abcdef12345!','Abcdef12345!');
for(const bad of ['Ab1!short','abcdefghijkl','123456789012','Abcdefghijk!','Abcdefgh1234','!!!!!!!!!!!!','passwordpassword']){
 assert.throws(()=>validateAccountPassword(bad),/at least 12 characters with letters, numbers and special characters|not a common password/,bad);
}
assert.throws(()=>validatePasswordConfirmation('Abcdef12345!','Abcdef12345?'),/do not match/);

// Monthly expiry: 30 days; missing timestamp (existing accounts) = expired.
const now=Date.parse('2026-12-18T00:00:00Z');
assert.equal(passwordExpired(new Date(now).toISOString(),now),false);
assert.equal(passwordExpired(new Date(now-PASSWORD_MAX_AGE_MS+1000).toISOString(),now),false);
assert.equal(passwordExpired(new Date(now-PASSWORD_MAX_AGE_MS).toISOString(),now),true);
assert.equal(passwordExpired(undefined,now),true);
assert.equal(passwordExpired('not-a-date',now),true);

// Forced change: expired account may only reach account/password/session paths.
const base={id:'workspace-user-00000000-0000-4000-8000-000000000000',email:'admin@tzuchi.example',role:'administrator',active:true,permissions:[],revision:'r',createdAt:new Date(now).toISOString()};
const expired={...base,passwordChangedAt:new Date(Date.now()-PASSWORD_MAX_AGE_MS-1000).toISOString()};
assert.equal(await accountRequestAllowed(new Request('http://localhost/workspace'),expired),false);
assert.equal(await accountRequestAllowed(new Request('http://localhost/workspace/account'),expired),true);
assert.equal(await accountRequestAllowed(new Request('http://localhost/api/account/password',{method:'POST'}),expired),true);
const fresh={...base,passwordChangedAt:new Date().toISOString()};
assert.equal(await accountRequestAllowed(new Request('http://localhost/workspace'),fresh),true);
console.log('password policy tests passed');
