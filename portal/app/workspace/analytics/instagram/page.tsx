import {redirect} from 'next/navigation';
import {legacyAnalyticsDestination} from '../../../../lib/unified-analytics';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){redirect(legacyAnalyticsDestination('Instagram',await searchParams));}
