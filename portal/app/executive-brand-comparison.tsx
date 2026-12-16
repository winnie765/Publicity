'use client';
import {useMemo,useState} from 'react';
import {Section} from './analytics-ui';
import {Trend} from './charts';
import MonthlyPerformanceSummary from './monthly-performance-summary';
import {monthlyPerformance,monthCoverage,monthlyPointDescription} from '../lib/performance-trends';
import FieldLabel from './field-label';
import ThemedSelect from './themed-select';
import type {PeriodMode} from '../lib/benchmark-period';
import {brandComparison} from '../lib/brand-comparison';
import type {Filters} from '../lib/intelligence/types';
import type {Config,Post} from './model';
import './brand-comparison.css';
import BrandPerformanceComparison from './brand-performance-comparison';
export default function ExecutiveBrandComparison({posts,prior,start,end,previousLabel,filters={},mode='custom',config}:{config?:Config;mode?:PeriodMode;filters?:Filters;posts:Post[];prior:Post[];start:string;end:string;previousLabel:string}){
 const result=useMemo(()=>brandComparison(posts,prior,start,end,mode,config),[posts,prior,start,end,mode,config]),[platform,setPlatform]=useState(''),activePlatform=filters.platform==='Facebook'||filters.platform==='Instagram'?filters.platform:(result.platforms.some(p=>p.platform===platform&&p.groups.length>0)?platform:'')||result.platforms.find(p=>p.groups.some(b=>b.posts>0))?.platform||'Facebook',chosen=result.platforms.find(p=>p.platform===activePlatform)!,trendBrands=chosen.groups.filter(b=>b.measured>0).map(b=>b.name);
 const monthly=useMemo(()=>monthlyPerformance(posts,start,end,new Date(),config),[posts,start,end,config]).filter(r=>r.platform===activePlatform),chartRows=chosen.trend.map(r=>({...r,monthLabel:r.month+(monthCoverage(r.month,start,end).full?'':' *')}));
 const detailUrl='/workspace/analytics?'+new URLSearchParams({view:'brands',start,end,...(filters.platform?{platform:filters.platform}:{}),...(filters.account?{account:filters.account}:{}),...(filters.brand?{brand:filters.brand}:{}),...(filters.location?{location:filters.location}:{})}).toString();
 return <>
 <BrandPerformanceComparison result={result} detailHref={detailUrl} previousLabel={previousLabel}/>
 {result.platforms.some(p=>p.groups.some(b=>b.posts>0))&&<Section title="Monthly Interactions by Brand" sub="Monthly interactions per measured post on one platform. This describes the recorded mix; use eligible format groups for fair comparisons."><label className="brand-platform-field"><FieldLabel>Comparison Platform</FieldLabel><ThemedSelect disabled={!!filters.platform} value={activePlatform} onValueChange={setPlatform}>{result.platforms.filter(p=>p.groups.length>0||p.platform===activePlatform).map(p=><option key={p.platform}>{p.platform}</option>)}</ThemedSelect></label>{trendBrands.length>0&&chosen.trend.some(row=>trendBrands.some(brand=>typeof row[brand]==='number'))?<Trend data={chartRows} pointDescription={(row,brand)=>monthlyPointDescription(monthly,String(row.month),activePlatform,brand)} lines={trendBrands} labels={trendBrands} unit="Recorded interactions per measured post" precision={1} showValuesTable={false}/>:<p className="empty">No measured brand posts for this platform and period.</p>}<MonthlyPerformanceSummary rows={monthly}/></Section>}
 </>;
}
