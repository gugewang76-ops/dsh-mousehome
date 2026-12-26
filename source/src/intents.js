import {key,guard} from './scope.js'

// Punctuation and case should not decide the result. Preserve the original
// query for the user, and run scope checks both before and after normalization.
export function normalized(text){
 guard(text)
 const s=key(text).replace(/[腫瘤嚙齒類實驗學習憶異種轉飲癡觀聽覺劑膚細體臟腦視網膜發現衰亂態務適長測試歲內壓膽醇長胰臟腎臟遺傳機幫維持纖腸氣營養應薦]/gu,
  c=>({'腫':'肿','齒':'齿','類':'类','實':'实','驗':'验','學':'学','習':'习','憶':'忆','異':'异','種':'种','轉':'转','飲':'饮','癡':'痴','觀':'观','聽':'听','覺':'觉','劑':'剂','膚':'肤','細':'细','體':'体','臟':'脏','腦':'脑','視':'视','網':'网','發':'发','現':'现','亂':'乱','態':'态','務':'务','適':'适','長':'长','測':'测','試':'试','歲':'岁','內':'内','壓':'压','膽':'胆','腎':'肾','遺':'遗','傳':'传','機':'机','幫':'帮','維':'维','纖':'纤','腸':'肠','氣':'气','營':'营','養':'养','應':'应','薦':'荐'})[c]||c)
 guard(s)
 return s
}

// Colloquial phrases and common endpoint names supplement the editorial topic
// labels. A match records the actual evidence, never an invented probability.
const cues={
 dio:/饮食诱导发胖|高油|吃胖|喂胖|肥胖造模|饮食性肥胖|饲料诱导发胖|dietinducedobesity|western(?:type)?diet|高能量饲料|(?:^|[^a-z])dio(?:小鼠|模型|组)/,
 leptin:/瘦蛋白|肥胖基因|莱普汀|遗传性发胖/,
 t1:/糖尿病(?:1|一)型|一型糖病|1型糖病|胰岛自身免疫|自身免疫.*胰岛|胰岛自身抗体|typeidiabetes/,
 ins:/胰岛素不足|胰岛素分泌缺陷|胰岛细胞应激|insulindeficien/,
 t2:/糖尿病(?:2|二)型|二型糖病|2型糖病|成人型糖尿病|胰岛素不敏感|胰岛抵抗|t2dm|typeiidiabet/,
 weight:/发胖|长胖|变胖|脂肪堆积|增重|体脂|脂肪量|脂肪比例|体成分|减肥|减脂|减重|体重控制|体重增加|体重上升|adiposity|bodycomposition|weightgain|weightloss/,
 met:/糖代谢|耐糖|糖稳态|糖调节|控糖|降糖|糖负荷|葡萄糖|糖耐|胰岛素敏感|空腹血糖|(?:^|[^a-z])(?:ipgtt|ogtt|gtt|itt)(?![a-z])|glyc[ae]mi|insulinsensitivity/,
 liverfat:/脂肪肝|肝脏?脂[肪质]|肝脏?脂变|肝脏?脂滴|肝脏?脂沉积|脂肪性肝|脂肪变性肝|脂肪性肝炎|fattyliver|hepat(?:icosteatosis|icsteatosis)|masld|mafld|nafld|(?:^|[^a-z])(?:nash|mash)(?![a-z])/,
 artery:/动脉硬化|血管斑块|粥样斑块|斑块形成|高脂血症|高胆固醇|atheroma|hyperlipid|plaqueburden|lowdensitylipoprotein/,
 retina:/视杆细胞|光感受器退化|光感受器变性|色素性视网膜|retinaldystrophy|retinitispigmentosa/,
 glaucoma:/高眼压|房水流出|intraocularpressure/,
 vision:/视力|视敏度|视动反应|视网膜功能|视觉辨别|visualacuit|optomotor/,
 hearing:/听不清|听不听得见|听不见|听不到|听阈|听觉阈值|耳背|听性脑干|聋鼠|毛细胞丢失|耳朵老化|(?:^|[^a-z])abr(?![a-z])|presbycusis|cochlea/,
 muscle:/肌萎缩蛋白|肌肉营养不良|dystrophin/,
 motor:/平衡木|转棒|转杆实验|转棍|步态|肌力|抓力|握力|运动协调|运动功能|运动能力|rotarod|gripstrength|motorcoordination|gaitanalysis/,
 bone:/骨量|骨密度|松质骨|骨小梁|骨微结构|骨质疏松|骨衰老|骨丢失|骨表型|osteoporos|bonemineraldensity|trabecularbone/,
 skin:/皮肤成像|皮损|表皮屏障|经皮水分|毛囊|脱毛|掉毛|秃毛|光老化|cutaneous|dermalbarrier/,
 allergy:/特应性|过敏性|变应性|atopic|hypersensitiv/,
 lupus:/狼疮肾炎|系统性红斑|sle肾|systemiclupus/,
 arthritis:/风湿关节|风湿性关节|类风湿|rheumatoid/,
 intestinal:/肠息肉|肠道息肉|腺瘤性息肉|多发息肉|肠腺瘤|apcmin|intestinalpolyp|adenomatouspolyposis/,
 tracking:/细胞迁移追踪|细胞示踪|供受体区分|供体追踪|骨髓嵌合|区分供体|ly51|celltracking|chimerism/,
 neuro:/神经元标记|神经元荧光|神经纤维可视化|轴突|树突|树突棘|小鼠脑成像|neuroimaging|neuronalmorphology|dendriticspine/,
 social:/社会交往|社会互动|社会性|社交偏好|三箱|刻板行为|重复行为|socialinteraction|sociability|threechamber/,
 memory:/学习与?记忆|记忆|认知|迷宫|认物|新物体|空间导航|辨别学习|记不住|健忘|记性|海马依赖|水迷宫|morris|[yt]maze|maze|(?:spatial|working|recognition)?memory|novelobject|learning|cogniti/,
 anxiety:/焦虑|旷场|高架十字|明暗箱|开放场|开场实验|探索行为|趋避|anxi|openfield|plusmaze|lightdarkbox/,
 behaviour:/抑郁|情绪|快感缺失|行为学|活动量|自主活动|神经心理|behavioral|locomotion|depressive/,
 aging:/年老|老龄化|抗老|长寿|随龄|增龄|老鼠变老|自然老|健康寿命|ageassociated|healthspan|senescen/,
 genetics:/遗传异质性|数量性状|多基因定位|基因定位|群体变异|geneticmapping|geneticdiversity/,
 epi:/甲基化|母体营养|跨代效应|表观调控|epigenome|methylation/,
 pharm:/药效学|药物筛选|一般药效|候选药物|胚胎发育|出生后发育|发育表型|药代动力学|药物代谢动力学|pharmacokinetics|drugresponse/,
 immune:/体液应答|抗原应答|免疫球蛋白|白细胞|t细胞|b细胞|脾细胞|细胞因子|cytokine|lymphocyte|tcell|bcell/
}
const labels={
 dio:'饮食与体重',liverfat:'肝脏脂质',weight:'体重与体成分',met:'糖代谢',t1:'1 型糖尿病',t2:'2 型糖尿病',artery:'脂质与血管',
 motor:'运动能力',memory:'学习记忆',bone:'骨表型',hearing:'听力',anxiety:'情绪与探索',social:'社会行为'
}
export function goalHits(n,topics){
 const found=[]
 for(const t of topics){
  const exact=key(t.name)===n
  const cue=cues[t.code]?.exec(n)?.[0]||t.rx.exec(n)?.[0]
  if(exact||cue)found.push({topic:t,cue:exact?t.name:cue,signal:labels[t.code]||t.name,exact})
 }
 return found
}

// Approximate matches are suggestions only. Never turn a typo or a vague
// word into an experimental recommendation without a positive match.
export function nearby(n,topics){
 const grams=s=>new Set([...s].slice(1).map((c,i)=>s[i]+c))
 const input=grams(n)
 return topics.map(t=>({name:t.name,score:[...grams(key(t.name))].filter(g=>input.has(g)).length}))
 .filter(t=>t.score>0).sort((a,b)=>b.score-a.score).slice(0,4).map(t=>t.name)
}
