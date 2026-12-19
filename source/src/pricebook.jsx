import React,{useState,useRef} from 'react'
import {Plus,Upload,Download,Trash2,BookOpen,ArrowRight} from 'lucide-react'
import {useApp,Select,Notice,Badge,Link} from './widgets.jsx'
import {markets,currency,vendors,index} from './catalog.js'
import {columns,fresh,template,saveBook,importBook,localPrice,localSex,currencies,mergeBook} from './local-prices.js'
import {download,quoteId} from './exports.js'
export function PriceBook({open,close}){
 const {s,x,set}=useApp()
 const [draft,edit]=useState(()=>fresh(x))
 const [status,report]=useState(null)
 const input=useRef(null)
 const setField=(k,v)=>{report(null);edit(d=>({...d,[k]:v}))}
 const add=entries=>{
  const records=mergeBook(s.book,entries)
  set({book:records,pricePage:0})
  report({text:'已核对格式。当前会话保留 '+records.length+' 条报价，重复行已合并。'})
 }
 const submit=e=>{
  e.preventDefault()
  try{add([localPrice(draft)]);edit(fresh(x))}catch(e){report({text:e.message,error:true})}
 }
 const load=async e=>{
   const file=e.target.files?.[0];e.target.value=''
   if(!file)return
   try{
     if(file.size>1048576)throw Error('文件不得超过 1 MB。')
     add(importBook(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())))
   }catch(err){report({text:err.message,error:true})}
 }
 function forget(p){
   const clean=s.book.filter(t=>quoteId(t)!==quoteId(p))
   set({book:clean,pricePage:0,budget:s.budget.filter(l=>quoteId(l.p)!==quoteId(p))})
   report({text:'已从本次会话和预算中移除。'})
 }
 return <section className="mh-card mh-pad mh-stack">
 <div className="mh-row"><h3>个人报价簿 · {s.book.length}</h3><button onClick={close}>返回比价<ArrowRight/></button></div>
 <Notice>个人报价仅在当前面板内存使用，不会加入官方资料或发送到对话。刷新之前请导出。不要填写姓名、电话、账户、项目名或其他敏感信息。</Notice>
 <div className="mh-actions"><button onClick={()=>download('MouseHome-'+x.id+'-template.csv',template(x))}><Download/>下载当前品系模板</button>
 <button onClick={()=>input.current.click()}><Upload/>导入 CSV</button><input aria-label="选择个人报价文件" ref={input} hidden type="file" accept=".csv,.tsv" onChange={load}/>
 {!!s.book.length&&<button onClick={()=>download('MouseHome-personal-quotes.csv',saveBook(s.book))}><Download/>导出报价簿</button>}</div>
 <small>按模板表头另存 UTF-8 CSV。日期格式为 YYYY-MM-DD，货号列请设为文本。每批和每会话最多 300 条。导入失败不会留下部分记录。</small>
 {status&&<Notice warn={status.error}>{status.text}</Notice>}
 <form className="mh-stack" onSubmit={submit}>
 <div className="mh-row"><h4>新增 · {x.name}</h4><Badge>{x.id}</Badge></div>
 <div className="mh-fields mh-personal-fields">
 {columns.slice(1).map(([k,label])=>{
  const options={region:Object.entries(markets),sex:localSex,currency:currencies}[k]
  const mandatory=['vendor','label','age','amount','checked','evidence'].includes(k)
  return <label key={k}>{label}{mandatory?' *':''}
  {options?<Select label={'个人报价'+label} value={draft[k]} opts={options} onChange={v=>setField(k,v)}/>:<input
   aria-label={'个人报价'+label} type={k==='checked'||k==='expiry'?'date':k==='amount'?'number':'text'}
   step={k==='amount'?'0.01':undefined} list={k==='vendor'?'mh-vendors':undefined}
   placeholder={k==='age'?'如 6-8周':k==='evidence'?'如 盖章报价单 A':k==='vendor'?'选择或输入名称':''}
   maxLength={160} value={draft[k]} onChange={e=>setField(k,e.target.value)} required={mandatory}/>}</label>
 })}
 </div>
 <datalist id="mh-vendors">{vendors.map(v=><option key={v.id} value={v.name}/>)}</datalist>
 <div><button className="primary" type="submit"><Plus/>加入个人报价</button></div>
 </form>
 {s.book.length>0&&<div className="mh-local-list">{s.book.map(p=><div className="mh-row" key={quoteId(p)}><div><b>{p.label}</b><small>{p.vendor} · {p.age} · {p.checked} · {p.state}</small></div>
 <div className="mh-actions"><b>{currency(p.amount,p.currency)}</b><button type="button" onClick={()=>open(p.id)}>去比价</button><button className="bare danger" title="从本次会话和预算移除" aria-label="删除个人报价" onClick={()=>forget(p)}><Trash2/></button></div></div>)}</div>}
 </section>
}
