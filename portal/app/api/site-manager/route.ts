import {preparePublicTranslations} from '../../../lib/prepare-public-translations';
import {generatePublicTranslation} from '../../../lib/public-content-translation';
import {getPublicTranslationRuntime} from '../../../lib/ai-runtime';
import {invalidatePublishedPublicData} from '../../../lib/public-site-cache';
import {invalidateWorkspaceDataCache} from '../../../lib/workspace-data-cache';
import {getStorage} from '../../../lib/storage';
import {workspaceGuard} from '../../../lib/workspace-security';
import {cmsAction,cmsState,cmsPreview} from '../../../lib/site-manager-service';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(request:Request){const denied=await workspaceGuard(request);if(denied)return denied;try{return Response.json(new URL(request.url).searchParams.get('preview')==='1'?await cmsPreview(getStorage()):await cmsState(getStorage()),{headers:{'Cache-Control':'private, no-store'}})}catch{return Response.json({error:'The site manager is temporarily unavailable.'},{status:503})}}
export async function POST(request:Request){const denied=await workspaceGuard(request);if(denied)return denied;try{const raw=await request.text();if(raw.length>150000)throw Error('This content is too large.');const body=JSON.parse(raw);let warnings:string[]=[];if(['draft','publish'].includes(body.action)&&body.record&&['home','programme','publication','event'].includes(body.kind)){const prepared=await preparePublicTranslations(body.kind,body.record,(input,timeoutMs)=>generatePublicTranslation(input,getPublicTranslationRuntime(),fetch,timeoutMs));body.record=prepared.record;warnings=prepared.warnings;}const result=await cmsAction(getStorage(),body);if(['publish','publishPartners','visibility','delete','reorder'].includes(body.action)&&!(body.kind==='partner'&&body.action==='reorder'))invalidateWorkspaceDataCache();invalidatePublishedPublicData();return Response.json({...result,record:body.record,translationWarnings:warnings},{headers:{'Cache-Control':'no-store'}})}catch(e){return Response.json({error:e instanceof Error?e.message:'Content could not be saved.'},{status:400})}}
