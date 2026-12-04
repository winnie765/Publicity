import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/brand-website-tests');
const {brandWebsite}=await load('lib/brand-website.ts'),{cmsAction,cmsState}=await load('lib/site-manager-service.ts'),{publicPortalData}=await load('lib/workspace-service.ts'),{defaultConfig}=await load('app/model.ts'),{default:Showcase}=await load('app/programme-showcase.tsx');
for(const value of ['javascript:alert(1)','data:text/html,x','http://example.com','https://','https://user:secret@example.com','https://example.com\\bad','not a link','https://example.com/a b'])assert.throws(()=>brandWebsite(value),/HTTPS/);
assert.equal(brandWebsite('  https://seen.example.org/path  '),'https://seen.example.org/path');assert.equal(brandWebsite('  '),'');
const rows=new Map([['configuration',{id:'configuration',kind:'config',payload:{...structuredClone(defaultConfig),brands:['SEEN','GLOW','Longevity Courtyard','Gym Tonic','P3H','Future Brand']},updatedAt:'2026-12-01T00:00:00.000Z'}]]),audit=[];
const store={readRecords:async kinds=>[...rows.values()].filter(r=>!kinds||kinds.includes(r.kind)),readRecord:async id=>rows.get(id),readAudit:async()=>audit,apply:async changes=>{for(const c of changes){if(c.type==='upsert'||c.type==='insert')rows.set(c.record.id,structuredClone(c.record));if(c.type==='delete')rows.delete(c.id);if(c.type==='audit')audit.push(c.entry);}}};
await cmsState(store);const originalConfig=structuredClone(rows.get('configuration'));
const seen=[...rows.values()].find(r=>r.kind==='programme_profile'&&r.payload.brand==='SEEN'),glow=[...rows.values()].find(r=>r.kind==='programme_profile'&&r.payload.brand==='GLOW');assert(seen&&glow);
const save=async(row,url,action='publish')=>cmsAction(store,{kind:'programme',action,baseUpdatedAt:rows.get(row.id).updatedAt,record:{...rows.get(row.id).payload,officialWebsiteUrl:url}});
await save(seen,'https://seen.example.org','draft');assert(!((await publicPortalData(store)).programmes.find(p=>p.brand==='SEEN').officialWebsiteUrl));assert.equal((await cmsState(store)).drafts.find(d=>d.record.id===seen.id).record.officialWebsiteUrl,'https://seen.example.org/');
await save(seen,'https://seen.example.org');await save(glow,'https://glow.example.org');
let data=await publicPortalData(store),html=renderToStaticMarkup(React.createElement(Showcase,{data,renderStories:()=>null}));assert(html.includes('https://seen.example.org/'));assert(html.includes('https://glow.example.org/'));assert.equal((html.match(/class="ps-brand-website"/g)||[]).length,2);assert(html.includes('target="_blank" rel="noopener noreferrer"'));assert.equal(rows.get(seen.id).payload.brand,'SEEN');
await assert.rejects(()=>save(seen,'javascript:alert(1)'),/HTTPS/);
await save(seen,'https://replacement.example.org');data=await publicPortalData(store);assert.equal(data.programmes.find(p=>p.brand==='SEEN').officialWebsiteUrl,'https://replacement.example.org/');
await save(seen,'');data=await publicPortalData(store);assert.equal(data.programmes.find(p=>p.brand==='SEEN').officialWebsiteUrl,'');assert.equal(data.programmes.find(p=>p.brand==='GLOW').officialWebsiteUrl,'https://glow.example.org/');
html=renderToStaticMarkup(React.createElement(Showcase,{data,renderStories:()=>null}));assert(!html.includes('replacement.example.org'));assert.equal((html.match(/class="ps-brand-website"/g)||[]).length,1);
assert.equal([...rows.values()].filter(r=>r.kind==='programme_profile'&&r.payload.brand==='SEEN').length,1);
for(const brand of ['Gym Tonic','P3H','Future Brand']){await cmsAction(store,{kind:'programme',action:'publish',record:{id:'website-'+brand.replaceAll(' ',''),brand,published:true,officialWebsiteUrl:'https://future.example.org',focusAreas:[]}});assert((await publicPortalData(store)).programmes.some(p=>p.brand===brand&&p.officialWebsiteUrl==='https://future.example.org/'));}
assert.deepEqual(rows.get('configuration'),originalConfig,'Configuration and social-media account links are unchanged');
console.log('PASS: HTTPS validation, independent brands, saved draft isolation/reopening, publication, replacement/clearing, public button security, stable IDs, unchanged social-account configuration and future brands. Isolated records only.');

