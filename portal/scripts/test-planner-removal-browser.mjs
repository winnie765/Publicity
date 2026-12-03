import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
const dir=path.resolve('.sites-runtime/planner-removal-browser');fs.mkdirSync(dir,{recursive:true});
const {scryptSync,createHash}=await import('node:crypto');
const testPassword='isolated browser account password';const salt=Buffer.alloc(32,7),passwordHash='scrypt$32768$8$3$'+salt.toString('hex')+'$'+scryptSync(testPassword,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024}).toString('hex');
const fixture=[];for(const [suffix,email,role,permissions]of [['1','administrator@tzuchi.example','administrator',[]],['2','staff@tzuchi.example','staff',['analytics','posts']]]){const id='workspace-user-00000000-0000-4000-8000-00000000000'+suffix;fixture.push({id,kind:'workspace_account',payload:{id,email,passwordHash,role,permissions,active:true,revision:crypto.randomUUID(),createdAt:'2026-12-03T00:00:00.000Z'},updatedAt:'2026-12-03T00:00:00.000Z'},{id:'workspace-email-'+createHash('sha256').update(email).digest('hex'),kind:'workspace_account_email',payload:{accountId:id},updatedAt:'2026-12-03T00:00:00.000Z'});}
const fixtureFile=path.join(dir,'fixture.json');fs.writeFileSync(fixtureFile,JSON.stringify(fixture));
const base='http://localhost:3179',env={...process.env,NODE_ENV:'production',NEXT_BUILD_DIR:process.env.PLANNER_BROWSER_BUILD||'.sites-runtime/planner-removal-next',WORKSPACE_AUTH_MODE:'accounts',WORKSPACE_SESSION_SECRET:'isolated-browser-account-session-secret-longer-than-32',PUBLIC_FIXTURE_FILE:fixtureFile,DATABASE_PROVIDER:'supabase',SUPABASE_URL:'https://password-test.invalid',SUPABASE_SERVICE_ROLE_KEY:'test-only',WORKSPACE_PASSWORD:'isolated-browser-password',VERCEL:'0',NODE_OPTIONS:'--require '+JSON.stringify(path.resolve('scripts/test-support/password-login-preload.cjs'))};
// Use HTTPS Secure cookies in production. Chromium permits Secure cookies on localhost.
env.DATABASE_URL='postgresql://test:test@127.0.0.1:1/test';env.DIRECT_URL=env.DATABASE_URL;env.AI_PROVIDER='gemini';env.GEMINI_API_KEY='isolated-test-key';env.AI_QUALITY_BROWSER='1';
const server=spawn(path.resolve('../.tools/node.exe'),['node_modules/next/dist/bin/next','start','-p','3179'],{env,windowsHide:true,stdio:['ignore','pipe','pipe','ipc']});let output='',browser,ws;const runtimeErrors=[];
server.stdout.on('data',b=>output+=b);server.stderr.on('data',b=>output+=b);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(base+'/workspace/login')).ok){ready=true;break;}}catch{}await pause(200);}assert(ready,'test server started');
 assert.equal((await fetch(base+'/workspace/settings',{redirect:'manual'})).status,307);assert.equal((await fetch(base+'/api/data')).status,401);assert.equal((await fetch(base+'/api/private.png')).status,401);assert.equal((await fetch(base+'/')).status,200,'public website is accessible');
 const profile=path.join(dir,'edge-'+Date.now());browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-gpu','--no-first-run','--disable-sync','--no-default-browser-check','--disable-background-networking','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
 for(let i=0;i<100&&!fs.existsSync(profile+'/DevToolsActivePort');i++)await pause(100);const port=fs.readFileSync(profile+'/DevToolsActivePort','utf8').split('\n')[0],tabs=await(await fetch('http://127.0.0.1:'+port+'/json')).json(),tab=tabs.find(t=>t.type==='page'&&t.url==='about:blank');assert(tab);ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pending=new Map(),send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>reject(Error('CDP timeout '+method)),20000);pending.set(n,{resolve:v=>{clearTimeout(timer);resolve(v)},reject});ws.send(JSON.stringify({id:n,method,params}));});
 ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(m.method==='Runtime.exceptionThrown')runtimeErrors.push(m.params.exceptionDetails?.text||'Runtime exception');if(p){pending.delete(m.id);if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result);}};
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const until=async expression=>{for(let i=0;i<100;i++){if(await evaluate('(async()=>!!(await ('+expression+')))()'))return;await pause(100);}throw Error('Browser condition timed out: '+expression+' | '+(await evaluate('document.body.innerText')).slice(0,1500));};
 const input=async(type,value)=>evaluate(`(()=>{const e=document.querySelector('input[type="${type}"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Page.navigate',{url:base+'/workspace/login'});await until("document.querySelector('input[type=email]')&&document.querySelector('form .button.primary')&&!document.querySelector('form .button.primary').disabled");await pause(300);
 const setLabel=async(label,value)=>evaluate(`(()=>{const label=[...document.querySelectorAll('label.field')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(label)}));const e=label?.querySelector('input,select');if(!e)throw Error('Field missing');Object.getOwnPropertyDescriptor(e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);
 const click=async text=>evaluate(`(()=>{const button=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!button)throw Error('Button missing');button.click();})()`);
 const screenshot=async(name,width)=>{await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});await pause(300);assert.equal(await evaluate('document.documentElement.scrollWidth>innerWidth'),false);const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(dir,name+'-'+width+'.png'),Buffer.from(shot.data,'base64'));};

 for(const route of ['/workspace/planner','/planner','/api/planner-intelligence'])assert.equal((await fetch(base+route,{redirect:'manual'})).status,404);
 await input('email','administrator@tzuchi.example');await input('password',testPassword);await evaluate('document.querySelector("form").requestSubmit()');await until("location.pathname==='/workspace'");
 await until("document.querySelector('nav')");await pause(600);
 assert(!await evaluate("document.body.innerText.includes('Content Planner')"));
 assert.equal(await evaluate("fetch('/workspace/planner').then(r=>r.status)"),404);
 assert.equal(await evaluate("fetch('/api/workspace',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'plan',action:'save',record:{id:'blocked'}})}).then(r=>r.status)"),404);
 for(const width of [1440,768,390])await screenshot('dashboard-no-planner',width);
 for(const route of ['/workspace/assistant','/workspace/posts','/workspace/analytics','/workspace/reports','/workspace/publishing']){
  assert.equal(await evaluate('fetch('+JSON.stringify(route)+').then(r=>r.status)'),200,route);await send('Page.navigate',{url:base+route});await until("document.readyState==='complete'");await pause(800);
  assert(!await evaluate("document.body.innerText.includes('This page could not be opened')"),route);
  assert(!await evaluate("document.body.innerText.includes('Content Planner')"),route);
  if(route==='/workspace/assistant'){
   await until("document.querySelector('.cs-brief textarea')");await pause(300);
   await evaluate("(()=>{const e=document.querySelector('.cs-brief textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'Suggest a proposed GLOW community activity invitation. All details need confirmation.');e.dispatchEvent(new Event('input',{bubbles:true}));})()");
   await click('Create Draft');await until("document.querySelector('.cs-writing textarea')");
   assert(await evaluate("document.querySelector('.cs-writing textarea').value.includes('community activity')"));
   assert(await evaluate("document.body.innerText.includes('Download Draft')&&document.body.innerText.includes('Copy')"));
   for(const width of [1440,390])await screenshot('ai-studio-independent',width);
  }

 }
 assert.equal((await fetch(base+'/')).status,200);assert.deepEqual(runtimeErrors,[]);
 fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({passed:true,viewports:[1440,768,390],isolatedDatabase:true,liveGemini:false}));
 console.log('PASS: anonymous/authenticated retired routes 404, retired writes rejected, sidebar clean, AI Studio/posts/analytics/reports/public management render, public website accessible, responsive screenshots. Mock storage; no live Gemini call.');
}catch(error){console.error(output.slice(-2000));throw error;}finally{ws?.close();browser?.kill();server.kill();}
