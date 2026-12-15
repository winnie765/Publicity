'use client';
import {usePublicLanguage} from './public-language';
import PublicCardGrid from './public-card-grid';
import './public-masonry.css';
import AdaptivePublicImage from './adaptive-public-image';
import type {ReactNode} from 'react';
import {publicBrandWebsite} from '../lib/brand-website';
import {Check,ArrowUpRight} from 'lucide-react';
import type {PublicData} from './public-portal';
import type {PublicStory} from './public-components';
import './programme-showcase.css';
export {defaultBrandCopy as programmeCopy} from '../lib/brand-pages';
import {sortBrandPages,defaultBrandCopy as programmeCopy} from '../lib/brand-pages';
export default function ProgrammeShowcase({data}:{data:PublicData;renderStories:(stories:PublicStory[])=>ReactNode}){const {t,preview:staffPreview}=usePublicLanguage();
 const order=['SEEN','GLOW','Longevity Courtyard'],brands=[...data.brands].sort((a,b)=>(order.includes(a)?order.indexOf(a):100)-(order.includes(b)?order.indexOf(b):100));
 return <PublicCardGrid className="ps-programme-showcase-grid">{sortBrandPages(brands.flatMap(brand=>{const profiles=data.programmes.filter(p=>p.brand===brand);return (profiles.length?profiles:[undefined]).map((profile,index)=>({brand,profile,index,sortOrder:profile?.sortOrder}));})).map(({brand,profile,index})=>{const copy=programmeCopy[brand],image=profile?.imageUrl||'',website=publicBrandWebsite(profile?.officialWebsiteUrl);return <article className="ps-programme-showcase" id={'programme-'+encodeURIComponent(brand.toLowerCase())+(index?'-'+(index+1):'')} key={brand+'-'+index}><div className="ps-programme-showcase-image">{<AdaptivePublicImage src={image} alt={profile?.imageUrl?profile.imageAlt||brand+' programme':copy?.alt||brand+' community activity'} variant="gallery" loading={staffPreview?'lazy':'eager'}/>}</div><div className="ps-programme-showcase-body"><span className="ps-eyebrow">{t("TZU CHI COMMUNITY CARE")}</span><h3>{profile?.displayName||brand}</h3>{(profile?.subtitle??copy?.subtitle)&&<p className="ps-programme-subtitle">{t(profile?.subtitle??copy?.subtitle??'')}</p>}{profile?.overview&&<p className="ps-programme-description">{profile.overview}</p>}{(profile?.focusAreas??copy?.focus??[]).length>0&&<div className="ps-programme-focus"><h4>{t("Key Focus Areas")}</h4><ul>{(profile?.focusAreas??copy?.focus??[]).map(area=><li key={area}><Check size={15} aria-hidden="true"/>{t(area)}</li>)}</ul></div>}{website&&<a className="ps-brand-website" href={website} target="_blank" rel="noopener noreferrer" aria-label={t('Visit Our Website')+': '+(profile?.displayName||brand)+t(' (opens in a new tab)')}>{t("Visit Our Website")}<ArrowUpRight size={16} aria-hidden="true"/></a>}</div></article>})}</PublicCardGrid>;
}
