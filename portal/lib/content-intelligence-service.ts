import {loadData} from './data-service';
import type {Storage} from './storage-contract';
import {hasWorkvivo} from './workvivo-interaction-types';
import {workvivoPosts} from './workvivo-posts';
import {assessPost,postEvidence} from './post-content-intelligence';

/** Post-level performance evidence for the post detail view. The former
    Content Intelligence page and its content-strategy analysis were removed
    on 16 Dec 2026; only saved-post assessment remains. */
export async function contentIntelligenceEvidence(store:Storage,input:any){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Choose a saved post.');
 const data=await loadData(store,'social');
 if(typeof input.postId!=='string'||!input.postId.trim()||input.postId.length>100)throw Error('Choose a saved post.');const original=data.posts.find(post=>post.id===input.postId);if(!original)throw Error('The post is no longer available.');
 if(input.context!==undefined&&!['social','workvivo'].includes(input.context))throw Error('Choose a valid post context.');
 if(input.context==='workvivo'&&!hasWorkvivo(original))throw Error('This post is not associated with Workvivo.');
 const posts=input.context==='workvivo'?workvivoPosts(data.posts):data.posts,target=posts.find(post=>post.id===original.id);if(!target)throw Error('The post is not available in this context.');
 const assessment=assessPost(posts,target);return {assessment,pack:postEvidence(assessment)};
}
