import {brandCohortEvidence} from './brand-cohort-evidence';
import {benchmarkPeriod,type PeriodMode} from './benchmark-period';
import {compatibleInteractions,interactionDefinition,recordedMeasurementAge} from './comparison-policy';
import type {Post} from '../app/model';
import {externalPosts} from '../app/analytics-overview';
import {change} from '../app/dashboard-intelligence';
import {monthKeys,summarisePosts} from './analytical-dashboards';
import {interactionReading} from './post-measurements';

/** One source for brand summaries, detailed cohorts and monthly management trends. */
export function brandComparison(selected:Post[],previous:Post[],start:string,end:string,mode:PeriodMode='custom'){
 const unique=(rows:Post[])=>{const seen=new Set<string>();return rows.filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return true;});};
 const posts=externalPosts(unique(selected)),prior=externalPosts(unique(previous)),periodEligible=benchmarkPeriod(start,end,mode).eligible;
 const names=[...new Set([...posts,...prior].map(p=>p.brand))].filter(Boolean).sort();
 // Retained aggregate activity for existing consumers; it must not rank brand performance.
 const brands=[...new Set(['GLOW','SEEN',...names])].map(name=>{
  const rows=posts.filter(p=>p.brand===name),old=prior.filter(p=>p.brand===name),current=summarisePosts(rows),baseline=summarisePosts(old);
  return {name,current,previous:baseline,changes:{posts:change(current.posts,periodEligible?baseline.posts:null),total:change(current.total,periodEligible&&compatibleInteractions(rows,old).eligible?baseline.total:null),average:change(current.average,periodEligible&&compatibleInteractions(rows,old).eligible?baseline.average:null)}};
 });
 const cohorts=(keys:(p:Post)=>string[])=>{
  const groups=new Map<string,{dimensions:string[];rows:Post[]}>();
  for(const p of posts){if(!interactionDefinition(p).comparable)continue;const dimensions=keys(p),key=JSON.stringify(dimensions);const group=groups.get(key)||{dimensions,rows:[]};group.rows.push(p);groups.set(key,group);}
  return [...groups.values()].map(g=>({...g,stats:summarisePosts(g.rows)})).sort((a,b)=>a.dimensions.join().localeCompare(b.dimensions.join()));
 };
 const matched=cohorts(p=>[p.platform,p.type||'Unclassified',interactionReading(p).basis,String(recordedMeasurementAge(p))]);
 const platforms=['Facebook','Instagram'].map(platform=>{
  const groups=brands.filter(b=>b.name!=='Unclassified').flatMap(b=>{
   const rows=posts.filter(p=>p.platform===platform&&p.brand===b.name),old=prior.filter(p=>p.platform===platform&&p.brand===b.name);if(!rows.length)return [];
   const current=summarisePosts(rows),previous=summarisePosts(old),bases=[...new Set(rows.map(p=>interactionReading(p).basis))].map(basis=>({basis,measured:rows.filter(p=>interactionReading(p).basis===basis&&interactionReading(p).value!==null).length}));
   return [{name:b.name,...current,previous,bases,changes:{posts:change(current.posts,periodEligible?previous.posts:null),total:change(current.total,periodEligible&&compatibleInteractions(rows,old).eligible?previous.total:null),average:change(current.average,compatibleInteractions(rows,old).eligible?previous.average:null)}}];
  });
  const formatComparisons=matched.filter(g=>g.dimensions[0]===platform&&g.dimensions[1]!=='Unclassified').flatMap(g=>{
   const members=groups.map(b=>({name:b.name,...summarisePosts(g.rows.filter(p=>p.brand===b.name))})).filter(b=>b.measured>=3&&b.average!==null);
   return members.length>=2?[{format:g.dimensions[1],basis:g.dimensions[2],age:g.dimensions[3]==='null'?null:Number(g.dimensions[3]),brands:members,evidence:brandCohortEvidence(g.rows.filter(p=>members.some(b=>b.name===p.brand)),start,end)}]:[];
  });
  const comparisons=matched.filter(g=>g.dimensions[0]===platform).flatMap(g=>{
   const glow=summarisePosts(g.rows.filter(p=>p.brand==='GLOW')),seen=summarisePosts(g.rows.filter(p=>p.brand==='SEEN'));
   if(glow.measured<3||seen.measured<3||glow.average===null||seen.average===null)return [];
   return [{format:g.dimensions[1],basis:g.dimensions[2],glow,seen,evidence:brandCohortEvidence(g.rows.filter(p=>p.brand==='GLOW'||p.brand==='SEEN'),start,end)}];
  });
  const trend=monthKeys(start,end).map(month=>({month,...Object.fromEntries(brands.flatMap(b=>{const s=summarisePosts(posts.filter(p=>p.platform===platform&&p.brand===b.name&&p.date.startsWith(month)));return [[b.name,s.average],[b.name+'Measured',s.measured],[b.name+'Posts',s.posts]];}))} as {month:string;[key:string]:string|number|null}));
  const largest=[...formatComparisons].sort((a,b)=>b.brands.reduce((n,r)=>n+r.measured,0)-a.brands.reduce((n,r)=>n+r.measured,0)||a.format.localeCompare(b.format)||a.basis.localeCompare(b.basis))[0];
  const number=(n:number)=>new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(n);
  const conclusion=largest?'For '+platform+' '+largest.format+' posts using '+largest.evidence.label+', '+[...largest.brands].sort((a,b)=>b.average!-a.average!||a.name.localeCompare(b.name)).map(b=>b.name+' averaged '+number(b.average!)+' interactions ('+b.measured+' measured posts)').join('; ')+'. This describes that cohort, not overall brand outperformance.':groups.length===1?'Only '+groups[0].name+' has posts in this selection. No cross-brand conclusion is available.':'Not enough data for a fair format comparison: at least two brands need three measured posts each with the same post type, recorded actions and measurement-age group. Activity totals remain descriptive.';
  return {platform,groups,comparisons,formatComparisons,trend,conclusion};
 });
 const format=(n:number)=>new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(n);
 const facts=platforms.flatMap(p=>p.comparisons.filter(c=>c.glow.average!==c.seen.average).sort((a,b)=>Math.abs(b.glow.average!-b.seen.average!)-Math.abs(a.glow.average!-a.seen.average!)).slice(0,1).map(c=>({evidenceId:c.evidence.id,title:p.platform+' / '+c.format,text:'GLOW averaged '+format(c.glow.average!)+' recorded interactions across '+c.glow.measured+' measured posts; SEEN averaged '+format(c.seen.average!)+' across '+c.seen.measured+'. Same platform, format and measurement basis ('+c.basis+'). Account audiences, timing and promotion may differ.',action:'Review these '+p.platform+' '+c.format+' posts, then test one content change within each account. Compare the next matched group at the same measurement age.'})));
 const glow=brands.find(b=>b.name==='GLOW')!,seen=brands.find(b=>b.name==='SEEN')!;
 const volume=glow.current.posts&&seen.current.posts?'GLOW published '+glow.current.posts+' posts and SEEN '+seen.current.posts+'. '+(glow.current.total!==null&&seen.current.total!==null?'Recorded interactions: GLOW '+format(glow.current.total)+'; SEEN '+format(seen.current.total)+'. ':'')+'Totals reflect posting volume and platform mix; use within-platform comparisons before ranking performance.':'Both brands need recorded posts in the selected scope for a two-brand comparison. Account and brand filters can intentionally exclude one side.';
 return {brands,platforms,volume,facts,formats:matched,monthly:cohorts(p=>[p.platform,p.brand,p.date.slice(0,7)]),topics:cohorts(p=>[p.platform,p.brand,p.topic||'Unclassified']),locations:cohorts(p=>[p.platform,p.brand,p.location||'No Location']),accounts:cohorts(p=>[p.platform,p.brand,p.account])};
}
