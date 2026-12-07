// Isolated browser-only Supabase Auth fixture. No production keys, data, email or AI calls.
require('./password-login-preload.cjs');
const fs=require('node:fs'),crypto=require('node:crypto'),businessFetch=global.fetch;
const fixture=JSON.parse(fs.readFileSync(process.env.STAFF_AUTH_FIXTURE,'utf8')),users=new Map(fixture.users.map(u=>[u.id,{...u}])),members=new Map(fixture.members.map(m=>[m.user_id,{...m}])),sessions=new Map(),tokens=new Map(),refreshes=new Map();let lock=null;
const native=u=>({id:u.id,email:u.email,aud:'authenticated',role:'authenticated',email_confirmed_at:'2026-12-07T00:00:00Z',created_at:'2026-12-07T00:00:00Z',updated_at:'2026-12-07T00:00:00Z',last_sign_in_at:u.lastLogin||null,app_metadata:{provider:'email'},user_metadata:{},identities:[]});
function issue(u,sid=crypto.randomUUID()){const now=Math.floor(Date.now()/1000),token=Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')+'.'+Buffer.from(JSON.stringify({sub:u.id,session_id:sid,role:'authenticated',iat:now,exp:now+3600})).toString('base64url')+'.'+Buffer.from(crypto.randomUUID()).toString('base64url'),refresh=crypto.randomUUID();tokens.set(token,{id:u.id,sid});refreshes.set(refresh,{id:u.id,sid});return {access_token:token,refresh_token:refresh,token_type:'bearer',expires_in:3600,expires_at:now+3600,user:native(u)};}
const failure=(status=400)=>Response.json({msg:'Invalid login credentials',error_code:'invalid_credentials'},{status});
global.fetch=async(input,init={})=>{
 const value=String(input instanceof Request?input.url:input);if(!value.startsWith('https://staff-auth.invalid/'))return businessFetch(input,init);
 const url=new URL(value),headers=new Headers(init.headers),body=init.body?JSON.parse(init.body):{},method=init.method||'GET',token=(headers.get('authorization')||'').replace('Bearer ',''),identity=tokens.get(token),user=identity&&users.get(identity.id);
 if(url.pathname.startsWith('/rest/v1/rpc/')&&url.pathname!=='/rest/v1/rpc/portal_staff_state')return businessFetch(value.replace('https://staff-auth.invalid','https://password-test.invalid'),init);
 if(url.pathname==='/rest/v1/rpc/portal_staff_state'){
  if(headers.get('apikey')!==process.env.SUPABASE_SECRET_KEY)return failure(403);const v=body.input||{};let result=null;
  switch(body.operation){
   case 'read_member':result=members.get(v.id)||null;break;
   case 'members':result=[...members.values()];break;
   case 'put_member':{if([...members.values()].some(m=>m.user_id!==v.member.user_id&&m.email===v.member.email))return Response.json({code:'23505'},{status:400});result={...v.member,created_at:members.get(v.member.user_id)?.created_at||new Date().toISOString(),updated_at:new Date().toISOString()};members.set(result.user_id,result);break;}
   case 'read_session':result=sessions.get(v.id);if(result&&Date.parse(result.expires_at)<=Date.now())result=null;break;
   case 'put_session':if(!sessions.has(v.session.session_id))sessions.set(v.session.session_id,v.session);result=sessions.get(v.session.session_id);break;
   case 'delete_session':sessions.delete(v.id);break;
   case 'delete_user_sessions':for(const [id,s]of sessions)if(s.user_id===v.id)sessions.delete(id);break;
   case 'acquire':if(lock)return Response.json({code:'23505'},{status:400});lock=v.owner;break;
   case 'release':if(lock===v.owner)lock=null;break;
   case 'audit':break;
   default:throw Error('Unsupported isolated staff state operation');
  }return Response.json(result??null);
 }
 if(url.pathname==='/auth/v1/token'){let u;if(url.searchParams.get('grant_type')==='password')u=[...users.values()].find(u=>u.email===body.email&&u.password===body.password&&!u.banned);else{const r=refreshes.get(body.refresh_token);if(r&&users.has(r.id))return Response.json(issue(users.get(r.id),r.sid));}if(!u)return failure();u.lastLogin=new Date().toISOString();return Response.json(issue(u));}
 if(url.pathname==='/auth/v1/user'){if(!user)return failure(401);if(method==='PUT'&&body.password){if(body.password===user.password)return failure(422);user.password=body.password;}return Response.json(native(user));}
 if(url.pathname==='/auth/v1/logout')return new Response(null,{status:204});
 if(url.pathname.startsWith('/auth/v1/admin/users')){if(headers.get('apikey')!==process.env.SUPABASE_SECRET_KEY)return failure(403);if(method==='POST'){if([...users.values()].some(u=>u.email===body.email))return failure(422);const u={id:crypto.randomUUID(),email:body.email,password:body.password,banned:false};users.set(u.id,u);return Response.json(native(u));}const u=users.get(url.pathname.split('/')[5]);if(!u)return failure(404);if(method==='PUT'){if(body.password)u.password=body.password;if(body.email)u.email=body.email;if(body.ban_duration)u.banned=body.ban_duration!=='none';}return Response.json(native(u));}
 throw Error('Unsupported isolated native Auth operation.');
};

// Fixture-only control: advance the rate-limit test window between browser phases.
process.on('message',async message=>{if(message?.type!=='test-reset-auth-limits')return;const response=await businessFetch('https://password-test.invalid/rest/v1/rpc/portal_read_records_scoped',{body:JSON.stringify({record_kinds:['workspace_login_attempt'],after_id:'',page_size:500})}),rows=await response.json();await businessFetch('https://password-test.invalid/rest/v1/rpc/portal_apply_changes',{body:JSON.stringify({changes:rows.map(r=>({type:'purge',id:r.id,kind:r.kind}))})});process.send?.({type:'test-auth-limits-reset',id:message.id});});
