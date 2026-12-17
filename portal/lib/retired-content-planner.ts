import type {StoredRecord} from './storage-contract';
// Retention boundaries only. These kinds are no longer an application feature.
export const retiredPlannerKinds=new Set(['content_plan','planner_idea','planner_campaign','planner_note']);
export function isRetiredPlannerRecord(record:StoredRecord){
 return retiredPlannerKinds.has(record.kind)||(['trash','archive'].includes(record.kind)&&retiredPlannerKinds.has(record.payload.original?.kind));
}
export function retiredPlannerPath(path:string){
 return ['/planner','/content-planner','/workspace/planner','/workspace/content-planner','/api/planner-intelligence','/api/content-planner','/workspace/content','/workspace/assistant','/workspace/advisor','/api/content-studio','/workspace/user-guide','/workspace/analyst'].some(prefix=>path===prefix||path.startsWith(prefix+'/'));
}
