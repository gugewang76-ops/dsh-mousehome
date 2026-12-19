import React,{useMemo,useState,useRef} from 'react'
import {RotateCcw,ShoppingBag,Download,Trash2,ArrowLeft,Plus,Check,FileText,Search,ChevronDown,ChevronRight,Filter,BookOpen,Info} from 'lucide-react'
import {notes,rows,priceRows,vendors,markets,byVendor,currency,find,isTrial,stockLinks} from './catalog.js'
import {PriceBook} from './pricebook.jsx'
import {Globe2,History} from 'lucide-react'
import {OfficialPanel} from './official-panel.jsx'
import {displayTime} from './quote-markets.js'
import {quoteUpdate} from './quote-export.js'
import {quantity,quoteId,sums,cost,budgetCSV,inquiry,download} from './exports.js'
import {restricted,scopeMessage} from './scope.js'
import {useApp,PanelTitle,Link,Alternative,Empty,SearchBox,Notice,Badge,Select,Pager,Sources,fmt} from './widgets.jsx'
export const initFilters=()=>({vendor:'',region:'',weeks:'',sex:'',year:'',buyer:'',includeCampus:false,grade:''})
function Item({p}){
 return <div className="mh-item"><strong>{p.label}</strong><small>{[p.genotype,p.buyer,p.age,p.sex,p.grade,p.weight].filter(Boolean).join(' · ')}</small>
 <small>{p.vendor} · {p.sku||'编号见原页'} · {markets[p.region]} · {p.year||'未标年'}</small></div>
}
function Amount({n,change}){
 const [draft,update]=useState(String(n))
 const valid=Number.isInteger(+draft)&&+draft>0&&+draft<=100000
 return <label className="mh-amount"><input aria-label="预算数量" type="number" min="1" max="100000" value={draft} aria-invalid={!valid} onChange={e=>{const v=e.target.value;update(v);try{change(quantity(+v))}catch{}}} onBlur={()=>update(String(n))}/> 只</label>
}
function Budget(){
 const {s,set}=useApp()
 const back=()=>set({showBag:false})
 return <div className="mh-stack"><PanelTitle title="采购预算草稿" text="按目录年、地区、币种和来源分别汇总。运费及其他费用另计。">
 <button onClick={back}><ArrowLeft/>继续查价</button>
 {!!s.budget.length&&<button className="primary" onClick={()=>download('MouseHome-budget.csv',budgetCSV(s.budget))}><Download/>导出 CSV</button>}</PanelTitle>
 {!s.budget.length?<Empty action={<button onClick={back}>浏览报价</button>}>还没有选中报价。</Empty>:<>
 <section className="mh-card mh-totals">{sums(s.budget).map(t=><div key={[t.region,t.year,t.kind,t.currency].join('-')}><small>{markets[t.region]} · {t.year||'未标年'} · {t.kind==='campus'?'院校资料':t.kind==='local'?'个人报价':t.kind==='live'?'官网核价':'目录快照'}</small><strong>{currency(t.total,t.currency)}</strong></div>)}</section>
 <section className="mh-card mh-pad">{s.budget.map(({p,n},i)=><div className="mh-budget-line" key={quoteId(p)}>
 <div><Item p={p}/>{p.kind==='local'?<small>{p.evidence}</small>:<><Link href={p.url}>{p.urlLabel||'核对原价'}</Link>{p.sourceNote&&<small>{p.sourceNote}</small>}</>}{' '}<small>{p.state} · {p.kind==='campus'?'院校参考':p.kind==='local'?'个人报价':p.kind==='live'?'官网核价':'目录快照'}</small>{p.kind==='live'&&<small>更新日期 {quoteUpdate(p)} · 核验 {displayTime(p.checkedAt)} 北京时间</small>}</div>
 <div className="mh-qty"><small>{currency(p.amount,p.currency)} ×</small><Amount n={n} change={num=>set(prev=>({budget:prev.budget.map((l,j)=>i===j?{...l,n:num}:l)}))}/><strong>{currency(cost(p,n),p.currency)}</strong></div>
 <div className="mh-actions"><button title="下载询价草稿，不会发送" onClick={()=>download('询价草稿-'+p.v+'-'+p.id+'.txt',inquiry(p,n),'text/plain')}><FileText/>询价稿</button>
 <button className="bare danger" aria-label="移除该项" onClick={()=>set({budget:s.budget.filter((_,j)=>i!==j)})}><Trash2/></button></div>
 </div>)}</section>
 <Notice>这里只生成文件，不会自动发送询价或下单。{notes.price} 刷新会清空当前临时预算。</Notice></>}
 </div>
}
export function Picker({target='prices',onSelect}){
 const {x,open}=useApp()
 const [expanded,show]=useState(false)
 const [q,query]=useState('')
 const items=useMemo(()=>restricted(q)?[]:find(q).slice(0,40),[q])
 const choose=r=>{show(false);query('');if(onSelect)onSelect(r.id);else open(r.id,target)}
 return <section className="mh-picker">
 <button className="mh-picker-open" aria-expanded={expanded} onClick={()=>show(!expanded)}><Search/><b>{x.name}</b><span>切换品系</span><ChevronDown/></button>
 {expanded&&<div className="mh-search-results"><SearchBox label="查找其他品系" value={q} onChange={query} onEnter={()=>items[0]&&choose(items[0])} placeholder="查名称或货号，最多显示前 40 项"/>
 {restricted(q)?<Notice warn>{scopeMessage}</Notice>:items.length?<div>{items.map(r=><button className="mh-result" key={r.id} onClick={()=>choose(r)}><b>{r.name}</b><small>{r.jax?'JAX #'+r.jax:r.type}</small></button>)}</div>:<p>未匹配到记录。</p>}</div>}
 </section>
}
function Quote({p}){
 const {s,set}=useApp()
 const active=s.budget.some(l=>quoteId(l.p)===quoteId(p))
 return <article className="mh-price-row">
 <div><strong>{p.vendor}</strong><small>{markets[p.region]} · {p.sku||'编号见原页'}</small>{p.kind==='local'?<Badge tone="gold">个人录入</Badge>:<Link href={p.url}>{p.urlLabel||'原页'}{p.page?' p.'+p.page:''}</Link>}</div>
 <div><b>{p.label}</b>{p.genotype&&<small>{p.genotype}</small>}<small>{[p.age,p.sex,p.grade,p.buyer,p.weight].filter(Boolean).join(' · ')}</small>
 {p.sourceTitle&&<small>{[p.sourceTitle,p.sourceRef].filter(Boolean).join(' · ')} · 仅核对厂商，链接不证明单价。</small>}{p.status&&<small>目录标记 · {p.status}</small>}{p.note&&<small className="mh-price-note">{p.note}</small>}</div>
 <div><strong className="mh-figure">{currency(p.amount,p.currency)}</strong><small>{p.year&&p.year+' · '}{p.state}</small>
 {p.kind==='campus'&&<Badge tone="gold">院校参考</Badge>}</div>
 <button className={active?'soft':''} aria-pressed={active} onClick={()=>active?set({showBag:true}):set({budget:[...s.budget,{p,n:1}]})}>{active?<><Check/>已选</>:<><Plus/>预算</>}</button></article>
}
export function Prices(){
 const {s,set,x,open,go,liveQuery}=useApp()
 const official=!!liveQuery&&s.priceView!=='snapshot'&&!s.showBook
 const f=s.priceFilters
 const all=useMemo(()=>priceRows(x,{includeCampus:true},s.book),[x,s.book])
 const result=useMemo(()=>{try{return {prices:priceRows(x,f,s.book)}}catch(e){return {prices:[],error:e.message}}},[x,f,s.book])
 const {prices,error}=result
 const size=10
 const page=s.pricePage
 const anchor=useRef(null)
 const change=patch=>set({priceFilters:{...f,...patch},pricePage:0})
 const vns=vendors.filter(v=>x.vendors.includes(v.id)||all.some(q=>q.v===v.id))
 if(all.some(q=>q.v==='local-other'))vns.push({id:'local-other',name:'其他个人录入'})
 const priceYears=[...new Set(['2026','2027',...all.map(q=>String(q.year||'')).filter(Boolean)])].sort()
 const regions=[...new Set(all.map(v=>v.region))]
 const grades=[...new Set(all.map(v=>v.grade).filter(Boolean))]
 const hasCampus=all.some(p=>p.kind==='campus')
 const showBuyer=all.some(p=>p.buyer)
 const matched=vendors.filter(v=>prices.some(p=>p.v===v.id))
 const reset=()=>change(initFilters())
 const breakdown=useMemo(()=>{
  if(result.error)return []
  const pool=priceRows(x,{...f,vendor:'',region:''},s.book)
  const groups=new Map()
  for(const p of pool){
   const key=[p.v,p.region].join(':')
   const group=groups.get(key)??{key,region:p.region,v:p.v,n:0}
   group.n++;groups.set(key,group)
  }
  return [...groups.values()].sort((a,b)=>a.region===b.region?0:a.region==='CN'?-1:b.region==='CN'?1:a.region.localeCompare(b.region))
 },[result,x,f,s.book])
 if(s.showBag)return <Budget/>
 return <div className="mh-stack">
 <PanelTitle title="查价与预算" text={official?'按货号与规格核对企业公开价目，优先展示中国大陆供应商。':isTrial?'本地目录快照与个人报价 · 不代表即时成交价。':'本地目录与个人报价 · 可查看产品页或导入报价。'}>
 <button onClick={()=>go('catalog')}><BookOpen/>品系图鉴</button>
 <button onClick={()=>set({showBook:!s.showBook,priceView:'snapshot'})}><FileText/>个人报价簿 {s.book.length||''}</button>
 <button className="primary" onClick={()=>set({showBag:true})}><ShoppingBag/>预算草稿 <b>{s.budget.length}</b></button></PanelTitle>
 {liveQuery?<div className="mh-q-tabs" role="group" aria-label="报价模式">
 <button aria-pressed={official} onClick={()=>set({priceView:'official',showBook:false})}><Globe2/>官方实时价</button>
 <button aria-pressed={!official} onClick={()=>set({priceView:'snapshot',showBook:false})}><History/>{isTrial?'本地快照与自录':'本地目录与自录'}</button>
 </div>:<Notice>此离线文件不联网。实时核价请在 DeepSeek Harness 的「实验小鼠之家」打开「查价与预算」。</Notice>}
 {official?<OfficialPanel key={x.id} picker={<Picker/>}/>:<>
 <section className="mh-card mh-pad mh-stack mh-price-filters">
 <Picker/>
 {s.showBook?<PriceBook key={x.id} close={()=>{reset();set({showBook:false})}} open={id=>open(id,'prices')}/>:<><div className="mh-fields">
 <label>地区<Select label="报价地区" value={f.region} opts={[[ '', '全部地区'],...regions.map(k=>[k,markets[k]])]} onChange={region=>change({region})}/></label>
 <label>供应商<Select label="报价供应商" value={f.vendor} opts={[[ '', '全部供应商'],...vns.map(v=>[v.id,v.name])]} onChange={vendor=>change({vendor})}/></label>
 <label>目录年<Select label="报价年份" value={f.year} opts={[[ '', '全部年份'],...priceYears,['undated','有效期未标']]} onChange={year=>change({year})}/></label>
 <label>周龄<input type="number" min="1" max="156" placeholder="全部" value={f.weeks} onChange={e=>change({weeks:e.target.value})}/></label>
 <label>性别<Select label="报价性别" value={f.sex} opts={[[ '', '全部性别'],'雌','雄']} onChange={sex=>change({sex})}/></label>
 {grades.length>1&&<label>等级<Select label="报价等级" value={f.grade} opts={[[ '', '全部等级'],...grades]} onChange={grade=>change({grade})}/></label>}
 {showBuyer&&<label>客户类别<Select label="报价客户类别" value={f.buyer} opts={[[ '', '全部客户'],'商业','非营利']} onChange={buyer=>change({buyer})}/></label>}
 </div>
 <div className="mh-row"><div className="mh-actions">
 {hasCampus&&<label className="mh-check"><input type="checkbox" checked={f.includeCampus} onChange={e=>change({includeCampus:e.target.checked})}/>含院校参考价</label>}
 <small>{f.weeks?'仅列明确覆盖此周龄的规格。':''}{f.sex?'含明确雌雄同价，排除性别未分列。':''} 年份相同也需核对生效范围。</small></div>
 <button className="bare" onClick={reset}><RotateCcw/>重置条件</button></div>
 {breakdown.length>1&&<div className="mh-actions mh-breakdown"><small>快速定位</small>{breakdown.map(g=><button key={g.key} className="chip" aria-pressed={g.v===f.vendor&&g.region===f.region} onClick={()=>change(g.v===f.vendor&&g.region===f.region?{region:'',vendor:''}:{region:g.region,vendor:g.v})}>{byVendor[g.v]?.name||'其他自录'}{g.v==='jax'||g.region!==byVendor[g.v]?.region?' · '+markets[g.region]:''} <b>{g.n}</b></button>)}</div>}
 </>}
 </section>
 {error&&<Notice warn>{error}</Notice>}
 {matched.some(v=>['lncs','cavens','jan','crl'].includes(v.id))&&<aside className="mh-price-notes" aria-label="报价来源说明">
 {matched.filter(v=>v.id==='jan'||v.id==='crl').map(v=><div key={v.id} className="mh-alt-inline"><Info size={15} aria-hidden="true"/><small>{v.name} · 备用资料仅供核对背景，不能据此核价。</small> <Alternative record={v}/></div>)}
 {matched.some(v=>v.id==='lncs')&&<Notice>{byVendor.lncs.name} · {byVendor.lncs.note}</Notice>}
 {matched.some(v=>v.id==='cavens')&&<Notice warn>{byVendor.cavens.name} · {byVendor.cavens.note}</Notice>}
 </aside>}
 <section ref={anchor} className="mh-card mh-pad"><div className="mh-row"><h3>匹配 {fmt(prices.length)} 条标价</h3><small>{new Set(prices.map(p=>p.vendor)).size} 家供应方 · 每只原币</small></div>
 {prices.length?<><div className="mh-price-row headings"><span>来源 / 货号</span><span>品名 / 规格</span><span>单价 / 口径</span><span>加入</span></div>
 {prices.slice(page*size,(page+1)*size).map((p,i)=><Quote p={p} key={quoteId(p)+i}/>)}
 <Pager n={prices.length} size={size} page={page} change={pricePage=>{set({pricePage});anchor.current?.scrollIntoView({block:'start'})}}/></>:<Empty action={<button onClick={reset}>重置条件</button>}>{hasCampus&&!f.includeCampus?'本条目另有院校参考价，可勾选后查看。':'没有匹配的报价。可向供方询价，并在个人报价簿登记。'}</Empty>}
 <Sources x={x} open={!prices.length}/></section>
 <Notice>{notes.price}</Notice>
 </>}
 </div>
}
