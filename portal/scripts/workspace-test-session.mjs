import {testCompiler} from './test-support/compiler.mjs';
process.env.REPORT_AUTOMATION_SECRET??=crypto.randomUUID()+crypto.randomUUID();
process.env.WORKSPACE_PASSWORD??=crypto.randomUUID()+crypto.randomUUID();
globalThis.workspaceFixtureSessions=new Map();
const load=testCompiler('.sites-runtime/workspace-session-fixture',{transform:(source,file)=>file==='lib/workspace-auth-state.ts'?"export const savedSession=async()=>null;export const saveSession=async(token,expiry)=>globalThis.workspaceFixtureSessions.set(token,expiry);export const sessionExists=async(token,now)=>globalThis.workspaceFixtureSessions.get(token)>now;export const passwordAttempt=async()=>true;export const loginAttempt=async()=>({allowed:true});export const clearLoginFailures=async()=>{};export const revokeSession=async token=>globalThis.workspaceFixtureSessions.delete(token);":source});
const {createSession,sessionCookie}=await load('lib/workspace-security.ts'),token=await createSession();
export class AuthenticatedRequest extends Request{constructor(input,init={}){const url=new URL(typeof input==='string'?input:input.url),headers=new Headers(init.headers||{});if(!headers.has('cookie'))headers.set('cookie',sessionCookie+'='+token);if(!headers.has('origin'))headers.set('origin',url.origin);super(input,{...init,headers});}}
