import {getPrismaClient} from './prisma-client';
import {getSupabaseAIRuntime} from './ai-runtime-supabase';
import {useSupabase as isSupabaseStorage} from './supabase-client';
import type {AICache} from './intelligence/types';
export function getAIRuntime(){if(isSupabaseStorage(process.env))return getSupabaseAIRuntime(process.env);const db=getPrismaClient(),epoch=new Date(0);
 const cache:AICache={
  async read(id){const row=await db.aICache.findUnique({where:{id}});return row?{payload:row.payload,expiresAt:row.expiresAt.getTime()}:null;},
  async reserve(id,now,limit){const token=crypto.randomUUID(),budget=(id.startsWith('public-translation:')?'budget:translation:':'budget:')+new Date(now).toISOString().slice(0,10);try{return await db.$transaction(async tx=>{await tx.aICache.upsert({where:{id:budget},create:{id:budget,payload:'',expiresAt:new Date(now+2*86400000),leaseUntil:epoch,leaseToken:'',requests:0},update:{}});const quota=await tx.aICache.updateMany({where:{id:budget,requests:{lt:limit}},data:{requests:{increment:1}}});if(!quota.count)throw Error('AI quota reached.');await tx.aICache.deleteMany({where:{expiresAt:{lt:new Date(now-7*86400000)},leaseUntil:{lte:new Date(now)}}});await tx.aICache.upsert({where:{id},create:{id,payload:'',expiresAt:epoch,leaseUntil:epoch,leaseToken:'',requests:0},update:{}});const lease=await tx.aICache.updateMany({where:{id,leaseUntil:{lte:new Date(now)},expiresAt:{lte:new Date(now)}},data:{leaseUntil:new Date(now+90_000),leaseToken:token}});if(!lease.count)throw Error('AI generation is in progress.');return token;});}catch{return null;}},
  async save(id,token,payload,expiry){await db.aICache.updateMany({where:{id,leaseToken:token},data:{payload,expiresAt:new Date(expiry),leaseUntil:epoch,leaseToken:''}});},
  async release(id,token,expiry){await db.aICache.updateMany({where:{id,leaseToken:token},data:{leaseUntil:new Date(expiry),leaseToken:''}});}
 };
 return {config:{provider:process.env.AI_PROVIDER||'gemini',apiKey:process.env.GEMINI_API_KEY,model:process.env.GEMINI_MODEL||'gemini-3.5-flash-lite'},dailyLimit:Math.max(0,Math.min(1000,Number(process.env.AI_DAILY_LIMIT??'40')||0)),cache};
}

export function getPublicTranslationRuntime(){const runtime=isSupabaseStorage(process.env)?getSupabaseAIRuntime(process.env,fetch,'portal_translation_cache_action'):getAIRuntime();return {...runtime,dailyLimit:Math.max(0,Math.min(1000,Number(process.env.PUBLIC_TRANSLATION_DAILY_LIMIT??'20')||0))};}
