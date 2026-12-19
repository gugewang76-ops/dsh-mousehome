// Individual reference notes, linked to the identity and supplier records by ID.
// These are curated directions to investigate, not validation of any experimental outcome.
export const profiles = {}
function add(id, type, genetics, applications, caution, immune, care, fertility) {
  if (Object.hasOwn(profiles,id)) throw Error('Duplicate profile '+id)
  profiles[id]={type,genetics,applications:applications.split(' '),caution,immune,care,fertility}
}
const standard='未标记为免疫缺陷。免疫表型仍受遗传背景、年龄和健康状态影响。'
const b6='常规免疫背景，H-2ᵇ。研究免疫反应时需匹配亚系和微生物环境。'
const balb='常规免疫背景，H-2ᵈ。部分情境呈 Th2 偏向，具体反应取决于终点。'
const light='白化背景应核对照度与光周期，避免强光干扰眼部和行为读数。'
const metabolism='记录饲料产品号、能量构成与批次，跟踪体况、摄食和饮水。由兽医制定福利终点。'
const vision='用视觉或空间线索的任务前，先确认视网膜功能和照度。'
const sound='听觉依赖的任务需核对年龄、基线听力与环境噪声。'
const closed='群内保留遗传差异。请让种群管理员核对引种、遗传多样性与群体规模。'
const unknown='此名称覆盖不同来源。取得种源、完整亚系与繁殖记录后再判断。'
const medical='表型、基因型与性别可能影响生育。按种群记录及动物中心批准的方案评估。'
const nalert='核对 Crb1 rd8 状态，视网膜终点尤其重要。J、N 之间的代谢差异也可能改变结论。'
const pure=(id,b,a,w,i=standard,c='',f='')=>add(id,'近交系',b,a,w,i,c,f)
pure('b6j','C57BL/6 的 Jackson J 支系。典型 JAX #000664 带 Nnt 缺失，黑色被毛。','代谢表型 饮食与肥胖 神经行为 免疫学 衰老 同系肿瘤','与 B6N 分开记录。代谢项目核对 Nnt，听觉任务注意随龄听力变化。',b6,sound)
pure('b6n','C57BL/6 的 NIH N 支系。NCrl、NTac、NJ 等后缀保留各自来源。','背景对照 代谢表型 神经行为 免疫学',nalert,b6,vision)
pure('b6nj','JAX #005304 的 N 支系，名称末尾的 J 指机构。','背景对照 代谢表型 遗传学',nalert,b6,vision)
pure('b6nf','C57BL/6JNifdc，中检院来源命名。维通利华代码 219。','背景对照 药理学 行为学','报告 JNifdc 和供应商。不能从名称推断与 JAX J 群体当前基因型完全一致。',b6)
pure('b6g','C57BL/6JGpt，集萃药康 J 支系。','背景对照 代谢表型 行为学','比对同厂同亚系记录，复现实验前先确认遗传质控与代次。',b6)
pure('b6slc','C57BL/6NCrSlc，N 支系的日本 SLC 来源。','衰老 代谢表型 背景对照','NCGG 寿命记录仅对应论文条件和这一来源。',b6,vision)
add('b6','品系家族','C57BL/6 家族的统称。请继续确认 J、N 和机构后缀。','遗传学 免疫学 行为学','仅有「黑六」无法确定实验对照、寿命或对应报价。',b6,'',unknown)
pure('balb','BALB/c 白化近交系家族。AnN、J 和 ByJ 有各自的分支历史。','免疫学 抗体研究 同系肿瘤 药理学','先确认具体分支。同系肿瘤研究必须与来源背景匹配。',balb,light)
pure('balbj','BALB/cJ，Jackson J 分支，白化。','免疫学 抗体研究 行为学 同系肿瘤','与 ByJ 的行为、体成分及繁殖表现可不同。核对群养相容性。',balb,light)
pure('balbby','BALB/cByJ，独立于 BALB/cJ 维持的白化分支。','免疫学 行为学 衰老','部分代谢和行为表型与 J 分支不同。寿命文献中也使用 BALB/cBy 缩写。',balb,light)
pure('balbg','BALB/cJGpt，集萃药康的 BALB/cJ 来源群体。','免疫学 同系肿瘤 背景对照','记录 JGpt 后缀、细胞来源和检测报告。',balb,light)
for(const [id,b,a,w] of [
 ['icr','Swiss 来源的远交群。CD-1 是其中一种商品群体。','一般药理 生殖发育 生长与营养 行为学','ICR 名称覆盖多个供应群体。记录来源、批次和窝别，估计群内变异。'],
 ['km','昆明小鼠，国内常用的白化封闭群。','一般药理 行为学 生殖发育','各中心的群体历史可能不同，复现时保留种源及体重分布。'],
 ['nih','NIH Swiss 来源的封闭群，用 NIH(S) 等商品名标识。','一般药理 生长与营养 群体差异','确认商品名和引种记录，避免将不同 Swiss 群体混用。'],
 ['nmri','NMRI 白化远交群，欧洲可见 Rj:NMRI 等来源。','一般药理 生殖发育 群体差异','核对供应群体，区分 NMRI Nude。'],
 ['swiss','SWISS 是多种远交群的上位名称。此处含 Rj:SWISS 规格。','一般药理 生殖发育 群体差异','报告厂商群体代号，区分 ICR、NMRI 等分支。'],
 ['do','J:DO 遗传多样性远交群，来自八个奠基近交系。','遗传定位 群体差异 复杂性状','个体基因型不同，统计设计需考虑亲缘、世代和群体结构。']
])add(id,'远交群',b,a,w,'常规免疫背景，群内免疫表型可能随遗传组成而异。',id==='do'?'':light,closed)
pure('c3h','C3H 家族，包含 HeN 等分支。','遗传学 免疫学 肿瘤生物学','请分清 HeN、HeJ 与 HeOuJ。视网膜和先天免疫差异值得先查。',standard,vision)
pure('c3hj','C3H/HeJ，带 Tlr4 变异及 Pde6b rd1 背景。','遗传学 免疫学 感觉表型','不能用 HeOuJ 的免疫背景描述 HeJ。视觉任务存在混杂。','Tlr4 相关先天信号存在特异差异。',vision)
pure('c3hou','C3H/HeOuJ，与 HeJ 有共同祖系但分支历史不同。','免疫学 背景对照 遗传学','作为 HeJ 的比较背景时仍需排除其他遗传差异。','不带 HeJ 的特征性 Tlr4 缺陷。',vision)
pure('dba2','DBA/2 家族，含 DBA/2NCrl 等商业分支。','行为学 遗传学 感觉表型','眼压和听力表型需按分支核对，避免套用 DBA/2J 的时间窗。',standard,sound)
pure('dba2j','DBA/2J，常见的 D2 研究背景。','青光眼 听觉 行为学 衰老','年龄相关眼部改变及早发听力变化可能混杂行为终点。','常规淋巴细胞背景，存在补体 C5 缺陷。',sound)
pure('dba1','DBA/1 家族，含 DBA/1JNCrlj 等分支。','关节炎 免疫学 炎症','区分 DBA/1 和 DBA/2，保留来源后缀与性别。','H-2ᑫ 背景，常用于自身免疫性关节病方向。')
pure('dba1j','DBA/1J，Jackson 的 DBA/1 分支。','关节炎 免疫学 骨与关节','关节自身免疫研究需区分免疫背景和非特异性炎症。','H-2ᑫ 背景，未标记为重度免疫缺陷。')
pure('fvb','FVB/N，Swiss 来源的白化近交家族。','遗传学 发育生物学 背景对照','许多分支带 Pde6b rd1。视觉依赖实验应先核实等位基因。',standard,light+vision)
pure('fvbj','FVB/NJ，Jackson FVB/N 分支。','遗传学 发育生物学 衰老','Pde6b rd1 引起早发视网膜变性。解释空间任务前确认感觉能力。',standard,light+vision)
pure('sjl','SJL 近交家族。含 SJL/JOrlIcoCrl 等来源。','自身免疫 神经免疫 炎症','核对 Pde6b、性别和周龄。感觉缺陷会影响行为评估。',standard,vision)
pure('sjlj','SJL/J，白化近交系。','自身免疫 神经免疫 衰老','随龄疾病和视觉功能会影响长期观察。雄性群养需关注相容性。','H-2ˢ 背景，具有自身免疫相关表型。',vision)
pure('s129','129 家族，包含 129S2/SvPas 等多条分支。','发育生物学 遗传学 背景对照','论文仅写 129/Sv 时应追溯原始供体亚系和遗传残留区段。',standard,'',unknown)
pure('s129j','129S1/SvImJ，129S 系的一条特定分支。','行为学 遗传学 衰老','不同 129 分支行为基线不一，背景对照尽量用同窝个体。')
add('alb','色素模型','白化 B6 背景，Tyr 相关色素缺失。按货号区分 J 与 N 来源。','光学成像 皮肤 色素','色素、遗传背景和毛发均可影响光学读数。',standard,light,medical)
pure('aj','A/J 白化近交系。','肿瘤遗传 气道表型 群体差异','分析肺部表型时留意年龄与自发病变。','存在补体 C5 缺陷。其他免疫读数需单独核实。',light)
pure('cba','CBA/J，与 CBA/CaJ 分支不同。','遗传学 免疫学 衰老','带 Pde6b rd1，避免误作正常视功能对照。',standard,vision)
pure('cbaca','CBA/CaJ，CBA 家族的一条分支。','听觉 听觉衰老 感觉表型','常作听力保存较久的比较背景。年龄、性别与噪声史仍需匹配。',standard,sound)
pure('b10','C57BL/10J，C57BL 家族的 B10 分支。','遗传学 免疫学 衰老','B10J、B10ScSn 和 B6 有各自分支，按完整遗传背景选对照。')
pure('bks','C57BLKS/J，含来自 B6 和 DBA 等来源的遗传片段。','代谢表型 背景对照 衰老','BKS 与 B6 的糖代谢表型有别。涉及 db 时另核对等位基因。',standard,metabolism)
pure('akr','AKR/J，白化近交系。','血液肿瘤 衰老 遗传学','自发淋巴系统肿瘤会显著影响寿命。长期项目先核对福利终点。','年龄相关淋巴系统改变可影响免疫读数。',light,medical)
pure('btbr','BTBR T+ Itpr3tf/J，带特定被毛和神经解剖表型。','社会行为 神经发育 代谢表型','单一品系只能反映部分行为维度，嗅觉、活动和体重等会混杂。',standard,metabolism)
pure('nzw','NZW/LacJ，新西兰白近交系。','自身免疫 遗传学 衰老','区分亲本和 NZBWF1 后代，尤其是自身免疫表型。','具有自身免疫研究背景，表型受遗传组合影响。',light)
for(const [id,b] of [['cast','Mus musculus castaneus 来源'],['wsb','Mus musculus domesticus 来源'],['pwd','Mus musculus musculus 来源']]){
 add(id,'野生来源近交系',b+'的近交品系。','遗传定位 遗传多样性 进化生物学','与常规近交背景差异大。行为、亲缘和基因组参考偏差均应单列。','免疫遗传背景独特，需根据亚种和群体确认。','应激和群养相容性需由有经验的动物中心评估。','非标准引种。跨背景组合的生育能力可能变化，需专门评估。')
}
const cross='F1 通常有繁殖能力。F1 互交会产生分离的 F2，无法据此维持同一 F1。需核对原始亲本及方向。'
for(const [id,b,a,w] of [
 ['b6c3','C57BL/6 × C3H','病理学 长期观察 背景对照','核对 C3H 分支、来源和随龄自发病变。'],
 ['b6d2','C57BL/6 × DBA/2','遗传学 生殖发育 肿瘤生物学','核对父本是否为 DBA/2，留意亲本感觉表型。'],
 ['cb6','BALB/c × C57BL/6','免疫学 遗传学 肿瘤生物学','与 B6CF1 为互交方向，母源环境与线粒体背景可不同。'],
 ['cd2','BALB/c × DBA/2','药理学 肿瘤生物学 遗传学','区分 CD2F1 与 B6D2F1，并保留母本信息。'],
 ['b6cf1','C57BL/6 × BALB/c','免疫学 遗传学 背景对照','与 CB6F1 区分，不能只记录两个亲本的简称。'],
 ['c3d2','C3H × DBA/2','遗传学 肿瘤生物学','核对两侧亚系和亲本的感觉表型。'],
 ['b6129','C57BL/6 × 129','背景对照 遗传学 发育生物学','必须确认具体 129 分支。混合背景与明确的 F1 有区别。'],
 ['caf1','BALB/c × A/J','免疫学 肿瘤生物学','确认亲本来源和方向，按 JAX 货号复核。'],
 ['b6cba','C57BL/6 × CBA','生殖发育 遗传学','注意 CBA/J 和 CBA/CaJ 的分支差异。'],
 ['b6sjl','C57BL/6 × SJL','神经科学 遗传学 背景对照','与混合 B6SJL 后代分别记录，核对亲本感觉表型。'],
 ['nzf','NZB/BlNJ × NZW/LacJ','系统性红斑狼疮 自身免疫 肾脏表型','狼疮样表型具有年龄和性别差异。']
]) add(id,'杂交一代',b+' 的 F1（母 × 父）。商业版本需另核亲本后缀。',a,w,id==='nzf'?'自发性自身免疫背景，随龄可能出现肾病。':'常规双亲的杂合背景。报告亲本组合，核对组织相容性。',id==='nzf'?'随龄复核体况和兽医规定的人道终点。':'',cross)
const hair='关注皮肤完整性、巢材和保温。环境条件服从本单位兽医与动物中心要求。'
for(const [id,b,w] of [
 ['skh','SKH1 远交无毛群，Hr 相关表型。','无毛表型和无胸腺表型不同，先确认皮肤与免疫背景。'],
 ['fvbhr','FVB/N 背景的无毛变异，含 FVB/NRj-hr 系。','保留 FVB 亚系和无毛等位基因名。'],
 ['b6hr','C57BL/6N 背景的无毛系。','须核实 N 来源与突变名，黑色素会影响部分成像读数。']
]) add(id,'无毛模型',b,'皮肤 屏障功能 光学成像',w,'无毛本身不代表胸腺缺陷。核对 Hr 与 Foxn1 等位基因。',hair,medical)
pure('nc','NC/Nga，特应性皮炎研究常见的近交背景。','特应性皮炎 皮肤 过敏','皮肤表现对饲养环境敏感，同品系不同设施的结果可能差异很大。','过敏与皮炎相关免疫表型，环境依赖性强。','记录环境、垫料和健康状态，先约定皮损与搔抓的福利评估。',medical)
const barrier='需动物中心确认适用的屏障、健康监测、饮水和饲料规范。免疫缺陷群体须单独核对接收资格。'
const license='需核对繁育许可、亲本基因型及动物中心历史记录。商品供应不代表允许自行繁育。'
const nude='Foxn1 相关胸腺异常，成熟 T 细胞显著减少。保留部分 B 细胞与 NK 功能。'
for(const [id,b,w] of [
 ['nude','BALB/c 背景的 Foxn1 裸鼠，具体亚系依商品而异。','区分 nu/nu 与有毛的 nu/+ 对照。'],
 ['cdnu','CD-1 / ICR 远交背景的 Foxn1 裸鼠。','远交群体差异可能影响研究精度，区分 CD-1 常规群体。'],
 ['nunu','以 NU/NU 销售的远交无胸腺裸鼠。','nu/nu 也可单指基因型，需查完整背景。'],
 ['nmrinu','NMRI 远交背景的 Foxn1 裸鼠。','保留供应群体与基因型，区分免疫正常的 NMRI。'],
 ['athym','Rj:ATHYM-Foxn1nu 商品系。','与 BALB/c Nude 及 NMRI Nude 分开建档。']
])add(id,'免疫缺陷',b,'肿瘤异种移植 光学成像 胸腺生物学',w+'完整 T 细胞应答研究需另选背景。',nude,barrier+hair,'纯合雌鼠的繁殖及哺育表现可受影响。'+license)
function deficient(id,b,a,i,w){add(id,'免疫缺陷',b,a,w,i,barrier+(id==='sho'?hair:''),license)}
const scid='Prkdc 相关的重度联合免疫缺陷，功能性 T、B 细胞显著减少。'
deficient('scid','CB-17 背景上的 Prkdc scid。','肿瘤异种移植 淋巴细胞发育',scid+'仍有 NK 活性。','需考虑随龄免疫渗漏及 DNA 损伤修复背景。')
deficient('beige','SCID 与 Lyst beige 变异组合。','肿瘤异种移植 血液学',scid+'NK 细胞功能也受损。','核查 Lyst 影响的其他细胞功能，不能单独归因于 NK。')
deficient('nodscid','NOD 背景上的 Prkdc scid。','肿瘤异种移植 血液学',scid+'兼有 NOD 的多项先天免疫差异。','与 NOD 和 NSG 分开记录，关注随龄淋巴系统疾病。')
deficient('sho','Crlj:SHO，Prkdc scid 和 Hr hr 组合。','光学成像 肿瘤异种移植',scid,'无毛特征不等于 Foxn1 裸鼠，注意皮肤与屏障要求。')
const gamma='重度免疫缺陷，T、B 和 NK 细胞功能均严重受损。'
for(const [id,b] of [
 ['nsg','NOD.Cg-Prkdc scid Il2rg tm1Wjl/SzJ，JAX #005557。'],
 ['nog','NOD/Shi 背景，Prkdc scid 与 Il2rg 变异组合。'],
 ['ncg','NOD 来源的 Prkdc 与 Il2rg 修饰，集萃药康 NCG 系。'],
 ['mnsg','南模生物 M-NSG，NOD 来源重度免疫缺陷系。'],
 ['nyg','NOD 背景的 Prkdc 与 Il2rg 缺失，辽宁长生 NYG 系。'],
 ['nxg','Janvier NOD-Prkdc scid-Il2rg 系，保留 Rj 后缀。'],
 ['bndg','百奥赛图 B-NDG，NOD 背景的重度免疫缺陷系。'],
 ['nrg','NOD.Cg-Rag1 tm1Mom Il2rg tm1Wjl/SzJ，JAX #007799。']
])deficient(id,b,'肿瘤异种移植 人源化模型 血液学',gamma,'不同商品系的背景、等位基因和许可有差异。未经额外验证不能推断完整人免疫反应。')
for(const [id,b,a,w] of [
 ['exl','NOG-EXL，带人源 GM-CSF 和 IL-3 表达背景。','人源化模型 髓系生物学','细胞因子环境改变会引入额外解释变量。'],
 ['dko','NOG 基础上的 MHC I / II 缺失衍生系。','人源化模型 T细胞研究','核对 NOG-dKO 与 NOG-ΔMHC 的供应商命名。'],
 ['il2','NOG 衍生系，带人源 IL-2 表达背景。','人源化模型 免疫调节','需区分宿主背景与细胞因子相关效应。'],
 ['il15','NOG 衍生系，带人源 IL-15 表达背景。','人源化模型 NK细胞研究','仔细区分衍生品系及人源、宿主细胞读数。'],
 ['nogf','NOG-F，具有鼠源 FcγR 相关缺陷。','抗体研究 人源化模型','Fc 相关读数需要合适的同背景对照。'],
 ['nogf15','NOG-F 背景，兼有人源 IL-15 表达。','抗体研究 人源化模型 NK细胞研究','多项改造可能共同影响终点。'],
 ['w41','NOG-W41，带 Kit W41 变异的 NOG 衍生系。','人源化模型 造血生物学','Kit 相关的造血背景会影响解释。']
])deficient(id,b,a,gamma+'具体衍生表型请查原始说明。',w)
for(const [id,g,stock] of [['rag1','Rag1','002216'],['rag2','Rag2','008449']]){
 deficient(id,'B6 背景的 '+g+' 缺失，参考 JAX #'+stock+'。','淋巴细胞发育 适应性免疫','成熟 T、B 细胞缺失，保留 NK 细胞。','核对实际等位基因与 J 或 N 后缀。不同供货品系可能只共享目标基因。')
}
const marker=(id,b,a,w)=>add(id,'标记模型',b,a,w,standard,'',license)
marker('cd45','B6-Ly5.1，常见 JAX #002014 为 B6.SJL-Ptprcᵃ Pepcᵇ/BoyJ。','细胞追踪 造血生物学 免疫学','传统 CD45.1 同源系带供体片段。B6N 标记系和精确点突变系应单独核对。')
marker('yfph','B6.Cg-Tg(Thy1-YFP)HJrs/J，Thy1-YFP H 报告线。','神经元形态 神经成像 细胞追踪','报告信号限于特定细胞亚群，不能推及全部神经元。')
const infertile='典型纯合患病个体通常不育或生育力明显降低。请按确切基因型查证，禁止套用常规群参数。'
function disease(id,b,a,w,i=standard,c=metabolism,f=medical){add(id,'疾病模型',b,a,w,i,c,f)}
disease('ob','B6.Cg-Lep ob/J，Lep 变异。纯合个体缺乏功能性瘦素。','遗传性肥胖 瘦素信号 糖代谢','区分 ob/ob 患病个体与瘦型对照。背景会影响高血糖程度。','瘦素信号异常也会影响免疫和内分泌。',metabolism,infertile)
disease('db','BKS.Cg 背景的 Lepr db，瘦素受体信号异常。','2型糖尿病 遗传性肥胖 糖尿病肾病','区分 db/db 与 db/+ 瘦型对照。BKS 与 B6 的病程不同。','存在代谢相关免疫变化。',metabolism,infertile)
disease('db6','B6.BKS(D)-Lepr db/J，B6 背景的瘦素受体变异。','遗传性肥胖 糖代谢 胰岛素抵抗','高血糖进展不同于 BKS-db。请按背景、年龄与性别匹配。','存在代谢相关免疫变化。',metabolism,infertile)
for(const [id,b,a] of [
 ['dio','以 C57BL/6J 为代表的饮食诱导肥胖商品队列。','饮食与肥胖 胰岛素抵抗 代谢表型'],
 ['dioc','与具体 DIO 产品配套管理的对照饮食队列。','饮食对照 代谢表型']
])add(id,'饮食队列',b+'由遗传背景和饲喂史共同定义。',a,'同周龄普通 B6J 未必是合适的配套对照。记录供货代号、起始周龄和饲料配方。','遗传背景通常为 B6，营养状态可改变免疫表型。',metabolism,'商品队列的饮食史不会通过繁殖复制。需另核基础种群和供货安排。')
disease('nod','NOD/ShiLtJ，多基因非肥胖糖尿病系。','1型糖尿病 自身免疫 胰岛生物学','发病率和时间随性别、年龄与设施改变。区分 NOD SCID 与健康对照。','自身免疫性胰岛病变背景，兼有先天免疫差异。')
disease('nor','NOR/LtJ，带部分非 NOD 来源片段的糖尿病抵抗系。','糖尿病对照 自身免疫 遗传学','可作为特定 NOD 研究的比较背景。多处遗传差异需纳入设计。','保留部分 NOD 免疫遗传背景，表现为相对抗糖尿病。')
disease('akita','C57BL/6-Ins2 Akita/J，Ins2 显性变异影响胰岛素折叠。','胰岛素缺乏 糖尿病并发症 胰岛生物学','更适合非自身免疫性胰岛素缺乏问题。性别和基因型影响病程。','机制以 β 细胞应激为主，未标记为免疫缺陷。')
disease('nzo','NZO/HlLtJ，新西兰肥胖近交系。','多基因肥胖 2型糖尿病 代谢综合征','性别、饮食和年龄影响病程。历史资料也写作 NZO/H1LtJ。')
disease('kkay','KK.Cg-Aʸ/J，KK 背景带黄色 Agouti 等位基因。','2型糖尿病 肥胖 胰岛素抵抗','区分 KK 与 KK-Ay，记录毛色、基因型和饮食。',standard,metabolism,'Aʸ 纯合不存活，不能按普通纯合近交系推算。')
disease('avy','B6.C3-Aᵛʸ/J，可存活黄色 Agouti 等位基因。','表观遗传 营养发育 肥胖','毛色和代谢表型具有可变表达。需确认基因型、母源与窝效应。')
disease('apoe','B6.129P2-Apoe tm1Unc/J 等 Apoe 缺失背景。','动脉粥样硬化 脂代谢 神经炎症','敲除 Apoe 和人 APOE 等位基因替换回答的问题不同。核对残留背景与饮食。','Apoe 缺失也可改变炎症与免疫功能。')
disease('ldlr','B6.129S7-Ldlr tm1Her/J，低密度脂蛋白受体缺失。','动脉粥样硬化 脂代谢 高胆固醇','脂蛋白谱与 Apoe 缺失系不同。注意饮食依赖和起始年龄。')
const muscle='监测运动、取食、饮水可及性与体况。由兽医评估照护和终点。'
disease('mdx','C57BL/10ScSn-Dmd mdx/J，X 连锁肌营养不良蛋白缺陷。','杜氏肌营养不良 骨骼肌 运动表型','按 B10ScSn 核对对照。年龄、肌群和性别影响表型。',standard,muscle)
disease('d2mdx','D2.B10-Dmd mdx/J，DBA/2 背景的 mdx。','杜氏肌营养不良 肌纤维化 运动表型','与 B10-mdx 的纤维化和功能表型有差别，不能跨背景共用单个对照。',standard,muscle)
disease('rd10','B6.CXB1-Pde6b rd10/J，进行性视网膜变性。','视网膜变性 视功能 眼科学','rd1 与 rd10 的病程不同，应匹配年龄、光照历史和遗传背景。',standard,vision)
disease('min','C57BL/6J-Apc Min/J，杂合个体常见肠道多发腺瘤。','肠道肿瘤 腺瘤 遗传易感性','小肠病变占比较高，外推至人结肠癌有局限。随龄关注贫血和福利终点。',standard,'由兽医核对贫血、体况变化和提前终止标准。','Min 纯合通常胚胎致死，杂合个体繁殖受病程影响。')
export const general = {
 maturity:'小鼠性成熟常见于约 5–8 周龄，性别、品系与体况都会影响时间。青春期标志、性成熟与适配年龄应分开看。',
 mating:'普通品系初配常见于 6–8 周龄，妊娠约 19–21 天，断奶常约 21 日龄。实际以发育情况、设施规范及兽医意见为准。',
 life:'此条目缺少已核实的分性别寿命统计。普通实验小鼠常以约 2 年作物种背景参考，疾病或免疫缺陷模型可能显著不同。',
 fertility:'普通群体一般可育。需按性别、年龄、健康状况及本中心繁殖记录确认个体生育力。',
 environment:'保持稳定光暗周期，提供躲避空间、巢材和环境丰富化。小鼠多在暗期活动，按群体相容性安排社交饲养。',
 food:'通常使用动物中心批准的完整配合饲料与清洁饮水。记录配方、批号和任何限制条件，特殊饮食按伦理审批执行。'
}
export const refs = [
 ['性成熟和生殖范围','https://pmc.ncbi.nlm.nih.gov/articles/PMC9291387/'],
 ['JAX 种群规划','https://www.jax.org/jax-mice-and-services/customer-support/technical-support/breeding-and-husbandry-support/colony-planning'],
 ['实验小鼠研究与照护综述','https://pmc.ncbi.nlm.nih.gov/articles/PMC11847101/'],
 ['性成熟相关指标研究','https://pubmed.ncbi.nlm.nih.gov/22566614/'],
 ['JAX 糖尿病模型说明','https://www.jax.org/news-and-insights/jax-blog/2019/september/5-common-questions-for-diabetic-models'],
 ['JAX 杂交一代命名','https://www.jax.org/jax-mice-and-services/customer-support/technical-support/genetics-and-nomenclature/hybrid-mice'],
 ['BALB/c 分支差异','https://www.jax.org/news-and-insights/jax-blog/2012/march/balbcj-and-balbcbyj-how-can-i-choose-im-so-confused'],
 ['小鼠饲养与管理','https://portal.smu.edu.cn/sydwzx/info/1067/1935.htm']
]

const senior='长期观察应记录体况、活动、取食能力与提前终止原因。由动物中心设定福利评估和照护频次。'
pure('lpj','LP/J，独立的经典近交系。','衰老 遗传背景比较 性别差异','LP/J 与 PL/J 仅字母次序不同，研究群体和遗传背景须分开。',standard,senior)
pure('swrj','SWR/J，瑞士来源的近交品系。','比较遗传学 衰老 免疫遗传','与 Swiss 远交群和其他 SWR 分支分开记录。',standard,senior)
pure('pj','P/J，多品系寿命研究中的 P 系近交群。','衰老 生存分析 遗传学','P 缩写歧义较大，优先核对 JAX 000679。中期研究的雄性数据缺失。',standard,senior)
pure('bub','BUB/BnJ，BUB 系的 BnJ 分支。','衰老 自然史 比较遗传学','中期结果和完整随访的终点不同。对照须匹配观察时期。',standard,senior)
pure('c57br','C57BR/cdJ，C57 家族的 BR 支。','衰老 遗传学 背景比较','核对原文的 C57BR/CDJ 写法。C57BL/6 与 C57BR/cdJ 需分开记录。',standard,senior)
pure('riiis','RIIIS/J，独立登记的近交品系。','遗传学 衰老 免疫遗传','名称中 S 标明具体品系，勿与 RIII 的其他分支混用。',standard,senior)
pure('kkhl','KK/HlJ，KK 近交群，研究表格中也有 KK/H1J 写法。','代谢表型 衰老 多基因性状','与引入 Aʸ 的 KK.Cg-Aʸ/J 分开。早期论文若未登记货号，只作群体背景参考。',standard,metabolism,medical)
pure('smj','SM/J，历史上按小体重选育的近交系。','体重和生长 遗传学 衰老','按年龄、性别及体成分匹配，绝对体重差异会影响跨系比较。',standard,metabolism)
pure('nonlt','NON/ShiLtJ，NON 系的 ShiLtJ 分支。','多品系比较 代谢表型 衰老','NON、NOD、NOR 及含 NON 背景的衍生品系分别核对。',standard,metabolism)
add('nodb','同源导入系','NOD.B10Sn-H2ᵇ/J，NOD 背景引入 C57BL/10SnJ 的 H2 区段。','免疫遗传 基因区段效应 衰老','比较时核对供体区段及残余连锁。不能直接替换原始 NOD 或免疫缺陷衍生系。','H2ᵇ 主要组织相容性背景，区别于原始 NOD 的 H2ᵍ⁷。',senior,license)
add('molf','野生来源近交系','MOLF/EiJ，野生来源的 molossinus 近交群。','遗传多样性 衰老 基因组学','与常规近交背景差异较大，应核对基因组参考和行为基线。','免疫遗传背景有独特性，需按确切来源查证。','接收与社会饲养需有经验的动物中心评估。','特殊来源，繁殖与引种计划交动物中心复核。')
pure('plj','PL/J，独立于 LP/J 的经典近交系。','衰老 遗传背景比较 免疫遗传','注意观察期、性别与删失，尤其不能把该系寿命中位数视作统一实验终点。',standard,senior)
pure('c57l','C57L/J，C57 家族的 L 支。','衰老 比较遗传学 背景表型','相近的名称不代表背景相同。核对 C57L、C57BL 和 C57BR 的全称。',standard,senior)
pure('mrl','MRL/MpJ，MRL 的 MpJ 分支。','组织修复 衰老 遗传学','MRL/MpJ 与携带 Fas lpr 变异的 MRL/MpJ-Fas lpr/J 是不同条目。需先确认遗传背景。','不能将 lpr 群体的免疫异常直接外推到此分支。',senior,medical)
