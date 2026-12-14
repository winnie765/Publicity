import {publicationImagePositions,linkedImagePositionPatch} from './linked-image-position';
import {validateImagePosition,type ImagePosition} from './image-position';
import {rankPublicPosts} from './public-engagement-ranking';
import {monthlyPublicSelection,featuredPublicIds,isMonthlySelectionId} from './public-monthly-selection';
import {publicMediaUrls} from './public-media-urls';
import {validImageDimensions,type ImageDimensions} from './image-dimensions';
import {validateSocialDisplayLayout,validateSocialBrandOrder,socialPublicBrandOrder} from './social-display-layout';
import {publicAccountBindings,resolvedPublicSocialLinks,validatePublicAccountRefs} from './public-account-links';
import {publicPostPerformance} from './public-post-performance';
import {publicContentShowcases} from './public-content-showcases';
import type {BrandPageFields} from './brand-pages';
import {authoredBrandPage} from './brand-pages';
import {brandPagesMarker} from './brand-pages';


import {originalPostUrl} from './original-post-url';
import {videoUrl} from './video-media';
import {validateContent} from './content-media';
import {validatePageCopy} from './public-page-copy';
import {publicBrandWebsite} from './brand-website';
import {publishingFields,programmeExtras,publicLink,type PublishingFields} from './cms-fields';
import type {Storage} from './storage-contract';
import {loadData} from './data-service';
import {defaultPublicHome,publicHomeFields,validateManagedValues,validateSocialAccounts,validateAdditionalValues,type PublicHomeSettings} from './public-site-config';
import {assetKey,databaseImageSource,safeContentImage,validateGallery,validatePublicImages,type GalleryImage} from './content-media';
export type Publication=PublishingFields&{imagePosition?:ImagePosition;media_type?:'image'|'video';media_url?:string;standalone?:boolean;brand?:string;publicSource?:boolean;id:string;postId:string;title:string;summary:string;body?:string;imageUrl:string;imageAlt?:string;thumbnailUrl?:string;gallery?:GalleryImage[];section:string;featured:boolean;featuredStory?:boolean;showInStories?:boolean;showOnProgramme?:boolean;published:boolean};
export type Impact={partnershipActivities?:number|null;id:string;date:string;period:string;programmes:number|null;activities:number|null;participants?:number|null;events?:number|null;volunteers:number|null;communityReach:number|null;source:string;published:boolean};
export type PublicEvent=PublishingFields&{id:string;title:string;date:string;location:string;summary:string;imageUrl:string;imageAlt?:string;thumbnailUrl?:string;gallery?:GalleryImage[];brand:string;url:string;published:boolean};
export type PublicPartner=PublishingFields&{description?:string;id:string;title:string;imageUrl:string;url:string;published:boolean};
export type ProgrammeProfile=PublishingFields&BrandPageFields&{descriptionSource?:string;title?:string;imageAlt?:string;thumbnailUrl?:string;gallery?:GalleryImage[];highlightIds?:string[];id:string;brand:string;overview:string;imageUrl:string;published:boolean};
export const storySections=['Community','Senior','Volunteer','Health Promotion','HHP','AAC','Success Story','Caregiver','Event','Programme'];
const text=(value:unknown,max:number,required=false,label?:string)=>{if(typeof value!=='string')throw Error(label?'Enter valid text for '+label+'.':'Check the required text fields and their length.');if(value.length>max)throw Error(label?label+' must be '+max+' characters or fewer.':'Check the required text fields and their length.');if(required&&!value.trim())throw Error(label?'Enter '+label+' before publishing this brand page.':'Check the required text fields and their length.');return value.trim();};
const date=(value:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw Error('Choose a valid calendar date.');return value;};
export function safeImage(value:string){return safeContentImage(value)}
export function safeSocialLink(value:string){try{const u=new URL(value);return u.protocol==='https:'&&['facebook.com','www.facebook.com','m.facebook.com','fb.watch','instagram.com','www.instagram.com'].includes(u.hostname)?u.href:'';}catch{return '';}}
export async function workspaceRecords(store:Storage){const rows=await store.readRecords(['config','public_content','community_impact','public_event','public_partner','programme_profile','public_home']);return {publications:rows.filter(r=>r.kind==='public_content').map(r=>r.payload as Publication),impacts:rows.filter(r=>r.kind==='community_impact').map(r=>r.payload as Impact),events:rows.filter(r=>r.kind==='public_event').map(r=>r.payload as PublicEvent),partners:rows.filter(r=>r.kind==='public_partner').map(r=>r.payload as PublicPartner),programmes:rows.filter(r=>r.kind==='programme_profile').map(r=>authoredBrandPage(r.payload as ProgrammeProfile)),home:rows.find(r=>r.kind==='public_home'&&r.id===defaultPublicHome.id)?.payload as PublicHomeSettings|undefined};}
export async function saveWorkspaceRecord(store:Storage,body:any){

 const kinds:Record<string,string>={publication:'public_content',impact:'community_impact',event:'public_event',partner:'public_partner',programme:'programme_profile',home:'public_home'},kind=kinds[body?.kind];if(!kind||!['save','delete'].includes(body?.action))throw Error('Choose a supported Workspace action.');
 let input=body.record;if(!input||typeof input.id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(input.id))throw Error('Invalid Workspace record.');
 if(isMonthlySelectionId(input.id))throw Error('Public monthly selections are managed automatically.');
 if(typeof input.id==='string'&&/^(workspace-(user|email|session|attempt)-|workspace-account-administration-lock$)/.test(input.id))throw Error('Authentication records cannot be changed through business-data actions.'); const rows=await store.readRecords(),existing=rows.find(r=>r.id===input.id);if(existing&&existing.kind!==kind)throw Error('This ID belongs to another record type.');
 input={...existing?.payload,...input};
 const now=new Date().toISOString(),audit={type:'audit' as const,entry:{id:crypto.randomUUID(),actor:'Workspace staff',action:body.action+' '+kind,record_id:input.id,date:now}};
 if(body.action==='delete'){
 await store.apply([{type:'delete',id:input.id,kind},audit]);return {ok:true};}

 let record:Publication|Impact|PublicEvent|PublicPartner|ProgrammeProfile|PublicHomeSettings;
 if(kind==='public_home'){
  if(input.id!==defaultPublicHome.id)throw Error('Choose the existing home page settings.');
  const home={...defaultPublicHome};for(const key of publicHomeFields)home[key]=text(input[key]??defaultPublicHome[key],key==='heroImageUrl'||key.endsWith('Link')?2000:key.endsWith('Title')?300:1800,key!=='heroImageUrl'&&!/^(facebook|instagram).*Link$/.test(key));
  if(input.showcasePostCount!==undefined&&![3,6,9,12].includes(input.showcasePostCount))throw Error('Choose 3, 6, 9 or 12 posts.');if(input.showcasePostCount!==undefined)home.showcasePostCount=input.showcasePostCount;if(input.showcasesEnabled!==undefined&&typeof input.showcasesEnabled!=='boolean')throw Error('Choose a valid automatic showcase setting.');for(const [key,max] of [['showcaseTitle',300],['showcaseDescription',1800]] as const){if(input[key]!==undefined&&(typeof input[key]!=='string'||input[key].length>max))throw Error('Check the content showcase heading and description.');home[key]=input[key]?.trim()??defaultPublicHome[key];}if(input.featuredPostIds!==undefined){if(!Array.isArray(input.featuredPostIds)||input.featuredPostIds.length>100||input.featuredPostIds.some((id:unknown)=>typeof id!=='string'||id.length>250))throw Error('Choose valid published Featured Posts.');home.featuredPostIds=[...new Set(input.featuredPostIds as string[])];}else if(existing?.payload.featuredPostIds)home.featuredPostIds=existing.payload.featuredPostIds;home.showcasesEnabled=input.showcasesEnabled!==false;home.heroVisible=input.heroVisible!==false;home.heroSlides=input.heroSlides===undefined?undefined:validateGallery(input.heroSlides);validatePublicImages((home.heroSlides||[]).flatMap(image=>[image.url,image.thumbnail||'']));home.values=validateManagedValues(input.values);home.socialAccounts=validateSocialAccounts(existing?.payload.socialAccounts);
  // Legacy source copies are retained for migration only, never edited by the new publisher.
  for(const key of publicHomeFields.filter(k=>/^(facebook|instagram)/.test(k)))home[key]=existing?.payload[key]??defaultPublicHome[key];
  const accountConfig=(await loadData(store,'config')).config,bindings=publicAccountBindings(existing?.payload||defaultPublicHome,accountConfig);
  home.socialAccountRefs=validatePublicAccountRefs(input.socialAccountRefs??bindings.refs,accountConfig,bindings.refs.map(ref=>ref.accountId));
  const requestedPending=validateSocialAccounts(input.socialLegacyPending??bindings.pending)||[];
  if(requestedPending.some(p=>!bindings.pending.some(old=>old.label===p.label&&old.platform===p.platform&&old.url===p.url)))throw Error('Legacy links are read-only. Manage profile URLs in Configuration.');
  home.socialLegacyPending=requestedPending;
  home.socialLayout=validateSocialDisplayLayout(input.socialLayout===undefined?(existing?'platform':'brand'):input.socialLayout);home.socialBrandOrder=validateSocialBrandOrder(input.socialBrandOrder,accountConfig,existing?.payload.socialBrandOrder||[]);
  home.additionalValues=validateAdditionalValues(input.additionalValues);validatePublicImages([home.heroImageUrl]);if(home.heroImageUrl&&!safeImage(home.heroImageUrl))throw Error('Use a public HTTPS banner image URL.');home.pageCopy=validatePageCopy(input.pageCopy);for(const key of publicHomeFields.filter(key=>key.endsWith('Link')))if(home[key]&&!publicLink(home[key]))throw Error('Use a local page path or HTTPS link.');record=home;
 }else if(kind==='public_content'){
  const data=await loadData(store),standalone=input.standalone===true,post=standalone?undefined:data.posts.find(p=>p.id===input.postId);
  if(!standalone&&(!post||post.status==='draft'||!['Facebook','Instagram','Workvivo'].includes(post.platform)||post.platform==='Workvivo'&&input.publicSource!==true))throw Error('Choose a published post. Workvivo requires an explicitly approved public excerpt.');
  const brand=standalone?text(input.brand,100,true):post!.brand;if(standalone&&!data.config.brands.includes(brand))throw Error('Choose a configured brand.');
  const imageUrl=text(input.imageUrl??'',2000);if(imageUrl&&!safeImage(imageUrl))throw Error('Use an uploaded image or HTTPS image URL.');if(!storySections.includes(input.section)||typeof input.featured!=='boolean'||typeof input.published!=='boolean')throw Error('Choose a story section and visibility.');
  if(!standalone&&rows.some(r=>r.kind===kind&&r.id!==input.id&&r.payload.postId===post!.id))throw Error('This post already has a public story. Edit that story instead.');
  const thumbnailUrl=text(input.thumbnailUrl??'',2000);if(thumbnailUrl&&!safeImage(thumbnailUrl))throw Error('Choose a valid thumbnail.');const gallery=validateGallery(input.gallery);validatePublicImages([imageUrl,thumbnailUrl,...gallery.flatMap(g=>[g.url,g.thumbnail||''])]);
  validateContent({media_type:input.media_type,media_url:input.media_url},'Facebook');
  record={media_type:input.media_type||'image',media_url:videoUrl(input.media_url),...publishingFields(input),publicSource:true,standalone,brand,id:input.id,postId:post?.id||'',title:text(input.title,300,true),summary:text(input.summary,1800,true),body:text(input.body??'',20000),imagePosition:validateImagePosition(input.imagePosition),imageUrl,thumbnailUrl,imageAlt:text(input.imageAlt??'',500),gallery,section:input.section,featured:input.featured,published:input.published};
 }else if(['public_event','public_partner','programme_profile'].includes(kind)){
  if(typeof input.published!=='boolean')throw Error('Choose a publication status.');
  const imageUrl=text(input.imageUrl??'',2000);if(imageUrl&&!safeImage(imageUrl))throw Error('Use a public HTTPS image URL.');
  const thumbnailUrl=text(input.thumbnailUrl??'',2000);if(thumbnailUrl&&!safeImage(thumbnailUrl))throw Error('Choose a valid thumbnail.');const gallery=validateGallery(input.gallery);validatePublicImages([imageUrl,thumbnailUrl,...gallery.flatMap(g=>[g.url,g.thumbnail||''])]);const base={...publishingFields(input),id:input.id,imageUrl,published:input.published};
  if(kind==='programme_profile'){
   const data=await loadData(store),brand=text(input.brand,100,true,'Brand');if(!data.config.brands.includes(brand))throw Error('Choose a configured brand.');
   record={...base,...programmeExtras(input),descriptionSource:'user',title:text(input.title??'',300,false,'Title'),imageAlt:text(input.imageAlt??'',500,false,'Image description'),thumbnailUrl,brand,overview:text(input.overview??'',5000,false,'Description')};
  }else{
   const url=text(input.url??'',2000);if(url&&!safeImage(url))throw Error('Use an HTTPS website link.');
   if(kind==='public_partner'){
    record={...base,title:text(input.title,150,true),description:text(input.description??'',1800),url};
   }else{
    const data=await loadData(store),brand=text(input.brand??'',100);if(brand&&!data.config.brands.includes(brand))throw Error('Choose a configured brand.');
    record={...base,title:text(input.title,300,true),date:date(input.date),location:text(input.location,300,true),summary:text(input.summary,1800,true),imageAlt:text(input.imageAlt??'',500),thumbnailUrl,gallery,brand,url};
   }
  }
 }else{
  const count=(key:string)=>{const v=input[key];if(v===null||v==='')return null;if(!Number.isInteger(v)||v<0||v>1e9)throw Error('Impact figures must be non-negative whole numbers, or left unavailable.');return v;};
  if(typeof input.published!=='boolean')throw Error('Choose a publication status.');record={id:input.id,date:date(input.date),period:text(input.period,150,true),programmes:count('programmes'),activities:count('activities'),participants:input.participants===undefined?null:count('participants'),events:input.events===undefined?null:count('events'),partnershipActivities:input.partnershipActivities===undefined?null:count('partnershipActivities'),volunteers:count('volunteers'),communityReach:count('communityReach'),source:text(input.source,1800,true),published:input.published};
 }
 const linkedChanges:import('./storage-contract').Change[]=[];
 if(kind==='public_content'){const publication=record as Publication,source=rows.find(row=>row.kind==='posts'&&row.id===publication.postId);if(source){const patch=linkedImagePositionPatch(source.payload,publication);if(Object.keys(patch).length)linkedChanges.push({type:'upsert',record:{...source,payload:{...source.payload,...patch},updatedAt:now}});}}
 await store.apply([{type:'upsert',record:{id:record.id,kind,payload:record,updatedAt:now}},...linkedChanges,audit]);return {ok:true};
}
export async function publicPortalData(store:Storage,today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Singapore'}),includeScheduled=false,onTiming?:(value:{readMs:number;transformMs:number})=>void){
 const started=performance.now();
 const [brandRows,audit]=await Promise.all([store.readRecords(['config','posts','public_content','community_impact','public_event','public_partner','programme_profile','public_home','cms_initialization']),store.readAudit()]),readAt=performance.now(),snapshot={...store,readRecords:async()=>brandRows,readAudit:async()=>audit};
 const data=await loadData(snapshot),{publications,impacts,events,partners,programmes,home}=await workspaceRecords(snapshot);
 const initialized=brandRows.find(r=>r.id===brandPagesMarker)?.payload.brands||[];
 const eligible=data.posts.filter(p=>p.status!=='draft'&&['Facebook','Instagram','Workvivo'].includes(p.platform));
 const legacy=publications.filter(p=>p.published&&(includeScheduled||(p.publishDate||eligible.find(post=>post.id===p.postId)?.date||today)<=today)).flatMap(p=>{
  const post=p.standalone?undefined:eligible.find(post=>post.id===p.postId&&(post.platform!=='Workvivo'||p.publicSource===true)&&(post.show_on_public_site===undefined||p.publicSource===true));
  if(!p.standalone&&!post)return [];
  return [{media_type:p.media_type||'image',media_url:p.media_type==='video'?videoUrl(p.media_url):'',id:p.id,title:p.title,summary:p.summary,body:p.body||'',bodyFormat:p.bodyFormat||'plain',author:p.author||'',imagePosition:validateImagePosition(publicationImagePositions(p,post).imagePosition),imageUrl:databaseImageSource(p.imageUrl),thumbnailUrl:databaseImageSource(p.thumbnailUrl||p.imageUrl),imageAlt:p.imageAlt||p.title,gallery:validateGallery(publicationImagePositions(p,post).gallery),section:p.section,featured:p.featured,featuredStory:p.featuredStory??p.featured,showInStories:p.showInStories??true,showOnProgramme:p.showOnProgramme??true,pinned:p.pinned===true,featuredContent:p.featuredContent===true,sortOrder:p.sortOrder??0,brand:(post?.brand||p.brand)==='Unclassified'?'Community Care':post?.brand||p.brand||'Community Care',platform:post?.platform||'Community',date:p.publishDate||post?.date||today,url:post&&post.platform!=='Workvivo'?safeSocialLink(originalPostUrl(post))||safeSocialLink(post.url):''}];
 });
 const direct=eligible.filter(p=>p.platform!=='Workvivo'&&(includeScheduled||p.date<=today)&&p.show_on_public_site!==false&&(p.status==='published'||p.show_on_public_site===true||p.show_on_home_page===true||p.show_in_community_highlights===true||p.show_in_stories===true||p.show_on_programme_page===true)&&!publications.some(story=>story.postId===p.id&&story.publicSource===true&&typeof story.published==='boolean')).map(p=>({media_type:p.media_type||'image',media_url:p.media_type==='video'?videoUrl(p.media_url):'',id:'post-'+p.id,title:p.title,summary:p.public_summary?.trim()||'',body:p.public_article||'',bodyFormat:'plain',author:'',imagePosition:validateImagePosition(p.featured_image_position),imageUrl:databaseImageSource(p.featured_image_url||''),thumbnailUrl:databaseImageSource(p.thumbnail_url||p.featured_image_url||''),imageAlt:p.featured_image_alt_text||p.title,gallery:validateGallery(p.gallery_images),section:p.public_category||'Community',featured:p.show_in_community_highlights===true,featuredStory:p.show_on_home_page===true,showInStories:p.show_in_stories===true,showOnProgramme:p.show_on_programme_page===true,pinned:false,featuredContent:false,sortOrder:0,brand:p.brand==='Unclassified'?'Community Care':p.brand,platform:p.platform,date:p.date,url:safeSocialLink(originalPostUrl(p))||safeSocialLink(p.url)}));
 const publicEvents=events.filter(e=>e.published&&e.date>=today&&(includeScheduled||!e.publishDate||e.publishDate<=today)).map(e=>({id:e.id,title:e.title,date:e.date,location:e.location,summary:e.summary,imageUrl:databaseImageSource(e.imageUrl),imageAlt:e.imageAlt||e.title,thumbnailUrl:databaseImageSource(e.thumbnailUrl||e.imageUrl),gallery:validateGallery(e.gallery),brand:e.brand,url:databaseImageSource(e.url),featuredStory:e.featuredStory??true,featured:e.featured===true,showInStories:e.showInStories===true,showOnProgramme:e.showOnProgramme??true,featuredContent:e.featuredContent===true,pinned:e.pinned===true}));
 const eventStories=publicEvents.filter(e=>e.showInStories||e.featured).map(e=>({media_type:'image' as const,media_url:'',id:'event-'+e.id,title:e.title,summary:e.summary,body:e.summary,bodyFormat:'plain',author:'',imageUrl:e.imageUrl,thumbnailUrl:e.thumbnailUrl,imageAlt:e.imageAlt,gallery:e.gallery,section:'Event',featured:e.featured,featuredStory:e.featuredStory,showInStories:e.showInStories,showOnProgramme:e.showOnProgramme,pinned:e.pinned,featuredContent:e.featuredContent,sortOrder:0,brand:e.brand||'Community Care',platform:'Community',date:e.date,url:e.url}));
 const stories=[...legacy,...direct,...eventStories].sort((a,b)=>Number(b.pinned)-Number(a.pinned)||Number(b.featuredContent)-Number(a.featuredContent)||a.sortOrder-b.sortOrder||b.date.localeCompare(a.date));
 const sourcePostIds=new Map(publications.filter(p=>p.postId).map(p=>[p.id,p.postId]));
 const publicIds=new Set(stories.filter(story=>['Facebook','Instagram'].includes(story.platform)).map(story=>sourcePostIds.get(story.id)||(story.id.startsWith('post-')?story.id.slice(5):'')));
 const publicPosts=data.posts.filter(post=>publicIds.has(post.id)&&['Facebook','Instagram'].includes(post.platform)&&post.status!=='draft'&&post.date<=today),performanceFor=publicPostPerformance(publicPosts),publicPostById=new Map(publicPosts.map(post=>[post.id,post]));
 const publicStories=stories.map(story=>{const post=publicPostById.get(sourcePostIds.get(story.id)||(story.id.startsWith('post-')?story.id.slice(5):''));return post?{...story,performance:performanceFor(post)}:story;});
 const latest=impacts.filter(i=>i.published&&i.date<=today).sort((a,b)=>b.date.localeCompare(a.date))[0];
 const publicSocialAccounts=resolvedPublicSocialLinks(home||defaultPublicHome,data.config);
 const publicHome={...defaultPublicHome,featuredPostIds:home?.featuredPostIds,showcasesEnabled:home?.showcasesEnabled!==false,showcaseTitle:home?.showcaseTitle??defaultPublicHome.showcaseTitle,showcaseDescription:home?.showcaseDescription??'',heroVisible:home?.heroVisible!==false,heroSlides:home?.heroSlides===undefined?undefined:validateGallery(home.heroSlides),values:validateManagedValues(home?.values),socialAccounts:publicSocialAccounts,socialLayout:validateSocialDisplayLayout(home?.socialLayout),socialPublicBrandOrder:socialPublicBrandOrder(home||defaultPublicHome,data.config).filter(brand=>publicSocialAccounts.some(a=>a.brand===brand)),additionalValues:validateAdditionalValues(home?.additionalValues),...Object.fromEntries(publicHomeFields.map(key=>[key,typeof home?.[key]==='string'?home[key]:defaultPublicHome[key]])),pageCopy:validatePageCopy(home?.pageCopy),heroImageUrl:databaseImageSource(home?.heroImageUrl||'')};
 const sourceByStory=Object.fromEntries(publications.filter(p=>p.postId).map(p=>[p.id,p.postId]));
 const showcases=publicHome.showcasesEnabled?publicContentShowcases(stories,data.posts,sourceByStory,today):undefined;
 if(showcases){const ranked=rankPublicPosts(stories,data.posts,sourceByStory,today);showcases.monthlyTop=await monthlyPublicSelection(store,ranked,today);showcases.automatic.performance=showcases.monthlyTop.storyIds;showcases.automatic.featured=featuredPublicIds(ranked,showcases.monthlyTop);showcases.featuredAdjustment=ranked.slice(0,6).some(row=>showcases.monthlyTop!.storyIds.includes(row.storyId)&&!showcases.automatic.featured.includes(row.storyId));}
 const result={showcases,home:publicHome,stories:publicStories,brands:[...new Set([...data.config.brands,...programmes.map(p=>p.brand)])].filter(b=>b!=='Unclassified'&&(!programmes.some(p=>p.brand===b)||programmes.some(p=>p.brand===b&&p.published))&&(!initialized.includes(b)||programmes.some(p=>p.brand===b))),events:publicEvents,partners:partners.filter(p=>p.published).sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)).map(p=>({id:p.id,title:p.title,description:p.description||'',imageUrl:databaseImageSource(p.imageUrl),url:databaseImageSource(p.url)})),programmes:programmes.filter(p=>p.published).map(p=>({officialWebsiteUrl:publicBrandWebsite(p.officialWebsiteUrl),sortOrder:p.sortOrder,brand:p.brand,displayName:p.displayName,subtitle:p.subtitle,focusAreas:p.focusAreas,buttonText:p.buttonText,buttonLink:p.buttonLink,showActivities:p.showActivities,showStories:p.showStories,title:p.title||'',overview:p.overview,imageUrl:databaseImageSource(p.imageUrl),imageAlt:p.imageAlt||p.brand,thumbnailUrl:databaseImageSource(p.thumbnailUrl||p.imageUrl),gallery:validateGallery(p.gallery),highlightIds:p.highlightIds||[]})),impact:latest?{period:latest.period,date:latest.date,programmes:latest.programmes,activities:latest.activities,participants:latest.participants??null,events:latest.events??null,volunteers:latest.volunteers,communityReach:latest.communityReach,partnershipActivities:latest.partnershipActivities??null}:null};
 const imageDimensions:Record<string,ImageDimensions>={};
 const publicUrls=new Set(publicMediaUrls(result));
 const mediaIds=[...publicUrls].map(url=>assetKey(url)).filter(key=>key&&/\.(jpg|png|webp)$/.test(key)&&!key.startsWith('workvivo/')).map(key=>'media-'+key.split('/').at(-1)!.split('.')[0]);
 const mediaRows=mediaIds.length?(store.readRecordsByIds?await store.readRecordsByIds([...new Set(mediaIds)]):await store.readRecords(['media_asset'])):[];
 for(const row of mediaRows.filter(row=>row.kind==='media_asset')){const asset=row.payload,url=String(asset.url||'');if(validImageDimensions(asset)&&publicUrls.has(url)&&!String(row.payload.key||'').startsWith('workvivo/'))imageDimensions[url]={width:asset.width,height:asset.height};}
 onTiming?.({readMs:readAt-started,transformMs:performance.now()-readAt});return {...result,imageDimensions};
}
