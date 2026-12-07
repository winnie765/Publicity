import 'server-only';
import {supabaseAdminClient} from './clients';
import type {StaffMember,StaffSession} from './types';
export async function staffState<T>(operation:string,input:Record<string,unknown>={}):Promise<T>{const {data,error}=await supabaseAdminClient().rpc('portal_staff_state',{operation,input});if(error){if(error.code==='23505'&&operation==='acquire')throw Error('Staff administration is busy. Retry shortly; contact IT if it persists.');if(error.code==='23505')throw Error('This work email is already registered.');throw Error('Staff access storage is unavailable. Contact your administrator.');}return data as T;}
export const readMember=(id:string)=>staffState<StaffMember|null>('read_member',{id});
export const listMembers=()=>staffState<StaffMember[]>('members');
export const saveMember=(member:StaffMember)=>staffState<StaffMember>('put_member',{member});
export const readStaffSession=(id:string)=>staffState<StaffSession|null>('read_session',{id});
export const saveStaffSession=(session:StaffSession)=>staffState<StaffSession>('put_session',{session});
export const revokeStaffSessions=(id:string)=>staffState('delete_user_sessions',{id});
export const staffAudit=(actor:string|null,target:string|null,action:string)=>staffState('audit',{actor,target,action});
export async function staffAdministrationLock<T>(action:()=>Promise<T>){const owner=crypto.randomUUID();await staffState('acquire',{owner});try{return await action();}finally{await staffState('release',{owner});}}
