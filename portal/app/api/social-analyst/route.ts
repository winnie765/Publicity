import {verifyAnalystOutput,qualitativeRejection,analystVerificationPolicy} from '../../../lib/analyst-verification';
import {resolveExecutiveFocus} from '../../../lib/executive-insight-context';
import {workspaceGuard} from '../../../lib/workspace-security';
import {getStorage} from '../../../lib/storage';
import {loadData} from '../../../lib/data-service';
import {getAIRuntime} from '../../../lib/ai-runtime';
import {createProvider} from '../../../lib/intelligence/provider';
import {intelligenceResponse} from '../../../lib/intelligence/service';
import {analystAnalysis,analystEvidence,opportunityKinds,approvedCaption} from '../../../lib/social-analyst';
import {linkExperimentPosts,evaluateExperiment,experimentScope} from '../../../lib/analyst-experiments';
import {generateWriting} from '../../../lib/content-writing';
import type {AnalyticalFilters} from '../../../lib/analytical-dashboards';
export const dynamic='force-dynamic';
export const maxDuration=60;
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:Request){
 const denied=await workspaceGuard(request);if(denied)return denied;
 try{const store=getStorage();await Promise.all([store.readRecords(['config','posts','analyst_experiment']),store.readAudit()]);const url=new URL(request.url),focusId=url.searchParams.get('executiveInsight'),data=await loadData(store,focusId?'core':'social'),focusFilters=Object.fromEntries(['platform','account','brand','start','end','location'].filter(k=>url.searchParams.has(k)).map(k=>[k,url.searchParams.get(k)])),executiveFocus=focusId?await resolveExecutiveFocus(data,focusId,focusFilters,url.searchParams.get('executiveComparison')||'custom'):null,focusMessage=focusId&&!executiveFocus?'This finding no longer qualifies under these filters. Review the current Executive Dashboard evidence.':undefined,filters=Object.fromEntries(['platform','account','brand','start','end'].filter(k=>url.searchParams.has(k)).map(k=>[k,url.searchParams.get(k)])) as Partial<AnalyticalFilters>;
 const config={accounts:data.config.accounts.filter(a=>['Facebook','Instagram'].includes(a.platform)),brands:data.config.brands,types:data.config.types};
 if(filters.platform==='Workvivo'||!data.posts.some(p=>p.status!=='draft'&&['Facebook','Instagram'].includes(p.platform)))return json({analysis:null,config,experiments:[],executiveFocus,focusMessage,message:'No published Facebook or Instagram records are available. Record posts before analysing performance.'});
 const analysis=await analystAnalysis(data,filters),rows=await store.readRecords(['analyst_experiment']);
 const experiments=rows.filter(r=>r.kind==='analyst_experiment').map(row=>{const experiment=experimentScope(row.payload,data);return {experiment,updatedAt:row.updatedAt,result:evaluateExperiment(experiment,data.posts),choices:data.posts.filter(p=>p.status!=='draft'&&p.platform===experiment.platform&&p.account===experiment.account&&p.brand===experiment.brand&&p.type===experiment.format&&p.date>=experiment.start&&p.date<=experiment.end).map(p=>({id:p.id,title:p.title,date:p.date}))};}).filter(r=>(!analysis.filters.platform||r.experiment.platform===analysis.filters.platform)&&(!analysis.filters.account||r.experiment.account===analysis.filters.account)&&(!analysis.filters.brand||r.experiment.brand===analysis.filters.brand));
 return json({analysis,config,experiments,executiveFocus,focusMessage});
 }catch(e){return json({error:e instanceof Error?e.message:'The analyst data could not be loaded. Try Refresh Analysis.'},400);}
}
export async function POST(request:Request){
 const denied=await workspaceGuard(request);if(denied)return denied;
 try{const raw=await request.text();if(raw.length>10000)return json({error:'Shorten the analyst request.'},413);const body=JSON.parse(raw),store=getStorage();
 if(body.action==='create-plan')return json({error:'This action is no longer available.'},404);
 if(body.action==='follow-up')return json(await linkExperimentPosts(store,body));
 if(body.action==='interpret-executive'){
  const focus=await resolveExecutiveFocus(await loadData(store),body.id,body.filters,body.mode);if(!focus||focus.revision!==body.revision)return json({error:'Executive evidence changed. Refresh Analysis to review the current finding.'},409);
  if(focus.finding.leadingPost&&!focus.finding.leadingPost.comparisonEligible)return json({verificationPolicy:analystVerificationPolicy,mode:'calculated',reason:'no_data',cached:false,insights:[],message:focus.finding.peers<3?'Not enough similar posts for a fair comparison. The recorded total and rank remain available.':'A valid positive matched-peer baseline is unavailable. The recorded total and rank remain available.'});
  const runtime=getAIRuntime(),response=await intelligenceResponse(focus.evidence,createProvider(runtime.config),runtime.cache,runtime.dailyLimit);
  const insights=response.mode==='gemini'&&Array.isArray(response.report?.insights)?response.report.insights.filter(item=>Array.isArray(item?.evidenceIds)&&item.evidenceIds.length===1&&item.evidenceIds[0]==='EXECUTIVE_SELECTED'&&!qualitativeRejection(item,focus.finding.platform)):[];
  return json({verificationPolicy:analystVerificationPolicy,mode:response.mode,reason:response.reason,cached:response.cached,insights,message:response.mode!=='gemini'?(response.serviceMessage||'Gemini is unavailable for this request. The calculated executive evidence remains available.'):!insights.length?'Generated wording was withheld after evidence checks. The calculated executive finding remains available.':undefined});
 }
 if(body.action==='interpret'){
  const analysis=await analystAnalysis(await loadData(store,'social'),body.filters);if(body.revision!==analysis.revision)return json({error:'Source data changed. Refresh Analysis before requesting Gemini interpretation.'},409);
  const runtime=getAIRuntime(),response=await intelligenceResponse(analystEvidence(analysis),createProvider(runtime.config),runtime.cache,runtime.dailyLimit),verification=verifyAnalystOutput(response,analysis),insights=verification.accepted;
  // Diagnosability only: rejection reasons, counts and, for named-reference
  // rejections, the offending capitalised term only — never model text or evidence.
  if(verification.rejected.length)console.warn('[ai-screening] social-analyst withheld',JSON.stringify({accepted:insights.length,withheld:verification.rejected.length,reasons:verification.rejected.map(r=>r.reason),terms:verification.rejected.map(r=>r.term).filter(Boolean)}));
  return json({mode:response.mode,reason:response.reason,cached:response.cached,generatedAt:response.generatedAt,insights,verification:{policy:verification.policy,accepted:insights.length,withheld:verification.rejected.length,checkedAgainstRevision:analysis.revision},message:response.mode!=='gemini'?((response.serviceMessage||({not_configured:'Gemini is not configured for this deployment.',busy:'Gemini is busy or its daily allowance has been reached. Try again later.',no_data:'No suitable measured data is available.',unavailable:'Gemini is temporarily unavailable.'}[response.reason||'unavailable']))+' Calculated findings remain available.'):!insights.length?'Gemini returned no safely supported recommendations. Use the calculated findings or try again.':verification.rejected.length?'Some generated recommendations were withheld after evidence checks. Calculated findings remain available.':undefined});
 }
 if(body.action==='writing'){
  if(!opportunityKinds.includes(body.kind)||!['Health promotion','Active ageing','Community activities','Volunteer appreciation','Community impact','Partnership stories'].includes(body.topic)||!['Ask a respectful open question','Invite enquiries','Invite participation using placeholders'].includes(body.cta)||!['Facebook','Instagram'].includes(body.platform))throw Error('Choose a content request, topic, call to action and platform.');
  const caption=approvedCaption(body.caption??'',body.privacyApproved);if(['Improved Caption','Alternative Caption Versions'].includes(body.kind)&&!caption)throw Error('Enter a reviewed, anonymised caption first.');
  const runtime=getAIRuntime(),result=await generateWriting({analystRequest:body.kind,action:body.kind==='Improved Caption'?'Improve Caption':body.kind==='Alternative Caption Versions'?'Rewrite':'Generate Captions',language:'English',event:'Community programme draft',description:body.kind+'. Topic: '+body.topic+'. These are proposed ideas, not claims about an existing event. Offer practical Singapore community-care ideas; alternative caption requests should offer distinct warm, concise and invitation-led versions.',audience:'Singapore community-care participants, including older adults as an intended communication audience, not an inferred demographic. Use plain respectful language, accessible calls to action, no age stereotypes and no medical promises.',message:body.cta+'. Do not invent programme names, dates, attendance, personal stories or performance statistics. Use placeholders where details are needed.',caption,brand:'Community Care'},runtime);
  const text=result.output[body.platform==='Facebook'?'facebook':'instagram'].english;
  if(text.length>5000)throw Error('The generated draft was too long for a draft. Try a shorter caption or a narrower idea request.');
  const allowed=new Set(caption.match(/\d+(?:[.,:\/-]\d+)*/g)||[]);if((text.match(/\d+(?:[.,:\/-]\d+)*/g)||[]).some(n=>!allowed.has(n)))throw Error('The generated draft included unsupported numbers. Nothing was saved; try another draft.');
  return json({text,cached:result.cached,notice:'AI draft only. Review the facts, consent, wording and accessibility before saving or publishing.'});
 }
 return json({error:'Choose a supported analyst action.'},400);
 }catch(e){return json({error:e instanceof Error?e.message:'The analyst request failed. Your records were not changed.'},400);}
}
