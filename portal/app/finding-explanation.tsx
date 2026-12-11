import {insightHeadings,plainInsightText} from '../lib/insight-language';
import './finding-explanation.css';
export default function FindingExplanation({observation,meaning,action}:{observation:string;meaning?:string;action?:string|null}){
 const used=new Set<string>();
 return <div className="finding-explanation">{[[insightHeadings.happened,observation],[insightHeadings.meaning,meaning],[insightHeadings.next,action]].flatMap(([label,text])=>{if(!text?.trim()||used.has(text.trim()))return [];used.add(text.trim());return [<div key={label}><h5>{label}</h5><p>{plainInsightText(text)}</p></div>];})}</div>;
}
