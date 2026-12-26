// Reference labels describe the scope of the evidence. Design suggestions are editorial.
export const reviewed='2026-12-23'
const sources={
 maze:['原始研究 · 迷宫速度和准确性可能分离','https://pubmed.ncbi.nlm.nih.gov/12946609/'],
 field:['原始研究 · 不同背景的探索与趋避行为','https://pubmed.ncbi.nlm.nih.gov/18358538/'],
 motor:['原始研究 · 随龄运动表现','https://pubmed.ncbi.nlm.nih.gov/17126421/'],
 bone:['原始研究 · 性别与骨小梁随龄变化','https://pubmed.ncbi.nlm.nih.gov/17488199/'],
 dietStrain:['原始研究 · 高脂饮食反应与亚系差异','https://pubmed.ncbi.nlm.nih.gov/32820201/'],
 colonyPlan:['NC3Rs · 繁育群规划','https://nc3rs.org.uk/3rs-resource-library/how-plan-colony'],
 colonyCare:['NC3Rs · 繁育群管理建议','https://nc3rs.org.uk/3rs-resources/breeding-and-colony-management/colony-management-best-practice'],
 colonyFaq:['NC3Rs · 繁育管理问答','https://nc3rs.org.uk/3rs-resources/breeding-and-colony-management/breeding-and-colony-management-faqs'],
 three:['NC3Rs · 3R 原则与研究计划','https://nc3rs.org.uk/3rs-resource-library/3rs-advice-project-licence-applicants'],
 dcis:['原始研究 · 乳腺导管原位癌的病理特征','https://pmc.ncbi.nlm.nih.gov/articles/PMC3496769/'],
 models:['同系肿瘤模型与小鼠来源对照表','https://pmc.ncbi.nlm.nih.gov/articles/PMC10800379/'],
 brain:['原始研究 · GL261 胶质瘤模型的特征与限制','https://pmc.ncbi.nlm.nih.gov/articles/PMC11159227/'],
 pancreas:['原始研究 · Pan02 胰腺肿瘤模型的背景','https://pmc.ncbi.nlm.nih.gov/articles/PMC4110579/'],
 repair:['原始研究 · 糖尿病相关皮肤修复比较','https://pmc.ncbi.nlm.nih.gov/articles/PMC12793775/'],
 bowel:['原始研究 · 肠道炎症表型与遗传背景','https://pmc.ncbi.nlm.nih.gov/articles/PMC5444015/'],
 mda:['ATCC · MDA-MB-231 来源','https://www.atcc.org/products/htb-26'],
 mcf:['ATCC · MCF7 来源','https://www.atcc.org/products/htb-22'],
 liver:['原始研究 · 不同饮食条件下的肝脏表型','https://pubmed.ncbi.nlm.nih.gov/27248435/'],
 environment:['GB 14925—2023 · 实验动物环境及设施','https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=BA125C350867C6AC9DD69C5E32947719'],
 ethics:['GB/T 35892—2018 · 实验动物福利伦理审查指南','https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=9BA619057D5C13103622A10FF4BA5D14'],
 housing:['NC3Rs · 小鼠饲养与环境丰富化','https://nc3rs.org.uk/3rs-resource-library/housing-and-husbandry-mouse'],
 care:['美国国家科学院 · 环境、饲养与管理，第 3 章','https://www.ncbi.nlm.nih.gov/sites/books/NBK54046/?report=printable'],
 handling:['NC3Rs · 小鼠接触与转移常见问题','https://nc3rs.org.uk/3rs-resource-library/mouse-handling/mouse-handling-faqs'],
 grimace:['NC3Rs · 小鼠面部表情评估','https://nc3rs.org.uk/3rs-resource-library/grimace-scales/grimace-scale-mouse'],
 stop:['NC3Rs · 人道终点','https://nc3rs.org.uk/3rs-resources/humane-endpoints'],
 colony:['JAX · 小鼠繁育与群体规划','https://www.jax.org/jax-mice-and-services/customer-support/technical-support/breeding-and-husbandry-support/colony-planning'],
 terms:['NC3Rs · 繁育群管理术语','https://nc3rs.org.uk/3rs-resources/breeding-and-colony-management/colony-management-glossary'],
 names:['MGI · 品系及亚系命名规范','https://www.informatics.jax.org/mgihome/nomen/2022_strains.shtml'],
 drift:['JAX · 遗传背景与遗传漂变','https://www.jax.org/jax-mice-and-services/customer-support/technical-support/strain-background-and-genetic-drift'],
 design:['JAX · 小鼠实验的可重复性','https://www.jax.org/news-and-insights/jax-blog/2016/march/experimental-design-top-four-strategies-for-reproducible-mouse-research'],
 arrive:['ARRIVE 2.0 · 研究报告与设计清单','https://arriveguidelines.org/arrive-guidelines'],
 unit:['NC3Rs · 实验单位','https://eda.nc3rs.org.uk/index.php/experimental-design-unit'],
 groups:['NC3Rs · 分组与样本量','https://eda.nc3rs.org.uk/experimental-design-group'],
 allocation:['NC3Rs · 随机分配与分层','https://eda.nc3rs.org.uk/experimental-design-allocation'],
 cancer:['Workman 等 · 肿瘤研究中的动物福利与人道终点','https://www.nature.com/articles/6605642'],
 breast:['原始研究 · 乳腺原位模型的两个独立队列','https://pmc.ncbi.nlm.nih.gov/articles/PMC8875418/'],
 four:['ATCC · 4T1 细胞来源','https://www.atcc.org/products/crl-2539'],
 phenotype:['原始研究 · EO771 的表型鉴定','https://pmc.ncbi.nlm.nih.gov/articles/PMC7372867/'],
 pdx:['原始研究 · 乳腺癌患者来源异种移植及局限','https://pmc.ncbi.nlm.nih.gov/articles/PMC3732575/'],
 nsg:['JAX · NSG 免疫表型与模型限制','https://www.jax.org/jax-mice-and-services/find-mice/nsg-portfolio/frequently-asked-nsg-questions'],
 syngeneic:['原始研究 · 多种同系肿瘤模型的比较','https://pmc.ncbi.nlm.nih.gov/articles/PMC6941261/'],
 ct26:['ATCC · CT26.WT 来源','https://www.atcc.org/products/crl-2638'],
 dio:['JAX · B6 DIO 表型与配套对照','https://www.jax.org/jax-mice-and-services/strain-data-sheet-pages/phenotype-information-380050'],
 metabolic:['JAX · 2 型糖尿病与肥胖模型对照表','https://www.jax.org/jax-mice-and-services/solutions-by-therapeutic-area/metabolic-diseases/comparison-of-widely-used-jax-mice-for-type-2-diabetes-and-obesity']
}
export function citations(keys){
 return [...new Set(keys.split(' ').filter(Boolean))].map(k=>{
  if(!Object.hasOwn(sources,k))throw new Error('Unknown source '+k)
  const [label,url]=sources[k]
  return {label,url}
 })
}
export const studyBoundary='用于讨论研究设计。先完成伦理审查并与动物中心、兽医确认监测和人道终点。实际操作遵循本机构批准的方案。'
