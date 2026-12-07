// Offline, IT-controlled provisioning/recovery. No public endpoint; requires the
// existing server database credentials and an interactive terminal. Never pass
// a password in command arguments, environment variables or a committed file.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline/promises';
import ts from 'typescript';
const action=process.argv[2];
if(!['bootstrap','bootstrap-existing','recover','verify','unlock','status'].includes(action)){console.log('Usage: node scripts/supabase-staff-admin.mjs bootstrap|bootstrap-existing|recover|verify|unlock|status');process.exit(1);}
if(!process.stdin.isTTY){console.error('Use an interactive, authorised IT terminal.');process.exit(1);}
if(fs.existsSync('.env.local'))process.loadEnvFile('.env.local');
const out='.sites-runtime/supabase-staff-cli';fs.mkdirSync(out,{recursive:true});const compiled=new Set();
function compile(file){
 const name=file.replace(/[/.]/g,'-')+'.mjs';if(compiled.has(file))return name;compiled.add(file);
 let source=fs.readFileSync(file,'utf8').replaceAll("from 'next/server'","from 'next/server.js'").replace(/import\s+['"]server-only['"];?/g,'').replace(/(from\s*|import\s*\()(['"])([^'"]+)\2/g,(match,prefix,quote,target)=>{
  if(!target.startsWith('.')&&!target.startsWith('@/'))return match;
  const base=target.startsWith('@/')?target.slice(2):path.posix.normalize(path.posix.join(path.posix.dirname(file),target));
  const next=['.ts','.tsx','/index.ts','/index.tsx'].map(suffix=>base+suffix).find(p=>fs.existsSync(p));return next?prefix+quote+'./'+compile(next)+quote:match;
 });
 source=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 fs.writeFileSync(out+'/'+name,source);return name;
}
const load=file=>import(pathToFileURL(path.resolve(out,compile(file))).href);
async function question(text){const terminal=createInterface({input:process.stdin,output:process.stdout});try{return (await terminal.question(text)).trim();}finally{terminal.close();}}
async function secret(text){
 process.stdout.write(text);process.stdin.setRawMode(true);process.stdin.resume();let value='';
 return new Promise((resolve,reject)=>{
  const finish=()=>{process.stdin.off('data',onData);process.stdin.setRawMode(false);process.stdin.pause();process.stdout.write('\n');};
  const onData=buffer=>{for(const char of buffer.toString('utf8')){if(char==='\u0003'){finish();reject(Error('Cancelled.'));return;}if(char==='\r'||char==='\n'){finish();resolve(value);return;}if(char==='\u007f'||char==='\b')value=value.slice(0,-1);else if(char>=' '&&value.length<129)value+=char;}};
  process.stdin.on('data',onData);
 });
}
try{
 const api=await load('lib/supabase-auth/administration.ts'),clients=await load('lib/supabase-auth/clients.ts'),state=await load('lib/supabase-auth/store.ts');
 const env=clients.supabaseAuthEnvironment();console.log('Supabase Auth project: '+new URL(env.url).hostname);
 if(action==='status'){const all=await state.listMembers();console.log('Approved staff memberships: '+all.length+'; active administrators: '+all.filter(m=>m.active&&m.role==='administrator').length+'. No records changed.');}
 else if(action==='unlock'){if(await question('After confirming no staff administration is running, type CLEAR ABANDONED LOCK: ')!=='CLEAR ABANDONED LOCK')throw Error('Cancelled.');await state.staffState('unlock');await state.staffAudit(null,null,'Authorised IT cleared abandoned staff administration lock');console.log('Abandoned lock cleared.');}
 else {
  const email=process.env.WORKSPACE_ADMIN_EMAIL||await question('Approved administrator work email: ');
  if(action==='verify'){
   const client=clients.supabaseCredentialClient(),{data,error}=await client.auth.signInWithPassword({email:email.trim().toLowerCase(),password:await secret('Account password (hidden): ')}),member=data.user?await state.readMember(data.user.id):null;
   if(error||!member?.active||member.role!=='administrator'||member.email!==data.user?.email)throw Error('Administrator credential verification failed.');
   await client.auth.signOut({scope:'local'});console.log('Supabase administrator credentials verified. '+(member.must_change_password?'A password change is required at first website sign-in.':'Ready for website sign-in.'));
  }else{
   if(await question('Confirm IT authorisation, approved identity and project target. Type '+action.toUpperCase()+': ')!==action.toUpperCase())throw Error('Cancelled.');
   if(action==='bootstrap-existing'){
    const id=await question('Exact approved existing Supabase Auth user UUID: '),name=await question('Administrator staff name: ');await api.bootstrapExistingSupabaseAdministrator(id,email,name);console.log('Approved existing Supabase identity linked. Verify credentials before cutover.');
   }else{
    const name=action==='bootstrap'?await question('Administrator staff name: '):'';
    const password=await secret('New temporary password (15+ characters, maximum 72 bytes, hidden): '),confirmation=await secret('Confirm temporary password (hidden): ');
    if(action==='bootstrap')await api.bootstrapSupabaseAdministrator({action:'create',name,email,password,confirmPassword:confirmation,approvalConfirmed:true});
    else{const member=(await state.listMembers()).find(m=>m.email===email.trim().toLowerCase());if(!member||member.role!=='administrator')throw Error('Identify an existing administrator for authorised recovery.');await api.recoverSupabaseAdministrator(member.user_id,password,confirmation);}
    console.log('Supabase administrator '+(action==='bootstrap'?'provisioned':'recovered')+'. Verify credentials, then change the temporary password on first website sign-in.');
   }
  }
 }
}catch(error){const message=error instanceof Error?error.message:'';console.error(/^(Use a password|Passwords do not|Initial staff provisioning|Administrator credential|Identify an existing|Enter a |Confirm |This work email|Cancelled|Staff administration|Staff setup|The staff identity|Use the existing Supabase|Configure)/.test(message)?message:'Supabase staff administration failed. Check the authorised project, migration and credentials.');process.exitCode=1;}
