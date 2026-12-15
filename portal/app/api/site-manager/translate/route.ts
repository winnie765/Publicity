import {workspaceGuard} from '../../../../lib/workspace-security';
import {getPublicTranslationRuntime} from '../../../../lib/ai-runtime';
import {publicTranslationInput,generatePublicTranslation,type PublicTranslationInput} from '../../../../lib/public-content-translation';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function POST(request:Request){
 const denied=await workspaceGuard(request);if(denied)return denied;
 let input:PublicTranslationInput;
 try{const raw=await request.text();if(raw.length>70000)return Response.json({error:'Translate a smaller section.'},{status:413,headers:{'Cache-Control':'no-store'}});const body=JSON.parse(raw);input=publicTranslationInput(body);}catch(error){return Response.json({error:error instanceof Error?error.message:'Check the public text and source language.'},{status:400,headers:{'Cache-Control':'no-store'}});}
 try{const result=await generatePublicTranslation(input,getPublicTranslationRuntime());return Response.json(result,{headers:{'Cache-Control':'private, no-store'}});}catch(error){return Response.json({error:error instanceof Error?error.message:'Translation is unavailable. Your source is kept.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
