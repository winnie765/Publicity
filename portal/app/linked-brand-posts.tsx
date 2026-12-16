import Link from 'next/link';
import type {Dataset} from './model';
import {linkedBrandNames,linkedBrandScope,publishingBrand} from '../lib/internal-brand-links';
import type {Filters} from '../lib/intelligence/types';
export default function LinkedBrandPosts({data,filters}:{data:Dataset;filters:Filters}){
 if(!filters.brand&&!filters.account)return null;
 const posts=linkedBrandScope(data,filters);
 if(!posts.length)return null;
 return <div className="dashboard-metric-notes"><h4>Collaboration posts included above ({posts.length})</h4><p>These collaboration posts are counted in full in the {filters.account||filters.brand} figures above, as well as for their publishing brand.</p><ul>{posts.slice(0,12).map(p=><li key={p.id}><Link href={'/workspace/posts?view='+encodeURIComponent(p.id)}>{p.title}</Link> — Original brand: {publishingBrand(p,data.config)}; linked: {linkedBrandNames(p,data.config).join(', ')}; {p.platform}; {p.date}</li>)}</ul><Link href={'/workspace/posts?'+new URLSearchParams({...filters.brand?{brand:filters.brand}:{},...filters.account?{account:filters.account}:{},attribution:'linked'}).toString()}>View all collaboration records and their measurements</Link></div>;
}
