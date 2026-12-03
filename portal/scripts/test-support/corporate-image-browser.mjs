import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
const sizes={'wide-thumb':[180,180],'wide-original':[1600,600],portrait:[600,1200],square:[800,800],poster:[500,1500],group:[1800,700],small:[120,120],landscape:[1200,800]};
export async function corporateImageBrowser(base,label,dir){let browser,ws;const requests=[],errors=[];
try{
 const profile=path.join(dir,'edge');browser=spawn(process.env.EDGE_BINARY||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-gpu','--no-first-run','--disable-extensions','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 for(let i=0;i<100&&!fs.existsSync(profile+'/DevToolsActivePort');i++)await new Promise(r=>setTimeout(r,100));
 const port=fs.readFileSync(profile+'/DevToolsActivePort','utf8').split('\n')[0],tabs=await(await fetch('http://127.0.0.1:'+port+'/json')).json();ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});let sequence=0;const pending=new Map();
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
 ws.onmessage=event=>{const m=JSON.parse(event.data);if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p.reject(Error(JSON.stringify(m.error)));else p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Fetch.requestPaused'){
 const {request,requestId}=m.params,url=new URL(request.url),name=url.pathname.split('/').at(-1).replace('.png','');requests.push(name);const size=sizes[name];const manifest=fs.existsSync('.sites-runtime/published-image-review/manifest.json')?JSON.parse(fs.readFileSync('.sites-runtime/published-image-review/manifest.json','utf8')):[];const realIndex={"wide-original":0,portrait:1,square:2,group:3}[name],real=typeof realIndex==='number'?manifest[realIndex]:undefined;
 const svg=size?`<svg xmlns="http://www.w3.org/2000/svg" width="${size[0]}" height="${size[1]}" viewBox="0 0 ${size[0]} ${size[1]}"><rect width="100%" height="100%" fill="#e4f0dc"/><rect x="4" y="4" width="${size[0]-8}" height="${size[1]-8}" fill="none" stroke="#35694f" stroke-width="8"/><text x="50%" y="18%" text-anchor="middle" font-size="${size[0]/18}" fill="#233d2f">TOP EDGE / Programme details</text><text x="50%" y="94%" text-anchor="middle" font-size="${size[0]/20}" fill="#233d2f">BOTTOM EDGE / Register now</text><text x="50%" y="45%" text-anchor="middle" font-size="${size[0]/12}" fill="#35694f">${name}</text>${Array.from({length:5},(_,i)=>`<circle cx="${size[0]*(i+1)/6}" cy="${size[1]*.6}" r="${Math.min(size[0],size[1])*.045}" fill="#8cae89"/><rect x="${size[0]*(i+1)/6-Math.min(size[0],size[1])*.04}" y="${size[1]*.65}" width="${Math.min(size[0],size[1])*.08}" height="${Math.min(size[0],size[1])*.12}" rx="10" fill="#72966d"/>`).join('')}</svg>`:'';
 void send('Fetch.fulfillRequest',{requestId,responseCode:size?200:404,responseHeaders:[{name:'Content-Type',value:real?real.type:'image/svg+xml'},{name:'Cache-Control',value:'public,max-age=31536000'}],body:real?fs.readFileSync('.sites-runtime/published-image-review/'+real.name).toString('base64'):Buffer.from(svg).toString('base64')});
 }};
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;};
 const wait=async expression=>{for(let i=0;i<100;i++){if(await evaluate('Boolean('+expression+')'))return;await new Promise(r=>setTimeout(r,100));}throw Error('Timed out '+expression);};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Fetch.enable',{patterns:[{urlPattern:'https://public-image-fixtures.invalid/*'}]});await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});

 const screenshots=[],metrics=[];const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'}),file=path.join(dir,name+'.png');fs.writeFileSync(file,Buffer.from(r.data,'base64'));screenshots.push(file);};
 await send('Page.navigate',{url:base+'/'});await wait("document.querySelector('#content-showcases .ps-card-grid')");
 const ids=await evaluate("[...document.querySelector('#content-showcases .ps-card-grid').children].map(c=>c.querySelector('h3').textContent)");
 for(const width of [1440,768,390]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1100,deviceScaleFactor:1,mobile:width===390});
  await evaluate("document.querySelector('#content-showcases').scrollIntoView()");await new Promise(r=>setTimeout(r,700));
  for(let i=0;i<9;i++){await evaluate("document.querySelector('#content-showcases .ps-card-grid').children["+i+"].scrollIntoView({block:'center'})");await new Promise(r=>setTimeout(r,90));}
  await evaluate("document.querySelector('#content-showcases').scrollIntoView()");await wait("document.querySelector('#content-showcases img')?.naturalWidth>0");await new Promise(r=>setTimeout(r,400));
  const layout=await evaluate("[...document.querySelector('#content-showcases .ps-card-grid').children].map(c=>{const b=c.getBoundingClientRect(),i=c.querySelector('.ps-adaptive-trigger img'),stage=c.querySelector('.ps-adaptive-stage');return {x:b.x,y:b.y,w:b.width,h:b.height,title:c.querySelector('h3').textContent,ratio:stage&&i?stage.clientWidth/stage.clientHeight:null,fit:i?getComputedStyle(i).objectFit:null,overflow:c.scrollWidth>c.clientWidth+1}})");
  metrics.push({width,cards:layout});assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  assert(layout.every(c=>!c.overflow));if(label==='after'){assert(layout.filter(c=>c.ratio).every(c=>Math.abs(c.ratio-16/9)<.025&&c.fit==='cover'));for(let i=1;i<layout.length;i++)assert(layout[i].y>=layout[i-1].y-1,'row-major order retained');}
  await shot(width+'-mixed-post-previews');
 }
 if(label==='after'){
  const trigger="document.querySelector('#content-showcases .ps-adaptive-trigger:has(img)')";
  await evaluate("window.__previewTrigger="+trigger+";window.__previewTrigger.focus();window.__previewTrigger.click()");await wait("document.querySelector('[role=dialog] img')?.naturalWidth>0");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('[role=dialog] img')).objectFit"),'contain');await shot('full-original-viewer');
  await evaluate("document.querySelector('[aria-label=\"Zoom image\"]').click()");assert(await evaluate("document.querySelector('.ps-image-viewport').dataset.zoomed==='true'"));
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await wait("!document.querySelector('[role=dialog]')&&document.activeElement===window.__previewTrigger");
  await evaluate("document.querySelector('#content-showcases .ps-card-grid').children[7].scrollIntoView()");await wait("document.querySelector('#content-showcases .ps-card-grid').children[7].innerText.includes('Retry image')");await shot('failed-image-recovery');
  assert(await evaluate("document.querySelector('#content-showcases .ps-card-grid').children[6].querySelector('.ps-card-image')===null"));
  await evaluate("document.querySelector('#content-showcases .ps-card-grid').children[8].scrollIntoView()");await wait("document.querySelector('#content-showcases .ps-card-grid').children[8].querySelector('img')?.naturalWidth>0");
  assert(await evaluate("document.querySelector('#content-showcases .ps-card-grid').children[8].querySelector('img').src.includes('landscape')"));
  assert(!await evaluate("[...document.querySelectorAll('#content-showcases .ps-image-load-placeholder')].some(e=>{const b=e.getBoundingClientRect();return b.top<innerHeight&&b.bottom>0})"));
 }
 assert.deepEqual(errors,[]);return {ids,metrics,requests,screenshots,actualPublishedImagesUsed:true};
}finally{ws?.close();browser?.kill();}}
