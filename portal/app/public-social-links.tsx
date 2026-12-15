'use client';
import {usePublicLanguage} from './public-language';
import {socialDisplayGroups} from '../lib/social-display-layout';
import {accountProfileUrl} from '../lib/account-profile';
import {ArrowUpRight} from 'lucide-react';
import {PublicSection} from './public-components';

export function PlatformIcon({platform}:{platform:string}){
 return platform==='Facebook'?<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 22v-9h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5c-.8-.1-1.8-.3-3-.3-3 0-5 1.8-5 5.2V9H7v4h3v9z"/></svg>:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>;
}
export default function PublicSocialLinks({settings}:{settings?:import('../lib/public-site-config').PublicHomeSettings}){const {t}=usePublicLanguage();
 const saved=settings?.socialAccounts??[];
 const accounts=saved.flatMap(account=>{if(account.hidden||!account.label.trim())return [];try{const url=accountProfileUrl(account.url,account.platform);return url?[{...account,url}]:[];}catch{return [];}});
 const layout=settings?.socialLayout||'platform',visibleGroups=socialDisplayGroups(accounts,layout,settings?.socialPublicBrandOrder);
 if(!visibleGroups.length)return null;
 return <PublicSection id="social-media" eyebrow={t("STAY CONNECTED")} title={settings?.socialTitle||"Follow Our Social Media"} description={settings?.socialDescription||"Stay connected with our latest activities, community stories and programme updates."} className="ps-social-section"><div className="ps-social-groups" data-layout={layout}>{visibleGroups.map((group,index)=><section className="ps-social-group" key={group.key} aria-labelledby={group.title?'social-group-'+index:undefined}>{group.title&&<h3 id={'social-group-'+index}>{t(group.title)}</h3>}<div className="ps-social-links">{group.accounts.map(account=><a key={account.url} className="ps-social-account" href={account.url} target="_blank" rel="noopener noreferrer" aria-label={account.label+t(' (opens in a new tab)')}><span className="ps-social-icon"><PlatformIcon platform={account.platform}/></span><span>{account.label}</span><ArrowUpRight size={20} aria-hidden="true"/></a>)}</div></section>)}</div></PublicSection>;
}
