import React,{useState} from 'react'
import {Copy,Check,Phone,Mail} from 'lucide-react'
import {inquiryFor,contactText} from './domestic-inquiry.js'
import {byVendor} from './catalog.js'
import {Link} from './widgets.jsx'

export function InquiryCard({v,id,standalone=false}){
 const [status,set]=useState('')
 const c=inquiryFor(v,id)
 if(!c)return null
 const name=byVendor[v].name
 const copy=async()=>{
  try{await navigator.clipboard.writeText(contactText(c));set('已复制')}
  catch{set('请选中文字复制')}
 }
 return <div className="mh-contact" aria-label={name+'询价渠道'}>
  <div className="mh-contact-line">
   {standalone&&<strong>{name}</strong>}
   {c.url.startsWith('https://')?<Link href={c.url}>{c.label}</Link>:
     <a href={c.url} rel="noreferrer" aria-label={name+' · '+c.label}>{c.label}</a>}
   <span><Phone/>{c.phone}</span>
   {c.email&&<span><Mail/>{c.email}</span>}
   <button className="bare" aria-label={'复制'+name+'联系方式'} onClick={copy}>{status==='已复制'?<Check/>:<Copy/>}<span aria-live="polite">{status||'复制联系方式'}</span></button>
  </div>
  <small>{c.sourceUrl&&c.sourceUrl!==c.url?<Link href={c.sourceUrl}>{c.source}</Link>:c.source}　·　资料核对 {c.checkedOn}
   {c.phoneSource&&<>　<Link href={c.phoneSource}>电话来源</Link></>}
  </small>
  {c.note&&<small>{c.note}</small>}
  {c.referenceUrl&&<small><Link href={c.referenceUrl}>补充资料</Link>　{c.reference} 不计入现价。</small>}
 </div>
}
export function Directory({ids,id}){
 if(!ids.length)return null
 return <details className="mh-card mh-live-body mh-contact-directory">
  <summary>询价通讯录 · {ids.length} 家 <small>可直接查看联系资料，无需联网查价</small></summary>
  {ids.map(v=><InquiryCard key={v} v={v} id={id} standalone/>)}
 </details>
}
