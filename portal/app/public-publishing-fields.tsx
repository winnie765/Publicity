'use client';
import BilingualContentFields from './bilingual-content-fields';
import FieldLabel from './field-label';

import {useId} from 'react';
import {BookOpen,Check,Globe,Layers,Lock} from 'lucide-react';
import type {Post} from './model';
import {selectedDestinations,toggleDestination,type PublicDestination} from '../lib/public-destinations';
import ThemedSelect from './themed-select';
import './publishing-information.css';

const destinations=[
  {key:'automatic',title:'Automatic Showcases',description:'Make this published post eligible for engagement ranking; placement is not guaranteed.',icon:Globe},
  {key:'private',title:'Not Public',description:'Keep this post inside the workspace.',icon:Lock},
  {key:'stories',title:'Stories',description:'Publish a public story or article.',icon:BookOpen},
  {key:'programme',title:'Programme Page',description:'Include this on its brand page.',icon:Layers},
] satisfies {key:PublicDestination;title:string;description:string;icon:typeof Globe}[];

export default function PublicPublishingFields({post,onChange}:{post:Post;onChange:(patch:Partial<Post>)=>void}){
  const id=useId(),selected=selectedDestinations(post),stories=selected.includes('stories');
  return <section className="publishing-information public-publishing" aria-labelledby={id}>
    <header className="publishing-card-heading"><span className="publishing-card-icon"><Globe size={21}/></span><div><h3 id={id}>Public Publishing</h3><p>Where should this appear publicly?</p></div></header>
    <div className="public-destination-label" id={id+'-destinations'}>Publish To <small>Featured Posts ranks all-time eligible posts. Monthly Top Posts recognises the previous completed month and retains its selected list. Both use recorded likes/reactions + comments. Drafts stay private.</small></div>
    <div className="public-destination-grid" role="group" aria-labelledby={id+'-destinations'}>{destinations.map(({key,title,description,icon:Icon})=><button key={key} type="button" className="public-destination" aria-pressed={selected.includes(key)} onClick={()=>onChange(toggleDestination(post,key))}><Icon size={20}/><span><strong>{title}</strong><small>{description}</small></span><span className="public-destination-check" aria-hidden="true">{selected.includes(key)&&<Check size={13}/>}</span></button>)}</div>
    <label className="field"><FieldLabel>Public Summary</FieldLabel><textarea maxLength={1800} value={post.public_summary||''} onChange={e=>onChange({public_summary:e.target.value})}/><small>Optional. Add approved public wording, or leave blank to show the post title, image, platform and date. Internal notes and analytics remain private.</small></label>
    {stories&&<div className="public-story-fields"><label className="field"><FieldLabel>Story Category</FieldLabel><ThemedSelect value={post.public_category||'Community'} onValueChange={value=>onChange({public_category:value})}>{['Community','Senior','Volunteer','Health Promotion','HHP','AAC','Success Story','Event','Programme'].map(value=><option key={value}>{value}</option>)}</ThemedSelect></label><label className="field"><FieldLabel>Public Article</FieldLabel><textarea rows={8} maxLength={20000} value={post.public_article||''} onChange={e=>onChange({public_article:e.target.value})}/><small>Separate paragraphs with a blank line.</small></label></div>}
    <BilingualContentFields source={{summary:post.public_summary||'',body:post.public_article||''}} kind="post" value={post.public_translations} onChange={public_translations=>onChange({public_translations})}/>
  </section>;
}
