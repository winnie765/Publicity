/** Section accent per destination (six-accent colour system, 2026-12-09).
    green Administration/brand, blue Analytics, amber AI & Content,
    teal Followers & Social Media Posts, terracotta Reports, plum
    Workvivo & community. Used for the sidebar active-row tint and the
    page accent class on <main>; labels and routes are unchanged. */
export type SectionAccent='green'|'blue'|'amber'|'teal'|'terracotta'|'plum';
export const workspaceFeatures={
 executive:{label:'Executive Dashboard',href:'/workspace',page:0,accent:'green',purpose:'Management summary and decisions'},
 posts:{label:'Social Media Posts',href:'/workspace/posts',page:16,accent:'teal',purpose:'Create, edit and update recorded posts'},
 analytics:{label:'Analytics Workspace',href:'/workspace/analytics',page:11,accent:'blue',purpose:'Detailed performance, comparisons and data quality'},
 facebook:{label:'Facebook',href:'/workspace/analytics/facebook',page:11,accent:'blue',purpose:'Detailed Facebook performance'},
 instagram:{label:'Instagram',href:'/workspace/analytics/instagram',page:11,accent:'blue',purpose:'Detailed Instagram performance'},
 hits:{label:'Top Hits Intelligence',href:'/workspace/top-hits',page:2,accent:'blue',purpose:'Capped top-ten rankings and recurring features'},
 workvivo:{label:'Workvivo Insights',href:'/workspace/workvivo',page:5,accent:'plum',purpose:'Internal performance and linked interactions'},
 followers:{label:'Followers',href:'/workspace/followers',page:10,accent:'teal',purpose:'Account histories and follower record management'},
 trends:{label:'Industry Trends',href:'/workspace/industry-trends',page:18,accent:'blue',purpose:'Dated external sector sources'},
 analyst:{label:'AI Insights',href:'/workspace/analyst',page:19,accent:'amber',purpose:'Evidence-linked recommendations and follow-up experiments'},
 content:{label:'Content Intelligence',href:'/workspace/content',page:1,accent:'amber',purpose:'Themes, relative performance and content strategy'},
 studio:{label:'AI Content Studio',href:'/workspace/assistant',page:14,accent:'amber',purpose:'Writing and editing reviewed communications drafts'},
 reports:{label:'Reports',href:'/workspace/reports',page:12,accent:'terracotta',purpose:'Generate monthly reporting outputs'},
 reportArchive:{label:'Reports Archive',href:'/workspace/reports/archive',page:12,accent:'terracotta',purpose:'Saved report saved records; accessed within Reports'},
 publicSite:{label:'Public Site Manager',href:'/workspace/site-manager',page:15,accent:'green',purpose:'Manage public content and media'},
 imports:{label:'Data Management',href:'/workspace/import',page:8,accent:'green',purpose:'Workbook review, imports, exports and dataset operations'},
 configuration:{label:'Configuration',href:'/workspace/settings',page:9,accent:'green',purpose:'Shared master data'},
 trash:{label:'Trash & Recycling Bin',href:'/workspace/trash',page:16,accent:'green',purpose:'Recover retained records or confirm permanent deletion'},
 guide:{label:'User Guide',href:'/workspace/user-guide',page:17,accent:'green',purpose:'How to use the product; in the sidebar under Administration'},
 records:{label:'Records & Trash',href:'/workspace/records',page:16,accent:'teal',purpose:'Compatible generic record/archive maintenance'}
} as const;
export type FeatureId=keyof typeof workspaceFeatures;
/** Section accent for a workspace page number (page 16 is shared: posts
    are teal, the trash view is Administration green). */
export function pageAccent(page:number,postsOnly=false,trash=false):SectionAccent{
 if(page===16)return postsOnly?'teal':trash?'green':'teal';
 const byPage:Record<number,SectionAccent>={0:'green',1:'amber',2:'blue',5:'plum',8:'green',9:'green',10:'teal',11:'blue',12:'terracotta',14:'amber',15:'green',17:'green',18:'blue',19:'amber'};
 return byPage[page]??'green';
}
export type WorkspaceRoute={initialPage:number;initialAnalyticsPlatform?:'Facebook'|'Instagram';initialReportsArchive?:boolean;initialRecordsTrash?:boolean;initialPostsOnly?:boolean};
export const workspaceRoutes:Record<string,WorkspaceRoute>=Object.fromEntries(Object.entries(workspaceFeatures).map(([id,f])=>[f.href,{initialPage:f.page,...(id==='posts'?{initialPostsOnly:true}:id==='trash'?{initialRecordsTrash:true}:id==='reportArchive'?{initialReportsArchive:true}:id==='facebook'?{initialAnalyticsPlatform:'Facebook' as const}:id==='instagram'?{initialAnalyticsPlatform:'Instagram' as const}:{})}]));
// Old URLs remain valid. They are aliases, not additional sidebar tools.
for(const [alias,id] of Object.entries({'/workspace/admin':'imports','/workspace/advisor':'studio','/workspace/publishing':'publicSite'} as const))workspaceRoutes[alias]=workspaceRoutes[workspaceFeatures[id].href];
export const settingsFeatureIds:FeatureId[]=[];
export const sidebarFeatureIds:FeatureId[]=['executive','posts','analytics','facebook','instagram','hits','workvivo','followers','trends','analyst','content','studio','reports','publicSite','imports','configuration','trash','guide'];
export const primaryPageRoutes:Record<number,string>=Object.fromEntries(sidebarFeatureIds.filter(id=>!['facebook','instagram','trash'].includes(id)).map(id=>[workspaceFeatures[id].page,workspaceFeatures[id].href]));
primaryPageRoutes[16]=workspaceFeatures.posts.href;primaryPageRoutes[17]=workspaceFeatures.guide.href;

export function workspacePageName(page:number,postsOnly=false,trash=false){if(page===16)return postsOnly?workspaceFeatures.posts.label:trash?workspaceFeatures.trash.label:workspaceFeatures.records.label;if(page===12)return 'Monthly Report Generator';if(page===8)return 'Data Management';return Object.values(workspaceFeatures).find(f=>f.page===page)?.label||'Workspace';}
