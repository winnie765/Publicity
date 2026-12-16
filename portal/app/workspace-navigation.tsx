'use client';
import Link from 'next/link';
import {useEffect} from 'react';
import {LayoutDashboard,ChartNoAxesCombined,Flame,Network,Users,FileText,Sparkles,Globe,Database,Settings,Trash2,MessagesSquare,Library,BookOpen} from 'lucide-react';
import './workspace-navigation.css';
import {workspaceFeatures as features,type FeatureId} from '../lib/workspace-features';
import {workspaceData,workspaceDataScope} from './workspace-data-client';
/** Warm the shared workspace data cache so tab switches render from cache.
 * workspaceData dedupes in-flight requests and respects the cache TTL. */
function prefetchFeature(id:FeatureId){
 void workspaceData('/api/data?scope='+workspaceDataScope(features[id].page)).catch(()=>{});
}
export default function WorkspaceNavigation({page,trash=false,postsOnly=false,onNavigate}:{page:number;platform?:string;trash?:boolean;postsOnly?:boolean;onNavigate?:()=>void}){
 useEffect(()=>{
  // Analytics and Followers are the slowest first visits; warm their shared
  // scope once the sidebar is on screen and the browser is idle.
  const warm=()=>{prefetchFeature('analytics');};
  const idle=typeof window.requestIdleCallback==='function'?window.requestIdleCallback(warm,{timeout:3000}):undefined;
  const timer=idle===undefined?window.setTimeout(warm,1500):undefined;
  return()=>{if(idle!==undefined)window.cancelIdleCallback(idle);if(timer!==undefined)window.clearTimeout(timer);};
 },[]);
 const item=(id:FeatureId,Icon:typeof Users,active:boolean)=> {const {label,href,accent}=features[id];return <Link key={href} href={href} onClick={onNavigate} onMouseEnter={()=>prefetchFeature(id)} onFocus={()=>prefetchFeature(id)} className={`${active?'active ':''}nav-accent--${accent}`} aria-current={active?'page':undefined}><Icon size={18} aria-hidden="true"/><span>{label}</span></Link>;};
 return <nav className="workspace-navigation" aria-label="Primary navigation" tabIndex={0}>
  {item('executive',LayoutDashboard,page===0)}
  {item('posts',Library,page===16&&postsOnly)}
  <div className="workspace-nav-section workspace-nav-section--blue">Analytics</div>
  {item('analytics',ChartNoAxesCombined,page===11)}
  {item('hits',Flame,page===2)}
  {item('workvivo',Network,page===5)}
  {item('followers',Users,page===10)}
  {item('trends',Globe,page===18)}
  <div className="workspace-nav-section workspace-nav-section--amber">AI &amp; Content</div>
  {item('analyst',MessagesSquare,page===19)}
  {item('content',ChartNoAxesCombined,page===1)}
  {item('studio',Sparkles,page===14)}
  {item('reports',FileText,page===12)}
  {item('publicSite',Globe,page===15)}
  <div className="workspace-nav-section workspace-nav-section--green">Administration</div>
  {item('imports',Database,page===8)}
  {item('configuration',Settings,page===9)}
  {item('trash', Trash2,page===16&&trash)}
  {item('guide',BookOpen,page===17)}
 </nav>;
}
