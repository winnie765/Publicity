import fs from 'node:fs';import assert from 'node:assert/strict';import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/planner-removal-tests'),{retiredPlannerPath,isRetiredPlannerRecord}=await load('lib/retired-content-planner.ts');
for(const path of ['/planner','/workspace/planner','/workspace/planner/calendar','/content-planner','/api/planner-intelligence','/api/content-planner'])assert(retiredPlannerPath(path));
for(const path of ['/workspace/content-studio','/workspace/posts','/api/content-writing','/workspace/reports','/'])assert(!retiredPlannerPath(path));
for(const kind of ['content_plan','planner_idea','planner_campaign','planner_note']){assert(isRetiredPlannerRecord({kind}));assert(isRetiredPlannerRecord({kind:'trash',payload:{original:{kind}}}));assert(isRetiredPlannerRecord({kind:'archive',payload:{original:{kind}}}));}
for(const file of ['app/content-planner.tsx','app/content-creation-studio.tsx','app/planner-strategy.tsx','app/content-strategy-actions.ts','app/api/planner-intelligence/route.ts','app/workspace/planner/page.tsx','lib/planner-records.ts','lib/planner-intelligence.ts'])assert(!fs.existsSync(file),file);
for(const file of ['app/portal.tsx','app/workspace-navigation.tsx','app/ai-content-studio.tsx','app/industry-trends.tsx','app/public-post-intelligence.tsx','app/social-analyst.tsx','lib/user-guide.ts'])assert(!/Content Planner|workspace\/planner|saveContentIdea|onPlan=/.test(fs.readFileSync(file,'utf8')),file);
const studio=fs.readFileSync('app/ai-content-studio.tsx','utf8');assert(studio.includes('Copy')&&studio.includes('Download'));assert(fs.existsSync('app/api/content-writing/route.ts'));
const middleware=fs.readFileSync('middleware.ts','utf8');assert(middleware.indexOf('retiredPlannerPath(path)')<middleware.indexOf('!await authenticated(request)'));assert(middleware.includes("status:404"));
await import('./test-record-management.mjs');
console.log('PASS: retired paths, removed modules, live navigation and AI Studio isolation, retained historical rows and recovery copies. No production storage used.');
