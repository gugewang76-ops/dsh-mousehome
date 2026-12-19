import React,{useState,useRef} from 'react'
import {Globe2,RefreshCw,Download,Clock3,FileText,MessageSquarePlus,Check,Plus,ChevronDown,ShieldCheck,RotateCcw} from 'lucide-react'
import {markets,byVendor,currency} from './catalog.js'
import {download,quoteId} from './exports.js'
import {useApp,Select,Notice,Link,Badge,Pager} from './widgets.jsx'
import {regionsForLive,displayTime,periodOf} from './quote-markets.js'
import {liveDraft,nativeSheetSave,quoteUpdate,inquiryOnly} from './quote-export.js'

import {InquiryCard,Directory} from './inquiry-card.jsx'
import {inquiryFor} from './domestic-inquiry.js'

function PriceItem({p}){
 const {s,set}=useApp()
 const active=s.budget.some(l=>quoteId(l.p)===quoteId(p))
 const add=()=>active?set({showBag:true}):set(old=>({budget:[...old.budget,{p,n:1}]}))
 return <article className="mh-live-price">
  <div className="mh-live-cell"><strong>{p.vendor}</strong><small>{p.sku?'货号 '+p.sku+' · ':''}{markets[p.region]}</small></div>
  <div className="mh-live-cell"><b>{p.label}</b><span>{[p.genotype,p.age,p.sex,p.grade,p.buyer,p.weight].filter(Boolean).join(' · ')}</span>
  {p.note&&<small>{p.note}</small>}</div>
  <div className="mh-live-cell mh-verified-amount"><strong>{currency(p.amount,p.currency)}</strong><small>每只 · {p.year||'未标年份'}</small></div>
  <button onClick={add} aria-pressed={active} aria-label={(active?'查看已选报价 ':'加入实时预算 ')+[p.vendor,p.sku,p.age,p.sex,p.grade,p.amount].join(' ')}>{active?<><Check/>已选</>:<><Plus/>预算</>}</button>
  <div className="mh-live-proof">
   <Link href={p.url}>{p.sourceTitle}{p.page?' · 第 '+p.page+' 页':''}</Link>
   {p.evidenceUrl&&<Link href={p.evidenceUrl}>报价原图</Link>}
   <span>更新日期　{quoteUpdate(p)}</span><span>{p.validFrom&&p.validTo?'适用期　':''}{periodOf(p)}</span>
   <span>核验　<time dateTime={p.checkedAt}>{displayTime(p.checkedAt)}</time></span>
  </div>
 </article>
}
function Inquiry({c,query}){
 const {x}=useApp()
 const channel=inquiryFor(c.v,x.id)
 return <article className="mh-q-missing">
  <div><strong>{c.vendor}</strong><Badge tone="gold">需询价</Badge></div>
  <div><span>{c.productCode&&<b>货号 {c.productCode}　</b>}{c.reason}</span>
   <small>{c.requested?(c.checkedAt?'核验来源　':'查询目标　')+c.sourceTitle:'未接入对应价表或产品页'}　·　更新日期 {quoteUpdate(c)}{c.checkedAt?'　·　读取于 '+displayTime(c.checkedAt):''}</small></div>
  <div className="mh-q-actions">{c.url!==channel?.url&&c.url!==channel?.referenceUrl&&<Link href={c.url}>{c.urlLabel}</Link>}
  <button className="bare" aria-label={'下载'+c.vendor+'询价稿'} title="下载本地询价草稿，不会发送" onClick={()=>download('MouseHome-询价-'+c.v+'-'+x.id+'.txt',inquiryOnly(c,x,query),'text/plain')}><FileText/>询价稿</button></div>
  {channel&&<InquiryCard v={c.v} id={x.id}/>} 
 </article>
}
function ExportSheet(){
 const {official:{save,run}}=useApp()
 const desktop=nativeSheetSave(),busy=save?.status==='saving'
 return <>
  <div className="mh-actions mh-sheet-actions">
   <button disabled={busy} onClick={()=>run('download')}><Download/>{busy?'正在保存…':'导出核价单'}</button>
   {desktop&&<button className="bare" disabled={busy} onClick={()=>run('saveAs')}>另存为…</button>}
  </div>
  {save&&<div className={'mh-sheet-status '+save.status} role={save.status==='failed'?'alert':'status'}>
   {save.status==='saving'&&'正在保存完整核价单…'}
   {save.status==='saved'&&<><Check size={16}/>核价单已保存 <span>{save.path}</span></>}
   {save.status==='cancelled'&&'已取消保存。'}
   {save.status==='requested'&&<>已请求下载 {save.name}，请在下载记录中确认。</>}
   {save.status==='failed'&&<>未能确认核价单已保存。请检查下载目录后重试。{desktop&&<button className="bare" onClick={()=>run('browser')}>使用兼容下载</button>}</>}
  </div>}
 </>
}
function Result({report,query}){
 const [page,move]=useState(0),anchor=useRef(null)
 const {items,companies,market,quoted,needInquiry,queriedAt,contacted}=report
 const pending=companies.filter(c=>!c.count)
 const sourceErrors=companies.filter(c=>c.partial)
 const title=items.length?'官网匹配价格':'未核实到匹配单价'
 return <div className="mh-stack">
  <section className="mh-live-summary" aria-live="polite">
   <div><strong>{market} · {report.name}</strong><small><Clock3 size={14}/>查询于 {displayTime(queriedAt)} 北京时间</small></div>
   <div className="mh-live-counts"><span><b>{quoted}</b> 家有价</span><span><b>{items.length}</b> 条规格</span><span><b>{needInquiry}</b> 家需询价</span></div>
   <ExportSheet/>
  </section>
  <section ref={anchor} className="mh-card mh-live-body">
   <div className="mh-row"><h3>{title}</h3><small>{contacted||0} 家发起官网请求 · {companies.length} 家列入核对</small></div>
   {items.length?<>{items.slice(page*7,(page+1)*7).map(p=><PriceItem key={quoteId(p)} p={p}/>)}
    <Pager n={items.length} size={7} page={page} change={n=>{move(n);anchor.current?.scrollIntoView({block:'start'})}}/>
    {sourceErrors.map(c=><Notice key={c.v} warn>{c.vendor}　{c.partial}</Notice>)}
   </>:<Notice warn>需询价。未把空值计为零，也未使用快照填补。请核对亚系与筛选条件，或向供方询价。</Notice>}
  </section>
  {!!pending.length&&<details open className="mh-card mh-live-body mh-q-detail">
   <summary><span>需询价 · {pending.length} 家</span><small>提供联系渠道和本地询价稿，不会自动发送。</small><ChevronDown/></summary>
   {pending.map(c=><Inquiry key={c.v} c={c} query={query}/>)}
  </details>}
  <Notice>时间均按北京时间显示。官网未标注的更新时间保持空缺，查询时间和价目有效期分别列示。未接入价表的企业列出可用的核对入口，不代表该品系在售。实际供货、许可、运输、检疫和含税费用请向供方确认。</Notice>
 </div>
}
export function OfficialPanel({picker}){
 const {x,compose,official:{f,busy,error,report,stop,change,clear,onSubmit,fail}}=useApp()
 const ids=regionsForLive[f.region]
 const currentYear=displayTime(new Date()).slice(0,4)
 const directory=f.region==='CN'?(f.vendor?[f.vendor]:ids).filter(v=>!report||report.companies.find(c=>c.v===v)?.count):[]
 const draft=()=>{try{compose(liveDraft(x.id,f))}catch(e){fail(e.message)}}
 return <>
 <section className="mh-card mh-pad mh-stack mh-price-filters mh-official-form">
  {picker}
  <div className="mh-fields">
   <label>市场<Select label="官方报价市场" value={f.region} opts={Object.keys(regionsForLive).map(k=>[k,markets[k]])} onChange={region=>change({region,vendor:'',buyer:'',grade:''})}/></label>
   <label>供应商<Select label="核价企业" value={f.vendor} opts={[[ '', '全部企业（'+ids.length+'）'],...ids.map(id=>[id,byVendor[id].name])]} onChange={vendor=>change({vendor,grade:'',buyer:''})}/></label>
   <label>周龄<input aria-label="实时周龄" type="number" min="1" max="156" value={f.weeks} placeholder="全部周龄" onKeyDown={e=>{if(e.key==='Enter'&&!busy)onSubmit()}} onChange={e=>change({weeks:e.target.value})}/></label>
   <label>性别<Select label="实时性别" value={f.sex} opts={[[ '', '全部性别'],'雌','雄']} onChange={sex=>change({sex})}/></label>
   <label>目录年<Select label="实时年份" value={f.year} opts={[[ '', '不限年份'],[currentYear,'仅当年目录'],...(currentYear!=='2025'?[['2025','2025 年目录']]:[]),['undated','仅未标年份']]} onChange={year=>change({year})}/></label>
   {f.region==='CN'&&(!f.vendor||['vr','bst'].includes(f.vendor))&&<label>等级<Select label="实时等级" value={f.grade} opts={[[ '', '全部等级'],...(f.vendor==='bst'?[]:['VAF/SPF','Elite/SPF']),...(f.vendor==='vr'?[]:['SPF'])]} onChange={grade=>change({grade})}/></label>}
   {['US-CA','INTL'].includes(f.region)&&(!f.vendor||f.vendor==='jax')&&<label>客户类别<Select label="实时客户" value={f.buyer} opts={[[ '', '全部客户'],'商业','非营利']} onChange={buyer=>change({buyer})}/></label>}
  </div>
  <div className="mh-row mh-live-toolbar">
    <div className="mh-actions">
     <button className="primary" disabled={busy} onClick={onSubmit}>{busy?<><RefreshCw className="mh-busy"/>核验中…</>:report?<><RefreshCw/>重新核价</>:<><Globe2/>查询官网报价</>}</button>
     {busy?<button onClick={stop}>取消查询</button>:!!compose&&<button onClick={draft}><MessageSquarePlus/>带到 DSH 对话</button>}
     <button className="bare" onClick={clear}><RotateCcw/>重置</button>
    </div>
    <small>仅查询公开价目，不上传报价簿，不发询价。</small>
  </div>
 </section>
 {error&&<Notice warn>{error}</Notice>}
 {busy?<section className="mh-card mh-live-ready" role="status"><div className="mh-q-globe"><RefreshCw className="mh-busy"/></div><div><h3>正在核验 {x.name} 的报价</h3><p>按货号检查原价目及有效期。{['INTL','US-CA'].includes(f.region)?'海外 PDF 可能需要约 40 秒。':'未取得可确认的价格时会标为需询价。'}</p></div></section>:
 report?<Result key={report.queriedAt} report={report} query={f}/>:<section className="mh-card mh-live-ready">
  <div className="mh-q-globe"><ShieldCheck/></div>
  <div><h3>{f.vendor?byVendor[f.vendor].name:markets[f.region]+' · '+ids.length+' 家企业'}</h3>
   <p>{error?'此次没有生成有效核价单。请检查提示后重试。':'点击「查询官网报价」读取匹配的官方价表，逐家列出来源、更新时间或需询价原因。不同亚系不混用，未标年份的报价会单独注明。'}</p>
   {x.id==='b6j'&&<small>当前品系为 C57BL/6J。要查 C57BL/6N 或 C57BL/6JNifdc，请先切换品系。</small>}
  </div>
 </section>}
 {!busy&&<Directory ids={directory} id={x.id}/>}
 </>
}
