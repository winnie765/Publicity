import {NextResponse,type NextRequest} from 'next/server';
import type {createServerClient,CookieOptions} from '@supabase/ssr';
export type CookieWrite={name:string;value:string;options:CookieOptions};
type Context={client:ReturnType<typeof createServerClient>;writes:Map<string,CookieWrite>;headers:Record<string,string>;values:Map<string,string>};
export const contexts=new WeakMap<Request,Context>();
export function forwardSupabaseCookies(request:NextRequest){const context=contexts.get(request);if(context)for(const c of context.writes.values())request.cookies.set(c.name,c.value);}
export function withSupabaseCookies<T extends Response>(request:Request,response:T):T{
 const context=contexts.get(request);if(!context)return response;
 const temporary=new NextResponse();for(const c of context.writes.values())temporary.cookies.set(c.name,c.value,c.options);
 for(const cookie of temporary.headers.getSetCookie())response.headers.append('Set-Cookie',cookie);
 if(context.writes.size){response.headers.set('Cache-Control','private, no-store');response.headers.set('Pragma','no-cache');response.headers.set('Expires','0');}
 for(const [name,value]of Object.entries(context.headers))response.headers.set(name,value);
 return response;
}
