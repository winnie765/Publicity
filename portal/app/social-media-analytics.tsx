'use client';
// Compatibility adapter for existing callers; no separate platform dashboard is maintained.
import AnalyticalDashboards from './analytical-dashboards';
import {defaultConfig,type Dataset,type Post} from './model';
import type {Filters} from '../lib/intelligence/types';
export default function SocialMediaAnalytics({posts,data,filters={},initialPlatform='Facebook',onOpen,revision,enabled=true}:{posts:Post[];data?:Dataset;filters?:Filters;initialPlatform?:'Facebook'|'Instagram';onPlatformChange?:(platform:string)=>void;onOpen:(post:Post)=>void;revision?:string;enabled?:boolean}){
 return <AnalyticalDashboards data={data||{posts,followers:[],interactions:[],config:defaultConfig}} initialFilters={{...filters,platform:initialPlatform}} onOpen={onOpen} revision={revision} loading={!enabled}/>;
}
