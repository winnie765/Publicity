'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {publicLanguage,publicLanguageCookie,publicText,type PublicLanguage} from '../lib/public-language';
import './public-language.css';
// preview=true means a staff-only preview. Public pages always render inside
// PublicLanguageProvider with preview=false; the staff site preview passes
// preview=true, and CMS editor previews render outside the provider, so the
// default context is a staff preview.
const LanguageContext=createContext({language:'en' as PublicLanguage,preview:true,setLanguage:(value:PublicLanguage)=>{void value;},t:(text:string)=>text});
export const usePublicLanguage=()=>useContext(LanguageContext);
export function PublicLanguageProvider({children,initialLanguage='en',preview=false}:{children:ReactNode;initialLanguage?:PublicLanguage;preview?:boolean}){
 const [language,setLanguageState]=useState(initialLanguage);
 const setLanguage=(next:PublicLanguage)=>{setLanguageState(next);if(typeof window!=='undefined'){if(!preview){document.cookie=publicLanguageCookie+'='+next+'; Path=/; Max-Age=31536000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');try{localStorage.setItem(publicLanguageCookie,next);}catch{}}const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(history.state,'',url);}};
 useEffect(()=>{const query=new URL(location.href).searchParams.get('lang');if(query==='en'||query==='zh-CN')setLanguageState(publicLanguage(query));},[]);
 useEffect(()=>{if(preview)return;document.documentElement.lang=language;const description=document.querySelector('meta[name="description"]');if(description)description.setAttribute('content',language==='zh-CN'?'认识 Tzu Chi Community Care 的社区活动、故事与品牌。':'Discover Tzu Chi Community Care activities, stories and brands.');const title=document.querySelector('meta[property="og:locale"]');if(title)title.setAttribute('content',language==='zh-CN'?'zh_CN':'en_SG');},[language,preview]);
 return <LanguageContext.Provider value={{language,preview,setLanguage,t:text=>publicText(text,language)}}><div lang={language} data-public-language={language}>{children}</div></LanguageContext.Provider>;
}
export function PublicLanguageSelector(){const {language,setLanguage}=usePublicLanguage();return <div className="public-language-selector" role="group" aria-label="Language / 语言"><button type="button" lang="en" aria-pressed={language==='en'} onClick={()=>setLanguage('en')}>English</button><span aria-hidden="true">|</span><button type="button" lang="zh-CN" aria-pressed={language==='zh-CN'} onClick={()=>setLanguage('zh-CN')}>中文</button></div>;}
