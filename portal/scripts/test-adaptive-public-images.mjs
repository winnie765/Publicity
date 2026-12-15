import assert from 'node:assert/strict';import fs from 'node:fs';import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/adaptive-public-image-tests'),{default:Image}=await load('app/adaptive-public-image.tsx'),{HighlightCard,EventCard}=await load('app/public-components.tsx'),{default:Media}=await load('app/public-story-media.tsx'),{PublicLanguageProvider}=await load('app/public-language.tsx');
const image='https://example.org/poster.png',thumb='https://example.org/small.png';
let html=renderToStaticMarkup(React.createElement(Image,{src:thumb,originalSrc:image,alt:'Senior wellness ????'}));assert(html.includes('View full image: Senior wellness'));assert(html.includes('loading="lazy"'));assert(html.includes('decoding="async"'));assert(!html.includes('<canvas'));assert(html.includes('src="'+image+'"'));assert(!html.includes('src="'+thumb+'"'));assert(!html.includes('role="dialog"'));
html=renderToStaticMarkup(React.createElement(Image,{src:'',alt:'Missing'}));assert(html.includes('No Image Available'));assert(!html.includes('<button'));
html=renderToStaticMarkup(React.createElement(Image,{src:thumb,alt:'Neutral'}));assert(!html.includes('<canvas'));
const story={id:'preserved-id',title:'Community wellness ????',summary:'Saved caption',body:'Saved public text',imageUrl:image,thumbnailUrl:thumb,brand:'GLOW',platform:'Facebook',date:'2026-11-01',section:'Community',featured:true,url:'https://www.facebook.com/example/posts/123'};
html=renderToStaticMarkup(React.createElement(HighlightCard,{story}));assert(html.includes(story.url));assert(html.includes('Visit Post'));assert(html.includes('View full image'));
html=renderToStaticMarkup(React.createElement(HighlightCard,{story:{...story,url:''}}));assert(html.includes('/stories/preserved-id'));
html=renderToStaticMarkup(React.createElement(Media,{story:{...story,media_type:'video',media_url:'/api/video?id=video'}}));assert(html.includes('Play video'));assert(!html.includes('ps-adaptive-trigger'));
html=renderToStaticMarkup(React.createElement(EventCard,{event:{id:'event',title:'Programme poster',date:'2026-11-20',location:'Community centre',summary:'Programme information',imageUrl:image,thumbnailUrl:thumb,brand:'GLOW',url:'https://example.org/register'}}));assert(html.includes('View full image'));assert(html.includes('/activities/event'));assert(html.includes('https://example.org/register'));
html=renderToStaticMarkup(React.createElement(Image,{src:image,alt:'Known dimensions',layout:'natural',width:640,height:960}));assert(html.includes('width="640"')&&html.includes('height="960"'));assert(html.includes('data-layout="natural"'));assert(html.includes('data-orientation="portrait"'));html=renderToStaticMarkup(React.createElement(Image,{src:image,alt:'Banner',variant:'banner'}));assert(html.includes('data-layout="framed"'));
const css=fs.readFileSync('app/adaptive-public-image.css','utf8');assert(/ps-adaptive-trigger>img[^}]*object-fit:cover/.test(css));assert(/ps-image-zoom-surface>img[^}]*object-fit:contain/.test(css));assert(!css.includes('background-image:'));assert(css.includes('ps-image-viewport[data-zoomed=true]'));assert(css.includes('focus-visible'));
assert(css.includes('data-layout=natural'));const masonry=fs.readFileSync('app/public-masonry.css','utf8');assert(masonry.includes('minmax(min(100%,440px),1fr)'));assert(masonry.includes('data-orientation=portrait'));assert(masonry.includes('data-orientation=poster'));assert(!masonry.includes('column-count:')); assert(!masonry.includes('grid-auto-flow:dense'));
for(const [width,height,orientation] of [[1600,600,'landscape'],[800,800,'square'],[600,1000,'portrait'],[500,1600,'poster']]){
 html=renderToStaticMarkup(React.createElement(Image,{src:image,alt:'Dimension classification',width,height}));assert(html.includes('data-orientation="'+orientation+'"'));
}
console.log('PASS natural image dimensions, orientation classification, lazy decoding, neutral/missing fallbacks, source/detail actions and video preservation.');
const publicStyles=fs.readFileSync('app/public-site.css','utf8');
assert(publicStyles.includes('.public-site .ps-home-hero .ps-hero-image{height:520px;border-radius:130px 22px 22px 22px}'));
assert(publicStyles.includes('.public-site .ps-home-hero .ps-photo-caption{position:absolute;bottom:30px;left:32px;padding:0;background:transparent;pointer-events:none}'));
console.log('PASS homepage-only curved hero frame and overlaid caption restoration.');

html=renderToStaticMarkup(React.createElement(HighlightCard,{story:{...story,imageUrl:'',thumbnailUrl:''}}));assert(!html.includes('ps-card-image'));assert(!html.includes('No Image Available'));assert(html.includes(story.title));
html=renderToStaticMarkup(React.createElement((await load('app/public-components.tsx')).StoryCard,{story:{...story,imageUrl:'',thumbnailUrl:''}}));assert(!html.includes('ps-card-image'));
console.log('PASS no-image showcase and story cards preserve metadata/actions without empty media stages.');

const previewCss=fs.readFileSync('app/public-post-preview.css','utf8');assert(previewCss.includes('aspect-ratio:16 / 9'));assert(previewCss.includes('object-fit:cover'));assert(!previewCss.includes('blur('));
for(const [width,height]of [[600,1200],[1600,700],[800,800],[500,1800]]){const markup=renderToStaticMarkup(React.createElement(Image,{src:image,originalSrc:image,alt:'Complete original available',width,height}));assert(markup.includes('data-layout="preview"'));assert(markup.includes('View full image'));assert(!markup.includes('max-width:'));}
console.log('PASS 16:9 preview mode across portrait/landscape/square/poster sources, staff-preview viewer access, no per-source size cap or blurred filler.');
// Public visitors see the photo as part of the post: no View image pill, no
// trigger button, no viewer access. Staff previews keep all three.
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:false},React.createElement(HighlightCard,{story})));
assert(!html.includes('View image'));assert(!html.includes('View full image'));assert(!html.includes('ps-adaptive-expand'));assert(!html.includes('<button'));assert(html.includes('Visit Post'));assert(html.includes(story.url));assert(html.includes('data-previewable="false"'));
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:true},React.createElement(HighlightCard,{story})));
assert(html.includes('View image'));assert(html.includes('View full image'));assert(html.includes('ps-adaptive-expand'));assert(html.includes('data-previewable="true"'));
console.log('PASS public cards have no View image button or viewer access; staff previews retain them.');

// Display-sized copies: public rendering requests optimizer derivatives with
// srcset/sizes; staff previews and ineligible sources keep declared originals.
const {publicImageDisplaySource,publicImageSources}=await load('lib/public-image-source.ts');
const managed='/api/media?key=facebook/35c2e80a-3741-4b24-b183-9fcea455b0ff.jpg';
const managedStory={...story,imageUrl:managed,thumbnailUrl:thumb};
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:false},React.createElement(HighlightCard,{story:managedStory})));
assert(html.includes('src="/_next/image?url='+encodeURIComponent(managed)+'&amp;w=640&amp;q=75"'));
assert(html.includes('384w')&&html.includes('640w')&&html.includes('828w'));
assert(html.includes('sizes="(max-width: 580px) calc(100vw - 40px), (max-width: 900px) calc(50vw - 42px), 400px"'));
assert(html.includes('data-display-source="derivative"'));
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:true},React.createElement(HighlightCard,{story:managedStory})));
assert(html.includes('src="'+managed+'"'));assert(!html.includes('/_next/image'));assert(!html.includes('srcSet='));assert(html.includes('data-display-source="original"'));
for(const [display,widths] of [['banner',[640,828,1080,1440]],['gallery',[384,640,828,1080]],['natural',[640,828,1080,1440]],['logo',[192,256,384]]]){
 const plan=publicImageDisplaySource(managed,display,true);assert(plan.derivative);
 for(const width of widths)assert(plan.srcSet.includes('&w='+width+'&q=75 '+width+'w'));
}
assert(publicImageDisplaySource('https://scontent.xx.fbcdn.net/photo.jpg','card',true).derivative);
assert(!publicImageDisplaySource('https://example.org/photo.jpg','card',true).derivative,'unknown external hosts keep original delivery');
assert(!publicImageDisplaySource('https://scontent.xx.fbcdn.net/logo.svg','logo',true).derivative);
assert(!publicImageDisplaySource('https://scontent.xx.fbcdn.net/photo.gif','card',true).derivative);
assert(!publicImageDisplaySource(managed,'card',false).derivative,'staff previews disable derivatives');
assert.equal(publicImageSources('/api/media?key=workvivo/35c2e80a-3741-4b24-b183-9fcea455b0ff.jpg').primary,'');
const contentImageSource=fs.readFileSync('app/content-image.tsx','utf8');
assert(contentImageSource.includes('fallbackSrcs'));assert(contentImageSource.includes('source===primary&&srcSet'));
const nextConfig=fs.readFileSync('next.config.ts','utf8');
assert(nextConfig.includes("pathname:'/api/media'"));assert(nextConfig.includes("hostname:'**.fbcdn.net'"));assert(!nextConfig.includes("hostname:'**'"));
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:false},React.createElement(Media,{story:{...managedStory,media_type:'video',media_url:'/api/video?id=video'}})));
assert(html.includes('Play video'));assert(html.includes('/_next/image?url='+encodeURIComponent(managed)));assert(html.includes('384w'));
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:true},React.createElement(Media,{story:{...managedStory,media_type:'video',media_url:'/api/video?id=video'}})));
assert(html.includes('src="'+managed+'"'));assert(!html.includes('/_next/image'));
console.log('PASS public display-sized derivatives, staff originals, host allow-list, animated/vector exclusions and fallback chain wiring.');

// Waiting-cards fix: public homepage card photos load promptly (eager, normal
// priority so the hero keeps precedence); staff previews and gallery images
// keep lazy loading exactly as before.
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:false},React.createElement(HighlightCard,{story:managedStory})));
assert(html.includes('loading="eager"'),'public showcase cards load promptly');
assert(!html.includes('fetchPriority="high"')&&!html.includes('fetchpriority="high"'),'cards do not take hero priority');
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:true},React.createElement(HighlightCard,{story:managedStory})));
assert(html.includes('loading="lazy"'),'staff previews keep lazy card loading');
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:false},React.createElement(EventCard,{event:{id:'event',title:'Programme poster',date:'2026-11-20',location:'Community centre',summary:'Programme information',imageUrl:managed,thumbnailUrl:thumb,brand:'GLOW',url:'https://example.org/register'}})));
assert(html.includes('loading="eager"'),'public event cards load promptly');
html=renderToStaticMarkup(React.createElement(PublicLanguageProvider,{preview:false},React.createElement(Image,{src:managed,alt:'Gallery photo',variant:'gallery'})));
assert(html.includes('loading="lazy"'),'public gallery images keep lazy loading');
const programmeSource=fs.readFileSync('app/programme-showcase.tsx','utf8');
assert(programmeSource.includes("loading={staffPreview?'lazy':'eager'}"),'public programme cards load promptly, staff preview lazy');
console.log('PASS public homepage cards load promptly; staff previews, gallery and hero priority unchanged.');
