import 'server-only';
import type {Session,User} from '@supabase/supabase-js';
import {supabaseRequestContext,clearSupabaseCookies} from './clients';
import {readMember,readStaffSession,saveStaffSession,staffState,staffAudit,revokeStaffSessions} from './store';
import {memberAccount,uuid} from './types';
import type {WorkspaceAccount} from '../workspace-account-types';
/** Only called with a token returned by signInWithPassword, or after Auth.getUser verifies it. */
export function verifiedSessionId(session:Session|null,user:User){
 if(!session||session.user.id!==user.id)return null;
 try{const claims=JSON.parse(Buffer.from(session.access_token.split('.')[1],'base64url').toString());return claims.sub===user.id&&uuid(claims.session_id)?claims.session_id as string:null;}catch{return null;}
}
export async function approvedSupabaseAccount(request:Request,now=Date.now()):Promise<WorkspaceAccount|null>{
 try{
  const {client}=supabaseRequestContext(request),{data,error}=await client.auth.getUser();if(error||!data.user)return null;
  if(data.user.banned_until&&Date.parse(data.user.banned_until)>now){await revokeStaffSessions(data.user.id);return null;}
  const {data:current}=await client.auth.getSession(),id=verifiedSessionId(current.session,data.user);if(!id)return null;
  const [member,binding]=await Promise.all([readMember(data.user.id),readStaffSession(id)]);
  if(!member?.active||!binding||binding.user_id!==member.user_id||binding.revision!==member.revision||Date.parse(binding.expires_at)<=now||member.email!==data.user.email?.trim().toLowerCase())return null;
  return memberAccount(member,data.user.last_sign_in_at);
 }catch{return null;}
}
export class AuthProviderUnavailable extends Error{constructor(readonly status:429|503){super('Auth provider temporarily unavailable');}}
export async function signInApprovedStaff(request:Request,email:string,password:string,clearOnFailure=true){
 const {client}=supabaseRequestContext(request),{data,error}=await client.auth.signInWithPassword({email,password});
 if(error&&(error.status===429||!error.status||error.status>=500))throw new AuthProviderUnavailable(error.status===429?429:503);
 if(error||!data.user||!data.session){if(clearOnFailure)clearSupabaseCookies(request);return null;}
 const member=await readMember(data.user.id),sessionId=verifiedSessionId(data.session,data.user);
 if(!member?.active||member.email!==email||data.user.email?.toLowerCase()!==member.email||!sessionId){await client.auth.signOut({scope:'local'});clearSupabaseCookies(request);return null;}
 const binding=await saveStaffSession({session_id:sessionId,user_id:member.user_id,revision:member.revision,expires_at:new Date(Date.now()+8*3600_000).toISOString()});
 if(binding.revision!==member.revision||binding.user_id!==member.user_id)throw Error('Sign in again.');
 await staffAudit(member.user_id,member.user_id,'Successful staff sign-in');return memberAccount(member,data.user.last_sign_in_at);
}
export async function logoutSupabaseStaff(request:Request){
 const {client}=supabaseRequestContext(request),{data:{user}}=await client.auth.getUser();
 if(user){const {data:{session}}=await client.auth.getSession(),id=verifiedSessionId(session,user);if(id)await staffState('delete_session',{id});}
 const {error}=await client.auth.signOut({scope:'local'});if(error&&error.status!==401&&error.status!==403)throw Error('Logout failed.');clearSupabaseCookies(request);
}
export async function reauthenticateStaff(request:Request,actor:WorkspaceAccount,password:unknown){
 if(typeof password!=='string'||!password||password.length>128)throw Error('Your current password was not recognised.');
 // Keep the fresh provider session in the request's SSR cookies. This also works
 // when the project enforces a single native session per user.
 const verified=await signInApprovedStaff(request,actor.email,password,false);
 if(!verified||verified.id!==actor.id||verified.revision!==actor.revision)throw Error('Your current password was not recognised.');
}
