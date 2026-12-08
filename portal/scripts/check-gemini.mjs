// Explicit operator diagnostic: no external request without --live, never print secrets.
const model=process.env.GEMINI_MODEL||'gemini-3.5-flash-lite',key=process.env.GEMINI_API_KEY;
console.log(JSON.stringify({provider:process.env.AI_PROVIDER||'gemini',model,keyConfigured:!!key,live:process.argv.includes('--live')}));
if(process.argv.includes('--live')){
 if(!key){console.log('Configure GEMINI_API_KEY in the server environment.');process.exitCode=1;}
 else try{const started=performance.now(),response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:'Return JSON {"ok":true}. Non-sensitive connection check.'}]}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:64,...(/^gemini-2\.5-flash/.test(model)?{thinkingConfig:{thinkingBudget:0}}:{})}}),signal:AbortSignal.timeout(20000)}),result=await response.json();console.log(JSON.stringify({status:response.status,ms:Math.round(performance.now()-started),code:result.error?.status,finishReason:result.candidates?.[0]?.finishReason,usage:result.usageMetadata}));if(!response.ok)process.exitCode=1;}
 catch{console.log('The Gemini connection check failed or timed out. No credentials or raw provider error were logged.');process.exitCode=1;}
}
