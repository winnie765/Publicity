import {invalidatePublishedPublicData} from '../../../lib/public-site-cache';
import {preparePostContentAction} from '../../../lib/post-content-actions';
import {workspaceGuard} from '../../../lib/workspace-security';
import {getStorage} from '../../../lib/storage';
import {loadData,applyDataAction} from '@/lib/data-service';
export const runtime='nodejs';
export const maxDuration=300;
export const dynamic='force-dynamic';
const json=(value:any,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Portal-Import-Engine':'bulk-v2',...(process.env.VERCEL_GIT_COMMIT_SHA?{'X-Portal-Revision':process.env.VERCEL_GIT_COMMIT_SHA.slice(0,12)}:{})}});
export async function GET(request:Request){const denied=await workspaceGuard(request);if(denied)return denied;try{const store=getStorage(),requested=new URL(request.url).searchParams.get('scope'),scope=requested==='config'||requested==='followers'||requested==='social'?requested:'core';const auditRead=scope==='config'?Promise.resolve([]):store.readAudit();const [data,audit]=await Promise.all([loadData({...store,readAudit:()=>auditRead},scope),auditRead]);return json({...data,lastSuccessfulImportAt:audit.filter(a=>a.action==='Import workbook configuration').map(a=>a.date).sort().at(-1),audit:audit.filter(a=>!a.action.startsWith('Security: ')).map(a=>({...a,actor:a.action.toLowerCase().includes('import')?'Workbook upload':'Data update'}))});}catch(e:any){return json({error:e.message},503);}}
export async function POST(req:Request){const denied=await workspaceGuard(req);if(denied)return denied;try{const origin=req.headers.get('origin');if(origin&&origin!==new URL(req.url).origin)return json({error:'Cross-origin request rejected.'},403);if(Number(req.headers.get('content-length')||0)>2_000_000)return json({error:'Upload too large.'},413);const body=await req.text();if(body.length>2_000_000)return json({error:'Upload too large.'},413);const store=getStorage();const result=await applyDataAction(store,await preparePostContentAction(store,JSON.parse(body)));invalidatePublishedPublicData();return json(result);}catch(e:any){return json({error:e.message},400);}}
