// Observation windows are examples from public cohorts. Keep an animal's age,
// time on study, and time per measurement separate. These are not procedures.
const evidence={
  mammary: {label:"4T1 与 E0771 的原位队列和肺部读数",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC5006904/"},
  spread: {label:"原发灶与肺部评估分期的队列",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC13174484/"},
  colon: {label:"CT26、MC38 的时间序列",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC6883640/"},
  melanoma: {label:"B16-F10 与 MC38 的第 13 天读数",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC8277685/"},
  lung: {label:"LLC 队列的 21 天体积记录",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC11593872/"},
  glioma: {label:"GL261 的纵向影像",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC12936905/"},
  pancreas: {label:"Panc02-luc 联合模型的第 21 天评估",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC11194278/"},
  pdx: {label:"乳腺肿瘤初代移植的等待分布",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3818141/"},
  mda: {label:"MDA-MB-231 标记株的纵向信号",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC6831199/"},
  mcf: {label:"MCF-7 与间质细胞的联合队列",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC4220086/"},
  intestinal: {label:"ApcMin 相关基因型的多周龄比较",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2816700/"},
  dio: {label:"饮食背景、脂肪组织与糖代谢",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9489915/"},
  liverfat: {label:"饮食相关肝脏脂质沉积",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC10486336/"},
  leptin: {label:"ob/ob 与 db/db 的体重序列",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC6432735/"},
  t1: {label:"NOD 背景的分组发病曲线",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3230053/"},
  ins: {label:"Ins2 杂合与纯合的发病窗口",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC150879/"},
  t2: {label:"雄性 db/db 的分龄变化",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3855780/"},
  weight: {label:"B6J 生长和体成分",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC4119710/"},
  met: {label:"糖耐量曲线与分时段面积",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC4385873/"},
  artery: {label:"ApoE 缺失小鼠的斑块进展",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC4454994/"},
  memory: {label:"空间学习和次日记忆测试",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3242934/"},
  explore: {label:"旷场与高架任务的观察时段",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC11291325/"},
  social: {label:"BTBR 与 B6J 三箱社交比较",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2928226/"},
  motor: {label:"三天运动学习曲线",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3982074/"},
  neuro: {label:"同一树突的多日成像",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC8542616/"},
  vision: {label:"视动反应的单次记录窗口",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC11251169/"},
  hearing: {label:"B6 等品系的分龄听阈",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2858220/"},
  glaucoma: {label:"DBA/2J 眼压和视觉通路随访",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC5854610/"},
  retina: {label:"rd10 多日龄阶段比较",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9345760/"},
  bone: {label:"雌性 B6J 的骨量与周龄",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC5841068/"},
  muscle: {label:"D2.mdx 肌群的年龄变化",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC7442653/"},
  skin: {label:"皮肤经表皮失水恢复曲线",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC7062528/"},
  repair: {label:"db/db 皮肤修复的两周记录",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC11807023/"},
  immune: {label:"不同月龄的 B 细胞特征",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC8976758/"},
  allergy: {label:"NC/NgaTnd 与环境相关的皮炎表现",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3005841/"},
  bowel: {label:"肠道炎症与体重的恢复时间",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC3996699/"},
  lupus: {label:"NZB/W F1 的蛋白尿随访",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC1904997/"},
  arthritis: {label:"DBA/1J 关节评分队列",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9408405/"},
  tracking: {label:"16 周造血嵌合与标记背景",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC4911492/"},
  aging: {label:"多品系健康与寿命队列",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2768517/"},
  genetics: {label:"遗传异质群的长期体重轨迹",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC9286741/"},
  epi: {label:"Avy 后代毛色与世代",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC2574783/"},
  pharm: {label:"ICR 对照组生长轨迹",url:"https://pmc.ncbi.nlm.nih.gov/articles/PMC5111843/"},
}

const examples={
  breast: {
    estimate:"约 3 周",
    timing:"从研究模型建立日算起。文献中 4T1 队列随访 19–21 天，E0771 队列在第 21 天评估原发灶。",
    limits:"两个队列独立评估。这个时段描述原发灶变化，无法预测每只小鼠何时出现可测病灶或肺转移。",
    refs:["mammary"],
    unexpected:[
      {finding:"同组有小鼠一直没有可测病灶",why:"有的病灶出现较晚，有的信号低于检测限，也可能有记录缺失。",check:"分开标记未检出、未测量和提前退出，逐只对照基线及批次。按原定纳排标准处理。"},
      {finding:"原发灶大小相近，肺部读数却不同",why:"一项 4T1 研究中，原发灶生长和终点重量无显著差异，部分处理组的肺转移负担却更低。",check:"先分开统计原发灶与肺部结果，再核对两组的观察时长、检测口径和可评估动物数。",reported:"mammary"},
      {finding:"后期平均负担下降，个体曲线却没降",why:"负担较重的动物可能更早退出，剩余动物改变了组均值。",check:"在每个时间点标出仍在观察的只数，核对退出原因，同时查看同一只动物前后的变化。"},
    ]
  },
  breastSpread: {
    estimate:"约 5–11 周",
    timing:"两阶段队列示例。原发灶阶段 14–21 天，随后另计 3–8 周肺部随访。合计约 5–11 周。",
    limits:"这是特定 4T1、E0771 研究的时间范围。另有 4T1 研究约第 3 周即评价肺部，两种设计的起点和评估口径不同。",
    refs:["spread","mammary"],
    unexpected:[
      {finding:"原发灶变化相近，肺部负担却有差异",why:"两个终点可以分离。已有 4T1 队列观察到这种结果。",check:"分开报告原发灶变化、肺部阳性比例和阳性个体的负担。事前选定主比较。",reported:"mammary"},
      {finding:"肺部没有检出病灶，但其他读数提示异常",why:"检测下限、评估时点或实际观察时间不同，都可能影响检出。",check:"区分未检出与未评估。核对影像、病理或其他读数是否来自同一时点及同一动物。"},
      {finding:"一组阳性比例更低，却有更多动物提前退出",why:"这一组可能缺少后段观察机会，直接比较终点比例会有偏差。",check:"列出各组进入观察、可评估、提前退出的只数和原因。不要把缺失记成阴性。"},
    ]
  },
  breastImmune: {
    estimate:"约 1–3 周内的分期读数",
    timing:"4T1 队列从模型建立日起，分别在第 7、14、18 天比较免疫组成。",
    limits:"这是不同阶段的队列比较。不要据此假设能在同一只动物上重复取得所有组织读数。",
    refs:["colon"],
    unexpected:[
      {finding:"某类免疫细胞比例升高，数量却未增加",why:"分母中其他细胞减少，也会抬高目标细胞比例。",check:"保留母群、有效总量和比例，核对不同批次是否使用同一分母和判读规则。"},
      {finding:"同一天两组免疫读数相反，体积也明显不同",why:"进展阶段可能不一致，同一天的病灶未必具有相同负担。",check:"把每只动物的病灶负担与对应读数并列，分清比较的是同一观察日还是相近进展阶段。"},
    ]
  },
  colon: {
    estimate:"约 10–14 天",
    timing:"从模型建立日起，文献中 MC38 队列有第 3、7、10 天的读数，CT26 队列有第 3、7、14 天的读数。",
    limits:"这是特定移植队列的分期比较，主要看肿瘤和免疫组成。换研究位置或看长期复发需要另估。",
    refs:["colon"],
    unexpected:[
      {finding:"CT26 与 MC38 的生长曲线差异很大",why:"材料和宿主背景同时变化，差异不一定来自研究因素。",check:"各自在匹配背景内和对照比较，再看两套模型中的效应方向。"},
      {finding:"总肿瘤负担相近，免疫细胞比例不同",why:"病灶阶段或分母不同，可能掩盖细胞总量的变化。",check:"并排看病灶负担、每个样本的有效细胞量和所用分母。"},
    ]
  },
  melanoma: {
    estimate:"约 2 周",
    timing:"B16-F10 皮下队列从建立至第 13 天评估病灶及免疫浸润。",
    limits:"此例覆盖局部病灶，肺部结局或自发病程须单独估算。",
    refs:["melanoma"],
    unexpected:[
      {finding:"黑色区域扩大，尺寸曲线却平缓",why:"色素范围、皮肤变化和实际病灶边界可能不同。",check:"对照同一只动物的尺寸与图像，检查光照、尺度及盲评边界是否一致。"},
      {finding:"早期信号强弱与末次病理判读相反",why:"不同读数反映的活性、坏死或组织构成并不相同。",check:"逐例配对相近时点的读数，列出不一致的样本，保留预设主终点。"},
    ]
  },
  lung: {
    estimate:"约 3 周",
    timing:"文献中的 LLC 肿瘤队列按研究开始后的第 21 天比较肿瘤体积与重量。",
    limits:"这是该研究的观察段。胸腔内病灶的影像随访不能直接照用此时长。",
    refs:["lung"],
    unexpected:[
      {finding:"体积曲线分开，终点重量仍接近",why:"末次评估时点、液体或坏死比例可能不同。",check:"把末次体积与对应动物的重量、病理和退出日配对核对。"},
      {finding:"体况下降早于体积变化",why:"外部尺寸可能没有覆盖内部病变或全身影响。",check:"出现呼吸或活动异常应立即按获批福利方案联系兽医，不能等到预设终点。"},
    ]
  },
  glioma: {
    estimate:"约 3 周",
    timing:"GL261 原位队列从模型建立日算，在第 7、14、21 天有纵向影像记录。",
    limits:"影像排期与读片时间另算。神经状态恶化时以获批人道终点为先。",
    refs:["glioma"],
    unexpected:[
      {finding:"影像异常区扩大，病理负担却没同步增加",why:"水肿或信号边界变化可能被计入异常区。",check:"把实质病灶与周边异常分开标注，核对成像序列、层面及盲评一致性。"},
      {finding:"病灶体积相近，神经表现差别却很大",why:"位置、占位和水肿程度可能不同。",check:"对照病灶部位和个体福利记录。出现异常按兽医要求先处置，保留提前退出记录。"},
    ]
  },
  pancreas: {
    estimate:"约 3 周",
    timing:"Panc02-luc 与间质细胞联合的原位研究在治疗观察阶段第 21 天比较影像和组织负担。",
    limits:"时间仅对应这套联合模型，单独的 Pan02 及其他来源需核对各自的生长记录。",
    refs:["pancreas"],
    unexpected:[
      {finding:"腹围或体重增加，原发病灶没有变大",why:"液体积聚可能掩盖体况下降，也会改变外观。",check:"分看腹部液体、原发灶和体况。对异常尽早请兽医评估。"},
      {finding:"成像信号下降，终点组织负担却相近",why:"组织深度、间质比例和标记表达都可能影响信号。",check:"核对同一动物的组织学和影像记录，避免只凭亮度判断肿瘤量。"},
    ]
  },
  mda: {
    estimate:"约 4–7 周",
    timing:"一项 MDA-MB-231 标记株的乳腺原位研究报告了第 28、42、49 天的纵向信号。",
    limits:"第 49 天是该队列的终点评估日。材料改造和宿主会影响结果，不能当成亲本株的固定日程。",
    refs:["mda"],
    unexpected:[
      {finding:"同一组有的病灶可见，成像信号却低",why:"标记表达、组织深度或成像批次可能不同。",check:"检查同一动物相同时段的独立读数及成像批次，不能把低信号直接归为阴性。"},
      {finding:"不同批次的增长速度相反",why:"宿主免疫表型、来源记录或起始负担可能不一致。",check:"先在批次内与匹配对照比较，再检查合并结果是否由某一批主导。"},
    ]
  },
  mcf: {
    estimate:"约 4–10 周的早期观察段",
    timing:"MCF-7 及其衍生株与间质细胞的联合研究从第 4 周开始测量，第 10 周报告部分队列达到分组条件。",
    limits:"这个时段只覆盖分组前的观察，后续比较另计。核实受体状态和内分泌背景后再定排期。",
    refs:["mcf"],
    unexpected:[
      {finding:"部分个体很晚才达到可评估状态",why:"所用亚株、受体表达及宿主激素背景可能不同。",check:"按实际材料批次分开列出达到条件的比例和等待时长，记录没有达到条件的个体。"},
      {finding:"体积相似，组织中的肿瘤细胞比例却分化",why:"间质和非肿瘤组织也占体积。",check:"将体积与肿瘤成分的病理判读对应，核实不同组的材料组成是否可比。"},
    ]
  },
  pdx: {
    estimate:"中位约 17 周",
    timing:"一项乳腺癌初代移植研究中，成功样本从首次移植到达到可传代条件的中位等待时间为 119 天，范围 73–228 天。",
    limits:"这是成功样本的等待时间。未建立者另计，扩群、质量复核及后续比较还要另排。已有稳定材料不能照搬。",
    refs:["pdx"],
    unexpected:[
      {finding:"有些来源建立较快，另一些始终未达到条件",why:"成功样本可能偏向某类材料，快慢还受来源差异影响。",check:"按独立供体列出总数、成功、失败和仍在等待者。仅看成功株会低估项目风险。"},
      {finding:"组织可以持续生长，表型却与原始样本不一致",why:"材料异质性或代次选择可能改变受体和组织构成。",check:"回看原始病理和各代记录，确认供体身份、代次及关键特征的一致性。"},
    ]
  },
  xeno: {
    estimate:"先区分细胞系与初代组织",
    timing:"乳腺来源实例中，某标记细胞系有第 4–7 周的读数，另一项初代组织研究到可传代的中位时间约 17 周。",
    limits:"前者是观察窗口，后者是等待建立的时间。两者不能相加，也不能直接代入未指定的材料。",
    refs:["mda","pdx"],
    unexpected:[
      {finding:"同一宿主背景下只有部分来源建立",why:"不同供体或细胞系之间可能存在系统差异。",check:"按来源分别列出成功和未建立者，先核对供体、批次与宿主记录。"},
      {finding:"病灶表型稳定，免疫读数却很弱",why:"宿主免疫缺陷可能使该读数本身缺少可解释性。",check:"核实宿主体内实际保留的免疫功能，以及信号来自宿主还是移植物。"},
    ]
  },
  orthotopic: {
    estimate:"按器官与读数估算",
    timing:"作为排期参照，GL261 脑原位研究和乳腺 4T1 原位研究均有约第 3 周的读数。",
    limits:"这是两个具体队列。只有“原位”一词还不足以预估其他器官、材料或终点，请补全来源。",
    refs:["glioma","mammary"],
    unexpected:[
      {finding:"外部变化不明显，影像却显示病灶增加",why:"深部病灶与表面可见变化可能脱节。",check:"按研究部位选择预先定义的主要读数，核对同一只动物在同一时点的资料。"},
      {finding:"相同材料在不同位置表现相反",why:"局部组织环境及读数可及性不同。",check:"各位置独立设置匹配对照，先比较位置内差异，再讨论结果能否外推。"},
    ]
  },
  syngeneic: {
    estimate:"约 1–3 周的队列实例",
    timing:"文献比较 MC38、CT26 与 4T1 建模后第 3–18 天不同节点的免疫组成。",
    limits:"不同材料的末次观察日不同。若以长期复发为主要终点，不能将这个免疫观察段当成随访全程。",
    refs:["colon"],
    unexpected:[
      {finding:"同样的标记在两个背景中呈相反方向",why:"亚系和肿瘤来源不同会改变基础组成。",check:"先在各自同背景对照内解释变化，核对同系来源及分母。"},
      {finding:"同一模型早期与后期趋势反转",why:"随着病灶进展，免疫细胞组成可能改变。",check:"对照病灶阶段、取材时点及批次，分开呈现每个预设时段。"},
    ]
  },
  tumor: {
    estimate:"需先明确材料与终点",
    timing:"举例，乳腺 4T1 原发灶观察约 3 周，另一项乳腺初代组织研究到可传代的中位时间约 17 周。",
    limits:"这两个数字回答不同问题。补充组织、来源、位置和期望读数后，才能选择对应的时间依据。",
    refs:["mammary","pdx"],
    unexpected:[
      {finding:"平均体积变小，但个别病灶增长很快",why:"少数个体或提前退出可能改变总体均值。",check:"把每只动物的轨迹、每个时间点可评估的只数与总体曲线并列。"},
      {finding:"不同检测方式给出相反方向",why:"读数可能分别反映组织体积、细胞活性或标记强度。",check:"核对同一病灶和同一时间窗，按预先指定的主终点解释，不事后挑选有利读数。"},
    ]
  },
  intestinal: {
    estimate:"8–30 周龄的分组观察",
    timing:"ApcMin 相关研究有 8、12、16、20、30 周龄的分组比较，最早与最晚队列相差 22 周。",
    limits:"按目标周龄倒推等候期。不同遗传修饰组的可观察时长可能不同，不能要求所有动物留至最晚时点。",
    refs:["intestinal"],
    unexpected:[
      {finding:"病灶数量更多，总负担却更低",why:"小病灶增加与大病灶减少可能同时出现。",check:"按肠段列数量和尺寸分布，核对计数下限、总面积与可评估范围。"},
      {finding:"晚龄组病灶看似较少",why:"较重个体可能已提前退出，造成幸存者偏差。",check:"比较每个年龄组的纳入与退出记录，避免把不同年龄组的横断面差异当作个体消退。"},
    ]
  },
  dio: {
    estimate:"约 12 周",
    timing:"一项饮食队列以饮食观察开始为起点，12 周时同时评价胰岛素敏感性、脂肪组织和肝脂质。",
    limits:"已有饮食史和新开始的队列应分开计时。还要核对到货前已持续的周数。",
    refs:["dio"],
    unexpected:[
      {finding:"体重增幅接近，糖代谢结果却分开",why:"脂肪分布或起始体成分可能不同。",check:"对照每只动物的初始体重、体脂变化和糖代谢，别只用末次体重划组。"},
      {finding:"体重差异主要出现在一两个笼位",why:"共同饲料暴露、摄食记录或笼位差异可能集中在一笼。",check:"按笼复核食物消耗、漏撒和分配方式。共同暴露时要确认统计单位。"},
    ]
  },
  liverfat: {
    estimate:"约 8–12 周的文献窗口",
    timing:"两项研究分别在饮食观察第 8 周评价肝脂肪变、第 12 周评价肝甘油三酯。",
    limits:"这是不同队列的读数。脂肪沉积、炎症、纤维化的时间表应分别核实。",
    refs:["liverfat","dio"],
    unexpected:[
      {finding:"肝内脂质增加，体重变化却很小",why:"脂质分布与全身体重并不总同步。",check:"将体成分、肝重和单位组织脂质含量分别列出，核对归一化分母。"},
      {finding:"组织切片与整体生化结果不一致",why:"局灶差异、取样区域或评分范围可能不同。",check:"按动物配对切片与生化记录，核对组织区域及盲评一致性，分开解释两项终点。"},
    ]
  },
  leptin: {
    estimate:"6–18 周龄，跨度 12 周",
    timing:"参考 ob/ob、db/db 研究中的分龄体重记录。若已有 10 周龄队列，等到 18 周龄约需 8 周。",
    limits:"这里只换算日历时间。基因型、背景和观察指标不同，达到表型的日期也会不同。",
    refs:["leptin"],
    unexpected:[
      {finding:"体重相近，血糖或摄食量却明显不同",why:"配体缺失与受体异常涉及的机制、背景和病程可能不同。",check:"分别核实等位基因和同窝对照。按周龄对齐体成分及摄食，避免把两条线直接合并。"},
      {finding:"笼均摄食增加，个体体重没有同步增长",why:"漏撒、群养分配和笼内个体差异都会影响估计。",check:"查计量单位、实际只数和观察天数，不能把每笼总量当成每只摄入。"},
    ]
  },
  t1: {
    estimate:"可随访至 30 周龄的队列实例",
    timing:"NOD 相关研究以出生为时间原点，比较到 30 周龄的累积发生。若从 8 周龄入组，为约 22 周观察。",
    limits:"这是随访截止点，不保证个体届时出现表型。性别、遗传背景和设施差异会改变曲线。",
    refs:["t1"],
    unexpected:[
      {finding:"对照组的发病比历史记录更晚",why:"年龄组成、性别或饲养环境变了，也可能是判定规则不一致。",check:"按出生批次和性别画累积曲线，核对相同定义下的同期对照。"},
      {finding:"末次患病比例低，但早期事件反而多",why:"部分动物提前退出，末次分母已改变。",check:"报告各时段仍在观察的只数、首次事件日及删失原因，不把退出者记为未发病。"},
    ]
  },
  ins: {
    estimate:"4–8 周龄的表型窗口",
    timing:"原始 Akita 研究中，Ins2 杂合个体在 4–8 周龄之间出现糖代谢表型。",
    limits:"按出生日期换算。这个范围描述首次出现，不涵盖长期并发改变。",
    refs:["ins"],
    unexpected:[
      {finding:"同窝个体出现异常的日期差很大",why:"基因剂量、性别或发育阶段可能不同。",check:"先核对完整基因型、日龄和性别，再看个体轨迹，保留未出现异常的记录。"},
      {finding:"代谢读数已异常，胰岛结构改变却不明显",why:"功能与结构的变化可能不同步。",check:"核实两个指标是否在同一疾病阶段评估，分别报告，避免用其中一项替代另一项。"},
    ]
  },
  t2: {
    estimate:"5–34 周龄的分期实例",
    timing:"参考雄性 db/db 研究，最早和最晚队列相隔 29 周，约 12 周龄处可见胰岛细胞量变化的转折。",
    limits:"研究比较的是年龄组。饮食队列和其他遗传背景需另算，已有目标周龄队列也无需再等 29 周。",
    refs:["t2"],
    unexpected:[
      {finding:"血糖继续升高，胰岛素却先升后降",why:"不同病程阶段的代偿程度可能不同。",check:"把两项读数按周龄和病程对齐，核对体重和起始状态，不用单个时点概括全程。"},
      {finding:"组间差异随年龄反向",why:"组内病程构成或提前退出会改变比较。",check:"分阶段看同背景对照与有效样本数，标出各组缺失的原因。"},
    ]
  },
  weight: {
    estimate:"5–25 周龄的分段比较",
    timing:"B6J 生长研究观察到 5–9 周龄和 21–25 周龄两个增重较快的时段。",
    limits:"两个窗口各约 4 周，中间隔着发育阶段。若关注稳定成年体成分，请核对适用年龄。",
    refs:["weight"],
    unexpected:[
      {finding:"两组体重几乎相同，体脂率却分离",why:"脂肪和瘦组织的变化可能相互抵消。",check:"同时看脂肪量、瘦体重和各自的基线变化，确认分母与测量设备一致。"},
      {finding:"高基线组的百分比变化反而较小",why:"相同的绝对增量除以不同基线会给出不同百分比。",check:"并列绝对变化和相对变化，核对入组体重是否平衡。"},
    ]
  },
  met: {
    estimate:"单次曲线约 2 小时",
    timing:"参考研究对 0–120 分钟曲线及早、晚两个区段分别汇总。这是同一评估日的读数跨度。",
    limits:"不包括模型形成、到场适应、等待和复测间隔。若合并饮食研究，要另外计入饮食暴露期。",
    refs:["met"],
    unexpected:[
      {finding:"两组总曲线面积相近，早段峰值却不同",why:"早期升高和后期下降可能相互抵消。",check:"对照完整曲线、共同的时间轴和预设时段，不能把相近的总面积当作全过程相同。"},
      {finding:"移除基线后组间差异反转",why:"起始值不同，或总面积与增量面积使用了不同口径。",check:"核对原始基线、单位与积分定义，用事前确定的主指标报告。"},
    ]
  },
  artery: {
    estimate:"约 8–24 周的分期比较",
    timing:"ApoE 缺失研究从饮食观察开始计时，在第 8、16、24 周比较主动脉窦斑块。",
    limits:"这是特定模型的阶段参照。单纯血脂变化与血管病变的观察时长不同。",
    refs:["artery"],
    unexpected:[
      {finding:"血脂差异缩小，斑块负担仍有差别",why:"末次血脂不能代表此前的累积暴露。",check:"对齐各组既往血脂轨迹、起始周龄和实际观察天数。"},
      {finding:"主动脉窦与全主动脉的结果方向相反",why:"解剖区域和面积分母不同，病变分布也可能不均。",check:"按区域分别报告，核对切面、评分边界和面积归一方式。"},
    ]
  },
  memory: {
    estimate:"水迷宫示例约 6 天",
    timing:"研究用 5 天记录空间学习，次日上午评价记忆保持。按首次学习日到次日测试计算。",
    limits:"仅覆盖这一轮学习与保持。视力或运动基线、额外延迟复测和其他任务另排。",
    refs:["memory"],
    unexpected:[
      {finding:"找平台更快，路径却没有缩短",why:"游泳速度变快也能缩短用时。",check:"先对照速度、路径长度和轨迹，再看目标区域偏好，不能只凭用时判断记忆。"},
      {finding:"学习阶段进步，次日没有目标区域偏好",why:"学习策略和记忆保持可能不同，也可能受视觉或活动限制。",check:"把学习曲线和保持成绩拆开，复核视觉条件、非空间策略及个体活动。"},
    ]
  },
  anxiety: {
    estimate:"单次观察约 5–10 分钟",
    timing:"文献实例中，高架十字迷宫记录 5 分钟，旷场记录 10 分钟。两者采用不同任务。",
    limits:"这是每只动物的行为记录时长。队列总时长还要计入周转、测试次序和视频复核，不能直接相加当成固定流程。",
    refs:["explore"],
    unexpected:[
      {finding:"中心区停留变少，总路程也变短",why:"活动减少或静止增加会压低探索机会。",check:"同时查看总移动距离、速度和进入次数，先核实活动能力再解释趋避。"},
      {finding:"两种任务得出相反方向",why:"光照、新奇程度、顺序和先前任务经历都可能影响行为。",check:"核对测试次序和时段，分开报告每项任务，保留预设主指标。"},
    ]
  },
  social: {
    estimate:"三箱任务约 20 分钟／只",
    timing:"文献把 10 分钟适应和 10 分钟社交偏好记录分开。时间从进入任务开始算。",
    limits:"这里不含其他行为任务、周转和视频评分时间。不同任务的总周期应按各自场次核算。",
    refs:["social"],
    unexpected:[
      {finding:"在社交侧停留更久，直接探索并未增加",why:"原有侧偏好或活动位置可能造成表面差异。",check:"核对适应期两侧停留、直接探索和跨区次数，不能把同侧停留等同互动。"},
      {finding:"同一批个体差异很大，结果随刺激个体改变",why:"刺激个体、侧别或嗅觉与运动状态可能影响结果。",check:"按刺激个体和侧别回看分布，检查个别配对是否主导平均值。"},
    ]
  },
  behaviour: {
    estimate:"单次约 10 分钟至跨日 3 天",
    timing:"举例，旷场有 10 分钟的记录，运动学习研究有连续 3 天的表现曲线。",
    limits:"这两项回答不同问题。组合行为任务需另计任务间隔和既往经历，不能用单项时长估算整套。",
    refs:["explore","motor"],
    unexpected:[
      {finding:"多个行为任务同时变差",why:"基础活动受限、感觉异常或疲劳可能影响多个任务。",check:"先看非特异活动、感官和体况记录，再解释具体能力。"},
      {finding:"重复测试后差异消失",why:"适应或学习可能掩盖首次的新奇反应。",check:"分开呈现首次表现与重复变化，按任务顺序核查是否存在批次差异。"},
    ]
  },
  motor: {
    estimate:"运动学习示例 3 天",
    timing:"以首次任务为起点，原始研究分析连续 3 天的转棒表现。",
    limits:"单次肌力和跨日协调学习是两种时间尺度。长期疾病随访按病程窗口另计。",
    refs:["motor"],
    unexpected:[
      {finding:"首日差异大，后两天逐渐收敛",why:"初始协调能力和学习速度可能不同。",check:"分开看首日表现、变化斜率和最终平台，不把所有轮次当成独立个体。"},
      {finding:"绝对肌力较强，按体重归一后却较弱",why:"体重大或体成分不一致可能改变归一结果。",check:"并列原始读数和体重，检查异常用力或动作视频，说明选择哪种口径。"},
    ]
  },
  neuro: {
    estimate:"纵向成像段约 6 天",
    timing:"一项 Thy1-YFP-H 研究在前期准备后约 2 周进入同一树突的 6 天观察，合计约 20 天。",
    limits:"只计算论文中的准备等待和成像窗口。动物供给、图像配准和人工复核不含在内。",
    refs:["neuro"],
    unexpected:[
      {finding:"部分突起在下一次记录中消失",why:"焦平面偏移或视野配准误差也会造成假性消失。",check:"复核稳定的解剖标志和相邻层面，把无法重新定位的区域单列。"},
      {finding:"图像越来越暗，计数同步减少",why:"标记亮度或成像批次变化可能让弱信号跌破阈值。",check:"核对原始强度分布与质量标记，按动物汇总，不能把多个视野当成多只动物。"},
    ]
  },
  vision: {
    estimate:"单次视觉读数约 7 分钟",
    timing:"一项包含同龄 B6J 对照的视动研究按每次 7 分钟记录光栅反应。",
    limits:"时长只适用于该次记录。完整阈值曲线、空间任务及重复评估都应另排。",
    refs:["vision"],
    unexpected:[
      {finding:"目标辨别率下降，但移动速度正常",why:"视觉敏感性、对比度或背景视网膜变异可能限制识别。",check:"先核对独立视觉读数、光照和亚系资料，再解释空间学习表现。"},
      {finding:"同一只动物在不同反应任务中表现不一致",why:"反射、动机和学习任务测量的能力并不相同。",check:"核对任务定义与可见线索，分别报告反射性和学习性指标。"},
    ]
  },
  hearing: {
    estimate:"分龄队列可覆盖至 24 月龄",
    timing:"研究按年龄比较 B6 的听阈，包含 1–2、9、12、15、18、21 和 24 月龄。",
    limits:"若已有 9 月龄队列，等到 12 月龄约 3 个月。跨龄队列不等于同一只小鼠连续随访两年。",
    refs:["hearing"],
    unexpected:[
      {finding:"高频听阈先升，其他频段仍稳定",why:"频段变化可能不同步，单个总均值会掩盖差异。",check:"按频段和月龄列个体听阈，核对耳别、噪声史和亚系。"},
      {finding:"左右耳差异比组间差异更大",why:"局部耳部状态、测量质量或个体不对称可能干扰。",check:"复核两侧记录与质量标志，按同一动物的配对数据处理。"},
    ]
  },
  glaucoma: {
    estimate:"约 7 个月的随访示例",
    timing:"DBA/2J 纵向研究从 5 月龄追踪至 12 月龄，同时观察眼压与视觉通路。",
    limits:"若起始年龄不同，按实际月龄与目标月龄之差估算。结构与功能可能需要不同评估窗口。",
    refs:["glaucoma"],
    unexpected:[
      {finding:"眼压升高，视神经改变却不明显",why:"压力波动与结构损伤可能不同步。",check:"回看完整眼压轨迹、昼夜时点和视神经评价，避免用一次眼压代替损伤。"},
      {finding:"一侧眼部表现明显，另一侧仍接近基线",why:"左右眼进展可能不同，单眼变化会被平均值冲淡。",check:"保存眼别并成对呈现，明确动物和眼的统计层级。"},
    ]
  },
  retina: {
    estimate:"阶段示例为出生后 30–70 天",
    timing:"rd10 研究把出生后第 30、45、70 天作为部分比较节点，首末相差 40 天，另有更晚队列。",
    limits:"这是日龄分组。想研究更早的变化要另核对早期窗口，不能把第 30 天当成起病日。",
    refs:["retina"],
    unexpected:[
      {finding:"功能读数已接近下限，结构仍在改变",why:"功能测量可能出现地板效应，后续组间差别难以检出。",check:"核对动态范围、年龄和剩余结构，区分未检出与没有进一步变化。"},
      {finding:"同一日龄不同视网膜区域结果相反",why:"区域差异或取景位置可能影响层厚和细胞计数。",check:"用相同定位参照比较对应区域，分别保留中央、周边及眼别信息。"},
    ]
  },
  bone: {
    estimate:"8–16 周龄，跨度 8 周",
    timing:"雌性 B6J 研究在这一发育窗口比较骨皮质与松质骨的年龄差异。",
    limits:"已经到目标周龄的动物只计实际评估期。老龄骨丢失与生长期积累需另外选窗。",
    refs:["bone"],
    unexpected:[
      {finding:"骨密度相近，骨小梁结构却不同",why:"整体密度可能掩盖微结构与皮质骨差异。",check:"按同一骨段分看皮质和骨小梁指标，核对扫描区域及分析阈值。"},
      {finding:"处理组骨量更高，体重也更高",why:"生长阶段或机械负荷差异可能与研究因素并存。",check:"把骨长、体重、性别和年龄与结果配对，说明原始值和校正值是否一致。"},
    ]
  },
  muscle: {
    estimate:"4–6 月龄阶段，间隔约 2 个月",
    timing:"D2.mdx 研究报告这一年龄段的肌肉质量与功能变化。",
    limits:"此例只对应 D2.mdx，不能直接移给其他 mdx 背景。先确定肌群、年龄及比较阶段。",
    refs:["muscle"],
    unexpected:[
      {finding:"肌肉更重，力量却没有增加",why:"重量可能包含不能产生力量的组织成分。",check:"配对功能、组织构成和体重读数，说明绝对力量与归一化力量的差别。"},
      {finding:"随龄出现短期改善，病理改变仍明显",why:"发育或修复阶段可能影响表现，并不等于病程逆转。",check:"比较同龄同背景对照，按肌群列出功能和病理，不用一次表现概括长期趋势。"},
    ]
  },
  skin: {
    estimate:"约 48 小时的恢复观察",
    timing:"皮肤屏障研究从屏障改变的时间点观察到第 48 小时，跟踪经表皮失水的恢复。",
    limits:"这是该研究中皮肤功能的短期窗口。慢性皮损和持续成像需另估。",
    refs:["skin"],
    unexpected:[
      {finding:"外观恢复，失水读数仍高",why:"屏障功能与表面外观可能不同步，环境也会影响仪器读数。",check:"核对同一皮区、基线、温湿度和仪器记录，区分外观与功能。"},
      {finding:"成像信号更强，功能指标却没有变化",why:"毛色、毛发生长阶段或成像批次可能改变信号。",check:"检查背景强度和同批参考，单列屏障功能，避免把亮度当作通透性。"},
    ]
  },
  repair: {
    estimate:"约 2 周的观察示例",
    timing:"db/db 与对照队列有皮肤损伤后第 14 天的评估记录。",
    limits:"这是比较时点，不代表全部愈合。若关注功能恢复或重塑，需另查相应时间段。",
    refs:["repair"],
    unexpected:[
      {finding:"表面面积变小，组织覆盖并不完整",why:"收缩可能造成表观闭合，不能代表组织已经修复。",check:"分别核对有尺度的连续图像、组织覆盖及功能指标，保留原始面积。"},
      {finding:"同组愈合曲线分成快慢两群",why:"基线面积、代谢程度或个体干扰可能不平衡。",check:"按动物对齐基线、血糖和异常记录，同一只的多个部位不能当独立样本。"},
    ]
  },
  immune: {
    estimate:"单次分型，年龄组另计",
    timing:"一项 BALB/cByJ 研究比较 3–4 月龄与 18–24 月龄的 B 细胞。若从 4 月龄等到 18 月龄，至少相隔 14 个月。",
    limits:"这是年龄组之间的时间差。已有两组动物时，等待期不必重复计入，平台排期和分析独立计算。",
    refs:["immune"],
    unexpected:[
      {finding:"目标细胞占比增加，绝对数量却下降",why:"母群缩小会改变比例，分母不同也会改变方向。",check:"同时显示母群定义、分母、有效总数和目标群比例，按动物配对。"},
      {finding:"差异按检测日聚集，而非按研究组聚集",why:"批次、仪器状态或判读口径可能与分组重叠。",check:"核对每批的组别分布与共同参考，若组别和批次完全重合，应说明无法独立区分。"},
    ]
  },
  allergy: {
    estimate:"约 6–8 周龄的起始观察窗",
    timing:"NC/NgaTnd 文献在特定常规环境下记录到这一时期开始出现皮炎。",
    limits:"这是出现窗口，不能当成疗效评估周期。设施差异可改变甚至消除表型，不能预设全部发生。",
    refs:["allergy"],
    unexpected:[
      {finding:"到目标周龄仍没有明显皮损",why:"设施环境、具体亚系与研究中的条件可能不同。",check:"对照动物来源、健康报告和本中心历史发生率，报告未出现表型的个体，不自行改变屏障条件。"},
      {finding:"抓挠增多，皮损评分却没升高",why:"行为与外观的变化可能不同步，也可能有评分者差异。",check:"核对相同时间段的视频与盲评记录，分别报告瘙痒行为和皮损程度。"},
    ]
  },
  bowel: {
    estimate:"约 2–4 周的恢复观察",
    timing:"一项小鼠肠炎研究从研究第 1 天追踪到第 25 天，第 14 天体重已回到起始水平。",
    limits:"该研究时间轴只适用于其模型。体重恢复不能单独决定屏障或组织学观察何时结束。",
    refs:["bowel"],
    unexpected:[
      {finding:"体重反弹，屏障读数仍异常",why:"整体状态、屏障修复和组织炎症可能不同步。",check:"按相同日期和肠段配对读数，把体重、组织评分和屏障功能分开。"},
      {finding:"同一组不同笼之间差异特别大",why:"摄食、饮水、来源或共同环境可能影响结果。",check:"按笼回查暴露与记录，核对各组是否分散到不同笼位，避免把笼效应当处理效应。"},
    ]
  },
  lupus: {
    estimate:"从约 26 周龄观察到更晚阶段",
    timing:"NZB/W F1 雌鼠研究中，盐水对照约 26 周龄开始出现蛋白尿，研究最长随访至 64 周龄。",
    limits:"这是一个队列的起始与截止记录，非固定病程。要按实际入组年龄和获批终点估算。",
    refs:["lupus"],
    unexpected:[
      {finding:"抗体读数升高，尿液指标却没有同步变化",why:"免疫反应与肾脏受累的时间可能不同。",check:"把抗体、尿液和器官评价放在同一时间轴上，核对各自事件定义。"},
      {finding:"晚龄组看似改善，完整随访者却更少",why:"较重个体可能已提前退出，末次均值低估总体负担。",check:"列出事件时间、删失与退出原因，保留原始入组分母。"},
    ]
  },
  arthritis: {
    estimate:"约 6 周的研究窗口",
    timing:"一项 DBA/1J 关节炎研究以研究第 42 天作为该队列的末次评估日。",
    limits:"从研究起始算，不能当作所有个体发病后均有 6 周。出现症状的时间仍需逐只记录。",
    refs:["arthritis"],
    unexpected:[
      {finding:"关节评分减轻，组织学损伤仍然明显",why:"外观炎症与累积结构损害可能不同步。",check:"按同一肢体和时间对齐临床评分、功能及结构判读，避免将其中一项当成完全恢复。"},
      {finding:"发病个体的平均分相似，总体结果却差别很大",why:"两组发病比例或发病日期可能不同。",check:"把原始入组分母、发生时间和受累个体严重程度分开报告。"},
    ]
  },
  tracking: {
    estimate:"约 16 周的长期随访",
    timing:"竞争性造血研究从移植日算，连续跟踪外周血中的供体贡献至 16 周。",
    limits:"长程重建与短期示踪回答不同问题。标记验证、前期准备和后续判读另计。",
    refs:["tracking"],
    unexpected:[
      {finding:"未加研究因素，对照供体比例已持续偏移",why:"特定 CD45 标记背景可能带有竞争差异。",check:"先回看标记对照和初始构成，确认具体品系与来源片段，再解释供体效应。"},
      {finding:"总嵌合比例稳定，单个谱系却持续下降",why:"某一谱系减少可能被另一谱系增加抵消。",check:"分别列出各谱系的分母及其随时间的变化，同时标示总量。"},
    ]
  },
  aging: {
    estimate:"健康分龄示例为 6、12、20 月龄",
    timing:"一项多品系研究对这三个月龄进行横断面评估，首末跨度 14 个月。寿命队列则随访至事件或观察截止。",
    limits:"该报告的不同品系中位寿命跨度为 251–964 天，不能据此给单个品系承诺结束日。",
    refs:["aging"],
    unexpected:[
      {finding:"高龄组平均功能好于中龄组",why:"较弱个体可能已退出，幸存者更健康。",check:"比较每个时段在随访的动物数与退出原因，分开解读纵向变化和横断面差异。"},
      {finding:"中位寿命相近，活动能力衰退速度却不同",why:"寿命与健康维持时间属于不同结局。",check:"把生存曲线与可重复的功能指标并列，说明删失和缺测口径。"},
    ]
  },
  genetics: {
    estimate:"长期体重实例约 600 天",
    timing:"遗传异质群研究从 60 日龄记录至 660 日龄，覆盖多个年龄和饮食阶段。",
    limits:"这是纵向性状示例。若只做特定年龄的横断面比较，按目标日龄和分型排期另估。",
    refs:["genetics"],
    unexpected:[
      {finding:"某个遗传关联只在早期出现",why:"遗传效应可能随年龄或环境而变，后期有效样本量也可能减少。",check:"按年龄和环境查看效应方向、区间与有效个体数，标明哪些比较是事后探索。"},
      {finding:"合并后关联明显，分批后却减弱",why:"家系结构、批次和来源比例可能重叠。",check:"核对亲缘与批次构成，检查是否由少数家系驱动。"},
    ]
  },
  epi: {
    estimate:"出生至第 21 天的毛色评估",
    timing:"Avy 研究在出生后第 21 天记录并分类后代毛色。每一代都从该窝的出生日期重新计时。",
    limits:"配种、妊娠、代间等待与分子验证不在这 21 天内。跨代问题需逐代估算。",
    refs:["epi"],
    unexpected:[
      {finding:"同一基因型出现多种毛色",why:"可变表达和母体、窝别因素都可能影响分布。",check:"按窝展示各类别比例及原始判级照片，毛色只能作为表型线索。"},
      {finding:"毛色相近，靶组织分子读数却不同",why:"不同组织中的分子状态未必一致。",check:"核对组织来源、个体身份和测量时间，不以毛色直接替代目标组织的证据。"},
    ]
  },
  pharm: {
    estimate:"生长参考段约 7 周",
    timing:"一项 ICR 研究比较 3–10 周龄的生长，包含同期对照。",
    limits:"这是自然生长参照。药理观察期需根据具体研究和审批方案另定，不能从生长曲线反推出给药周期。",
    refs:["pharm"],
    unexpected:[
      {finding:"组间体重分开，但按性别分析后差异明显变小",why:"生长期的性别构成和起始周龄会影响体重。",check:"核对同龄同性别对照和基线增长斜率，把自然增重与额外变化分开。"},
      {finding:"平均体重稳定，个别动物体况却变差",why:"组均值可能掩盖异常个体，食水摄入和活动也可能先改变。",check:"逐只核对体况、食水和活动，出现异常及时按福利方案联系兽医。"},
    ]
  },
}

// Only a matching cohort can supply a numerical estimate. Preserve the source
// and the start/end of the interval even when a paper is just a comparator.
export function studyContext(id,ctx){
 const c=ctx||{}
 let which=id, referenceOnly=''
 const specific=c.materials?.length===1?c.materials[0]:''
 const breast=c.organ==='乳腺'
 if(c.riskFlag){
  which=c.pdx?'pdx':specific==='MDA-MB-231'?'mda':specific==='MCF-7'?'mcf':'xeno'
  if((c.organ&&!breast)||c.site==='subcutaneous'||c.metastasis||c.immuneReadout||c.localEnvironment)
   referenceOnly='所查材料、位置或主要终点与下列乳腺来源实例未完全对应。'
 }else if(breast){
  if(c.metastasis)which='breastSpread'
  else if(c.immuneReadout||c.localEnvironment)which='breastImmune'
  else which='breast'
  if(c.site==='subcutaneous')referenceOnly='乳腺原位队列无法预测皮下病灶的评估日。'
  else if(c.metastasis&&c.spreadSite!=='肺')referenceOnly='以下文献只评估肺部，未确定相同的转移部位和随访设计。'
  else if(which==='breastImmune'&&(specific?.startsWith('EO771')||c.host==='b6'))referenceOnly='此处的时间序列来自 4T1，尚无该条件下对应 E0771 的周期依据。'
  else if(which==='breastImmune'&&!c.immuneReadout)referenceOnly='微环境涉及多种读数，需先确认是否评估免疫组成。'
 }else if(c.organ){
  if(!['colon','melanoma','lung','glioma','pancreas'].includes(id))referenceOnly='当前没有对应该组织的观察周期。'
  else if(c.metastasis||c.site==='subcutaneous'&&['pancreas','glioma'].includes(id)||c.site==='orthotopic'&&['colon','melanoma','lung'].includes(id))referenceOnly='研究位置或终点与所引队列不同。'
 }
 const ex=examples[which]
 if(!ex)throw Error('Missing study context '+which)
 let {estimate,timing,limits,unexpected}=ex
 let ids=ex.refs
 if(which==='breast'){
  if(specific==='4T1'||!specific&&c.host==='balb')timing='4T1 乳腺原位队列从建立日起跟踪原发灶 19–21 天，并单独报告末次重量。'
  if(specific?.startsWith('EO771')||!specific&&c.host==='b6'){
   timing='E0771 乳腺原位队列从建立日算，在第 21 天评估原发灶。'
   unexpected=unexpected.filter(x=>!x.reported)
  }
  if(specific||c.host)limits='这是文献队列的观察段。具体来源、亚株、基线和提前退出会改变实际可观察天数。'
  if(c.excluded?.has('spread')){
   unexpected=unexpected.filter(x=>!x.reported)
   limits='此处只看原发灶。按统一起点比较个体轨迹，另列未检出及提前退出者。'
  }
 }
 if(which==='breastSpread'&&(specific?.startsWith('EO771')||c.host==='b6')){
  limits='这是特定 E0771 两阶段设计的记录，其他设计须核对自己的时间起点。'
  ids=['spread']
  unexpected=unexpected.filter(x=>!x.reported)
 }
 if(which==='colon'&&specific){
  const mc=specific==='MC38'
  estimate=mc?'约 10 天':'约 14 天'
  timing=mc?'MC38 文献队列在建立后第 3、7、10 天有分期读数。':'CT26 文献队列在建立后第 3、7、14 天有分期读数。'
 }
 const sources=ids.map(k=>evidence[k])
 if(referenceOnly){
  estimate='尚无匹配的周期'
  timing=referenceOnly+' 仅作对照，'+timing
  limits='不可直接套用文献时长。请补充同来源、同部位、同终点的记录。'
  if(breast&&c.metastasis||!breast&&c.organ&&!['colon','melanoma','lung','glioma','pancreas'].includes(id))
   unexpected=examples.tumor.unexpected
 }
 return {
  cycle:{estimate,timing,limits,basis:referenceOnly?'异条件参照':'文献实例',sources},
  unexpected:unexpected.map(({reported,...o})=>reported?{...o,source:evidence[reported]}:o)
 }
}
