import {headers} from 'next/headers';
import type { Metadata } from 'next';
import './globals.css';
import './public-site.css';
import './workspace-extensions.css';
import './image-publishing.css';
import './executive-presentation.css';
import './ai-insight-cards.css';
import './workspace-settings.css';
import './follower-overview.css';

import './record-management.css';
import './public-site-manager.css';
import './enterprise-design-system.css';
import './workspace-product.css';
import './analytics-card-system.css';
import './public-colours.css';
import './workspace-blue.css';
const baseMetadata: Metadata = {icons:{icon:'/favicon.svg?v=official-tzu-chi',shortcut:'/favicon.svg?v=official-tzu-chi'},title:'Tzu Chi | Community Care',description:'Community activities, meaningful stories and shared impact from GLOW and SEEN.'};
export async function generateMetadata():Promise<Metadata>{const request=await headers(),zh=request.get('x-public-page')==='1'&&request.get('x-public-language')==='zh-CN';return {...baseMetadata,description:zh?'认识 Tzu Chi Community Care 的社区活动、故事与品牌。':baseMetadata.description,openGraph:{locale:zh?'zh_CN':'en_SG'}};}
export default async function RootLayout({children}:{children:React.ReactNode}){const request=await headers(),language=request.get('x-public-page')==='1'&&request.get('x-public-language')==='zh-CN'?'zh-CN':'en';return <html lang={language} data-theme="light" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:"try{var t=localStorage.getItem('portal-theme')||'light';document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t;}catch(e){}"}}/></head><body>{children}</body></html>}
