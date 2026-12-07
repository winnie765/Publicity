// Offline, IT-controlled provisioning/recovery. No public endpoint; requires the
// existing server database credentials and an interactive terminal. Never pass
// a password in command arguments, environment variables or a committed file.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline/promises';
import ts from 'typescript';
const action=process.argv[2];
if(!['bootstrap','recover','verify','unlock','status'].includes(action)){console.log('Usage: node scripts/workspace-account-admin.mjs bootstrap|recover|verify|unlock|status');process.exit(1);}
if(!process.stdin.isTTY){console.error('Use an interactive, authorised IT terminal.');process.exit(1);}
if(fs.existsSync('.env.local'))process.loadEnvFile('.env.local');
const out='.sites-runtime/account-administration-cli';fs.mkdirSync(out,{recursive:true});const compiled=new Set();
function compile(file){
 const name=file.replace(/[/.]/g,'-')+'.mjs';if(compiled.has(file))return name;compiled.add(file);
 let source=fs.readFileSync(file,'utf8').replace(/(from\s*|import\s*\()(['"])([^'"]+)\2/g,(match,prefix,quote,target)=>{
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
 const {getStorage}=await load('lib/storage.ts'),accounts=await load('lib/workspace-accounts.ts'),store=getStorage();
 const {useSupabase}=await load('lib/supabase-client.ts');console.log('Database target: '+new URL(useSupabase(process.env)?process.env.SUPABASE_URL:process.env.DATABASE_URL).hostname);
 if(action==='status'){const all=await accounts.listWorkspaceAccounts(store);console.log('Approved accounts: '+all.length+'; active administrators: '+all.filter(a=>a.active&&a.role==='administrator').length+'. No credentials or records changed.');}
 else if(action==='unlock'){
  if(await question('After confirming no account administration is running, type CLEAR ABANDONED LOCK: ')!=='CLEAR ABANDONED LOCK')throw Error('Cancelled.');
  await accounts.clearAbandonedAccountLock(store);console.log('Administration lock cleared. No account credentials were changed.');
 }else{
  const email=process.env.WORKSPACE_ADMIN_EMAIL||await question('Approved administrator work email: ');
  if(action==='verify'){
   const account=await accounts.verifyWorkspaceAccount(email,await secret('Account password (hidden): '),store);
   if(!account?.active||account.role!=='administrator')throw Error('Administrator credential verification failed.');
   console.log('Active administrator credentials verified. No session or database change was made.');
  }else{
   if(await question('Confirm IT authorisation and database target. Type '+action.toUpperCase()+': ')!==action.toUpperCase())throw Error('Cancelled.');
   const password=await secret('New individual password (15–128 characters, hidden): '),confirmation=await secret('Confirm new password (hidden): ');if(password!==confirmation)throw Error('Passwords do not match.');
   if(action==='bootstrap')await accounts.administerWorkspaceAccount({action:'create',email,password,confirmPassword:confirmation,role:'administrator'},null,store,true);
   else{const account=await accounts.accountByEmail(email,store);if(!account||account.role!=='administrator')throw Error('An existing administrator must be identified for recovery.');await accounts.administerWorkspaceAccount({action:'resetPassword',id:account.id,password,confirmPassword:confirmation},null,store,true);}
   console.log('Administrator '+(action==='bootstrap'?'provisioned':'recovered')+'. Verify credentials before changing the deployment authentication mode.');
  }
 }
}catch(error){const message=error instanceof Error?error.message:'';console.error(/^(Use a password|Initial provisioning|An existing administrator|Administrator credential|Enter a valid|Passwords do not|Cancelled|Account administration)/.test(message)?message:'Account administration failed. Check the authorised database connection and try again.');process.exitCode=1;}
finally{await globalThis.portalPrisma?.$disconnect();}
