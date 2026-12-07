import Link from 'next/link';
import type {Dataset} from './model';
import {linkedBrandNames,linkedBrandScope,publishingBrand} from '../lib/internal-brand-links';
import type {Filters} from '../lib/intelligence/types';
export default function LinkedBrandPosts({data,filters}:{data:Dataset;filters:Filters}){
 if(!filters.brand&&!filters.account)return null;
 const posts=linkedBrandScope(data,filters);
 if(!posts.length)return null;
 return <details className="dashboard-metric-notes"><summary>Linked collaboration posts ({posts.length})</summary><p>Visible through collaboration for {filters.account||filters.brand}. Publishing counts and engagement remain attributed to the original publishing account. Organisation totals count each source once.</p><ul>{posts.slice(0,12).map(p=><li key={p.id}><Link href={'/workspace/posts?view='+encodeURIComponent(p.id)}>{p.title}</Link> — Original brand: {publishingBrand(p,data.config)}; linked: {linkedBrandNames(p,data.config).join(', ')}; {p.platform}; {p.date}</li>)}</ul><Link href={'/workspace/posts?'+new URLSearchParams({...filters.brand?{brand:filters.brand}:{},...filters.account?{account:filters.account}:{},attribution:'linked'}).toString()}>View all linked records and their measurements</Link></details>;
}
