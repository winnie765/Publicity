'use client';
import OriginalPostLinkField from './original-post-link-field';
import PostRelationshipsFields from './post-relationships-fields';
import WorkvivoAssociation from './workvivo-association';
import PostMediaFields from './post-media-fields';
import type {Config,Post} from './model';
import PublicPublishingFields from './public-publishing-fields';
export default function PostContentFields({post,onChange,onBusyChange,stakeholders,posts,config}:{post:Post;config?:Config;posts?:Post[];stakeholders:string[];onChange:(patch:Partial<Post>)=>void;onBusyChange?:(busy:boolean)=>void}){return <div className="post-public-content"><PostMediaFields post={post} onChange={onChange} onBusyChange={onBusyChange}/><OriginalPostLinkField post={post} onChange={onChange}/><PostRelationshipsFields config={config} posts={posts} stakeholders={stakeholders} post={post} onChange={onChange}/>{post.platform==='Workvivo'?<p className="method-note">Workvivo images and videos stay inside the Workspace.</p>:<><WorkvivoAssociation post={post} posts={posts} onChange={onChange}/><PublicPublishingFields post={post} onChange={onChange}/></>}</div>}
