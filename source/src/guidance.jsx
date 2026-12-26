import React,{useMemo,useState,useRef,useEffect} from 'react'
import {ArrowRight,Compass,FlaskConical,ChevronRight,CalendarRange,MessageSquarePlus,BookOpen,ArrowRightLeft,RotateCcw,Target,ChevronDown} from 'lucide-react'
import {recommend,examples,topics,goalDraft,studyGroups} from './guide.js'
import {restricted,scopeMessage} from './scope.js'
import {index} from './catalog.js'
import {useApp,PanelTitle,Notice,SearchBox,Badge,AddCompare,Helix} from './widgets.jsx'
import {CategoryBar,ReadLinks,StudyCard} from './learning.jsx'

function Candidate({m}){
 const {s,open}=useApp()
 const r=index.get(m.id)
 return <article className="mh-match mh-pad mh-card">
  <div className="mh-row"><h3>{r.name}</h3><Badge tone={m.role==='比较背景'?'gold':'accent'}>{m.role}</Badge></div>
  <p className="mh-why">{m.reasons.join(' · ')}</p>
  <p className="muted">{r.caution}</p>
  <details className="mh-genetic"><summary>遗传与免疫背景 <ChevronDown/></summary><p>{r.genetics}</p><p>{r.immune}</p></details>
  <div className="mh-actions"><button className="soft" onClick={()=>open(r.id)}>看图鉴<ArrowRight/></button><AddCompare x={r}/>
   {!['待区分','图鉴条目'].includes(m.role)&&<button className="bare" onClick={()=>open(r.id,'plan',{form:{...s.form,strain:r.id,goal:s.asked}})}>排期<CalendarRange/></button>}</div>
 </article>
}
function Ideas({ask}){
 const [category,filter]=useState(studyGroups[0])
 return <section className="mh-card mh-pad mh-stack mh-ideas">
  <div className="mh-row"><h3><FlaskConical/>研究方向</h3><small>{topics.length} 个方向 · 也可以直接输入自己的问题</small></div>
  <CategoryBar groups={studyGroups} label="研究方向分类" value={category} pick={filter}/>
  <div className="mh-topic-list">{topics.filter(t=>!category||t.category===category).map(t=><button key={t.code} aria-label={'方向 · '+t.name} onClick={()=>ask(t.name)}>{t.name}<ChevronRight/></button>)}</div>
 </section>
}
function Results({result,ask}){
 const {s,go,scroll}=useApp()
 const candidatePane=useRef(null),studyPane=useRef(null)
 // Keep short comparisons alongside the study notes. An expanded or tall
 // candidate list must remain reachable without a second scroll container.
 useEffect(()=>{
  const list=candidatePane.current,area=scroll.current
  if(!list||!area||!studyPane.current||typeof ResizeObserver==='undefined')return
  const fit=()=>list.toggleAttribute('data-fits',list.offsetHeight+24<=area.clientHeight)
  const observer=new ResizeObserver(fit)
  fit()
  observer.observe(list)
  observer.observe(area)
  return ()=>{observer.disconnect();list.removeAttribute('data-fits')}
 },[scroll,result])
 function jumpTo(ref){
  if(!ref.current||!scroll.current)return
  const area=scroll.current
  area.scrollTop+=ref.current.getBoundingClientRect().top-area.getBoundingClientRect().top-12
  ref.current.focus({preventScroll:true})
 }
 const {signals,experiments,matches,topics:identified,prompt,refine,suggestions}=result
 return <>
 <section className="mh-result-intro">
  <div className="mh-row">
   {!!signals?.length&&<div className="mh-tags"><span className="mh-read-signal"><Target/>识别到</span>{signals.map(t=><Badge key={t} tone="accent">{t}</Badge>)}</div>}
   {matches.length>0&&experiments.length>0?<div className="mh-jump">
    <button className="bare" onClick={()=>jumpTo(candidatePane)}>查看候选 · {matches.length}<ChevronDown/></button>
    <button className="soft" onClick={()=>jumpTo(studyPane)}>看实验设计<ChevronDown/></button>
   </div>:<small role="status">{matches.length?'找到 '+matches.length+' 条候选':experiments.length?'已识别研究方向':'请核对研究问题'}</small>}
  </div>
  {matches.length?<p>{prompt}</p>:<Notice warn>{prompt}</Notice>}
  {refine?.length>0&&<div className="mh-actions"><small>补充来源</small>{refine.map(t=><button className="chip" key={t} disabled={s.asked.length+t.length+3>400}
   onClick={()=>ask(s.asked+' · '+t,s.asked)}>{t}</button>)}</div>}
  {s.baseGoal&&<div className="mh-actions"><button className="bare" onClick={()=>ask(s.baseGoal)}><RotateCcw/>返回原问题</button></div>}
  {!!suggestions?.length&&<div className="mh-actions"><small>{matches.length?'相关方向':'可以试试'}</small>{suggestions.map(label=><button className="chip" key={label} onClick={()=>ask(label)}>{label}</button>)}</div>}
  {!!result.reading?.length&&<div className="mh-actions">{result.reading.map(r=><button key={r.id} className="soft" onClick={()=>go('learn',{reading:'knowledge',bookQuery:'',bookSection:'',entry:r.id})}><BookOpen/>{r.title}</button>)}</div>}
  <ReadLinks refs={result.refs} reviewed={result.reviewed}/>
 </section>
 <div className={matches.length&&experiments.length?'mh-goal-layout':'mh-stack'}>
  {matches.length>0&&<section className="mh-stack mh-candidate-list" tabIndex={-1} ref={candidatePane} aria-label="匹配的候选品系">
   <div className="mh-row"><h3>候选品系 <small>· {matches.length}</small></h3><button onClick={()=>go('compare')}><ArrowRightLeft/>对比已选 {s.compare.length} 项</button></div>
   {identified.map(t=><p key={t.code} className="mh-match-note">{identified.length>1&&<strong>{t.name}　</strong>}{t.reason}</p>)}
   <div className={experiments.length?'mh-stack':'mh-two'}>{matches.map(m=><Candidate key={m.id} m={m}/>)}</div>
   <small>按研究条件列示，顺序不表示优劣。最终核对具体亚系、材料与设施要求。</small>
  </section>}
  {!!experiments.length&&<div className="mh-stack mh-design-section" ref={studyPane} tabIndex={-1}>{experiments.map(e=><StudyCard key={e.id} item={e} fromGuide/>)}</div>}
 </div>
 </>
}
export function Guidance(){
 const {s,set,go,compose,scroll}=useApp()
 const analysis=useMemo(()=>{if(!s.asked)return null;try{return recommend(s.asked)}catch(e){return {error:e.message}}},[s.asked])
 const ask=(goal,baseGoal='')=>{set({goal,asked:goal.trim(),baseGoal});if(scroll.current)scroll.current.scrollTop=0}
 const blocked=restricted(s.goal)
 const hint=useMemo(()=>{
  const term=s.goal.trim()
  if(s.asked||blocked||term.length<2)return null
  try{
   const r=recommend(term)
   if(r.reading?.length)return '相关知识 · '+r.reading[0].title
   if(!r.matches.length&&!r.experiments.length)return null
   return r.experiments.map(t=>t.title).join('、')||r.matches.slice(0,2).map(x=>x.name).join('、')
  }catch{return null}
 },[s.goal,s.asked,blocked])
 return <div className="mh-stack mh-guidance">
 <PanelTitle title="按研究目标选鼠" text="描述研究问题、细胞系或观察指标，查看候选和实验设计。">
  <button className="soft" onClick={()=>go('learn',{reading:'experiments',studyQuery:'',studySection:'',studyId:''})}><BookOpen/>浏览实验索引<ArrowRight/></button>
 </PanelTitle>
 <section className={'mh-card mh-prompt'+(analysis?' has-results':'')}><Helix/>
 <form onSubmit={e=>{e.preventDefault();if(!blocked&&s.goal.trim())ask(s.goal)}}><SearchBox value={s.goal} label="研究目标" max={400} onChange={goal=>set({goal,asked:'',baseGoal:''})} placeholder="例如，乳腺癌原位荷瘤，想观察肿瘤微环境"/>
 <button className="primary" disabled={blocked||!s.goal.trim()} type="submit"><Compass/>筛选候选</button></form>
 {hint&&<div className="mh-live-hint" role="status"><button className="bare" onClick={()=>ask(s.goal)}><Target/>识别到 {hint}<ArrowRight/></button><small>按回车查看</small></div>}
 <div className="mh-actions mh-examples"><small>试试</small>{examples.map(ex=><button key={ex} className="chip" aria-pressed={s.asked===ex} onClick={()=>ask(ex)}>{ex}</button>)}</div>
 {compose&&analysis&&!analysis.error&&!blocked&&<div className="mh-actions mh-draft-row">
  <button type="button" className="mh-compose" onClick={()=>compose(goalDraft(s.asked))}><MessageSquarePlus/>将目标带到 DSH 对话</button>
  <small>先生成草稿，确认后再发送。默认只查插件资料。</small>
 </div>}
 </section>
 {analysis?.error||blocked?<Notice warn>{analysis?.error||scopeMessage}</Notice>:analysis?<Results result={analysis} ask={ask}/>:<Ideas ask={ask}/>}
 <small>在本机按已收录的词义、材料来源和研究终点匹配。仅限常规非感染性研究，请勿输入个人或项目标识。</small>
 </div>
}
