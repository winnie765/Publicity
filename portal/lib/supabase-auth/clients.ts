import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {createServerClient,parseCookieHeader} from '@supabase/ssr';
import {contexts,type CookieWrite} from './cookies';
import {supabaseAuthEnvironment} from './environment';
export {supabaseAuthEnvironment,supabaseAuthConfigured} from './environment';


const boundedFetch:typeof fetch=(input,init)=>fetch(input,{...init,signal:init?.signal?AbortSignal.any([init.signal,AbortSignal.timeout(15000)]):AbortSignal.timeout(15000)});
export function supabaseAdminClient(){const env=supabaseAuthEnvironment();return createClient(env.url,env.secret,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:boundedFetch}});}
export function supabaseCredentialClient(){const env=supabaseAuthEnvironment();return createClient(env.url,env.publishable,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:boundedFetch}});}
function buildContext(request:Request){
 const env=supabaseAuthEnvironment(),values=new Map(parseCookieHeader(request.headers.get('cookie')||'').filter(c=>c.value!==undefined).map(c=>[c.name,c.value!])),writes=new Map<string,CookieWrite>(),headers:Record<string,string>={};
 const client=createServerClient(env.url,env.publishable,{global:{fetch:boundedFetch},cookieOptions:{name:'tzuchi_supabase_auth',httpOnly:true,secure:process.env.NODE_ENV==='production'||new URL(request.url).protocol==='https:',sameSite:'lax',path:'/',maxAge:8*3600},cookies:{getAll:()=>[...values].map(([name,value])=>({name,value})),setAll:(cookies,cacheHeaders)=>{for(const c of cookies){values.set(c.name,c.value);writes.set(c.name,{...c,options:{...c.options,httpOnly:true,secure:process.env.NODE_ENV==='production'||new URL(request.url).protocol==='https:',sameSite:'lax',path:'/'}});}if(cacheHeaders)Object.assign(headers,cacheHeaders);}}});
 return {client,writes,headers,values};
}
export function supabaseRequestContext(request:Request){let context=contexts.get(request);if(!context){context=buildContext(request);contexts.set(request,context);}return context;}
export function clearSupabaseCookies(request:Request){const context=supabaseRequestContext(request);for(const name of context.values.keys())if(name==='tzuchi_supabase_auth'||name.startsWith('tzuchi_supabase_auth.'))context.writes.set(name,{name,value:'',options:{path:'/',httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'||new URL(request.url).protocol==='https:',maxAge:0}});}
