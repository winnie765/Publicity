import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';

// OWASP's memory-constrained scrypt profile; Node's maintained implementation,
// without a native addon or external authentication provider.
const options={N:32768,r:8,p:3,maxmem:64*1024*1024};
const derive=(password:string,salt:Buffer)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,options,(error,key)=>error?reject(error):resolve(key)));
export function validateAccountPassword(password:unknown):asserts password is string {
 if(typeof password!=='string'||password.length<14||password.length>128)throw Error('Use a password between 14 and 128 characters.');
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
