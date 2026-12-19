import React,{createContext,useContext,useState} from 'react'
import {ArrowUpRight,Check,Plus,ArrowRightLeft,TriangleAlert,Info,ChevronLeft,ChevronRight,X,Search,ChevronDown,BookOpen,Compass,LibraryBig,CalendarRange,ShoppingBag,FileText,LayoutGrid,Activity,Tags,BookMarked,ShieldCheck} from 'lucide-react'
import {checked,isTrial,notes,stockLinks,byVendor} from './catalog.js'
import {restricted,scopeMessage} from './scope.js'
export const AppCtx=createContext(null)
export const useApp=()=>useContext(AppCtx)
export const fmt=n=>n.toLocaleString('en-US')
export const pct=n=>(Math.floor(n*1000+1e-8)/10).toLocaleString('zh-CN')+'%'
export function Link({href,children,icon=true,...props}){
 if(typeof href!=='string'||!href.startsWith('https://'))return null
 return <a target="_blank" rel="noopener noreferrer" href={href} referrerPolicy="no-referrer" {...props}>{children}{icon&&<ArrowUpRight size={13}/>}</a>
}
export function Alternative({record}){
 return record?.fallbackUrl&&record.fallbackLabel?<Link className="mh-alternate" href={record.fallbackUrl}>{record.fallbackLabel}</Link>:null
}
export function Badge({children,tone='',className=''}){return <span className={'mh-badge '+tone+' '+className}>{children}</span>}
export function Notice({children,warn=false}){
 const I=warn?TriangleAlert:Info
 return <div role={warn?'alert':'note'} className={'mh-notice'+(warn?' warn':'')}><I size={16}/><div>{children}</div></div>
}
export function Safety({value,children}){return restricted(value)?<Notice warn>{scopeMessage}</Notice>:children}
export function Empty({children,action}){return <div className="mh-empty"><BookOpen size={24}/><div>{children}</div>{action}</div>}
export function Select({label,opts,value,onChange,disabled=false,small=false}){
 return <div className={'mh-select'+(small?' slim':'')}><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} disabled={disabled}>
 {opts.map(o=>{const [k,t]=Array.isArray(o)?o:[o,o];return <option value={k} key={k}>{t}</option>})}</select><ChevronDown size={15}/></div>
}
export function SearchBox({label,value,onChange,placeholder,max=110,onEnter}){
 return <div className="mh-search"><Search size={17}/><input aria-label={label} type="text" placeholder={placeholder} value={value} autoComplete="off" maxLength={max}
 onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)onEnter?.()}}/>
 {value&&<button type="button" className="bare" title={'清空'+label} onClick={()=>onChange('')}><X size={15}/></button>}</div>
}
// Decorative linework, separate from the strain photo and evidence.
export function Helix(){
 const points=Array.from({length:23},(_,i)=>[i*10,Math.sin(i*Math.PI/8)*34])
 return <svg className="mh-helix" viewBox="-5 -52 230 104" aria-hidden="true" fill="none">
  <g stroke="currentColor" strokeLinecap="round">
   {points.map(([x,y],i)=><line key={x} x1={x} x2={x} y1={-y} y2={y} opacity={i%2?'.48':'.8'} strokeWidth="1.2"/>)}
   {[-1,1].map(sign=><path key={sign} transform={'scale(1 '+sign+')'} strokeWidth="2" d="M0 0 C13 17 24 34 40 34S67 17 80 0 104 -34 120 -34 147 -17 160 0 184 34 200 34 Q210 34 220 24"/>)}
  </g>
  {points.filter((_,i)=>i%3===1).map(([x,y])=><g key={x} fill="currentColor"><circle cx={x} cy={y} r="3.2"/><circle cx={x} cy={-y} r="1.9"/></g>)}
 </svg>
}
const detailIcons={intro:LayoutGrid,life:Activity,papers:FileText,quotes:Tags,db:LibraryBig,vendors:BookMarked}
export function Subnav({items,value,onChange,label='切换视图'}){
 return <div className="mh-subnav" role="group" aria-label={label}>{items.map(([k,t,n])=>{const Icon=detailIcons[k];return <button key={k} aria-pressed={value===k} onClick={()=>onChange(k)}>{Icon&&<Icon aria-hidden="true"/>}{t}{n!=null&&<span>{n}</span>}</button>})}</div>
}
export function PanelTitle({kicker,title,text,children}){
 const {s}=useApp()
 const Icon=({guide:Compass,compare:ArrowRightLeft,library:LibraryBig,plan:CalendarRange,prices:ShoppingBag,about:ShieldCheck})[s.page]||BookOpen
 return <div className="mh-section-title"><div className="mh-page-lead"><span className="mh-title-icon"><Icon aria-hidden="true"/></span><div>{kicker&&<div className="mh-kicker">{kicker}</div>}<h2>{title}</h2>{text&&<p>{text}</p>}</div></div>{children&&<div className="mh-actions">{children}</div>}</div>
}
export function Pager({n,page,size,change}){
 const pages=Math.ceil(n/size)
 if(pages<=1)return null
 return <div className="mh-pagination"><small>共 {fmt(n)} 条</small><button aria-label="上一页" disabled={!page} onClick={()=>change(page-1)}><ChevronLeft/></button><span>{page+1} / {pages}</span><button aria-label="下一页" disabled={page+1>=pages} onClick={()=>change(page+1)}><ChevronRight/></button></div>
}
export function AddCompare({x}){
 const {s,set}=useApp()
 const active=s.compare.includes(x.id)
 const full=!active&&s.compare.length>=3
 return <button className={'mh-compare-btn '+(active?'soft':'')} aria-pressed={active} disabled={full} title={full?'已选 3 项，请先移除一项':undefined} onClick={()=>set({compare:active?s.compare.filter(k=>k!==x.id):[...s.compare,x.id]})}>{active?<Check/>:full?<ArrowRightLeft/>:<Plus/>}{active?'已加入对比':full?'对比已满':'加入对比'}</button>
}
export function Facts({items}){return <dl className="mh-facts">{items.filter(v=>v&&v[1]).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
export function Sources({x,open=false}){
 const listings=stockLinks(x)
 return <details className="mh-details" open={open}><summary>来源与供应线索 <span>{listings.length}</span></summary>
 <p className="muted">{notes.availability}</p>
 {listings.map((o,i)=><div className="mh-source" key={i}><div><Link href={o.url}>{byVendor[o.v].name} · {o.label}{o.urlLabel?' · '+o.urlLabel:''}</Link><Alternative record={o}/>{o.sku&&<small> #{o.sku}</small>}</div><small>{o.kind==='campus'?'院校参考资料 · ':''}{[o.sourceNote,o.note||(!o.sourceNote?byVendor[o.v].note:'')].filter(Boolean).join(' ')}</small></div>)}
 <div className="mh-actions"><Link href={x.imsr}>IMSR 跨库检索</Link><Link href={x.searchUrl}>PubMed 检索</Link></div>
 </details>
}
export function Footnote(){return <div className="mh-foot"><ShieldCheck size={14} aria-hidden="true"/><span>公开目录版　资料核对于 {checked}　·　仅供科研选型与预算，采购及动物使用须另行确认</span></div>}
