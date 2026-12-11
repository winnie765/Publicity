import {plainInsightText} from './insight-language';
export {analyticsLabel} from './insight-language';
import {keyFindingPresentation} from './key-finding-presentation';
import type {Finding} from './executive-intelligence';
import type {dashboardView} from '../app/dashboard-intelligence';
import type {executiveIntelligence} from './executive-intelligence';

/** Presentation only. Never apply this to original titles, stored records or AI evidence. */
export const interactionDefinitionText='Interactions use the recorded likes or reactions, comments, shares and saves, or a recorded platform total. Views and followers are separate. Missing figures are not counted as zero.';
const number=(value:number)=>new Intl.NumberFormat('en-SG',{maximumFractionDigits:1}).format(value);
export function findingMeaning(finding:Finding){
 if(finding.conflict)return 'Resolve conflicting records before interpreting a change.';
 if(finding.leadingPost&&!finding.leadingPost.comparisonEligible)return 'This is a ranking of recorded totals. It does not establish outperformance against similar posts.';
 if(finding.kind==='quality')return 'Missing figures limit the comparison. They do not mean that a post received no response.';
 if(finding.baselineType==='Within-period brand cohort')return "This compares one post type on one platform, not each brand's overall performance.";
 if(finding.baselineType==='Matched internal content groups')return 'This difference applies to the similar posts included in the comparison.';
 if(finding.kind==='pattern')return 'The records show a difference but do not establish why it occurred.';
 if(finding.metric==='Followers')return 'This is the net difference between recorded account totals, not a count of new followers.';
 if(/views/i.test(finding.metric))return 'Views count recorded viewing activity, not unique people.';
 if(/posts/i.test(finding.metric))return 'This compares publishing volume, not the response from the audience.';
 if(/average/i.test(finding.metric))return 'A per-post average helps separate recorded response from changes in posting volume.';
 if(/stakeholder/i.test(finding.metric))return 'These are logged stakeholder actions, separate from total audience interactions.';
 return 'The total depends on posting volume and the response recorded for measured posts.';
}
export type ManagementBriefing={period:string;scope:string;items:{title:string;text:string;source?:Finding}[]};
export function managementBriefing(view:ReturnType<typeof dashboardView>,analysis?:ReturnType<typeof executiveIntelligence>):ManagementBriefing{
 const stats=view.stats;
 const findings=(analysis?.findings||[]).filter(f=>f.platform!=='Workvivo'&&!f.conflict);
 const achievement=findings.find(f=>f.kind!=='quality'&&f.category==='improved');
 const attention=findings.find(f=>f.kind==='quality')||findings.find(f=>f.category==='declined');
 const next=attention||achievement;
 let overall=stats.posts?`${number(stats.posts)} Facebook and Instagram posts were published. `:'No published Facebook or Instagram posts match this selection. ';
 overall+=stats.measured?`${number(stats.engagement)} interactions were recorded across ${number(stats.measured)} posts with measurements. The average was ${number(stats.average!)} interactions per post with recorded measurements.`:'No interaction counts are available, so an interaction total or average cannot be reported.';
 const movement=view.changes.engagement;
 if(movement.delta!==null)overall+=` Recorded interactions ${movement.delta>0?'increased by':movement.delta<0?'decreased by':'were unchanged at'} ${number(Math.abs(movement.delta===0?stats.engagement:movement.delta))}${movement.delta===0?'':' compared with the previous comparable period'}.`;
 return {period:view.previous.summary+' | '+view.start+' to '+view.end+'; comparison '+view.previous.start+' to '+view.previous.end,scope:[analysis?.filters.platform||'Facebook and Instagram',analysis?.filters.brand,analysis?.filters.account,analysis?.filters.location].filter(Boolean).join(' / '),items:[
  {title:'Overall Performance',text:overall},
  {title:'Main Achievements',text:achievement?keyFindingPresentation(achievement).result:'No improvement met the existing fair-comparison checks for this selection. This is not evidence that performance was poor.',source:achievement},
  {title:'Areas for Improvement',text:attention?keyFindingPresentation(attention).result:stats.posts===0?'Add or select published records before drawing conclusions.':'No supported decline or missing-interaction finding was identified. Review the Data Quality section for other incomplete fields.',source:attention},
  {title:'Recommended Next Steps',text:next?keyFindingPresentation(next).action||plainInsightText(next.action):stats.measured?'Review the strongest source posts within each platform. Use a fair comparison before deciding which content to repeat.':'Record available interaction counts from the original platforms. Leave figures blank when they are unknown.',source:next},
 ]};
}
export function managementBriefingText(briefing:ManagementBriefing){return ['Tzu Chi Community Care','Management Summary',briefing.period,briefing.scope,...briefing.items.flatMap(item=>[item.title,item.text]),'Calculated from saved records. Observed differences do not prove their causes.'].join('\n\n');}

/** Uses already calculated monthly values; no follower calculation is repeated. */
export function followerMonthExplanation(selection:string,month:string|undefined,total:number|null|undefined,change:number|null|undefined,percentage:number|null|undefined){
 if(total==null)return 'No verified monthly follower total is available for '+selection+'. Add or check the account record before assessing growth.';
 const label=month&&/^\d{4}-\d{2}$/.test(month)?new Date(month+'-01T12:00:00Z').toLocaleDateString('en-SG',{month:'long',year:'numeric',timeZone:'Asia/Singapore'}):month||'the latest recorded month';
 return `${selection} recorded ${number(total)} total followers for ${label}. `+(change==null?'There is no suitable previous-month record for a monthly change.':change===0?'The total was unchanged from the previous month.':`This was ${number(Math.abs(change))} ${change>0?'more':'fewer'} followers than the previous month.`)+(percentage==null?' A growth percentage is not available without a positive previous-month total.':` The monthly change was ${percentage>0?'+':''}${number(percentage)}%.`);
}
