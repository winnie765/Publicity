export const PASSWORD_MAX_AGE_MS=30*24*3600_000;
/** Monthly expiry only: due 30 days after the recorded password change/reset. A missing/invalid timestamp is not due (no temporary-password forced change); sign-in starts the clock for such legacy accounts. */
export function passwordExpired(changedAt:unknown,now=Date.now()){const t=typeof changedAt==='string'?Date.parse(changedAt):NaN;return Number.isFinite(t)&&now-t>=PASSWORD_MAX_AGE_MS;}
export const staffPermissions=['analytics','posts','ai','industry','publicSite','reports','dataManagement'] as const;
export type StaffPermission=typeof staffPermissions[number];
export type WorkspaceRole='administrator'|'staff';
export type WorkspaceAccount={id:string;email:string;passwordHash?:string;role:WorkspaceRole;active:boolean;permissions:StaffPermission[];revision:string;createdAt:string;authProvider?:'supabase';staffName?:string;mustChangePassword?:boolean;lastSignInAt?:string;passwordChangedAt?:string};
export type PublicWorkspaceAccount=Omit<WorkspaceAccount,'passwordHash'|'revision'>;
export const publicAccount=(account:WorkspaceAccount):PublicWorkspaceAccount=>({id:account.id,email:account.email,role:account.role,active:account.active,permissions:account.permissions.filter(permission=>staffPermissions.includes(permission)),createdAt:account.createdAt,...(account.authProvider?{authProvider:account.authProvider,staffName:account.staffName,mustChangePassword:passwordExpired(account.passwordChangedAt),lastSignInAt:account.lastSignInAt}:{})});
export function normalizeWorkEmail(value:unknown){
 if(typeof value!=='string')throw Error('Enter a valid work email.');
 const email=value.trim().toLowerCase();
 if(email.length>254||! /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email)||email.split('@')[0].startsWith('.')||email.split('@')[0].endsWith('.')||email.includes('..'))throw Error('Enter a valid work email.');
 return email;
}
