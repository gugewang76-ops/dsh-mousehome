import React,{useState,useRef} from 'react'
import {ArrowRight,Search} from 'lucide-react'
import {useApp} from './widgets.jsx'
import {quickCommand} from './quote-input.js'
import {nativeSheetSave} from './quote-export.js'

export function QuickPrices(){
 const {go,official:o}=useApp()
 const [value,write]=useState(''),[warning,warn]=useState('')
 const composing=useRef(false)
 const canSave=!!o.report&&o.active&&!o.busy
 function execute(source){
  try{
   const op=quickCommand(source)
   if(op.action==='query')o.lookup(op.id,op.filters)
   else if(op.action==='atlas')go('catalog')
   else if(op.action==='about')go('about')
   else if(op.action==='prices')go('prices',{priceView:'official'})
   else if(!o.active)throw Error('请先指定品系，例如「查价 ICR 8周 雌」。')
   else if(op.action==='refresh')o.onSubmit()
   else if(op.action==='cancel')o.stop()
   else if(op.action==='reset')o.clear()
   else {
    if(!canSave)throw Error('没有可导出的核价单。请先完成官网查询。')
    if(o.save?.status==='saving')throw Error('请等本次保存完成。')
    if(op.action==='saveAs'&&!nativeSheetSave())throw Error('当前环境请使用「导出核价单」。')
    o.run(op.action)
   }
   write('');warn('')
  }catch(e){
   // A rejected lookup supersedes any earlier report, including pending requests.
   if(/^(?:查价|核价|比价)/u.test(source.trimStart()))o.change({})
   warn(e.message)
  }
 }
 function onChange(e){
  const v=e.target.value
  write(v);warn('')
  // Only the dedicated field accepts a full command. Ordinary atlas search stays offline.
  if(!composing.current&&!e.nativeEvent.isComposing&&v.trimEnd().endsWith('。'))execute(v)
 }
 const hint=canSave?'重新核价、导出核价单或重新查价':'查价 ICR 8周 雌  ·  可加供应商'
 return <div className="mh-quick-wrap">
  <form className="mh-quick-form" onSubmit={e=>{e.preventDefault();if(!composing.current)execute(value)}}>
   <label><Search size={17}/>快捷核价
    <input aria-label="快捷核价" aria-describedby="mh-quick-note" autoComplete="off" maxLength={156} placeholder={hint}
     value={value} onChange={onChange} onCompositionStart={()=>{composing.current=true}}
     onCompositionEnd={()=>{composing.current=false}}/>
   </label>
   <button type="submit" disabled={!value.trim()} aria-label="执行快捷核价指令">执行<ArrowRight size={15}/></button>
   <small id="mh-quick-note">回车或中文句号执行 · {canSave?'可输入「导出核价单」':'只查公开价目'}</small>
  </form>
  {warning&&<div role="alert" className="mh-quick-alert">{warning}</div>}
 </div>
}
