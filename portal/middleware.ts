import {forwardSupabaseCookies,withSupabaseCookies} from './lib/supabase-auth/cookies';
import {retiredPlannerPath} from './lib/retired-content-planner';
import {industryCronAuthorized} from './lib/industry-cron-security';
import {NextResponse,type NextRequest} from 'next/server';
import {authenticated,automationAuthorized,requestAccount} from './lib/workspace-security';
import {workspaceAuthMode} from './lib/workspace-env';
import {accountRequestAllowed} from './lib/workspace-permissions';
import {passwordExpired} from './lib/workspace-account-types';
const publicPages=new Set(['/','/community','/showcase','/programmes','/stories','/impact','/activities','/partners','/what-were-doing','/workspace/login']);
export async function middleware(request:NextRequest){return withSupabaseCookies(request,await guardedMiddleware(request));}
function next(request:NextRequest){forwardSupabaseCookies(request);const headers=new Headers(request.headers);headers.delete('x-public-language');headers.delete('x-public-page');const path=request.nextUrl.pathname;if(!path.startsWith('/workspace')&&!path.startsWith('/api/')&&(publicPages.has(path)||/^\/(stories|programmes|activities)\/[^/]+$/.test(path))){const requested=request.nextUrl.searchParams.get('lang')||request.cookies.get('tzuchi_public_language')?.value;headers.set('x-public-page','1');headers.set('x-public-language',requested==='zh-CN'?'zh-CN':'en');}return NextResponse.next({request:{headers}});}
async function guardedMiddleware(request:NextRequest){
 const path=request.nextUrl.pathname;
 if(retiredPlannerPath(path))return new NextResponse('Not Found',{status:404,headers:{'Cache-Control':'no-store'}});
 if(path.startsWith('/_next/')||path.startsWith('/assets/')||(!path.startsWith('/workspace')&&!path.startsWith('/api/')&&/\.(?:ico|svg|png|jpg|jpeg|webp|css|js|woff2?)$/.test(path)))return next(request);
 if(publicPages.has(path)||/^\/(stories|programmes|activities)\/[^/]+$/.test(path)||path==='/api/media'||path==='/api/public'||path==='/api/session'){
  if(path==='/api/media'&&workspaceAuthMode()==='supabase'&&request.headers.get('cookie')?.includes('tzuchi_supabase_auth'))await requestAccount(request);
  const response=next(request);response.headers.set('Cache-Control','no-store');response.headers.set('Content-Security-Policy',path==='/workspace/login'?"frame-ancestors 'none'":"frame-ancestors *");return response;
 }
 if(!await authenticated(request)&&!await automationAuthorized(request)&&!await industryCronAuthorized(request)){
  if(path.startsWith('/api/'))return NextResponse.json({error:'Workspace sign-in required.'},{status:401,headers:{'Cache-Control':'no-store'}});
  const url=new URL('/workspace/login',request.url);url.searchParams.set('next',path.startsWith('/workspace')?path:'/workspace'+path);return NextResponse.redirect(url);
 }
 if(['accounts','supabase'].includes(workspaceAuthMode())&&!await automationAuthorized(request)&&!await industryCronAuthorized(request)){
  const account=await requestAccount(request),permissionRequest=!path.startsWith('/workspace')&&!path.startsWith('/api/')?new Request(new URL('/workspace'+path+request.nextUrl.search,request.url),{method:request.method,headers:request.headers}):request;
  if(account&&passwordExpired(account.passwordChangedAt)&&!['/workspace/account','/api/account/password','/api/session'].includes(path))return path.startsWith('/api/')?NextResponse.json({error:'Your password has expired. Change it before accessing the workspace.',passwordChangeRequired:true},{status:403,headers:{'Cache-Control':'private, no-store'}}):NextResponse.redirect(new URL('/workspace/account',request.url));
  if(!account||!await accountRequestAllowed(permissionRequest,account))return path.startsWith('/api/')?NextResponse.json({error:'Your account does not have permission for this action.'},{status:403,headers:{'Cache-Control':'no-store'}}):new NextResponse('Your account does not have permission to open this page.',{status:403,headers:{'Cache-Control':'private, no-store'}});
 }
 if(!path.startsWith('/workspace')&&!path.startsWith('/api/'))return NextResponse.redirect(new URL('/workspace'+path+request.nextUrl.search,request.url));
 const response=next(request);response.headers.set('Cache-Control','private, no-store');response.headers.set('X-Frame-Options','DENY');response.headers.set('Content-Security-Policy',"frame-ancestors 'none'");return response;
}
export const config={runtime:'nodejs',matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
