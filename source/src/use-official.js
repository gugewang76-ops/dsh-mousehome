import {useState,useEffect,useRef} from 'react'
import {index} from './catalog.js'
import {emptyLive} from './quote-input.js'
import {liveParams,saveQuoteSheet} from './quote-export.js'
import {validQuoteResponse,quoteProblem} from './quote-connection.js'

// All entry points share cancellation, filter invalidation and the same save operation.
export function useOfficial({s,set,x,open,liveQuery}){
 const active=!!liveQuery&&s.page==='prices'&&s.priceView!=='snapshot'&&!s.showBook&&!s.showBag
 const f=s.liveFilters??emptyLive()
 const controller=useRef(null),pending=useRef(false)
 const [busy,working]=useState(false),[problem,setProblem]=useState(null),[saved,setSaved]=useState(null)
 const fail=(message,id=x.id)=>setProblem(message?{message,id}:null)
 const error=problem?.id===x.id?problem.message:''
 const report=s.officialResult?.strain===x.id?s.officialResult:null
 const save=saved?.report===report?saved?.result:null
 const stop=()=>{controller.current?.ac.abort();controller.current=null;working(false)}
 useEffect(()=>()=>{controller.current?.ac.abort();controller.current=null},[])
 useEffect(()=>{
  if(!active||controller.current&&controller.current.id!==x.id)stop()
  // A fast host failure can settle before this navigation effect runs.
  setProblem(p=>active&&p?.id===x.id?p:null)
 },[x.id,active])
 useEffect(()=>{if(!report)setSaved(null)},[report])
 const change=patch=>{stop();fail('');set({liveFilters:{...f,...patch},officialResult:null})}
 const clear=()=>change(emptyLive())
 const submit=async(id,filters,navigate)=>{
  let query
  try{query=liveParams(id,filters)}catch(e){change({});fail(e.message);return}
  stop()
  const current={ac:new AbortController(),id}
  controller.current=current
  working(true);fail('');setSaved(null)
  if(navigate)open(id,'prices',{priceView:'official',liveFilters:filters})
  else set({officialResult:null})
  try{
   const info=await liveQuery(query,current.ac.signal)
   if(controller.current!==current)return
   if(query.region==='CN'&&info?.ok&&Array.isArray(info.companies)&&info.companies.length&&info.companies.every(c=>!c?.inquiry))throw Error('old-contact-service')
   if(!validQuoteResponse(info,query))throw Error('invalid-report')
   set({officialResult:info})
  }catch(e){
   if(controller.current!==current)return
   fail(quoteProblem(e),id)
   set({officialResult:null})
  }finally{if(controller.current===current){controller.current=null;working(false)}}
 }
 const onSubmit=()=>submit(x.id,f,false)
 const run=async mode=>{
  if(pending.current||!active||!report||busy)return
  pending.current=true
  const publish=result=>setSaved({report,result})
  publish({status:'saving'})
  try{publish(await saveQuoteSheet(report,f,mode))}
  catch{publish({status:'failed'})}
  finally{pending.current=false}
 }
 const lookup=(id,filters)=>{
  if(!index.has(id))throw Error('请使用图鉴中可核对的品系。')
  return submit(id,filters,true)
 }
 return {active,busy,error,f,report,stop,change,clear,fail,onSubmit,lookup,save,run}
}
