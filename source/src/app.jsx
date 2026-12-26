import React,{useState,useEffect,useRef,useCallback} from 'react'
import {BookOpen,Compass,ShoppingBag,CalendarRange,LibraryBig,ArrowRightLeft,Moon,Sun,CircleHelp,GraduationCap} from 'lucide-react'
import style from './style.css'
import learningStyle from './learning.css'
import officialStyle from './official.css'
import logo from '../assets/icon.svg'
import {index} from './catalog.js'
import {QuickPrices} from './quick-prices.jsx'
import {useOfficial} from './use-official.js'
import {demo} from './planner.js'
import {AppCtx,Footnote} from './widgets.jsx'
import {Catalog} from './atlas.jsx'
import {Guidance} from './guidance.jsx'
import {Learning,readingState} from './learning.jsx'
import {Comparison,Library,About} from './pages.jsx'
import {Prices,initFilters} from './prices.jsx'
import {Planner} from './planning.jsx'

export const initial=()=>({page:'catalog',id:'b6j',detail:'intro',query:'',full:false,type:'',vendor:'',evidence:'',compare:[],dir:false,
 budget:[],book:[],showBook:false,priceView:'official',officialResult:null,liveFilters:null,priceFilters:initFilters(),pricePage:0,showBag:false,goal:'',asked:'',baseGoal:'',...readingState(),form:demo(),usedDemo:true,lib:'db',libq:'',theme:'light'})
const tabs=[['catalog',BookOpen,'品系图鉴'],['guide',Compass,'目标选鼠'],['learn',GraduationCap,'小鼠知识'],['prices',ShoppingBag,'查价与预算'],['plan',CalendarRange,'繁育计划'],['library',LibraryBig,'资源库']]
export function App({session,compose,liveQuery}){
 const [s,setState]=useState(()=>session?.current??initial())
 const scroll=useRef(null)
 const set=useCallback(part=>setState(old=>({...old,...(typeof part==='function'?part(old):part)})),[])
 useEffect(()=>{if(session)session.current=s},[session,s])
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0},[s.page,s.detail,s.id,s.showBag,s.showBook])
 const x=index.get(s.id)
 function go(page,patch={}){
   if(page==='guide'&&patch.asked)patch={baseGoal:'',...patch}
   if(page==='plan'&&s.form.strain!==s.id&&!patch.form)patch.form={...s.form,strain:s.id}
   set({page,dir:false,showBook:false,showBag:false,...patch})
 }
 function select(id,page='catalog',patch={}){
   go(page,{id,detail:'intro',pricePage:0,priceFilters:initFilters(),officialResult:null,form:{...s.form,strain:id},...patch})
 }
 function open(id,page,patch={}){
   select(id,page,{query:'',type:'',vendor:'',evidence:'',full:!index.get(id).curated,...patch})
 }
 const dark=s.theme==='dark'
 const official=useOfficial({s,set,x,open,liveQuery})
 const computed={s,set,x,go,open,select,compose,scroll,liveQuery,official}
 return <AppCtx.Provider value={computed}><div className="mh" data-theme="sky" data-mode={dark?'dark':'light'} data-page={s.page}>
 <style>{style+'\n'+officialStyle+'\n'+learningStyle}</style>
 <header className="mh-header"><div className="mh-hrow">
 <button className="mh-logo" onClick={()=>go('catalog')} title="返回品系图鉴"><img src={logo} width={40} height={40} alt=""/><span>实验小鼠之家<small>MouseHome</small></span></button>
 <nav aria-label="主要功能">{tabs.map(([page,I,title])=><button key={page} aria-current={page===s.page?'page':undefined} onClick={()=>go(page,page==='learn'?{reading:'knowledge'}:{})}><I/>{title}{page==='prices'&&!!s.budget.length&&<i>{s.budget.length}</i>}</button>)}</nav>
 <div className="mh-controls"><button aria-pressed={s.page==='compare'} className={'mh-short'+(s.page==='compare'?' soft':'')} onClick={()=>go('compare')} title="打开品系对比"><ArrowRightLeft/>对比 <b>{s.compare.length}</b></button>
 <button className="bare" title={dark?'浅色模式':'深色模式'} aria-label={dark?'浅色模式':'深色模式'} onClick={()=>set({theme:dark?'light':'dark'})}>{dark?<Sun/>:<Moon/>}</button>
 <button className="bare" title="使用说明与数据范围" aria-label="使用说明与数据范围" onClick={()=>go('about')}><CircleHelp/></button></div>
 </div></header>
 <main className="mh-scroll" ref={scroll}><div className="mh-wrap">
 {!!liveQuery&&(s.page==='catalog'||official.active||s.page==='about')&&<QuickPrices/>}
 {s.page==='catalog'?<Catalog/>:s.page==='prices'?<Prices/>:s.page==='guide'?<Guidance/>:s.page==='learn'?<Learning/>:s.page==='plan'?<Planner/>:s.page==='compare'?<Comparison/>:s.page==='library'?<Library/>:<About/>}
 <Footnote/>
 </div></main></div></AppCtx.Provider>
}
