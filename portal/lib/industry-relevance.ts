/** Evidence-limited classification. Publisher tags and source frequency never establish relevance. */
export const industryCategories=['Singapore Ageing News','Active Ageing and Community Care','Senior Health and Wellness','Technology and Digital Inclusion','Caregiving and Dementia','International Ageing Developments'] as const;
export type IndustryLanguage='English'|'Chinese';
const audience=/\b(?:seniors?|elderly|older (?:adults?|people|persons?)|ageing|aging|geriatric)\b|银发族|銀髮族|六旬|七旬|八旬|九旬|(?:[6-9]\d|1[01]\d)岁|乐龄|樂齡|年长者|年長者|长者|長者|老年人|老龄化|老齡化|养老|養老/i;
const community=/active ag(?:e)?ing|ag(?:e)?ing in place|community care|home care|aged care|intergenerational|social participation|social isolation|loneliness|活跃乐龄|活躍樂齡|社区护理|社區護理|社区关怀|社區關懷|居家护理|居家護理|原地养老|原地養老|跨代|代际|代際|社会参与|社會參與|孤独|孤獨/i;
const care=/caregiv|dementia|alzheimer|失智|认知障碍|認知障礙|护理者|護理者|照顾者|照顧者/i;
const health=/fitness|exercise|\brace\b|\brunning\b|\bwalking\b|dancing|physical activity|strength|mobility|fall prevention|prevent.*falls|nutrition|mental (?:health|wellness)|wellbeing|well-being|healthy|health|运动|運動|防跌|体能|體能|营养|營養|心理健康|心理|健康/i;
const digital=/digital (?:inclusion|literacy|learning|skills)|technology|\bAI\b|scam|fraud|phishing|online safety|数码|數碼|数位|數位|科技|防骗|防騙|诈骗|詐騙/i;
const policy=/polic|housing|retire|financial literacy|pension|social security|政策|住房|退休|理财|理財|养老保障|養老保障/i;
const broad=/healthy ag(?:e)?ing|social care|community volunteer|volunteering|志愿服务|志願服務|义工|義工/i;
export function classifyIndustryArticle(article:{title:string;description?:string;region:string;publisherTags?:string[]}){
 const text=(article.title+' '+(article.description||'')+' '+(article.publisherTags||[]).join(' ')).replace(/\bsenior\s+(?:minister(?:\s+of\s+state)?|vice[- ]president|director|official|executive|counsel|management|consultant|doctor|nurse|cardiologist|researcher|engineer|manager|scientist|fellow|adviser|advisor|editor)\b/gi,'officeholder');
 const sentences=text.split(/[.!?。！？；;]\s*/u),hasAudience=audience.test(text),hasCare=care.test(text),hasCommunity=community.test(text),childOnly=/\b(?:newborn|paediatric|pediatric|maternity|childcare)\b|新生儿|新生兒|幼儿|幼兒/i.test(text)&&!hasAudience&&!/dementia|失智/i.test(text);
 const paired=(rule:RegExp)=>sentences.some(s=>audience.test(s)&&rule.test(s));
 let category:typeof industryCategories[number]='Singapore Ageing News',relevance:'High'|'Medium'|'Low'='Low',subject='';
 if(!childOnly&&(hasCare||hasCommunity)){
  if(hasCare){category='Caregiving and Dementia';subject='caregiving or dementia';}
  else {category='Active Ageing and Community Care';subject='community care, participation or ageing in place';}
  // General loneliness alone needs an older-person context.
  if(hasAudience||/caregiv|dementia|alzheimer|community care|home care|intergenerational|active ag(?:e)?ing|ag(?:e)?ing in place|aged care|失智|护理者|護理者|社区护理|社區護理|社区关怀|社區關懷|原地养老|原地養老|跨代|代际|代際/i.test(text))relevance='High';
 }
 if(relevance==='Low'&&hasAudience){
  if(paired(digital)){category='Technology and Digital Inclusion';subject='older people and digital inclusion or safety';relevance=/digital (?:inclusion|literacy|learning|skills)|\u6570\u7801\u5b66\u4e60|\u6578\u78bc\u5b78\u7fd2/i.test(text)?'High':'Medium';}
  else if(paired(health)){category='Senior Health and Wellness';subject='older people and health or wellness';relevance=/healthy ag(?:e)?ing/i.test(text)&&!/exercise|fitness|mobility|nutrition|mental|运动|運動|防跌|心理/i.test(text)?'Medium':'High';}
  else if(paired(policy)){category='Singapore Ageing News';subject='policies or living conditions affecting older people';relevance='Medium';}
  else {subject='older people or ageing';relevance='Medium';}
 }
 if(relevance==='Low'&&!childOnly&&broad.test(text)){category='Active Ageing and Community Care';subject='social care or community volunteering';relevance='Medium';}
 const topics:string[]=relevance==='Low'?[]:[category];if(relevance!=='Low'&&article.region!=='Singapore')topics.push('International Ageing Developments');
 return {language:/\p{Script=Han}/u.test(article.title)?'Chinese' as IndustryLanguage:'English' as IndustryLanguage,relevance,category:article.region==='Singapore'?category:'International Ageing Developments',topics:[...new Set(topics)],relevanceReason:relevance==='Low'?undefined:'Relevant to reviewing senior-care content: the publisher metadata refers to '+subject+'.'};
}
