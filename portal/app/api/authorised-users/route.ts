import {workspaceAuthMode} from '../../../lib/workspace-env';
import {getStorage} from '../../../lib/storage';
import {workspaceGuard,requestAccount} from '../../../lib/workspace-security';
import {listWorkspaceAccounts,administerWorkspaceAccount,type AccountAdministration} from '../../../lib/workspace-accounts';
import {publicAccount} from '../../../lib/workspace-account-types';
import {verifyAccountPassword} from '../../../lib/workspace-passwords';
import {passwordAttempt,clearLoginFailures} from '../../../lib/workspace-auth-state';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:Request){if(workspaceAuthMode()==='supabase')return (await import('../../../lib/supabase-auth/handlers')).staffGet(request);
 const denied=await workspaceGuard(request);if(denied)return denied;
 const actor=await requestAccount(request);if(!actor)return json({error:'Staff sign-in required.'},401);
 try{return json({accounts:(await listWorkspaceAccounts()).map(publicAccount)});}catch{return json({error:'Authorised accounts could not be loaded.'},503);}
}
export async function POST(request:Request){if(workspaceAuthMode()==='supabase')return (await import('../../../lib/supabase-auth/handlers')).staffPost(request);
 const denied=await workspaceGuard(request);if(denied)return denied;
 const actor=await requestAccount(request);if(actor?.role!=='administrator')return json({error:'Administrator access is required.'},403);
 try{
  const raw=await request.text();if(raw.length>8000)return json({error:'Account request is too large.'},413);
  const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Check the account details.'},400);
  if(!await passwordAttempt(request,Date.now(),undefined,'administration:'+actor.email))return json({error:'Too many attempts. Try again in 15 minutes.'},429);
  if(body.action!=='create'&&(typeof body.administratorPassword!=='string'||body.administratorPassword.length>128||!await verifyAccountPassword(body.administratorPassword,actor.passwordHash)))return json({error:'Your current password was not recognised.'},401);
  const account=await administerWorkspaceAccount({action:body.action,id:body.id,email:body.email,password:body.password,confirmPassword:body.confirmPassword,role:body.role,active:body.active,permissions:body.permissions} as AccountAdministration,actor,getStorage());
  if(body.action==='resetPassword')await clearLoginFailures(account.email);
  return json({ok:true,account:publicAccount(account)});
 }catch(error){
  const message=error instanceof Error?error.message:'';
  const safe=/^(Use a password|Passwords do not match|Enter a valid|Choose a supported|Choose supported|Choose Active|Choose an existing|This work email|Keep at least|Account administration|Administrator access)/.test(message);
  return json({error:safe?message:'The account could not be saved. Please retry.'},safe?400:503);
 }
}
