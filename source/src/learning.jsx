import React,{useMemo,useRef,useEffect} from 'react'
import {ArrowRight,ArrowLeft,Compass,BookOpen,ChevronRight,FlaskConical,CalendarRange,Check,ClipboardList,ListChecks,RotateCcw,ShieldCheck,Target,GraduationCap} from 'lucide-react'
import {useApp,PanelTitle,Link,Empty,SearchBox,Notice,Badge} from './widgets.jsx'
import {articles,sections,lessonsFor} from './knowledge.js'
import {experimentsFor,studyGroups,topics} from './guide.js'
import {restricted,scopeMessage} from './scope.js'

export const readingState=()=>({reading:'knowledge',bookQuery:'',bookSection:'',entry:'',ticks:{},studyQuery:'',studySection:'',studyId:''})
export function ReadLinks({refs,reviewed}){
 if(!refs?.length)return null
 return <div className="mh-reading-refs"><div><BookOpen/>参考资料 {reviewed&&<small>资料核对于 {reviewed}</small>}</div>
 <div className="mh-actions">{refs.map(ref=><Link href={ref.url} key={ref.url}>{ref.label}</Link>)}</div></div>
}
function lessonLink(id,go){
 const row=articles.find(r=>r.id===id)
 return row&&<button className="chip" key={id} onClick={()=>go('learn',{reading:'knowledge',bookQuery:'',bookSection:'',entry:id})}>{row.title}<ChevronRight/></button>
}
function Period({cycle,inspect,count}){
 return <section className="mh-period" aria-label="预计实验周期">
  <div className="mh-period-head"><h4><CalendarRange/>预计实验周期</h4><strong>{cycle.estimate}</strong></div>
  <p>{cycle.timing}</p>
  <p className="mh-period-limit">{cycle.limits}</p>
  <div className="mh-period-evidence"><b>{cycle.basis}</b>
   {cycle.sources.map(x=><Link key={x.url} href={x.url}>{x.label}</Link>)}
  </div>
  <div className="mh-period-nav">
   <small>仅计所列观察段，审批、备鼠和分析另计。福利终点优先。</small>
   <button type="button" className="bare" onClick={inspect}>看非预期结果 · {count}<ArrowRight/></button>
  </div>
 </section>
}
function Findings({items}){
 return <section aria-label="可能出现的非预期结果" className="mh-findings">
  <h5>可能出现的非预期结果</h5>
  {items.map((x,i)=><div className="mh-finding" key={x.finding}>
   <h6><span aria-hidden="true">{i+1}</span>{x.finding}</h6>
   <p><b>{x.source?'研究实例':'可能原因'}</b>{x.why}{x.source&&<> <Link href={x.source.url}>查看原文</Link></>}</p>
   <p><b>先核对</b>{x.check}</p>
  </div>)}
 </section>
}
export function StudyCard({item,fromGuide=false}){
 const {go,scroll}=useApp()
 const cautionPane=useRef(null)
 function inspect(){
  const target=cautionPane.current,area=scroll.current
  if(!target||!area)return
  area.scrollTop+=target.getBoundingClientRect().top-area.getBoundingClientRect().top-12
  target.focus({preventScroll:true})
 }
 const labs=item.category==='肿瘤与移植'
 return <article className={'mh-study'+(fromGuide?' mh-card mh-pad':'')} aria-label={item.title+'实验介绍'}>
  <div className="mh-reading-label"><FlaskConical/>实验介绍 <span>{item.category}</span></div>
  <h3>{item.title}</h3><p className="mh-prose">{item.overview}</p>
  <Period cycle={item.cycle} inspect={inspect} count={item.unexpected.length}/>
  <div className="mh-outcome"><Target/><div><strong>主要终点</strong><p>{item.endpoint}</p></div></div>
  <h4><ClipboardList/>简短流程设计</h4>
  <ol className="mh-study-flow">{item.steps.map((v,i)=><li key={i}><b>{String(i+1).padStart(2,'0')}</b><span>{v}</span></li>)}</ol>
  <div className="mh-study-bottom">
   <div><h4><ListChecks/>对照与待确认项</h4><p>{item.control}</p><p className="mh-follow">{item.question}</p></div>
   <div className="mh-attention" ref={cautionPane} tabIndex={-1} aria-label="注意事项">
    <h4><ShieldCheck/>注意事项</h4>
    <Findings items={item.unexpected}/>
    <ul>{item.cautions.map(c=><li key={c}>{c}</li>)}</ul>
   </div>
  </div>
  <small className="mh-boundary">{item.scope}</small>
  <ReadLinks refs={item.refs.filter(r=>!item.cycle.sources.some(c=>c.url===r.url))} reviewed={item.reviewed}/>
  <div className="mh-related"><small>延伸阅读</small>{lessonLink(labs?'oncology':'controls',go)}{lessonLink(labs?'stop':'units',go)}</div>
 </article>
}
function Checklist({item}){
 const {s,set}=useApp()
 const checked=s.ticks[item.id]||[]
 function apply(changes){
  set(prev=>({...prev,ticks:{...prev.ticks,[item.id]:changes(prev.ticks[item.id]||[])}}))
 }
 return <div className="mh-checklist">
  <div className="mh-row"><h4><ListChecks/>读后核对 <small aria-live="polite">{checked.length} / {item.checklist.length}</small></h4>
   <button className="bare" disabled={!checked.length} onClick={()=>apply(()=>[])}><RotateCcw/>重置本篇</button></div>
  {item.checklist.map((label,i)=><label key={label}><input type="checkbox" checked={checked.includes(i)} onChange={()=>apply(list=>list.includes(i)?list.filter(n=>n!==i):[...list,i])}/><span>{label}</span></label>)}
  <small>仅在当前插件会话中保留勾选，不能替代正式记录。</small>
 </div>
}
const planner=new Set(['pairing','pregnancy','wean','ratios','capacity','records','trouble'])
function Article({item}){
 const {go}=useApp()
 return <article className="mh-article">
  <div className="mh-reading-label"><BookOpen/>{item.category}<span>{item.sections.length} 节</span></div>
  <h3>{item.title}</h3><p className="mh-lede">{item.summary}</p>
  <div className="mh-reading-sections">{item.sections.map(({heading,text},i)=><section key={heading}>
   <span aria-hidden="true">{String(i+1).padStart(2,'0')}</span><div><h4>{heading}</h4><p>{text}</p></div>
  </section>)}</div>
  <Checklist item={item}/>
  <ReadLinks refs={item.refs} reviewed={item.reviewed}/>
  <div className="mh-related"><small>接着读</small>{item.related.map(id=>lessonLink(id,go))}</div>
  <div className="mh-actions mh-reading-next">
   {planner.has(item.id)?<button className="primary" onClick={()=>go('plan')}><CalendarRange/>打开繁育计划</button>:
    item.id==='oncology'?<button className="primary" onClick={()=>go('guide',{goal:'乳腺癌原位荷瘤',asked:'乳腺癌原位荷瘤'})}><Compass/>查看乳腺癌原位荷瘤示例</button>:
    <button className="soft" onClick={()=>go('catalog')}><BookOpen/>回到品系图鉴</button>}
   <button onClick={()=>go('learn',{reading:'experiments',studyQuery:'',studyId:'',studySection:''})}><FlaskConical/>浏览实验索引</button>
  </div>
 </article>
}
export function CategoryBar({groups,value,pick,label}){
 return <div className="mh-lesson-cats" role="group" aria-label={label}>{['',...groups].map(c=><button className="chip" aria-pressed={value===c} key={c} onClick={()=>pick(c)}>{c||'全部'}</button>)}</div>
}
export function Learning(){
 const {s,set,go,scroll}=useApp()
 const experiments=s.reading==='experiments'
 const [q,section,chosen]=experiments?[s.studyQuery,s.studySection,s.studyId]:[s.bookQuery,s.bookSection,s.entry]
 const list=useMemo(()=>{
  try{return experiments?experimentsFor(q.trim(),section):lessonsFor(q.trim(),section)}
  catch{return []}
 },[experiments,q,section])
 const blocked=restricted(q)
 const active=list.find(r=>r.id===chosen)||list[0]
 const pos=list.indexOf(active)
 const panel=useRef(null)
 const menu=useRef(null)
 const search=useRef(null)
 const current=useRef(null)
 const pick=(id='',value=q,filter=section)=>set(experiments?{studyQuery:value,studySection:filter,studyId:id}:{bookQuery:value,bookSection:filter,entry:id})
 const reset=()=>pick('','','')
 const jump=()=>{if(panel.current&&scroll.current){
   const area=scroll.current
   area.scrollTop+=panel.current.getBoundingClientRect().top-area.getBoundingClientRect().top-14
   panel.current.focus({preventScroll:true})
 }}
 const choose=id=>{pick(id);jump()}
 useEffect(()=>{
  const el=current.current,area=menu.current
  if(!area||!el)return
  const top=el.getBoundingClientRect().top-area.getBoundingClientRect().top
  if(top<0||top+el.offsetHeight>area.clientHeight)area.scrollTop+=top-28
 },[active?.id,s.reading,q,section])
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0},[s.reading,s.entry,s.studyId])
 // A selection made inside the table of contents opens the article, including
 // in narrow panes where the reading area sits below the list.
 const selectItem=id=>{
  choose(id)
  requestAnimationFrame(()=>{if(panel.current?.isConnected)jump()})
 }
 const title=experiments?'实验索引':'小鼠知识'
 return <div className="mh-stack mh-learning">
 <PanelTitle title="小鼠知识" text="从日常照护到研究设计，按问题查阅。">
  <button className="soft" onClick={()=>go('guide')}><Compass/>目标选鼠<ArrowRight/></button>
 </PanelTitle>
 <section className="mh-card mh-learning-tools">
  <div className="mh-reading-head">
   <div role="group" aria-label="知识栏目" className="mh-reading-switch">
    <button aria-pressed={!experiments} onClick={()=>set({reading:'knowledge'})}><GraduationCap/>基础知识 <b>{articles.length}</b></button>
    <button aria-pressed={experiments} onClick={()=>set({reading:'experiments'})}><FlaskConical/>实验索引 <b>{topics.length}</b></button>
   </div>
   <div ref={search} className="mh-read-search"><SearchBox label={experiments?'搜索实验':'搜索小鼠知识'} max={experiments?400:160} value={q}
    placeholder={experiments?'例如，乳腺癌原位荷瘤、学习记忆':'例如，什么时候断奶、如何分笼、配种记录'}
    onChange={value=>pick('',value,'')} onEnter={()=>active&&jump()}/></div>
  </div>
  <CategoryBar groups={experiments?studyGroups:sections} label="文章分类" value={section} pick={c=>pick('','',c)}/>
 </section>
 {blocked?<Notice warn>{scopeMessage}</Notice>:!active?<Empty action={<button onClick={reset}>查看全部</button>}>没有找到对应的{experiments?'实验':'知识文章'}。{experiments?'试试具体的测量项目，或在目标选鼠核对条件。':'可以用“繁育”“饲养”“断奶”等关键词。'}</Empty>:
 <div className="mh-reading-layout">
  <aside className="mh-card mh-contents">
   <div className="mh-row"><strong>{title}目录</strong><small aria-live="polite">{list.length} 篇</small></div>
   <div className="mh-read-menu" role="group" aria-label={title+'目录'} ref={menu}>
    {list.map(r=><button key={r.id} ref={r.id===active.id?current:undefined} aria-current={r.id===active.id?'true':undefined} onClick={()=>selectItem(r.id)}>
     <span><small>{r.category}</small>{experiments?r.name:r.title}</span>
     {s.ticks[r.id]?.length===r.checklist?.length&&!experiments?<Check aria-label="已核对"/>:<ChevronRight/>}
    </button>)}
   </div>
  </aside>
  <div ref={panel} className="mh-card mh-pad mh-reader" tabIndex={-1}>
   {experiments?<><div className="mh-reader-cta"><button className="primary" onClick={()=>go('guide',{asked:active.goal,goal:active.goal})}><Compass/>查看对应候选<ArrowRight/></button></div>
    <StudyCard item={active}/></>:<Article item={active}/>}
   <div className="mh-row mh-reading-footer">
    <button disabled={!pos} onClick={()=>selectItem(list[pos-1].id)}><ArrowLeft/>上一篇</button>
    <button className="bare" onClick={()=>{scroll.current.scrollTop=0;search.current?.querySelector('input')?.focus({preventScroll:true})}}>返回目录 · {pos+1}/{list.length}</button>
    <button disabled={pos===list.length-1} onClick={()=>selectItem(list[pos+1].id)}>下一篇<ArrowRight/></button>
   </div>
  </div>
 </div>}
 <small>用于常规非感染性研究的学习与设计讨论。实际饲养、繁育和动物使用遵从本机构批准的方案与兽医要求。</small>
 </div>
}
