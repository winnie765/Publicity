import 'server-only';
import {normalizeWorkEmail,staffPermissions,type WorkspaceAccount,type StaffPermission,type WorkspaceRole} from '../workspace-account-types';
import {validateStaffPassword} from './password-policy';
import {passwordExpired} from '../workspace-passwords';
import {supabaseAdminClient,supabaseRequestContext,clearSupabaseCookies} from './clients';
import {readMember,listMembers,saveMember,revokeStaffSessions,staffAudit,staffAdministrationLock} from './store';
import {staffView,uuid} from './types';
import {reauthenticateStaff} from './session';
export type StaffAdministration={action:'create'|'update'|'reset'|'deactivate'|'reactivate';id?:string;name?:string;email?:string;role?:WorkspaceRole;permissions?:StaffPermission[];password?:string;confirmPassword?:string;approvalConfirmed?:boolean;deactivationConfirmed?:boolean};
function name(value:unknown){if(typeof value!=='string'||!value.trim()||value.trim().length>120)throw Error('Enter a staff name between 1 and 120 characters.');return value.trim();}
function role(value:unknown){if(value!=='administrator'&&value!=='staff')throw Error('Choose Administrator or Staff.');return value;}
function permissions(value:unknown){if(!Array.isArray(value)||value.some(p=>!staffPermissions.includes(p)))throw Error('Choose supported staff permissions.');return [...new Set(value)] as StaffPermission[];}
async function assertAdministrator(actor:WorkspaceAccount){const current=await readMember(actor.id);if(!current?.active||current.must_change_password||passwordExpired(current.password_changed_at)||current.role!=='administrator'||current.revision!==actor.revision)throw Error('Administrator access is required.');return current;}
export async function staffDirectory(){const client=supabaseAdminClient();return Promise.all((await listMembers()).map(async m=>{const {data,error}=await client.auth.admin.getUserById(m.user_id);if(error&&error.status!==404)throw Error('Staff identities are temporarily unavailable.');return {...staffView(m,data.user?.last_sign_in_at||null),active:m.active&&!!data.user&&!(data.user.banned_until&&Date.parse(data.user.banned_until)>Date.now()),identityAvailable:!!data.user};}));}
async function createApprovedMember(input:StaffAdministration,actor:string|null){
 if(input.approvalConfirmed!==true)throw Error('Confirm organisational approval of this work email before creating access.');
 const email=normalizeWorkEmail(input.email),staffName=name(input.name),staffRole=role(input.role),approved=permissions(input.permissions??staffPermissions.filter(p=>p!=='dataManagement'));
 validateStaffPassword(input.password,input.confirmPassword);
 if((await listMembers()).some(m=>m.email===email))throw Error('This work email is already registered.');
 const client=supabaseAdminClient(),{data,error}=await client.auth.admin.createUser({email,password:input.password,email_confirm:true});
 if(error||!data.user){if(error?.code==='weak_password')throw Error('Use a stronger password that meets the Supabase project policy.');if(error?.status===422)throw Error('This work email is already registered or requires IT review.');throw Error('The staff identity could not be created. Please retry.');}
 try{
  const m=await saveMember({user_id:data.user.id,name:staffName,email,role:staffRole,active:true,must_change_password:true,password_changed_at:new Date().toISOString(),permissions:approved,revision:crypto.randomUUID(),created_at:new Date().toISOString(),updated_at:new Date().toISOString()});
  await staffAudit(actor,m.user_id,'Provision approved staff account; first password change required');return m;
 }catch{await staffAudit(actor,data.user.id,'Provisioning incomplete; identity has no approved workspace membership').catch(()=>{});throw Error('Staff setup did not complete. Contact IT before retrying this email; no workspace access was granted.');}
}
export async function administerStaff(input:StaffAdministration,actor:WorkspaceAccount){
 return staffAdministrationLock(async()=>{
  await assertAdministrator(actor);
  if(input.action==='create')return createApprovedMember(input,actor.id);
  if(!uuid(input.id))throw Error('Choose an existing staff account.');const previous=await readMember(input.id);if(!previous)throw Error('Choose an existing staff account.');
  let next={...previous,revision:crypto.randomUUID()};const update:{email?:string;email_confirm?:boolean;password?:string;ban_duration?:string}={};
  if(input.action==='update'){
   next={...next,name:name(input.name),email:normalizeWorkEmail(input.email),role:role(input.role),permissions:permissions(input.permissions??previous.permissions)};
   if(next.email!==previous.email){if(input.approvalConfirmed!==true)throw Error('Confirm organisational approval of the changed work email.');if((await listMembers()).some(m=>m.user_id!==next.user_id&&m.email===next.email))throw Error('This work email is already registered.');update.email=next.email;update.email_confirm=true;}
  }else if(input.action==='reset'){validateStaffPassword(input.password,input.confirmPassword);next.must_change_password=true;next.password_changed_at=new Date().toISOString();update.password=input.password;}
  else if(input.action==='deactivate'){if(input.deactivationConfirmed!==true)throw Error('Confirm deactivation of this staff account.');next.active=false;update.ban_duration='876000h';}
  else if(input.action==='reactivate'){next.active=true;update.ban_duration='none';}
  else throw Error('Choose a supported staff action.');
  if(previous.active&&previous.role==='administrator'&&(!next.active||next.role!=='administrator')&&!(await staffDirectory()).some(m=>m.id!==previous.user_id&&m.active&&m.role==='administrator'))throw Error('Keep at least one active administrator.');
  // Revoke workspace authority before contacting a separate identity service.
  await saveMember({...previous,active:false,revision:next.revision});await revokeStaffSessions(previous.user_id);
  if(Object.keys(update).length){const {error}=await supabaseAdminClient().auth.admin.updateUserById(previous.user_id,update);if(error){await staffAudit(actor.id,previous.user_id,'Staff change incomplete; access held inactive for IT review');throw Error('The identity update did not complete. Access remains inactive; contact IT to review before reactivating.');}}
  const saved=await saveMember(next);await staffAudit(actor.id,saved.user_id,'Staff account '+input.action+'; previous workspace sessions revoked');return saved;
 });
}
export async function changeSupabasePassword(request:Request,actor:WorkspaceAccount,password:unknown,confirmation:unknown,currentPassword:unknown){
 validateStaffPassword(password,confirmation);await reauthenticateStaff(request,actor,currentPassword);
 return staffAdministrationLock(async()=>{
  const member=await readMember(actor.id);if(!member?.active||member.revision!==actor.revision)throw Error('Sign in again before changing your password.');
  const {client}=supabaseRequestContext(request),{error}=await client.auth.updateUser({password,current_password:currentPassword as string});if(error)throw Error('Supabase could not update the password. Choose a different strong password and retry.');
  await saveMember({...member,must_change_password:false,password_changed_at:new Date().toISOString(),revision:crypto.randomUUID()});await revokeStaffSessions(member.user_id);
  await staffAudit(member.user_id,member.user_id,'Change own password; previous workspace sessions revoked');await client.auth.signOut({scope:'global'});clearSupabaseCookies(request);
 });
}
/** Offline IT-controlled bootstrap only; never called by a public registration route. */
export async function bootstrapSupabaseAdministrator(input:StaffAdministration){return staffAdministrationLock(async()=>{if((await listMembers()).length)throw Error('Initial staff provisioning is already complete. Use an authorised administrator or IT recovery.');return createApprovedMember({...input,role:'administrator'},null);});}
/** Explicit IT approval of an exact existing Auth identity; never inferred from a title or domain. */
export async function bootstrapExistingSupabaseAdministrator(id:string,email:string,staffName:string){
 const approvedEmail=normalizeWorkEmail(email),approvedName=name(staffName);
 return staffAdministrationLock(async()=>{
  if((await listMembers()).length)throw Error('Initial staff provisioning is already complete.');
  if(!uuid(id))throw Error('Identify an existing administrator for authorised recovery.');
  const client=supabaseAdminClient(),{data,error}=await client.auth.admin.getUserById(id);
  if(error||data.user?.email?.toLowerCase()!==approvedEmail)throw Error('Administrator credential verification failed.');
  const confirmed=await client.auth.admin.updateUserById(id,{email_confirm:true});if(confirmed.error)throw Error('Administrator credential verification failed.');
  const member=await saveMember({user_id:id,name:approvedName,email:approvedEmail,role:'administrator',active:true,must_change_password:true,password_changed_at:new Date().toISOString(),permissions:[],revision:crypto.randomUUID(),created_at:new Date().toISOString(),updated_at:new Date().toISOString()});
  await staffAudit(null,id,'Authorised IT approved exact existing administrator identity');return member;
 });
}
export async function recoverSupabaseAdministrator(id:string,password:string,confirmation:string){
 validateStaffPassword(password,confirmation);return staffAdministrationLock(async()=>{const member=uuid(id)?await readMember(id):null;if(member?.role!=='administrator')throw Error('Identify an existing administrator for authorised recovery.');const revision=crypto.randomUUID();await saveMember({...member,active:false,revision});await revokeStaffSessions(id);const {error}=await supabaseAdminClient().auth.admin.updateUserById(id,{password,ban_duration:'none'});if(error)throw Error('Administrator recovery did not complete. Contact authorised IT.');await saveMember({...member,active:true,must_change_password:true,password_changed_at:new Date().toISOString(),revision});await staffAudit(null,id,'Authorised offline administrator recovery; first password change required');});
}
