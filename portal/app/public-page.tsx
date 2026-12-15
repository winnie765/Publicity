import {headers} from 'next/headers';
import {publicLanguage} from '../lib/public-language';
import {connection} from 'next/server';
import PublicPortal,{type PublicPortalProps} from './public-portal';
import {publishedPublicSnapshot,publicResponseRevision} from '../lib/public-site-cache';
import {publicPageData} from '../lib/public-page-data';

/** Request rendering avoids database access during build; the public projection is shared. */
export default async function PublicPage(props:Omit<PublicPortalProps,'initialData'|'preview'>){
 await connection();
 const initialLanguage=publicLanguage((await headers()).get('x-public-language'));
 try{
  const snapshot=await publishedPublicSnapshot();
  return <PublicPortal {...props} initialLanguage={initialLanguage} initialData={publicPageData(snapshot.data,props.page,props.slug)} initialRevision={publicResponseRevision(snapshot.revision,props.page||'home',props.slug)} generatedAt={snapshot.generatedAt}/>;
 }catch{
  return <PublicPortal {...props} initialUnavailable/>;
 }
}
