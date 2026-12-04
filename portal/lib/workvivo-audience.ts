import type {Post} from '../app/model';
import {workvivoAudienceValues} from './workvivo-metrics';
export function workvivoAudienceSummary(posts:Post[]){
 const readings=posts.map(post=>({post,m:workvivoAudienceValues(post)}));
 const metric=(key:'likes'|'comments'|'shares'|'views'|'impressions')=>{const known=readings.filter(row=>row.m[key]!=null);return {value:known.length?known.reduce((n,row)=>n+row.m[key]!,0):null,recorded:known.length,posts:posts.length};};
 const complete=readings.filter(row=>row.m.likes!=null&&row.m.comments!=null&&row.m.shares!=null);
 return {posts:posts.length,likes:metric('likes'),comments:metric('comments'),shares:metric('shares'),views:metric('views'),impressions:metric('impressions'),engagement:{value:complete.length?complete.reduce((n,row)=>n+row.m.likes!+row.m.comments!+row.m.shares!,0):null,recorded:complete.length,posts:posts.length}};
}
