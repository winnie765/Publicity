import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {testCompiler} from './test-support/compiler.mjs';
const load=testCompiler('.sites-runtime/showcase-source-links');
const {HighlightCard,StoryCard}=await load('app/public-components.tsx');
const {default:Showcases}=await load('app/public-content-showcases.tsx');
const base={id:'post-source',title:'Community activity',brand:'GLOW',platform:'Facebook',date:'2026-11-12',summary:'',body:'',imageUrl:'',section:'Community',featured:true,url:''};
const urls=['https://www.facebook.com/example/posts/12345','https://www.facebook.com/reel/12345/?mibextid=abc','https://m.facebook.com/example/videos/12345','https://www.facebook.com/watch?v=12345','https://www.facebook.com/permalink.php?story_fbid=12345&id=5678','https://fb.watch/example/','https://www.instagram.com/p/ABC123/','https://www.instagram.com/reel/ABC123/?utm_source=example'];
for(const url of urls){
 const story={...base,url,platform:url.includes('instagram')?'Instagram':'Facebook'},snapshot=JSON.stringify(story);
 const html=renderToStaticMarkup(React.createElement(HighlightCard,{story}));
 const link=html.match(/<a[^>]*class="ps-link"[^>]*>Visit Post/);
 assert(link,'A saved social source has Visit Post');assert(!html.includes('Read More'));assert(!html.includes('Original Post Available'));assert(!html.includes('Post link unavailable'));assert(html.includes('lucide-arrow-up-right'));
 assert(link[0].includes('href="'+new URL(url).href.replaceAll('&','&amp;')+'"'));
 assert(link[0].includes('target="_blank"'));assert(link[0].includes('rel="noopener noreferrer"'));
 assert(!link[0].includes('/stories/'));assert.equal(JSON.stringify(story),snapshot);
}
for(const url of ['', 'javascript:alert(1)','data:text/html,bad','https://example.com/post','https://facebook.com.evil.invalid/posts/123','https://user:password@facebook.com/posts/123','http://facebook.com/posts/123']){
 const html=renderToStaticMarkup(React.createElement(HighlightCard,{story:{...base,url}}));
 assert(!html.includes('Visit Post'),'No misleading fallback action for '+url);
 assert(!html.includes('Post link unavailable'));assert(!html.includes('Original Post Available'));assert(!html.includes('ps-post-availability'));assert(html.includes(base.title));
 assert(html.includes('/stories/post-source'),'Existing title/detail navigation remains available');
}
const stories=[{...base,id:'fb',url:urls[0]},{...base,id:'ig',platform:'Instagram',url:urls[6]},{...base,id:'missing'}];
const showcases={automatic:{featured:['fb','missing']},monthlyTop:{storyIds:['ig'],label:'November 2026'}};
const snapshot=JSON.stringify({stories,showcases});
const html=renderToStaticMarkup(React.createElement(Showcases,{stories,showcases}));
assert(html.includes('Featured Posts'));assert(html.includes('Monthly Top Posts'));
assert.equal((html.match(/>Visit Post /g)||[]).length,2);
assert.equal((html.match(/ps-content-card/g)||[]).length,3,'A missing URL does not remove a card or change selection');
assert.equal(JSON.stringify({stories,showcases}),snapshot,'Rankings and records remain unchanged');
const article=renderToStaticMarkup(React.createElement(StoryCard,{story:base}));
assert(article.includes('Read More'),'Editorial story links retain their existing label');
assert(!article.includes('Visit Post'),'Unrelated article actions are unchanged');
console.log('PASS: Facebook posts/Reels/videos/watch/permalink/short links, Instagram posts/Reels, secure new-tab links, missing/unsafe URLs without an internal Visit Post fallback, both showcases and unchanged records/selection.');
