import type {ChartBrief,GrowthMode} from '../analytics-decision';
export const scopes=['executive','social','content','top-hits','stakeholders','brands','workvivo','followers','outreach','insights'] as const;
export type Scope=typeof scopes[number]|'monthly-report'|'post-performance'|'content-strategy'|'industry-trends'|'social-analyst';
export type Filters={comparison?:GrowthMode;start?:string;end?:string;brand?:string;platform?:string;account?:string;location?:string;followerView?:'account'|'brand';followerSelection?:string};
export type Fact={id:string;label:string;text:string};
export type EvidenceText={text:string;evidenceIds:string[]};
export type Recommendation={recommendation:string;reasoning:string;evidenceIds:string[]};
export const insightCategories=['content','growth','stakeholder','top-hits','recommendation','opportunity'] as const;
export type InsightCategory=typeof insightCategories[number];
export type TrendOpportunity={brand:string;brandRelevance:string;platform:'Facebook'|'Instagram';format:string;idea:string;caption:string};
export type StrategyInsight={trendOpportunity?:TrendOpportunity;category?:InsightCategory;title?:string;finding:string;explanation:string;recommendation:string;evidenceIds:string[];expectedImpact?:string;confidenceLevel?:'Limited'|'Moderate'|'High'|'Medium'|'Low';confidenceReason?:string;possibleFactors?:string[]};
export type IntelligenceReport={summary:EvidenceText;insights:StrategyInsight[];chartInsights?:(StrategyInsight&{chartId:string})[];sectionSummaries?:Record<string,EvidenceText>;limitations:string[]};
export type EvidencePack={industryContext?:{brands:string[];formats:string[]};version:string;scope:Scope;filters:Filters;facts:Fact[];limitations:string[];plannerContext?:boolean;chartBriefs?:ChartBrief[]};
export type AIResponse={mode:'gemini'|'calculated';serviceMessage?:string;reason?:'not_configured'|'unavailable'|'busy'|'no_data';model:string|null;generatedAt:string;cached:boolean;report:IntelligenceReport;facts:Fact[]};
export interface IntelligenceProvider {name:string;model:string;interpret(pack:EvidencePack):Promise<IntelligenceReport>}
export interface AICache {read(key:string):Promise<{payload:string;expiresAt:number}|null>;reserve(key:string,now:number,dailyLimit:number):Promise<string|null>;save(key:string,token:string,payload:string,expiresAt:number):Promise<void>;release(key:string,token:string,expiresAt:number):Promise<void>}
