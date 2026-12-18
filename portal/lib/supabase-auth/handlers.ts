import 'server-only';
import {workspaceGuard,requestAccount} from '../workspace-security';
import {normalizeWorkEmail,publicAccount} from '../workspace-account-types';
import {passwordAttempt,loginAttempt,clearLoginFailures} from '../workspace-auth-state';
import {supabaseAuthConfigured,clearSupabaseCookies} from './clients';
import {withSupabaseCookies} from './cookies';
import {listMembers} from './store';
import {signInApprovedStaff,logoutSupabaseStaff,reauthenticateStaff,AuthProviderUnavailable} from './session';
import {staffDirectory,administerStaff,changeSupabasePassword,type StaffAdministration} from './administration';
import {staffView} from './types';
const json=(request:Request,value:unknown,status=200,retryAfterSeconds=900)=>withSupabaseCookies(request,Response.json(value,{status,headers:{'Cache-Control':'private, no-store',...(status===429?{'Retry-After':String(retryAfterSeconds)}:{})}}));
const lockoutMessage=(retryAfterSeconds:number)=>'Too many failed attempts for this account. Try again in '+Math.max(1,Math.ceil(retryAfterSeconds/60))+' minute'+(Math.ceil(retryAfterSeconds/60)===1?'':'s')+'.';
function safeError(error:unknown){const message=error instanceof Error?error.message:'';return /^(Enter a|Use a password|Passwords do not match|Choose |Confirm |This work email|Keep at least|Your current password|Staff administration is busy|The identity update did not complete|Staff setup did not complete|The staff identity could not|Supabase could not)/.test(message)?message:'Staff access is temporarily unavailable. Please retry or contact your administrator.';}
export async function supabaseSessionGet(request:Request){try{const account=await requestAccount(request),configured=supabaseAuthConfigured()&&(await listMembers()).some(m=>m.active&&m.role==='administrator');return json(request,{mode:'supabase',configured,authenticated:!!account,...(account?{account:publicAccount(account)}:{})});}catch{return json(request,{error:'Staff sign-in is temporarily unavailable. Contact your administrator.'},503);}}
export async function supabaseSessionPost(request:Request){
 if(request.headers.get('origin')!==new URL(request.url).origin)return json(request,{error:'Open staff sign-in on this website.'},403);
 let loggingOut=false;try{
  const raw=await request.text();if(raw.length>1400)return json(request,{error:'Request is too large.'},413);let body;try{body=JSON.parse(raw);}catch{return json(request,{error:'Invalid sign-in request.'},400);}if(!body||typeof body!=='object'||Array.isArray(body))return json(request,{error:'Invalid sign-in request.'},400);
  if(body.action==='logout'){loggingOut=true;await logoutSupabaseStaff(request);return json(request,{ok:true},200);}
  if(body.action!==undefined&&body.action!=='login')return json(request,{error:'Choose a supported sign-in action.'},400);
  if(!supabaseAuthConfigured())return json(request,{error:'Staff sign-in is not configured. Contact your administrator.'},503);
  let email;try{email=normalizeWorkEmail(body.email);}catch{return json(request,{error:'Enter a valid work email.'},400);}
  if(typeof body.password!=='string'||!body.password||body.password.length>128)return json(request,{error:'Enter your password.'},400);
  const attempt=await loginAttempt(email);if(!attempt.allowed)return json(request,{error:lockoutMessage(attempt.retryAfterSeconds)},429,attempt.retryAfterSeconds);
  const account=await signInApprovedStaff(request,email,body.password);if(!account)return json(request,{error:'Invalid email or password.'},401);
  await clearLoginFailures(email);
  return json(request,{ok:true,mustChangePassword:!!account.mustChangePassword});
 }catch(error){if(supabaseAuthConfigured()&&!loggingOut)clearSupabaseCookies(request);return json(request,{error:error instanceof AuthProviderUnavailable&&error.status===429?'Too many sign-in attempts. Please try again later.':'Staff sign-in is temporarily unavailable. Please retry.'},error instanceof AuthProviderUnavailable?error.status:503);}
}
export async function staffGet(request:Request){const denied=await workspaceGuard(request);if(denied)return withSupabaseCookies(request,denied);const actor=await requestAccount(request);if(!actor)return json(request,{error:'Staff sign-in required.'},401);try{return json(request,{accounts:await staffDirectory()});}catch{return json(request,{error:'Staff accounts could not be loaded. Please retry.'},503);}}
export async function staffPost(request:Request){
 const denied=await workspaceGuard(request);if(denied)return withSupabaseCookies(request,denied);const actor=await requestAccount(request);if(actor?.role!=='administrator')return json(request,{error:'Administrator access is required.'},403);
 try{
  const raw=await request.text();if(raw.length>8000)return json(request,{error:'Account request is too large.'},413);const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))return json(request,{error:'Check the staff details.'},400);
  if(!await passwordAttempt(request,Date.now(),undefined,'staff-administration:'+actor.email))return json(request,{error:'Too many attempts. Try again in 15 minutes.'},429);
  if(body.action!=='create')await reauthenticateStaff(request,actor,body.administratorPassword);
  const account=await administerStaff({action:body.action,id:body.id,name:body.name,email:body.email,role:body.role,permissions:body.permissions,password:body.password,confirmPassword:body.confirmPassword,approvalConfirmed:body.approvalConfirmed,deactivationConfirmed:body.deactivationConfirmed} as StaffAdministration,actor);
  if(body.action==='reset')await clearLoginFailures(account.email);
  return json(request,{ok:true,account:staffView(account),signInRequired:account.user_id===actor.id});
 }catch(error){const message=safeError(error);return json(request,{error:message},message==='Staff access is temporarily unavailable. Please retry or contact your administrator.'?503:400);}
}
export async function supabasePasswordPost(request:Request){
 const denied=await workspaceGuard(request);if(denied)return withSupabaseCookies(request,denied);const account=await requestAccount(request);if(!account)return json(request,{error:'Staff sign-in required.'},401);
 try{const raw=await request.text();if(raw.length>1600)return json(request,{error:'Request is too large.'},413);const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))return json(request,{error:'Check the password details.'},400);
 if(!await passwordAttempt(request,Date.now(),undefined,'staff-password:'+account.email))return json(request,{error:'Too many attempts. Try again in 15 minutes.'},429);
 await changeSupabasePassword(request,account,body.password,body.confirmPassword,body.currentPassword);await clearLoginFailures(account.email);return json(request,{ok:true});}catch(error){return json(request,{error:safeError(error)},400);}
}
