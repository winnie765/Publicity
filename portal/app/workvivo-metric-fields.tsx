'use client';
import {useState} from 'react';
import type {Post} from './model';
import FieldLabel from './field-label';
import {DatePicker} from './date-picker';
import ThemedSelect from './themed-select';
import {workvivoAudienceValues,type WorkvivoMetrics} from '../lib/workvivo-metrics';
export default function WorkvivoMetricFields({post,posts=[],onChange}:{post:Post;posts?:Post[];onChange:(patch:Partial<Post>)=>void}){
 const metrics=workvivoAudienceValues(post,posts),[exposure,setExposure]=useState(metrics.views!=null?'views':metrics.impressions!=null?'impressions':'');
 const patch=(value:Partial<WorkvivoMetrics>)=>onChange({workvivo_metrics:{...metrics,...value}}),hasValues=['likes','comments','shares','views','impressions'].some(key=>metrics[key as keyof WorkvivoMetrics]!=null);
 const input=(key:'likes'|'comments'|'shares'|'views'|'impressions',label:string)=><label className="field" key={key}><FieldLabel>{label}</FieldLabel><input type="number" min={0} step={1} max={Number.MAX_SAFE_INTEGER} placeholder="Not recorded" value={metrics[key]??''} onChange={e=>patch({[key]:e.target.value===''?null:Number(e.target.value)})}/></label>;
 return <section className="workvivo-statistics"><h4>Workvivo Engagement Statistics</h4><p className="method-note">Workvivo figures only. Leave unavailable readings blank; enter 0 only for a recorded zero. Facebook and Instagram measurements remain unchanged.</p><div className="sp-fields form-grid">{input('likes','Likes / Reactions')}{input('comments','Comments')}{input('shares','Shares')}<label className="field"><FieldLabel>Additional Measurement</FieldLabel><ThemedSelect value={exposure} onValueChange={value=>{if(exposure&&metrics[exposure as 'views'|'impressions']!=null&&!window.confirm('Replace the current exposure measurement? Its saved value remains in Workvivo metric history after saving.'))return;setExposure(value);patch({views:null,impressions:null})}}><option value="">Not available</option><option value="views">Views</option><option value="impressions">Impressions</option></ThemedSelect><small>Select only a measurement shown on your Workvivo post.</small></label>{exposure&&input(exposure as 'views'|'impressions',exposure==='views'?'Views':'Impressions')}<label className="field"><FieldLabel required={hasValues&&post.workvivo_metrics!==undefined}>Metrics Recorded As Of</FieldLabel><DatePicker label="Workvivo Metrics Recorded As Of" value={metrics.recordedAsOf||''} onChange={recordedAsOf=>patch({recordedAsOf})}/></label></div></section>;
}
