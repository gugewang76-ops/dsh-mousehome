// A project site, a tissue type, a cell line, and host immunity are separate
// facts. Never use "移植瘤" or "原位" alone to infer a species or host.
const lines=[
 {rx:/4t1(?!\d)/,name:'4T1',organ:'乳腺',host:'balb',ref:'four'},
 {rx:/e[o0]771(?!\d)/,name:'EO771 / E0771',organ:'乳腺',host:'b6',ref:'phenotype'},
 {rx:/mdamb231(?!\d)/,name:'MDA-MB-231',organ:'乳腺',human:true,ref:'mda'},
 {rx:/mcf7(?!\d)/,name:'MCF-7',organ:'乳腺',human:true,ref:'mcf'},
 {rx:/ct26(?!\d)/,name:'CT26',organ:'结直肠',host:'balb',ref:'ct26'},
 {rx:/mc38(?!\d)/,name:'MC38',organ:'结直肠',host:'b6',ref:'models'},
 {rx:/gl261(?!\d)/,name:'GL261',organ:'脑',host:'b6',ref:'brain'},
 {rx:/panc?02(?!\d)/,name:'Pan02',organ:'胰腺',host:'b6',ref:'pancreas'},
 {rx:/b16f10(?!\d)/,name:'B16-F10',organ:'黑色素瘤',host:'b6',ref:'models'},
 {rx:/llc1?(?![a-z0-9])|ll2(?!\d)|lewis肺|lewislu/,name:'LL/2（LLC1）',organ:'肺',host:'b6',ref:'models'}
]
const tissues=[
 ['乳腺',/乳腺(?:导管)?(?:癌|肿瘤|腺癌|瘤|原位|荷瘤|脂肪垫|移植|恶性|肿块)|乳癌|三阴性?乳|三阴乳|乳房肿瘤|tnbc|breast(?:carcinoma|tumou?r|cancer|orthotopic)|mammary(?:gland|tumou?r|cancer|carcinoma|fatpad)/],
 ['结直肠',/肠癌|肠道肿瘤|肠腺癌|直肠肿瘤|结肠肿瘤|colorectal|coloncancer|colontumou?r|coloncarcinoma/],
 ['黑色素瘤',/黑色素瘤|黑素瘤|melanoma|b16(?:f1)?(?!\d)/],
 ['肺',/肺(?:腺癌|鳞癌|癌|肿瘤)|lung(?:cancer|tumou?r|carcinoma)|nsclc|sclc/],
 ['肝',/肝癌|肝细胞癌|肝脏?肿瘤|hepatocellularcarcinoma|livercancer/],
 ['胰腺',/胰腺癌|胰腺肿瘤|胰腺导管腺癌|pancreatic(?:cancer|carcinoma)|pdac/],
 ['脑',/胶质瘤|胶质母细胞瘤|glioma|glioblastoma/],
 ['颅内肿瘤',/脑肿瘤|脑瘤|braintumou?r/],['卵巢',/卵巢癌|卵巢肿瘤|ovariancancer/],['前列腺',/前列腺癌|prostatecancer/],
 ['胃',/胃癌|胃腺癌|gastriccancer/],['膀胱',/膀胱癌|bladdercancer/],['肾',/肾癌|肾细胞癌|肾肿瘤|renalcancer/]
]
export const oncologyCodes=['breast','colon','glioma','pancreas','melanoma','lung','orthotopic','syngeneic','xeno','tumor']
const specific={'乳腺':'breast','脑':'glioma','胰腺':'pancreas','结直肠':'colon','黑色素瘤':'melanoma','肺':'lung'}
const defaultLabel={balb:'BALB/c',b6:'C57BL/6',nude:'BALB/c Nude',nsg:'NSG'}
const summaryMap={'乳腺':'乳腺癌','结直肠':'结直肠癌','肺':'肺癌','黑色素瘤':'黑色素瘤','脑':'脑胶质瘤','颅内肿瘤':'颅内肿瘤'}
const tumorName=organ=>summaryMap[organ]||(organ?organ+'癌':'肿瘤')
const pause=(prompt,suggestions=[],refs='')=>({prompt,suggestions,refs,blocked:true})
const siteLabel={orthotopic:'原位荷瘤',subcutaneous:'皮下荷瘤',unknown:'移植研究'}
// Exclude only an explicitly negated readout. The rest of the query (including
// species, cell line, host, site and other exclusions) still needs every check.
const observationVerb='(?:看|观察|研究|评估|分析|测量|测|关注|关心|考察|考虑|检测|比较|统计|记录|评价)'
const negativeVerb='不(?:想|打算|需要|用|再|要)?'+observationVerb
const outcomeParts={
 spread:'(?:(?:肺|肝|骨|脑|淋巴结)部?的?|远处|远端)?(?:转移|播散)(?:灶|负担|情况|发生率)?',
 primary:'(?:原发(?:灶|瘤|肿瘤)?|原位肿?瘤|瘤体)的?(?:生长|大小|负担|体积|变化)?',
 immune:'(?:局部)?免疫(?:细胞)?(?:浸润|表型|应答|微环境|读数)',
 environment:'(?:局部|肿瘤)微环境'
}
const item='(?:'+Object.values(outcomeParts).join('|')+')'
// Punctuation is folded earlier, so both "转移和免疫浸润" and "转移、免疫浸润"
// are possible here. Do not consume a new verb or guesses about unrelated text.
const items='('+item+'(?:(?:和|与|及|或|以及)?'+item+'){0,5})'
const negatedReadout=new RegExp(negativeVerb+'(?:肿瘤的)?'+items,'g')
const trailingExclusion=new RegExp('('+item+'(?:(?:和|与|及|或|以及)'+item+')*)'+negativeVerb+'$')
const unresolvedNegation=new RegExp(negativeVerb)
const alternativeQuestion=new RegExp('('+observationVerb+')不\\1','g')
export function readoutFilter(text){
 const excluded=new Set()
 function omit(_,phrase){
  for(const [kind,rx] of Object.entries(outcomeParts))if(new RegExp(rx).test(phrase))excluded.add(kind)
  return ' ' // do not join material or host tokens across a removed phrase
 }
 const clean=text.replace(/要不要|用不用|需不需要|能不能用/g,'').replace(alternativeQuestion,'$1')
  .replace(negatedReadout,omit).replace(trailingExclusion,omit)
 return {clean,excluded,unclear:unresolvedNegation.test(clean)}
}
const spreadSites=[
 ['肺',/肺部?的?转移|转移(?:至|到)肺|lungmetasta/],
 ['肝',/肝脏?的?转移|转移(?:至|到)肝|livermetasta/],
 ['骨',/骨转移|转移(?:至|到)骨|bonemetasta/],
 ['脑',/脑部?的?转移|转移(?:至|到)脑|brainmetasta/],
 ['淋巴结',/淋巴结的?转移|转移(?:至|到)淋巴结/]
]
export function oncologyGoal(n,excluded=new Set()){
 const found=lines.filter(a=>a.rx.test(n))
 const organs=tissues.filter(([,r])=>r.test(n)).map(([t])=>t)
 const ductal=/导管内癌|导管原位癌|乳腺原位癌|乳腺癌原位癌|dcis|carcinomainsitu/.test(n)
 if(ductal)return pause('“原位癌”描述病理分期，“原位荷瘤”描述研究位置。请先确认是在研究导管内病变，还是乳腺局部环境。不能据此直接指定移植宿主。',[],'dcis breast')
 if(/^(?:原位癌|上皮内癌|宫颈原位癌)$/.test(n))return pause('请区分病理分期和研究位置，并补充组织及主要终点。')
 const ortho=/原位|原味(?:荷瘤|种瘤|移植)|正位|同位移植|乳腺脂肪垫|orthotop|mammaryfatpad/.test(n)
 const sub=/皮下|异位移植|subcutaneous|ectopic/.test(n)
 const syng=/同系(?:移植|荷瘤|种瘤|肿瘤|瘤|小鼠)|同源(?:移植瘤|肿瘤)|syngeneic/.test(n)
 const xeno=/异种移植|异种肿瘤|人源(?:化)?(?:肿瘤|移植瘤)|xenograft|pdx|cdx/.test(n)
 const graft=/荷瘤|负瘤|带瘤|成瘤|种瘤|植瘤|接瘤|瘤株|移植瘤|移植模型|瘤模型|肿瘤细胞|肿瘤移植|tumou?rbearing/.test(n)
 const cancer=/肿瘤|癌症|癌细胞|癌种|瘤体|抗癌|荷留|癌转移|免疫检查点|tumou?r|cancer|carcinoma|抗瘤/.test(n)
 if(/4t1[2-9](?!\d)|e[o0]771lmb|b16f1(?![0-9])/.test(n))return pause('识别到可能的亚株。不同衍生株的来源及表型需要单独核实，不能照搬亲本证据。',[],'models')
 if(!found.length&&!organs.length&&!syng&&!xeno&&!graft&&!cancer)return null
 if(!found.length&&!organs.length&&!graft&&!cancer&&/骨髓|造血|干细胞|器官移植|肾移植|心脏移植|角膜移植/.test(n))return null
 if(!found.length&&/自发性?|遗传性|基因工程|转基因|类器官|organoid|spontaneous/.test(n)&&!graft&&!ortho&&!sub&&!syng&&!xeno&&!/肠.*(?:腺瘤|息肉)|apcmin/.test(n))return pause('自发、遗传或类器官材料需独立的来源证据，常见细胞系的宿主配对不能直接套用。请核实材料和目标表型。',[],'cancer')
 // Apc Min is a separate model. Gastrointestinal grafts must not inherit it.
 if(!found.length&&!ortho&&!sub&&!xeno&&!syng&&!graft&&/肠.*(?:腺瘤|息肉)|apcmin|肠.*遗传易感|遗传性肠/.test(n))return null
 const origin=[...new Set([...found.map(l=>l.organ),...organs])]
 if(origin.length>1)return pause('检测到多个组织来源。请分别查询原发部位和对应材料，转移观察部位应另行注明。',origin.map(t=>tumorName(t)+'原位荷瘤'))
 const organ=origin[0]||''
 const human=xeno||found.some(l=>l.human)||/人源|人类|人(?:乳腺|肺|结肠|胃|肝|肿瘤|癌)|患者来源|病人来源|人(?:的|来源的?|供体的?)?(?:癌|肿瘤)?细胞|来自(?:人|患者|病人)|患者(?:的|提供的)?(?:肿瘤|组织|细胞)|human(?:breast|cell|cancer|derived|tumou?r)|patientderived/.test(n)
 const mouse=syng||found.some(l=>l.host)||/鼠源|小鼠来源|鼠乳腺癌细胞|鼠肿瘤细胞|murine/.test(n)
 const intact=/免疫(?:系统|功能|背景)?(?:完整|健全|正常)|保留(?:小鼠)?免疫|完整(?:宿主)?免疫|免疫功能要正常|immunocompetent/.test(n)
 const deficient=/免疫缺陷|免疫缺失|免疫不全|裸鼠|nsg|nog鼠|immunodeficient|nudemice/.test(n)
 const primary=tumorName(organ)
 const b6=/c57bl6|黑六|黑6|b6[nj]|b6小鼠|^b6|b6$|b6背景/.test(n)
 const balb=/balbc/.test(n)
 const host=b6&&!balb?'b6':balb&&!b6&&!deficient?'balb':''
 if(human&&host&&!deficient)return pause('你指定了常规近交背景和人源材料。请先核实宿主的免疫表型，不能根据家族名称默认适用。',[],'nsg pdx')
 if(!found.length&&/hepa16|肝细胞癌原位|原位肝癌/.test(n)&&!human)return pause('肝癌来源与宿主背景需单独核实，不能把近似的 C57 家族名称当作同系证据。请补充经核实的模型资料。',[],'cancer')
 if(!found.length&&/人源化/.test(n))return pause('人源化程度和免疫重建范围需单独核实。请先说明材料来源和研究读数，不能按普通异种移植匹配。',[],'nsg')
 if(human&&(intact||mouse))return pause('人源或异种移植与同系、免疫完整小鼠的要求可能冲突。先确认细胞物种、来源和必须保留的免疫功能。请将不同研究分开查询。',[],'pdx nsg')
 if((intact||mouse)&&deficient)return pause('同系或免疫完整的目标与指定免疫缺陷背景不一致。请先确定要评价的免疫功能，再单独查询。')
 if(host&&found.some(l=>l.host&&l.host!==host)&&found.length===1){
  return pause(found[0].name+' 的常见来源对应 '+defaultLabel[found[0].host]+' 家族，与你填写的背景不一致。先核实来源记录，不按同系自动匹配。',[],found[0].ref)
 }
 if(ortho&&sub)return pause('同时提到了原位与皮下。两者涉及不同的局部环境，请分开查询并分别定义读数。',[primary+'原位荷瘤',primary+'皮下荷瘤'])
 const site=ortho?'orthotopic':sub?'subcutaneous':'unknown'
 const immuneReadout=/肿瘤免疫|免疫治疗|免疫浸润|免疫检查点|免疫微环境|免疫细胞|免疫应答|immunotherap|pd[1l]|t细胞/.test(n)
 const metastasis=/转移|播散|metasta/.test(n)
 const localEnvironment=/肿瘤微环境|局部微环境|tumou?rmicroenvironment/.test(n)
 const primaryReadout=/原发|原位肿?瘤|局部生长|瘤体(?:大小|变化|负担|生长)|肿瘤(?:生长|负担|体积|大小)|primarytumou?r/.test(n)
 const outcomes=[metastasis&&'spread',immuneReadout&&'immune',localEnvironment&&'environment',primaryReadout&&'primary'].filter(Boolean)
 if(excluded.size&&(outcomes.length!==1||outcomes.some(o=>excluded.has(o)))){
  return pause('有观察项目被排除，尚未明确主要终点。请说明希望观察的项目，例如原发灶变化、转移发生或免疫浸润。')
 }
 const sites=metastasis?spreadSites.filter(([,rx])=>rx.test(n)).map(([label])=>label):[]
 const spreadSite=sites.length===1?sites[0]:''
 const pdx=/pdx|患者来源|病人来源|patientderived/.test(n)
 if(pdx&&(found.length||/cdx/.test(n)))return pause('细胞系和患者来源组织是不同的材料类型。请核对真实来源后分开查询，不能把细胞系按 PDX 解释。',[],'pdx')
 const riskFlag=human||deficient
 const paired=found.length?found:lines.filter(l=>l.host&&l.organ===organ&&(!host||host===l.host))
 const material=found.map(l=>l.name).join('、')||(pdx?'患者来源组织':human?'人源或异种材料':mouse?'鼠源同系材料':deficient?'指定免疫缺陷背景':'来源待确认')
 const spreadEndpoint=spreadSite?spreadSite+'转移的发生或负担（预先选定一项）':'预先指定部位的转移发生或负担'
 const endpoint=metastasis?spreadEndpoint:immuneReadout?'预先指定的局部免疫表型':localEnvironment?'预先选定的一项局部微环境指标':'原发灶负担随时间的变化'
 const code=specific[organ]||(human?'xeno':syng||intact||immuneReadout?'syngeneic':ortho?'orthotopic':'tumor')
 const refs=new Set(['cancer'])
 const inputRefs=found.length?found:paired
 const options=[],refine=[]
 if(riskFlag){
  refs.add('nsg')
  if(pdx||human)refs.add('pdx')
  for(const l of found)refs.add(l.ref)
  if(!pdx&&!/nsg/.test(n))options.push({id:'nude',why:'仅在该材料已有裸鼠模型证据，且不依赖完整 T 细胞功能时评估。'})
  if(pdx&&/裸鼠|nudemice/.test(n))return pause('不能仅凭“裸鼠”判断是否适合某一患者来源材料。需要核对该模型的支持记录和免疫要求。',[],'pdx nsg')
  if(!/裸鼠|nudemice/.test(n))options.push({id:'nsg',why:'仅在来源资料支持、设施具备条件且可接受重度免疫缺陷时评估。'})
 }else if(paired.length){
  for(const l of inputRefs){
   refs.add(l.ref)
   if(!options.some(o=>o.id===l.host))options.push({id:l.host,why:(found.length?'已识别 ':'若采用 ')+l.name+'，先核对与 '+defaultLabel[l.host]+' 家族匹配的亚系和材料记录。'})
   if(!found.length)refine.push(l.name.split(/[ （]/)[0])
  }
  if(organ==='乳腺'){refs.add('breast');if(/三阴|tnbc|受体|亚型/.test(n))refs.add('phenotype')}
  else refs.add('syngeneic')
 }else if(!organ){
  refs.add('syngeneic')
  options.push({id:'b6',why:'仅作同系背景示例。需先确认鼠源材料来自 C57BL/6 家族。'},{id:'balb',why:'仅作同系背景示例。需先确认鼠源材料来自 BALB/c 家族。'})
 }
 if(!found.length&&!riskFlag&&!host&&!intact&&!mouse)refine.push('人源细胞系','PDX')
 if(host&&!riskFlag)for(let i=options.length-1;i>=0;i--)if(options[i].id!==host)options.splice(i,1)
 const descriptor=[organ?primary:'肿瘤',host?defaultLabel[host]:null,site==='unknown'?null:siteLabel[site],material,intact?'免疫完整':immuneReadout?'免疫读数':localEnvironment?'微环境指标':null,metastasis?(spreadSite?spreadSite+'转移终点':'转移终点'):null].filter(Boolean)
 const more=localEnvironment&&!metastasis&&!immuneReadout?'要比较哪一项局部微环境指标？请同时核对材料来源和宿主背景。':found.length?'是否已确认材料的具体来源、宿主亚系和主要终点？':riskFlag?'材料来自患者组织还是细胞系？需保留哪些免疫读数？':'材料来自哪一条细胞系或哪一种组织？是否需要完整免疫功能？'
 const reason=riskFlag?'材料来源和免疫需求决定可用宿主。免疫缺陷背景不能直接回答完整免疫应答问题。':options.length?'先按鼠源材料的遗传背景核对同系宿主。不同来源是独立选择，不能互作对照。':'目前缺少该组织与具体材料的配对证据，不能仅凭器官指定宿主。'
 const siteNote=ortho?'原位研究关注来源组织对应的局部微环境，位置相同并不保证能模拟全部疾病过程。':sub?'皮下模型便于连续观察局部变化，与原发器官微环境不同，不能直接替代原位证据。':'研究位置尚未指定。原位、皮下和自发模型对应不同问题，须分别核实。'
 const caution=[
  '按获批计划监测局部异常、体况、活动和食水可及性。人道终点优先于计划读数。',
  riskFlag?'免疫缺陷会改变微环境。不能从普通裸鼠或 NSG 直接外推完整的人免疫反应。':'不同细胞系、报告标记、亚系及批次都可能改变表型，需核对所用实物和原始证据。',
  ...(organ==='乳腺'?['将性别、激素相关背景及材料受体状态纳入设计，不能仅凭细胞系名称判断人乳腺癌分型。']:[]),
  ...(metastasis?['原发灶大小不能单独证明转移。各组的观察窗口、提前退出与检测机会必须可比。']:[])
 ]
 const mode=riskFlag?'核对材料授权、来源记录、免疫缺陷程度和设施能力。':'核实材料的物种、来源和宿主相容性，记录宿主亚系、性别和基线。'
 const siteText=ortho?(organ==='乳腺'?'乳腺原位环境':'原器官环境'):sub?'皮下局部环境':'拟研究的组织环境'
 const title=primary+(site==='unknown'?(pdx?'患者来源异种移植':human?'异种移植':syng?'同系移植':'研究设计'):siteLabel[site])
 const control='在同一材料、宿主背景和研究位置内设置匹配对照，平衡基线和批次。不同来源分开分析。'
 const analysis=excluded.size||localEnvironment?'按独立动物及重复测量结构分析预设终点，说明缺失读数和退出情况。':'按独立动物及重复测量结构分析，分开报告原发灶、转移和免疫读数。'
 const steps=[mode,'确定主要终点与纳排标准，以同背景匹配对照，按预设方案随机分组并编码。','按统一时间窗盲法评估'+endpoint+'，另记体况和提前退出原因。',analysis]
 const focus=metastasis?'本例区分'+siteText+'的原发灶与转移病灶。拟观察'+endpoint+'，需核实所选材料对这一终点的适用性。':'本例关注'+siteText+'中的'+endpoint+'。'
 let overview=siteNote+' '+focus+(riskFlag?'需明确材料来源和免疫缺陷对结论的限制。':organ==='乳腺'?'若来源是人细胞系或患者组织，应另查异种模型。':'')
 if(organ==='乳腺'&&ortho){
  const question=metastasis?'原发灶变小，远处病灶也会减少吗？':immuneReadout?'病灶大小相近时，局部免疫组成是否不同？':localEnvironment?'病灶负担相近时，局部的哪些成分发生变化？':'同样的起始条件下，哪一组的原发灶增长更慢？'
  const read=metastasis?'原发灶与远处病灶要分别判读，并核对每只动物实际获得的观察时间。':immuneReadout||localEnvironment?'把目标指标与同一动物的病灶负担配对，区分进展阶段与组间差异。':'按同一时间起点比较每只动物的变化曲线，区分起始大小、增长速度和末次负担。'
  overview=question+' 乳腺原位研究保留病灶与乳腺局部微环境的关系。'+read+(riskFlag?'人源材料还要单独核对宿主免疫限制。':'')
 }
 const prompt=found.length>1?'检测到多个来源。下列组合需独立验证，不能直接作为彼此的处理和对照。':!options.length?'已识别研究方向。请补充有出处的材料名称，现阶段只提供设计思路。':!found.length&&!riskFlag&&refine.length?'先按来源区分候选，选择下方材料可缩小范围。':'请核对实际材料记录及具体宿主亚系。'
 return {code,ids:options.map(v=>v.id),options,refine,signals:descriptor,refs:[...refs].join(' '),reason,more,prompt,control,
  context:{organ,host,materials:found.map(l=>l.name),site,riskFlag,pdx,metastasis,spreadSite,immuneReadout,localEnvironment,excluded},
  study:{title,overview,steps,endpoint,cautions:caution},site}
}
