import React,{useMemo,useState} from 'react'
import {ArrowRight,ArrowLeft,Plus,Download,X,ChevronRight,BookOpen,Landmark,Compass,Search,Check,Layers3,MessageSquarePlus,Info,ShieldCheck,Camera,CalendarRange} from 'lucide-react'
import {recommend,examples,topics,goalDraft} from './guide.js'
import {key,restricted,scopeMessage} from './scope.js'
import {stats,checked,isTrial,index,markets,resources,vendors,stockLinks,curated,vendorSummary,notes,priceRows,general,photos} from './catalog.js'
import {suppliersCSV,comparisonsCSV,download} from './exports.js'
import {useApp,PanelTitle,Link,Alternative,Empty,SearchBox,Notice,Badge,AddCompare,Subnav,Facts,fmt,Helix} from './widgets.jsx'
export function Guidance(){
 const {s,set,open,go,compose}=useApp()
 const analysis=useMemo(()=>{if(!s.asked)return null;try{return recommend(s.asked)}catch(e){return {error:e.message}}},[s.asked])
 const ask=goal=>set({goal,asked:goal.trim()})
 return <div className="mh-stack">
 <PanelTitle title="按研究目标选鼠" text="描述主要终点，查看候选品系、选择依据和对照要求。"/>
 <section className="mh-card mh-prompt"><Helix/>
 <form onSubmit={e=>{e.preventDefault();ask(s.goal)}}><SearchBox value={s.goal} label="研究目标" max={400} onChange={goal=>set({goal,asked:''})} placeholder="例如，比较高脂饮食下的胰岛素抵抗"/>
 <button className="primary" disabled={!s.goal.trim()} type="submit"><Compass/>筛选候选</button></form>
 <div className="mh-actions"><small>试试</small>{examples.map(ex=><button key={ex} className="chip" aria-pressed={s.asked===ex} onClick={()=>ask(ex)}>{ex}</button>)}</div>
 {compose&&analysis&&!analysis.error&&!restricted(s.goal)&&<div className="mh-actions mh-draft-row">
  <button type="button" className="mh-compose" onClick={()=>compose(goalDraft(s.asked))}><MessageSquarePlus/>将目标带到 DSH 对话</button>
  <small>先生成草稿，确认后再发送。默认只查插件资料。</small>
 </div>}
 </section>
 {analysis?.error||restricted(s.goal)?<Notice warn>{analysis?.error||scopeMessage}</Notice>:analysis?<><Notice warn={!analysis.matches.length}>{analysis.prompt}</Notice>
 {analysis.topics.map(t=><section key={t.name} className="mh-card mh-pad"><h3>{t.name}</h3><Facts items={[['选择依据',t.reason],['对照核实',t.control],['进一步确认',t.more]]}/></section>)}
 {!!analysis.matches.length&&<>
 <div className="mh-row"><h3>可进一步核对的条目 · {analysis.matches.length}</h3><button onClick={()=>go('compare')}>对比已选 {s.compare.length} 项<ArrowRight/></button></div>
 <div className="mh-two">{analysis.matches.map(m=>{
  const r=index.get(m.id)
  return <article key={m.id} className="mh-card mh-pad mh-match"><div className="mh-row"><h3>{r.name}</h3><Badge tone={m.role==='候选'?'accent':'gold'}>{m.role}</Badge></div>
   <small>{r.type} · {m.reasons.join(' / ')}</small>
   <p>{r.genetics}</p><p className="muted">{r.caution}</p>
   <div className="mh-actions"><button className="soft" onClick={()=>open(r.id)}>看图鉴<ArrowRight/></button><AddCompare x={r}/><button className="bare" onClick={()=>open(r.id,'plan',{form:{...s.form,strain:r.id,goal:s.asked}})}>排期<CalendarRange/></button></div>
  </article>
 })}</div></>}
 </>:<section className="mh-card mh-pad mh-stack"><h3>研究方向</h3><div className="mh-topic-list">{topics.map(t=><button key={t.code} onClick={()=>ask(t.name)}>{t.name}<ChevronRight/></button>)}</div></section>}
 <small>离线规则按明确的研究终点匹配，结果没有效力排名。请勿输入可识别项目或个人的信息。仅限常规非感染性研究。</small>
 </div>
}
const comparators=[
 ['类型',x=>x.type],['货号',x=>x.jax?'JAX #'+x.jax:x.vrc?'维通利华 '+x.vrc:stockLinks(x)[0]?.sku||'原页核对'],
 ['遗传背景',x=>x.genetics],['免疫背景',x=>x.immune],['研究方向',x=>x.applications.join('、')],['注意事项',x=>x.caution],
 ['生育',x=>x.fertility||(x.curated?general.fertility:'')],['H2 单倍型',x=>x.biology.h2?<Link href={x.biology.h2.url}>{x.biology.h2.haplotype} · MGI</Link>:'未核实'],['雌鼠发育指标',x=>x.biology.yuan4?<Link href={x.biology.yuan4.url}>阴道开口平均 {x.biology.yuan4.days} 天 · n = {x.biology.yuan4.n}</Link>:'无 Yuan4 精确匹配'],['寿命证据',x=>x.biology.life?x.biology.life.length+' 个研究记录，按性别分列':'未核实'],
 ['参考标价',x=>{const p=priceRows(x);return p.length?p.length+' 条 · '+new Set(p.map(a=>a.v)).size+' 家':'向供方询价'}],
 ['资料来源',x=>{const l=stockLinks(x)[0];return l?<Link href={l.url}>{l.label}{l.urlLabel?' · '+l.urlLabel:''}</Link>:null}]
]
export function Comparison(){
 const {s,set,go,open}=useApp()
 const items=s.compare.map(k=>index.get(k))
 const families=items.map(x=>x.family).filter(k=>!['jax','inbred','wild','out','f1','met','t1','marker','hair','muscle','gamma','nude'].includes(k))
 const overlap=families.length>new Set(families).size
 return <div className="mh-stack"><PanelTitle title="品系对比" text="可同时比较 3 个条目。先核对完整名称，再比较研究方向和潜在混杂。">
 <button onClick={()=>go('catalog')}><Plus/>选品系</button>
 {!!items.length&&<button className="primary" onClick={()=>download('MouseHome-compare.csv',comparisonsCSV(items))}><Download/>导出对比</button>}</PanelTitle>
 {!items.length?<Empty action={<button onClick={()=>set({compare:['b6j','b6n','b6nj']})}>示例 · 对比三个黑六分支</button>}>在图鉴或选型结果里点击「加入对比」。</Empty>:<>
 {overlap&&<Notice warn>条目可能属于同一家族。请保留供方后缀、亚系、遗传质控和批次，避免按简称合并。{families.includes('b6')?' B6 代谢项目关注 Nnt，眼科项目关注 Crb1 rd8。':''}</Notice>}
 <div className="mh-card mh-table-scroll"><table className="mh-table"><thead><tr><th>核对项</th>{items.map(x=><th key={x.id}><div className="mh-row"><strong>{x.name}</strong><button className="bare" aria-label={'移除 '+x.name} onClick={()=>set({compare:s.compare.filter(id=>id!==x.id)})}><X/></button></div>
 <div className="mh-actions"><button onClick={()=>open(x.id)}>图鉴</button><button onClick={()=>open(x.id,'prices')}>查价</button></div></th>)}</tr></thead>
 <tbody>{comparators.map(([label,f])=><tr key={label}><th scope="row">{label}</th>{items.map(x=><td key={x.id}>{f(x)||'未收录'}</td>)}</tr>)}</tbody></table></div></>}
 </div>
}
export function Library(){
 const {s,set,go}=useApp()
 const v=s.lib==='vendors'
 const q=key(s.libq)
 const entries=(v?vendors:resources).filter(e=>!q||key([e.name,e.full,e.group,e.urlLabel,e.fallbackLabel,e.region,markets[e.region],e.note].join(' ')).includes(q))
 const groups=[...new Set(entries.map(e=>v?markets[e.region]:e.group))]
 return <div className="mh-stack">
 <PanelTitle title="资源库与供应方" text="从品系登记、遗传背景查询到使用许可和动物福利，按用途核对来源。">{v&&<button disabled={!entries.length||restricted(s.libq)} onClick={()=>download('MouseHome-suppliers.csv',suppliersCSV(entries))}><Download/>导出供应方清单</button>}<button onClick={()=>go('about')}><Info/>覆盖范围</button></PanelTitle>
 <div className="mh-card mh-library"><Subnav value={s.lib} items={[[ 'db','机构和指南',stats.resources],['vendors','供应方',stats.vendors]]} onChange={lib=>set({lib,libq:''})}/><SearchBox label="搜索资源" placeholder="机构、地区或关键词" value={s.libq} onChange={libq=>set({libq})}/></div>
 {restricted(s.libq)?<Notice warn>{scopeMessage}</Notice>:<>
 {v&&<Notice>含 {stats.universities} 所高校平台。{isTrial?'收录 '+stats.priced+' 家厂商的标价，院校参考价另列。':'本包提供供方页面与报价簿。'}地区仅表示资料来源。{notes.availability}</Notice>}
 {!entries.length&&<Empty>没有匹配项，请更换关键词。</Empty>}
 {groups.map(g=><section className="mh-stack mh-resource-section" key={g}><h3>{g}</h3><div className="mh-grid3">{entries.filter(e=>(v?markets[e.region]:e.group)===g).map(e=>{
   const coverage=v&&vendorSummary[e.id]
   const num=v&&coverage.profiles
   const priced=v&&coverage.list>0
   return <article className="mh-card mh-pad mh-resource" key={e.name}>
   <div className="mh-row"><Link href={e.url}>{e.name}</Link>{e.urlLabel&&<Badge>{e.urlLabel}</Badge>}{v&&<Badge tone={priced?'accent':''}>{priced?'有标价':e.organization==='university'?'院校平台':'查资料'}</Badge>}</div>
   {v&&<small>{e.full}</small>}<p>{e.note}</p><Alternative record={e}/>
   {v&&<small>{num?'关联图鉴 '+num+' 项':'资料入口'}{coverage.entries>num?' · 含扩展共 '+fmt(coverage.entries)+' 条':''}{priced?' · 厂商标价 '+fmt(coverage.list)+' 条':''}{coverage.campus?' · 院校参考 '+coverage.campus+' 条':''}</small>}
   {v&&!!num&&<button className="bare" onClick={()=>{
     const first=curated.find(r=>r.vendors.includes(e.id))
     go('catalog',{id:first.id,form:{...s.form,strain:first.id},type:'',query:'',evidence:'',full:e.id==='jax',vendor:e.id,dir:true,detail:'intro',priceFilters:{vendor:e.id},pricePage:0})
   }}>浏览该供应方<ArrowRight/></button>}
   </article>})}</div></section>)}
 </>}
 </div>
}
export function About(){
 const {go}=useApp()
 return <div className="mh-stack">
 <PanelTitle title="使用说明与数据范围" text={'MouseHome 0.1.13 · '+'公开目录版'+' · 数据核对日 '+checked}><button onClick={()=>go('catalog')}><ArrowLeft/>返回图鉴</button></PanelTitle>
 <div className="mh-card mh-totals">{[[stats.profiles,'参考条目'],isTrial?[stats.jaxStocks,'JAX 目录货号']:[stats.life,'有寿命资料'],isTrial?[stats.list,'厂商标价规格']:[stats.h2,'H2 资料'],[stats.publications,'论文与链接去重'],[stats.vendors,'供应方线索'],[stats.resources,'资源入口']].map(([n,t])=><div key={t}><strong>{fmt(n)}</strong><small>{t}</small></div>)}</div>
 <section className="mh-card mh-pad mh-stack">
 <h3>从这里开始</h3>
 <Facts items={[
 ['选鼠','从图鉴查全名、别名、货号或 RRID。也可在目标选鼠页输入研究终点，选 2–3 个候选横向比较。'],
 ['查价','在 DSH 的「官方实时价」里按企业、周龄和性别查询官网。未查到的标为需询价，可复制联系方式或下载询价稿。国内通讯录核对于 2026-12-19。点击「预算」加入草稿，或导出含联系资料的核价单。'],
 ['排期','先选择品系，录入已有数量、目标周龄、日期与本中心的历史表现。界面初值为示例，不能作为指导参数。'],
 ['对话','在 DSH 对话中调用 mousehome 技能。例如「比较 B6J 和 B6N 的代谢研究背景，列出论文出处」。图鉴检索无需模型。']
 ]}/>
 <h3>资料边界</h3>
 <Facts items={[
 ['收录范围','图鉴按品系、家族、模型或队列整理。目录内相同货号仅计一次，图鉴和供方货号有重叠。无法保证覆盖全球在售目录、当前库存或实际成交价。'],
 ['报价',isTrial?notes.price+' 另有 '+stats.regional+' 条院校参考规格，默认隐藏。无有效期的标价单独标明。':'通过官方产品与价表链接查价，可导入个人报价。未内置批量价目。'],
 ['生理与论文',stats.life+' 项有分性别寿命，'+stats.yuan4+' 项有雌鼠发育日龄研究数据，'+stats.gestation+' 项有妊娠与窝仔统计，'+stats.linked+' 项有研究或检索线索。'+notes.evidence],
 ['照片',stats.photos+' 张可署名的本地照片，'+stats.photoLinks+' 个条目可访问厂商图片来源。示例照片无法证明供货批次。'],
 ['隐私','官方实时价按需由 DSH 读取对应的公开价目页，不上传个人报价。其他检索与计算在本地完成。刷新会清空临时状态。外链由用户点开时访问第三方网站。使用 DSH 对话时，提问和工具结果可进入模型上下文与宿主会话记录。'],
 ['使用范围','用于常规、低风险的非感染性研究。'+notes.planning]
 ]}/>
 <div className="mh-actions">{Object.values(photos).map(p=><Link key={p.name} href={p.url}>{p.credit} · {p.license}</Link>)}</div>
 </section></div>
}
