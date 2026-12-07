'use client';
import FieldLabel from '../../field-label';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import BrandLogo from '../../brand-logo';
import {Eye,EyeOff,LockKeyhole} from 'lucide-react';
import '../../workspace-login.css';
export default function WorkspaceLogin(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[show,setShow]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[mode,setMode]=useState<string|null>(null),[configured,setConfigured]=useState(false),inFlight=useRef(false);
 async function readiness(){try{setError('');const response=await fetch('/api/session',{cache:'no-store'});if(!response.ok)throw Error();const result=await response.json() as {mode?:string;configured?:boolean};setMode(result.mode||'unavailable');setConfigured(result.configured===true);}catch{setError('Sign-in could not be loaded. Please try again.');}}
 useEffect(()=>{void readiness();},[]);
 async function submit(){
  if(inFlight.current||!configured)return;inFlight.current=true;setBusy(true);setError('');
  try{const response=await fetch('/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(mode!=='legacy'?{action:'login',email,password}:{password})}),data=await response.json() as {error?:string;mustChangePassword?:boolean};if(!response.ok)throw Error(data.error||'Sign-in is temporarily unavailable.');window.location.assign(data.mustChangePassword?'/workspace/account':'/workspace');}
  catch(cause){setError(cause instanceof Error?cause.message:'Sign-in is temporarily unavailable.');}
  finally{inFlight.current=false;setBusy(false);setPassword('');}
 }
 return <main className="workspace-access work-email-login"><Link className="public-brand" href="/" aria-label="Tzu Chi Community Care public website"><BrandLogo/></Link><section className="card"><LockKeyhole size={26} aria-hidden="true"/><span className="login-organisation">Tzu Chi Community Care</span><h1>Welcome Back</h1><h2>Social Media Intelligence Portal</h2><p>{mode==='legacy'?'Enter the existing workspace password during the administrator-managed login migration.':'Sign in with your approved work email to access the Tzu Chi Social Media Intelligence Portal.'}</p><form onSubmit={e=>{e.preventDefault();void submit();}}>{mode!=='legacy'&&<label className="field"><FieldLabel required>Work Email</FieldLabel><input type="email" required maxLength={254} autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false} placeholder="name@company.com" value={email} onChange={e=>setEmail(e.target.value)}/></label>}<label className="field"><FieldLabel required>{mode==='legacy'?'Workspace password':'Password'}</FieldLabel><span className="login-password"><input type={show?'text':'password'} required maxLength={mode==='legacy'?300:128} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" aria-label={show?'Hide password':'Show password'} aria-pressed={show} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></span></label>{mode&&!configured&&<p className="error" role="alert">Staff sign-in is not configured. Contact your administrator.</p>}{error&&<p className="error" role="alert">{error}</p>}<button className="button primary" disabled={busy||!mode||!configured}>{busy?'Signing in...':!mode?'Loading sign-in...':mode==='legacy'?'Open Workspace':'Sign In'}</button>{!mode&&error&&<button type="button" className="button" onClick={()=>void readiness()}>Try Again</button>}</form><Link href="/">Return to Public Website</Link></section></main>;
}
