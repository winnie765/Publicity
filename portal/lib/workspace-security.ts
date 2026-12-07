import {supabaseAuthConfigured} from './supabase-auth/environment';
import {workspacePassword,automationSecret,workspaceAuthMode,workspaceAuthKey,workspaceSessionSecret} from './workspace-env';
import {accountById} from './workspace-accounts';
import type {WorkspaceAccount} from './workspace-account-types';
import {accountRequestAllowed} from './workspace-permissions';
import {getStorage} from './storage';
import {saveSession,sessionExists,savedSession} from './workspace-auth-state';
const encoder=new TextEncoder();
export const sessionCookie='tzuchi_workspace';
const lifetime=8*60*60;
const hex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
export const passwordConfigured=()=>workspaceAuthMode()==='legacy'&&workspacePassword().length>=8;
export const workspaceConfigured=()=>workspaceAuthMode()==='supabase'?supabaseAuthConfigured():workspaceAuthMode()==='accounts'?workspaceSessionSecret().length>=32:passwordConfigured();
export const automationConfigured=()=>automationSecret().length>=32;
export async function automationAuthorized(request:Request){if(new URL(request.url).pathname!=='/api/report-automation'||!automationConfigured())return false;const supplied=request.headers.get('authorization')?.replace(/^Bearer /,'')||'',a=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(supplied))),b=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(automationSecret())));let difference=0;for(let i=0;i<a.length;i++)difference|=a[i]^b[i];return difference===0;}
async function key(){return crypto.subtle.importKey('raw',encoder.encode(workspaceAuthKey()),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
export async function passwordMatches(value:string){if(!passwordConfigured())return false;const a=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))),b=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(workspacePassword())));let difference=0;for(let i=0;i<a.length;i++)difference|=a[i]^b[i];return difference===0;}
export async function createSession(now=Date.now()){if(!passwordConfigured())throw Error('Workspace access is not configured.');const expiry=Math.floor(now/1000)+lifetime,payload='password1.'+expiry+'.'+crypto.randomUUID(),token=payload+'.'+hex(await crypto.subtle.sign('HMAC',await key(),encoder.encode(payload)));await saveSession(token,expiry*1000);return token;}
export async function authenticated(request:Request,now?:number){
 if(['accounts','supabase'].includes(workspaceAuthMode()))return !!await requestAccount(request,now);
 now??=Date.now();
 if(!passwordConfigured())return false;
 const token=request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(sessionCookie+'='))?.slice(sessionCookie.length+1)||'';
 const [version,expiry,nonce,signature,...rest]=token.split('.');if(version!=='password1'||rest.length||!/^\d{10}$/.test(expiry)||!/^[a-f0-9-]{36}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(signature)||Number(expiry)<=now/1000||Number(expiry)>now/1000+lifetime+60)return false;
 try{if(!await crypto.subtle.verify('HMAC',await key(),Uint8Array.from(signature.match(/../g)!,b=>parseInt(b,16)),encoder.encode(version+'.'+expiry+'.'+nonce)))return false;return await sessionExists(token,now);}catch{return false;}
}
export async function createAccountSession(account:WorkspaceAccount,now=Date.now()){
 if(workspaceAuthMode()!=='accounts'||!workspaceConfigured()||!account.active)throw Error('Account sign-in is not configured.');
 const expiry=Math.floor(now/1000)+lifetime,payload='account1.'+expiry+'.'+crypto.randomUUID(),token=payload+'.'+hex(await crypto.subtle.sign('HMAC',await key(),encoder.encode(payload)));
 await saveSession(token,expiry*1000,undefined,{accountId:account.id,revision:account.revision});return token;
}
const accountRequests=new WeakMap<Request,Promise<WorkspaceAccount|null>>();
export function requestAccount(request:Request,now?:number):Promise<WorkspaceAccount|null>{
 if(now!==undefined)return readRequestAccount(request,now);
 let pending=accountRequests.get(request);if(!pending){pending=readRequestAccount(request,Date.now());accountRequests.set(request,pending);}return pending;
}
async function readRequestAccount(request:Request,now:number):Promise<WorkspaceAccount|null>{
 if(workspaceAuthMode()==='supabase')return (await import('./supabase-auth/session')).approvedSupabaseAccount(request,now);
 if(workspaceAuthMode()!=='accounts'||!workspaceConfigured())return null;
 const token=request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(sessionCookie+'='))?.slice(sessionCookie.length+1)||'';
 const [version,expiry,nonce,signature,...rest]=token.split('.');if(version!=='account1'||rest.length||!/^\d{10}$/.test(expiry)||!/^[a-f0-9-]{36}$/.test(nonce)||!/^[a-f0-9]{64}$/.test(signature)||Number(expiry)<=now/1000||Number(expiry)>now/1000+lifetime+60)return null;
 try{if(!await crypto.subtle.verify('HMAC',await key(),Uint8Array.from(signature.match(/../g)!,b=>parseInt(b,16)),encoder.encode(version+'.'+expiry+'.'+nonce)))return null;const store=getStorage(),session=await savedSession(token,now,store);if(!session?.accountId)return null;const account=await accountById(session.accountId,store);return account?.active===true&&account.revision===session.revision?account:null;}catch{return null;}
}
export function cookieHeader(request:Request,value:string,clear=false){return sessionCookie+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(clear?0:lifetime)+(process.env.NODE_ENV==='production'||new URL(request.url).protocol==='https:'?'; Secure':'');}
export async function workspaceGuard(request:Request){
 if(await automationAuthorized(request))return null;
 if(!await authenticated(request))return Response.json({error:'Workspace sign-in required.'},{status:401,headers:{'Cache-Control':'no-store'}});
 if(['accounts','supabase'].includes(workspaceAuthMode())){const account=await requestAccount(request);if(!account||!await accountRequestAllowed(request,account))return Response.json({error:'Your account does not have permission for this action.'},{status:403,headers:{'Cache-Control':'no-store'}});}
 const origin=request.headers.get('origin');if(!['GET','HEAD'].includes(request.method)&&origin!==new URL(request.url).origin)return Response.json({error:'This action must come from the Workspace.'},{status:403});
 return null;
}
