import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';

// OWASP's memory-constrained scrypt profile; Node's maintained implementation,
// without a native addon or external authentication provider.
const options={N:32768,r:8,p:3,maxmem:64*1024*1024};
const derive=(password:string,salt:Buffer)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,options,(error,key)=>error?reject(error):resolve(key)));
export function validateAccountPassword(password:unknown):asserts password is string {
 if(typeof password!=='string'||Array.from(password).length<12||password.length>128)throw Error('Use a password of at least 12 characters with letters, numbers and special characters.');
 if(!/[A-Za-z]/.test(password)||!/[0-9]/.test(password)||!/[^A-Za-z0-9]/.test(password))throw Error('Use a password of at least 12 characters with letters, numbers and special characters.');
 const common=new Set(['passwordpassword','123456789012345','1234567890123456','qwertyuiopasdfgh','letmeinletmeinletmein','changemechangeme','welcome123456789']);
 if(new Set(Array.from(password)).size===1||common.has(password.toLowerCase().replace(/\s+/gu,'')))throw Error('Use a password that is not a common password or a repeated character. A unique passphrase is recommended.');
}
export function validatePasswordConfirmation(password:unknown,confirmation:unknown):asserts password is string{
 validateAccountPassword(password);
 if(typeof confirmation!=='string'||password!==confirmation)throw Error('Passwords do not match. Enter the same new password twice.');
}
export async function hashAccountPassword(password:string){
 validateAccountPassword(password);const salt=randomBytes(32),key=await derive(password,salt);
 return `scrypt$32768$8$3$${salt.toString('hex')}$${key.toString('hex')}`;
}
const dummy=`scrypt$32768$8$3$${'00'.repeat(32)}$${'00'.repeat(64)}`;
export async function verifyAccountPassword(password:string,hash?:string){
 const valid=typeof hash==='string'&&/^scrypt\$32768\$8\$3\$[a-f0-9]{64}\$[a-f0-9]{128}$/.test(hash);
 const parts=(valid?hash!:dummy).split('$');
 const actual=await derive(password,Buffer.from(parts[4],'hex'));
 return timingSafeEqual(actual,Buffer.from(parts[5],'hex'))&&valid;
}

export const PASSWORD_MAX_AGE_MS=30*24*3600_000;
/** Monthly expiry. Missing/invalid timestamp (existing accounts) counts as expired: forced change at next sign-in, clock starts then. */
export function passwordExpired(changedAt:unknown,now=Date.now()){const t=typeof changedAt==='string'?Date.parse(changedAt):NaN;return !Number.isFinite(t)||now-t>=PASSWORD_MAX_AGE_MS;}
