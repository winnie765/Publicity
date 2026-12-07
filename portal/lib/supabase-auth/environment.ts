// Server configuration for the workspace guards; never imported by client components.
function keyRole(key:string){try{return JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role;}catch{return '';}}
export function supabaseAuthEnvironment(){
 const raw=process.env.NEXT_PUBLIC_SUPABASE_URL||process.env.SUPABASE_URL||'',url=new URL(raw);
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw Error('Configure the Supabase Auth project URL.');
 if(process.env.SUPABASE_URL&&new URL(process.env.SUPABASE_URL).origin!==url.origin)throw Error('Use the existing Supabase project consistently.');
 const publishable=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
 const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY||'';
 if(!(publishable.startsWith('sb_publishable_')||keyRole(publishable)==='anon')||!(secret.startsWith('sb_secret_')||keyRole(secret)==='service_role'))throw Error('Configure a publishable key and a server-only Supabase secret key.');
 return {url:url.origin,publishable,secret};
}
export function supabaseAuthConfigured(){try{supabaseAuthEnvironment();return true;}catch{return false;}}
