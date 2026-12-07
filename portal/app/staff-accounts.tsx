'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import AccountPassword from './account-password';
import StaffAccountManagement from './staff-account-management';
import AuthorisedUsers from './authorised-users';
import './staff-accounts.css';
export default function StaffAccounts(){
 const [accountRole,setAccountRole]=useState(''),[authMode,setAuthMode]=useState('');
 useEffect(()=>{const controller=new AbortController();fetch('/api/session',{cache:'no-store',signal:controller.signal}).then(async r=>await r.json() as {account?:{role?:string};mode?:string}).then(result=>{setAccountRole(result.account?.role||'');setAuthMode(result.mode||'');}).catch(()=>{});return()=>controller.abort();},[]);
 const isAdmin=accountRole==='administrator',supabase=authMode==='supabase';
 return <main className="staff-accounts"><header><div><span className="eyebrow">Settings</span><h1>Staff Accounts</h1><p>Change your own password and see who has workspace access. Only you can change your own password — nobody can change another person&apos;s password.</p></div><Link className="button" href="/workspace">Return to Workspace</Link></header><AccountPassword embedded supabase={supabase}/>{accountRole==='' ? <p role="status">Loading staff accounts…</p> : supabase ? <StaffAccountManagement embedded readOnly={!isAdmin}/> : <AuthorisedUsers embedded readOnly={!isAdmin}/>}</main>;
}
