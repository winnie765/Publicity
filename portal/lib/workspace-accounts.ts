import {createHash,randomUUID} from 'node:crypto';
import {getStorage} from './storage';
import type {Change,Storage} from './storage-contract';
import {hashAccountPassword,verifyAccountPassword,validatePasswordConfirmation} from './workspace-passwords';
import {normalizeWorkEmail,staffPermissions,type WorkspaceAccount,type WorkspaceRole,type StaffPermission} from './workspace-account-types';
const accountKind='workspace_account',emailKind='workspace_account_email',lockId='workspace-account-administration-lock';
const emailId=(email:string)=>'workspace-email-'+createHash('sha256').update(email).digest('hex');
async function read(store:Storage,id:string){return store.readRecord?store.readRecord(id):(await store.readRecords([accountKind,emailKind])).find(r=>r.id===id)||null;}
export async function accountById(id:string,store:Storage=getStorage()):Promise<WorkspaceAccount|null>{
 if(!/^workspace-user-[a-f0-9-]{36}$/.test(id))return null;
 const row=await read(store,id);return row?.kind===accountKind?row.payload as WorkspaceAccount:null;
}
export async function accountByEmail(value:string,store:Storage=getStorage()){
 const email=normalizeWorkEmail(value),index=await read(store,emailId(email));
 if(index?.kind!==emailKind||typeof index.payload.accountId!=='string')return null;
 const account=await accountById(index.payload.accountId,store);return account?.email===email?account:null;
}
export async function listWorkspaceAccounts(store:Storage=getStorage()){
 return (await store.readRecords([accountKind])).filter(r=>r.kind===accountKind).map(r=>r.payload as WorkspaceAccount).sort((a,b)=>a.email.localeCompare(b.email));
}
export async function verifyWorkspaceAccount(email:string,password:string,store:Storage=getStorage()){
 const account=await accountByEmail(email,store),valid=await verifyAccountPassword(password,account?.passwordHash);
 return valid&&account?.active===true?account:null;
}
const audit=(actor:string,action:string,id:string):Change=>({type:'audit',entry:{id:randomUUID(),actor,action:'Security: '+action,record_id:id,date:new Date().toISOString()}});
async function locked<T>(store:Storage,action:()=>Promise<T>){
 // A single durable insert serialises account administration across instances.
 // Fail closed on contention/crash; IT can clear an abandoned lock using the
 // offline recovery tool after verifying no administration operation is running.
 try{await store.apply([{type:'insert',record:{id:lockId,kind:'workspace_account_lock',payload:{createdAt:new Date().toISOString()},updatedAt:new Date().toISOString()}}]);}
 catch{throw Error('Account administration is busy or unavailable. Retry shortly; contact IT if it persists.');}
 try{return await action();}finally{await store.apply([{type:'purge',id:lockId,kind:'workspace_account_lock'}]);}
}
function permissions(value:unknown):StaffPermission[]{
 if(!Array.isArray(value)||value.some(v=>!staffPermissions.includes(v)))throw Error('Choose supported staff permissions.');
 return [...new Set(value)] as StaffPermission[];
}
export type AccountAdministration={action:'create'|'update'|'resetPassword';id?:string;email?:string;password?:string;confirmPassword?:string;role?:WorkspaceRole;active?:boolean;permissions?:StaffPermission[]};
/** Server/admin and offline provisioning only. Never exposed as registration. */
export async function administerWorkspaceAccount(input:AccountAdministration,actor:WorkspaceAccount|null,store:Storage=getStorage(),offline=false){
 if(input.action==='create'||input.action==='resetPassword')validatePasswordConfirmation(input.password,input.confirmPassword);
 const passwordHash=input.action==='create'||input.action==='resetPassword'?await hashAccountPassword(input.password!):undefined;
 return locked(store,async()=>{
  if(!offline){const current=actor&&await accountById(actor.id,store);if(!current?.active||current.role!=='administrator'||current.revision!==actor?.revision)throw Error('Administrator access is required.');}
  const all=await listWorkspaceAccounts(store),now=new Date().toISOString();
  if(offline&&input.action==='create'&&all.length)throw Error('Initial provisioning is already complete. Use an authorised administrator to add accounts.');
  if(input.action==='create'){
   const email=normalizeWorkEmail(input.email),role=offline?'administrator':input.role||'staff';if(!['administrator','staff'].includes(role))throw Error('Choose a supported role.');
   if(await read(store,emailId(email)))throw Error('This work email is already registered.');
   const id='workspace-user-'+randomUUID(),account:WorkspaceAccount={id,email,passwordHash:passwordHash!,role,active:true,permissions:permissions(input.permissions??staffPermissions.filter(p=>p!=='dataManagement')),revision:randomUUID(),createdAt:now,passwordChangedAt:now};
   await store.apply([{type:'insert',record:{id,kind:accountKind,payload:account,updatedAt:now}},{type:'insert',record:{id:emailId(email),kind:emailKind,payload:{accountId:id},updatedAt:now}},audit(actor?.id||'Authorised IT provisioning','Create authorised workspace account',id)]);return account;
  }
  const previous=all.find(a=>a.id===input.id);if(!previous)throw Error('Choose an existing authorised account.');
  const next={...previous,revision:randomUUID(),mustChangePassword:false};
  if(input.action==='resetPassword'){next.passwordHash=passwordHash!;next.passwordChangedAt=now;next.mustChangePassword=false;if(offline&&previous.role==='administrator')next.active=true;}
  else if(input.action==='update'){
   if(input.email!==undefined)next.email=normalizeWorkEmail(input.email);
   if(input.role!==undefined){if(!['administrator','staff'].includes(input.role))throw Error('Choose a supported role.');next.role=input.role;}
   if(input.active!==undefined){if(typeof input.active!=='boolean')throw Error('Choose Active or Inactive.');next.active=input.active;}
   if(input.permissions!==undefined)next.permissions=permissions(input.permissions);
  }else throw Error('Choose a supported account action.');
  if(!next.active||next.role!=='administrator')if(previous.active&&previous.role==='administrator'&&!all.some(a=>a.id!==previous.id&&a.active&&a.role==='administrator'))throw Error('Keep at least one active administrator.');
  if(offline&&input.action==='resetPassword'&&previous.role!=='administrator')throw Error('Offline recovery is only for an administrator.');
  const changes:Change[]=[];
  if(next.email!==previous.email){if(await read(store,emailId(next.email)))throw Error('This work email is already registered.');changes.push({type:'insert',record:{id:emailId(next.email),kind:emailKind,payload:{accountId:next.id},updatedAt:now}},{type:'purge',id:emailId(previous.email),kind:emailKind});}
  changes.push({type:'upsert',record:{id:next.id,kind:accountKind,payload:next,updatedAt:now}},audit(actor?.id||'Authorised IT recovery',input.action==='resetPassword'?'Reset workspace password and revoke sessions':'Update workspace account and revoke sessions',next.id));
  await store.apply(changes);return next;
 });
}
/**
 * Legacy temporary-password flags no longer force an immediate change: the
 * password set by the administrator is the account password, due again only
 * at 30-day expiry. Clear the flag on sign-in, preserving revision so the
 * new session stays valid; a missing timestamp starts the 30-day clock now.
 */
export async function clearLegacyTemporaryPasswordFlag(account:WorkspaceAccount,store:Storage=getStorage()){
 const valid=typeof account.passwordChangedAt==='string'&&Number.isFinite(Date.parse(account.passwordChangedAt));
 if(!account.mustChangePassword&&valid)return account;
 try{return await locked(store,async()=>{const current=await accountById(account.id,store);if(!current||current.revision!==account.revision)return current||account;const currentValid=typeof current.passwordChangedAt==='string'&&Number.isFinite(Date.parse(current.passwordChangedAt));if(!current.mustChangePassword&&currentValid)return current;const now=new Date().toISOString(),next={...current,mustChangePassword:false,passwordChangedAt:currentValid?current.passwordChangedAt:now};await store.apply([{type:'upsert',record:{id:next.id,kind:accountKind,payload:next,updatedAt:now}}]);return next;});}catch{return account;} // Flag is ignored by every guard; never block sign-in on cleanup.
}
export async function changeOwnPassword(account:WorkspaceAccount,newPassword:string,confirmation:string,store:Storage=getStorage()){
 validatePasswordConfirmation(newPassword,confirmation);
 const hash=await hashAccountPassword(newPassword);
 return locked(store,async()=>{const current=await accountById(account.id,store);if(!current?.active||current.revision!==account.revision)throw Error('Sign in again before changing your password.');await store.apply([{type:'upsert',record:{id:current.id,kind:accountKind,payload:{...current,passwordHash:hash,passwordChangedAt:new Date().toISOString(),mustChangePassword:false,revision:randomUUID()},updatedAt:new Date().toISOString()}},audit(current.id,'Change own password and revoke sessions',current.id)]);});
}
export async function clearAbandonedAccountLock(store:Storage=getStorage()){
 await store.apply([{type:'purge',id:lockId,kind:'workspace_account_lock'},audit('Authorised IT recovery','Clear abandoned account administration lock',lockId)]);
}
