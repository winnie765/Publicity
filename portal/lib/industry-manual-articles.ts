import {createHash} from 'node:crypto';
import type {Storage} from './storage-contract';
import {industrySources,canonicalIndustryUrl,type IndustryArticle} from './industry-trends';
import {classifyIndustryArticle} from './industry-relevance';
export function verifiedManualIndustryArticle(input:unknown,now=new Date()):IndustryArticle{
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Enter the original publisher details.');
 const v=input as Record<string,unknown>,source=industrySources.find(s=>s.id===v.sourceId&&['zaobao','straits-times'].includes(s.id));
 if(!source||typeof v.url!=='string'||typeof v.title!=='string'||typeof v.date!=='string'||!['Singapore','International'].includes(String(v.region)))throw Error('Choose a publisher, region and original article details.');
 if(v.verified!==true)throw Error('Verify the original article details and permission to save this metadata.');
 const raw=new URL(v.url),host=new URL(source.site).hostname.replace(/^www\./,'');if(!['www.'+host,host].includes(raw.hostname)||raw.searchParams.has('url')||raw.searchParams.has('redirect'))throw Error('Use a direct article link on the selected publisher website.');
 raw.search='';const url=canonicalIndustryUrl(raw.href,source);if(!url||/[%]|\/(?:redirect|rss|keywords|tags|login|subscribe)(?:\/|$)/i.test(raw.pathname)||source.id==='zaobao'&&!/^\/(?:news|lifestyle)\/.+\/story\d{8}-\d+$/.test(raw.pathname.replace(/\/$/,''))||source.id==='straits-times'&&!/^\/(?:singapore|life|world|asia|opinion)\/[^/]+/.test(raw.pathname))throw Error('Use the original article URL, not a topic, subscription or redirect page.');
 const title=v.title.replace(/\s+/g,' ').trim();if(title.length<5||title.length>300||/[<>\u0000-\u001f]/.test(title))throw Error('Enter the original headline, up to 300 characters, without HTML.');
 const today=now.toLocaleDateString('en-CA',{timeZone:'Asia/Singapore'});if(!/^\d{4}-\d{2}-\d{2}$/.test(v.date)||!Number.isFinite(Date.parse(v.date))||new Date(v.date+'T00:00:00Z').toISOString().slice(0,10)!==v.date||v.date<'1900-01-01'||v.date>today)throw Error('Enter the original publication date; future or invalid dates are not accepted.');
 const region=String(v.region),classification=classifyIndustryArticle({title,region});if(classification.relevance==='Low')throw Error('The headline does not establish an ageing or community-care connection. Choose a relevant original article; do not rewrite its headline to qualify.');
 return {id:'industry-manual-'+createHash('sha256').update(url).digest('hex'),sourceId:source.id,source:source.name,focus:source.focus,region,title,url,date:v.date+'T00:00:00.000Z',datePrecision:'day',...classification,origin:'manual',verifiedAt:now.toISOString(),retrievedAt:now.toISOString(),firstRetrievedAt:now.toISOString()};
}
export async function saveManualIndustryArticle(store:Storage,input:unknown,now=new Date()){
 const article=verifiedManualIndustryArticle(input,now);try{const previous=store.readRecord?await store.readRecord(article.id):(await store.readRecords(['industry_manual_article'])).find(r=>r.id===article.id);if(previous&&previous.kind!=='industry_manual_article')throw Error('This article reference cannot be updated.');
 article.firstRetrievedAt=(previous?.payload.article||previous?.payload)?.firstRetrievedAt||article.firstRetrievedAt;
 await store.apply([{type:'upsert',record:{id:article.id,kind:'industry_manual_article',payload:{article},updatedAt:now.toISOString()}},{type:'audit',entry:{id:crypto.randomUUID(),actor:'Workspace administrator',action:'Verified Industry Trends article metadata',record_id:article.id,date:now.toISOString()}}]);return article;}catch{throw Error('Article metadata could not be saved. Your entries are retained; please try again.');}
}
