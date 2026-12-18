import {authenticated,cookieHeader,createSession,createAccountSession,passwordConfigured,passwordMatches,sessionCookie,workspaceConfigured,requestAccount} from '../../../lib/workspace-security';
import {passwordAttempt,loginAttempt,clearLoginFailures,revokeSession} from '../../../lib/workspace-auth-state';
import {workspaceAuthMode} from '../../../lib/workspace-env';
import {verifyWorkspaceAccount,listWorkspaceAccounts,clearLegacyTemporaryPasswordFlag} from '../../../lib/workspace-accounts';
import {normalizeWorkEmail,publicAccount,passwordExpired} from '../../../lib/workspace-account-types';
import {getStorage} from '../../../lib/storage';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export const maxDuration=60;
function json(value:unknown,status=200,cookie?:string,retryAfterSeconds=900){return Response.json(value,{status,headers:{'Cache-Control':'no-store',...(status===429?{'Retry-After':String(retryAfterSeconds)}:{}),...(cookie?{'Set-Cookie':cookie}:{})}});}
const lockoutMessage=(retryAfterSeconds:number)=>'Too many failed attempts for this account. Try again in '+Math.max(1,Math.ceil(retryAfterSeconds/60))+' minute'+(Math.ceil(retryAfterSeconds/60)===1?'':'s')+'.';
export async function GET(request:Request){if(workspaceAuthMode()==='supabase')return (await import('../../../lib/supabase-auth/handlers')).supabaseSessionGet(request);
 try{
  const mode=workspaceAuthMode(),account=await requestAccount(request);
  const configured=workspaceConfigured()&&(mode!=='accounts'||(await listWorkspaceAccounts()).some(a=>a.active&&a.role==='administrator'));
  return json({authenticated:account?true:await authenticated(request),configured,mode,...(account?{account:publicAccount(account)}:{})});
 }catch{return json({error:'Staff sign-in is temporarily unavailable. Please try again.'},503);}
}
export async function POST(request:Request){if(workspaceAuthMode()==='supabase')return (await import('../../../lib/supabase-auth/handlers')).supabaseSessionPost(request);
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Open Workspace access on this website.'},403);
 try{
  const text=await request.text();if(text.length>1000)return json({error:'Request is too large.'},413);
  let body;try{body=JSON.parse(text);}catch{return json({error:'Invalid sign-in request.'},400);}
  if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Invalid sign-in request.'},400);
  if(body.action==='logout'){
   const token=request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(sessionCookie+'='))?.slice(sessionCookie.length+1)||'';
   await revokeSession(token);console.info('workspace_access',{outcome:'logout'});
   return json({ok:true},200,cookieHeader(request,'',true));
  }
  if(workspaceAuthMode()==='accounts'){
   if(!workspaceConfigured())return json({error:'Staff sign-in is not configured. Contact your administrator.'},503);
   if(body.action!==undefined&&body.action!=='login')return json({error:'Choose a supported sign-in action.'},400);
   let email:string;try{email=normalizeWorkEmail(body.email);}catch{return json({error:'Invalid email or password.'},400);}
   if(typeof body.password!=='string'||!body.password||body.password.length>128)return json({error:'Invalid email or password.'},400);
   const attempt=await loginAttempt(email);
   if(!attempt.allowed){console.info('workspace_access',{outcome:'account_locked'});return json({error:lockoutMessage(attempt.retryAfterSeconds)},429,undefined,attempt.retryAfterSeconds);}
   const verified=await verifyWorkspaceAccount(email,body.password);
   if(!verified){console.info('workspace_access',{outcome:'rejected'});return json({error:'Invalid email or password.'},401);}
   const account=await clearLegacyTemporaryPasswordFlag(verified);
   await clearLoginFailures(email);
   const session=await createAccountSession(account);
   await getStorage().apply([{type:'audit',entry:{id:crypto.randomUUID(),actor:account.id,action:'Security: Successful account sign-in',record_id:account.id,date:new Date().toISOString()}}]);
   return json({ok:true,mustChangePassword:passwordExpired(account.passwordChangedAt)},200,cookieHeader(request,session));
  }
  if(body.action!==undefined&&body.action!=='password')return json({error:'Choose a supported sign-in action.'},400);
  if(!passwordConfigured())return json({error:'Workspace access is locked until WORKSPACE_PASSWORD is configured as a hosting secret (at least 8 characters).'},503);
  if(typeof body.password!=='string'||!body.password||body.password.length>300)return json({error:'Enter the Workspace password.'},400);
  if(!await passwordAttempt(request)){console.info('workspace_access',{outcome:'rate_limited'});return Response.json({error:'Too many attempts. Try again in 15 minutes.'},{status:429,headers:{'Cache-Control':'no-store','Retry-After':'900'}});}
  if(!await passwordMatches(body.password)){console.info('workspace_access',{outcome:'rejected'});return json({error:'The Workspace password was not recognised.'},401);}
  const session=await createSession();console.info('workspace_access',{outcome:'accepted'});
  return json({ok:true},200,cookieHeader(request,session));
 }catch{console.warn('workspace_access',{outcome:'unavailable'});return json({error:'Workspace access is temporarily unavailable. Please try again.'},503);}
}
