import React,{useMemo,useState} from 'react'
import {Check,CalendarDays,CalendarRange,Download,RotateCcw,ChevronRight,ArrowRight,ArrowLeft,ClipboardCheck,CheckCircle2,TriangleAlert,BookOpen} from 'lucide-react'
import {plan,demo,sexes,rollingOptions,fieldDefs,canPlan} from './planner.js'
import {recommend} from './guide.js'
import {refs,pubmed} from './catalog.js'
import {calendar,planCSV,download} from './exports.js'
import {restricted,scopeMessage} from './scope.js'
import {Picker} from './prices.jsx'
import {PanelTitle,Subnav,Notice,Badge,Select,Link,Facts,useApp,pct,Empty} from './widgets.jsx'

function Checklist({steps}) {
 const [done,mark]=useState([])
 return <div className="mh-checks">{steps.map(label=><label key={label} className="mh-check"><input type="checkbox" checked={done.includes(label)} onChange={e=>mark(e.target.checked?[...done,label]:done.filter(t=>t!==label))}/>{label}</label>)}</div>
}
function Result({result:r}){
 const {s,go,set}=useApp()
 if(r.error)return <section className="mh-card mh-pad mh-stack"><h3>请检查输入</h3><Notice warn>{r.error}</Notice></section>
 return <section className="mh-card mh-pad mh-stack mh-results" aria-live="polite">
 <div className="mh-row"><h3>计划预览</h3>{s.usedDemo&&<Badge tone="gold">示例参数</Badge>}<Badge tone={['已覆盖','待复核草案'].includes(r.status)?'accent':'gold'}>{r.status}</Badge></div>
 <div className="mh-numbers">
 {[[r.gap,'还需合格动物'],[r.groups??'—','估计繁育组次'],[r.bound!=null?pct(r.bound):'—','达标概率下限']].map(([n,t])=><div key={t}><strong>{n}</strong><small>{t}</small></div>)}
 </div>
 <div className="mh-plan-meta">{r.strain} · {r.count} 只 · {r.sex} · {r.weeks} 周龄<br/>
 已覆盖 {r.used} 只　{r.gap?r.needs.map(n=>n.sex+'尚需 '+n.n+' 只').join('，'):'无需新增'}</div>
 {r.action&&<Notice warn={!!r.gap}>{r.action}</Notice>}
 {!!r.warnings.length&&<Notice warn><ul>{r.warnings.map(t=><li key={t}>{t}</li>)}</ul></Notice>}
 {r.assumptions&&<><Facts items={[
   ['按均值估计',r.expected+' 组次，单组期望可用 '+r.average.toFixed(2)+' 只（未按性别拆分）'],
   ['单批上限',r.assumptions.capacity+' 组，按此容量达标概率下限 '+pct(r.perBatch)],
   ['预计出生',r.projectedBorn!=null?'约 '+r.projectedBorn.toFixed(1)+' 只，含未入组仔鼠':''],
   ['准备日期',r.start],['批次',r.waves?r.waves+' 批 · '+r.assumptions.mode:'']
 ]}/>
 <details className="mh-details"><summary>估算假设与局限</summary><p>{r.formula}</p>
 <p>假设雌雄概率各半，窝大小固定，组之间及窝内个体的可用资格独立。窝效应、性别偏倚、季节和设施变化可能使本估计过于乐观。组次仅反映一次产窝机会，不等于所需笼数或种鼠数。</p><p>{r.timeline}</p>
 <div className="mh-actions"><Link href={refs[1][1]}>JAX 种群规划参考</Link><Link href={refs[0][1]}>生理范围</Link></div></details></>}
 {!!r.schedule.length&&<><h4>预计窗口 · 需按实际日龄调整</h4>
 <div className="mh-waves">{r.schedule.map(e=><div key={e.batch} className="mh-wave"><strong>第 {e.batch} 批　{e.groups} 组次</strong>
 <div><span>准备复核</span>{e.start}</div><div><span>预计出生</span>{e.birthFrom} 至 {e.birthTo}</div>
 <div><span>断奶评估</span>{e.weanFrom} 至 {e.weanTo}</div><div><span>入组核对</span>{e.entry}</div></div>)}</div></>}
 {r.review&&<><h4>提交前核对</h4><Checklist key={JSON.stringify(s.form)} steps={r.review}/></>}
 <div className="mh-actions"><button onClick={()=>download('MouseHome-'+r.id+'-plan.csv',planCSV(r))}><Download/>导出估算</button>
 {!!r.schedule.length&&<button className="primary" onClick={()=>download('MouseHome-'+r.id+'.ics',calendar(r),'text/calendar')}><CalendarDays/>日历草稿</button>}
 {!r.assumptions&&r.gap>0&&<button className="primary" onClick={()=>go('prices')}>查看供货<ArrowRight/></button>}</div>
 <small>{r.notice}</small>
 </section>
}
export function Planner(){
 const {s,set,x,open,go}=useApp()
 const a=s.form
 function change(patch){set({form:{...a,...patch},usedDemo:s.usedDemo})}
 const inputs=useMemo(()=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,Object.hasOwn(fieldDefs,k)&&v!==''?Number(v):v])),[a])
 const result=useMemo(()=>{try{return plan(inputs)}catch(e){return {error:e.message}}},[inputs])
 const suggestions=useMemo(()=>{try{return a.goal.trim()?recommend(a.goal):null}catch{return null}},[a.goal])
 const num=(k,placeholder)=>{
  const [label,min,max]=fieldDefs[k]
  return <label key={k}>{label}<input type="number" min={min} max={max} step="1" value={a[k]} placeholder={placeholder} onChange={e=>change({[k]:e.target.value})}/></label>
 }
 const g=x.biology.gestation
 const eligible=canPlan(x)
 return <div className="mh-stack">
 <PanelTitle title="繁育计划" text="从已确定的入组需求倒推，比较现有动物、繁育容量和时间。">
 <button onClick={()=>set({form:{...demo(),strain:x.id},usedDemo:true})}><RotateCcw/>恢复示例</button>
 <button onClick={()=>go('catalog')}><BookOpen/>查看品系</button></PanelTitle>
 <div className="mh-work">
 <div className="mh-stack">
 <section className="mh-card mh-pad mh-stack">
 <h3 className="mh-step"><span>1</span>研究与品系</h3><label>主要研究终点（选填）<input aria-label="计划研究目标" value={a.goal} maxLength={400} placeholder="如听觉老化、饮食与肥胖" onChange={e=>change({goal:e.target.value})}/></label>
 {suggestions&&<div className="mh-stack"><small>{suggestions.prompt} 点击候选切换品系。</small><div className="mh-actions">{suggestions.matches.slice(0,8).map(y=><button key={y.id} className="chip" aria-pressed={a.strain===y.id} onClick={()=>open(y.id,'plan')}>{y.name}</button>)}</div></div>}
 <Picker target="plan"/><small>{x.caution}</small>
 </section>
 <section className="mh-card mh-pad mh-stack">
 <h3 className="mh-step"><span>2</span>目标队列</h3><div className="mh-form-grid">{num('count')}
 <label>性别要求<Select label="性别要求" value={a.sex} opts={sexes} onChange={sex=>change({sex})}/></label>
 {a.sex==='自定'&&num('femaleTarget')}
 {num('existingF')}{num('existingM')}{num('weeks')}
 <label>首次入组日期<input type="date" value={a.date} onChange={e=>change({date:e.target.value})}/></label></div>
 <small>只填已确定的合格存量，须满足入组当天的年龄、性别、来源与健康要求。</small>
 </section>
 {eligible&&<section className="mh-card mh-pad mh-stack">
 <div className="mh-row"><h3 className="mh-step"><span>3</span>繁育表现与容量</h3></div>
 {s.usedDemo?<Notice warn><p>表单含演示参数。请逐项替换为本中心数据后再使用。</p><button className="bare" onClick={()=>set({usedDemo:false})}>已逐项核对</button><button className="bare" onClick={()=>set({form:{...a,litter:'',success:'',survival:'',eligible:'',confidence:'',lead:'',capacity:'',quota:0,interval:''},usedDemo:false})}>清空演示参数<ArrowRight/></button></Notice>:<small>使用本中心已复核记录，不会自动填入文献平均值。</small>}
 {g&&<small>文献参考 · 平均每窝 {g.pups.mean} 只，平均妊娠 {(g.hours.mean/24).toFixed(1)} 天。<Link href={pubmed(g.pmid)}>核对研究</Link></small>}
 <div className="mh-form-grid">
 {['litter','success','survival','eligible','confidence','lead','capacity','quota'].map(k=>num(k))}
 <label>入组方式<Select label="入组方式" value={a.mode} opts={rollingOptions} onChange={mode=>change({mode})}/></label>
 {a.mode==='分批入组'&&num('interval')}
 </div>
 <small>可用率只计到入组时的健康与留存。资格比例不重复计算性别和留存。准备及等待天数需覆盖预备和等待受孕，妊娠另计。审批上限填 0 代表未提供。</small>
 </section>}
 </div><Result result={result}/>
 </div></div>
}
