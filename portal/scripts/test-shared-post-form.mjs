import fs from 'node:fs';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/shared-post-form');
const {emptySocialPost,postWithPlatform}=await load('app/social-post-form.tsx');
const {defaultConfig}=await load('app/model.ts');
const {toggleDestination}=await load('lib/public-destinations.ts');
const {recordOperation}=await load('lib/record-operations.ts');
const {publicPortalData}=await load('lib/workspace-service.ts');
const {publicEngagementScore}=await load('lib/public-engagement-ranking.ts');
const config={...defaultConfig,types:['Picture','Reel','Video','Photo Album','Poster','Story'],accounts:['Facebook','Instagram'].map(platform=>({name:platform+' GLOW',platform,brand:'GLOW',active:true,profileUrl:platform==='Facebook'?'https://www.facebook.com/fixture.glow':'https://www.instagram.com/fixture.glow/'}))};
const data={posts:[],followers:[],interactions:[],config};
const post=(id,extra={})=>({...emptySocialPost(),id,platform:'Facebook',account:'Facebook GLOW',brand:'GLOW',date:'2026-11-12',title:id,topic:'Unclassified',type:'Picture',status:'published',...extra});
const removed=['Description or Caption','Reported Engagement Total','Content Features','Features Reviewed','Tagging Reviewed','Campaign','Internal Notes','Verified Followers Generated','Incentive Cost'];
for(let step=0;step<5;step++){
 const renderLoad=testCompiler('.sites-runtime/shared-post-form-step-'+step,{transform:(s,f)=>f==='app/social-post-form.tsx'?s.replace('[step,setStep]=useState(0)',`[step,setStep]=useState(${step})`):s});
 const {default:Form}=await renderLoad('app/social-post-form.tsx');
 for(const platform of ['Facebook','Instagram']){
  const base=post('render',{platform,account:platform+' GLOW',show_on_public_site:true,show_in_stories:true,show_on_programme_page:true,is_workvivo_associated:true,workvivo_category:'General Update'});
  const render=mode=>renderToStaticMarkup(React.createElement(Form,{mode,initial:base,data,busy:false,onSave:async()=>true,onCancel(){}}));
  const add=render('add'),edit=render('edit');
  for(const html of [add,edit]){for(const label of removed)assert(!html.includes(label),label);if(step===2)for(const label of ['Post Information','Media Upload','Featured Media','Image / Gallery','Collaboration','Workvivo','Public Publishing','Automatic Showcases','Not Public','Public Summary','Story Category','Public Article','Programme Page','Workvivo Engagement Statistics'])assert(html.includes(label),label);if(step===4)assert(html.includes('Stories, Programme Page'));}
  assert.equal(add.replaceAll('Add Social Media Post','FORM').replaceAll('Save Post Record','SAVE'),edit.replaceAll('Edit Social Media Post','FORM').replaceAll('Save Changes','SAVE'),'Add/Edit field parity');
 }
}
// Invoke the actual submit handler with isolated hooks at its final step.
const submitLoad=testCompiler('.sites-runtime/shared-post-form-submit',{transform:(s,f)=>f==='app/social-post-form.tsx'?s.replace("import {useRef,useState} from 'react';","const useState=value=>[typeof value==='function'?value():value,()=>{}]; const useRef=value=>({current:value});").replace('[step,setStep]=useState(0)','[step,setStep]=useState(4)').replace('[reviewed,setReviewed]=useState(false)','[reviewed,setReviewed]=useState(true)'):s});
const {default:SubmitForm}=await submitLoad('app/social-post-form.tsx');
function findForm(node){if(!node||typeof node!=='object')return;if(node.type==='form')return node;for(const child of React.Children.toArray(node.props?.children)){const found=findForm(child);if(found)return found;}}
async function submit(initial,mode='add'){let captured;const tree=SubmitForm({mode,initial,data,busy:false,onCancel(){},onSave:async value=>{captured=value;return true;}});await findForm(tree).props.onSubmit({preventDefault(){}});return captured;}
const privatePost=post('private');assert.equal((await submit(privatePost)).show_on_public_site,false);
assert.equal(postWithPlatform(privatePost,'Facebook'),privatePost,'Reselecting the current platform retains its account and readings');
const changed=postWithPlatform({...privatePost,likes:42,reportedMetrics:['likes'],collaborating_account_ids:['saved-account']},'Instagram');
assert.equal(changed.platform,'Instagram');assert.equal(changed.account,'');assert.deepEqual(changed.reportedMetrics,[]);assert.deepEqual(changed.collaborating_account_ids,[]);
const automatic=post('automatic',{...toggleDestination(privatePost,'automatic'),likes:20,comments:3,reportedMetrics:['likes','comments']});
assert.equal((await submit(automatic)).show_on_public_site,true,'Submit must retain explicit choice');
const existing={...automatic,id:'existing',title:'existing',description:'Retained caption',notes:'Retained internal notes',show_on_home_page:true};
assert.deepEqual(await submit(existing,'edit'),existing,'Metadata and identity preserved on untouched edit');
let resolve;let calls=0;const wait=new Promise(r=>resolve=r);const tree=SubmitForm({mode:'add',initial:automatic,data,busy:false,onCancel(){},onSave:async()=>{calls++;await wait;return true;}}),form=findForm(tree);
const first=form.props.onSubmit({preventDefault(){}}),second=form.props.onSubmit({preventDefault(){}});resolve();await Promise.all([first,second]);assert.equal(calls,1,'Prevent duplicate submissions while awaiting save/confirmation');
const records=new Map([['configuration',{id:'configuration',kind:'config',payload:structuredClone(config),updatedAt:'2026-12-01T00:00:00Z'}]]);
const store={readRecords:async kinds=>structuredClone([...records.values()].filter(r=>!kinds||kinds.includes(r.kind))),readAudit:async()=>[],apply:async changes=>{for(const c of changes)if(['upsert','insert'].includes(c.type))records.set(c.record.id,structuredClone(c.record));}};
const save=record=>recordOperation(store,{operation:'save',kind:'posts',record});
for(const p of [privatePost,automatic,post('draft',{show_on_public_site:true,status:'draft'}),post('story',{show_on_public_site:true,show_in_stories:true,show_on_programme_page:true,public_article:'Approved programme article',public_summary:'Public summary'})])await save(await submit(p));
assert.equal(records.get('private').payload.show_on_public_site,false);assert.equal(records.get('automatic').payload.show_on_public_site,true);
const portal=await publicPortalData(store,'2026-12-07');
assert(!portal.stories.some(s=>s.id==='post-private'));assert(!portal.stories.some(s=>s.id==='post-draft'));
assert(portal.stories.some(s=>s.id==='post-automatic'));assert(portal.stories.some(s=>s.id==='post-story'&&s.showInStories&&s.showOnProgramme));
assert.equal(publicEngagementScore(records.get('automatic').payload),23);
await save(await submit({...records.get('automatic').payload,likes:30},'edit'));assert.equal(records.get('automatic').payload.show_on_public_site,true);
await save(await submit({...records.get('private').payload,likes:5,reportedMetrics:['likes']},'edit'));assert.equal(records.get('private').payload.show_on_public_site,false);
assert.equal([...records.values()].filter(r=>r.kind==='posts').length,4,'Editing never creates another post');
const prior=structuredClone(records.get('automatic'));
await save({...prior.payload,public_summary:'Newer approved copy'});
await assert.rejects(()=>recordOperation(store,{operation:'save',kind:'posts',record:{...prior.payload,comments:99},expectedUpdatedAt:prior.updatedAt}),/changed/);
assert.equal(records.get('automatic').payload.public_summary,'Newer approved copy','Stale metric edit cannot overwrite newer public settings');
const manager=fs.readFileSync('app/record-manager.tsx','utf8');assert(manager.includes('mode="edit"'));assert(manager.includes('expectedUpdatedAt:editor.updatedAt??previous?.updatedAt'));
assert(fs.readFileSync('app/api/records/route.ts','utf8').includes('invalidatePublishedPublicData()'));
console.log('PASS shared Add/Edit: all five steps and both platforms; publishing submission/persistence, draft/privacy gates, Stories/Programme, unchanged metadata/IDs, ranking formula, duplicate-submit prevention and cache invalidation path. Isolated records only.');
