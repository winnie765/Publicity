// Isolated production-browser fixture; no real database, email or AI connections.
const original=global.fetch,aiCache=new Map();let records=new Map(process.env.PUBLIC_FIXTURE_FILE?JSON.parse(require('node:fs').readFileSync(process.env.PUBLIC_FIXTURE_FILE,'utf8')).map(r=>[r.id,r]):[]);
global.fetch=async(input,init)=>{
 const url=String(input instanceof Request?input.url:input);
 if(url.includes('api.resend.com'))throw Error('Email delivery is not part of password login.');
 if(url.startsWith('https://generativelanguage.googleapis.com/')){
  if(process.env.PARTNER_TRANSLATION_BROWSER==='1'){
   const body=JSON.parse(init.body),fields=JSON.parse(body.contents[0].parts[0].text),english=body.systemInstruction.parts[0].text.includes('Simplified Chinese to English');
   if(Object.keys(fields).some(key=>['title_en','title_zh'].includes(key)))throw Error('Social titles must not be sent to Gemini.');
   await new Promise(resolve=>setTimeout(resolve,350));
   if(JSON.stringify(fields).includes('Unavailable fixture'))return new Response('',{status:429,headers:{'retry-after':'60'}});
   const translate=key=>english?'Community activities support seniors.':key==='description'?'\u901a\u8fc7\u793e\u533a\u6d3b\u52a8\u652f\u6301\u957f\u8005\u3002':'\u793e\u533a\u4ecb\u7ecd\u3002';
   return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(Object.fromEntries(Object.entries(fields).map(([key,value])=>[key,Array.isArray(value)?value.map(()=>translate(key)):translate(key)])))}]}}]});
  }
  if(process.env.AI_QUALITY_BROWSER!=='1')throw Error('Live AI is disabled in this fixture.');
  process.send?.({type:'test-ai-request'});return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify({title:'Community invitation',draft:'Join GLOW for a proposed community activity. [Confirm details]'})}]}}]});
 }
 if(url.startsWith('https://password-test.invalid/')){
  const pathname=new URL(url).pathname,name=pathname.split('/').at(-1),args=JSON.parse(init.body||'{}');
  if(pathname.startsWith('/storage/v1/bucket/'))return Response.json({public:false});
  if(pathname==='/storage/v1/object/sign/portal-images'){process.send?.({type:'test-image-sign',count:args.paths.length});return Response.json(args.paths.map(path=>({path,signedURL:'/object/sign/portal-images/'+path+'?token=isolated'})));}
  if(name==='portal_read_report_index')return Response.json([...records.values()].filter(r=>r.kind==='generated_report').map(r=>({id:r.id,label:r.payload.period.label,frequency:'monthly',generatedAt:r.payload.generatedAt,mode:r.payload.ai?.mode||'calculated',posts:r.payload.current.posts})));
  if(name==='portal_read_record')return Response.json(records.get(args.record_id)||null);
  if(name==='portal_read_records_by_ids')return Response.json([...records.values()].filter(r=>args.record_ids.includes(r.id)));
  if(name==='portal_read_records'||name==='portal_read_records_scoped')return Response.json([...records.values()].filter(r=>(!args.record_kinds||args.record_kinds.includes(r.kind))&&r.id>(args.after_id||'')).sort((a,b)=>a.id.localeCompare(b.id)).slice(0,args.page_size||500));
  if(name==='portal_read_audit')return Response.json([]);
  if(name==='portal_apply_changes'){const next=new Map(records);for(const c of args.changes){if(c.type==='insert'&&next.has(c.record.id))return new Response('Record ID conflict',{status:409});if(c.type==='insert'||c.type==='upsert')next.set(c.record.id,c.record);else if(['purge','delete'].includes(c.type))next.delete(c.id);}records=next;return Response.json(null);}
  if(['portal_ai_cache_action','portal_translation_cache_action'].includes(name)&&(process.env.AI_QUALITY_BROWSER==='1'||process.env.PARTNER_TRANSLATION_BROWSER==='1')){
   if(args.action==='read')return Response.json(aiCache.get(args.cache_id)||null);
   if(args.action==='reserve')return Response.json(args.token);
   if(args.action==='save')aiCache.set(args.cache_id,{payload:args.content,expiresAt:args.expiry});return Response.json(null);
  }
  throw Error('Unsupported isolated browser operation.');
 }
 return original(input,init);
};
