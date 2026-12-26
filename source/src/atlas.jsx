import React,{useEffect,useMemo,useState,useRef} from 'react'
import {BookOpen,ChevronRight,ChevronDown,Dna,ShieldCheck,FlaskConical,CalendarRange,ScrollText,FolderSearch,Search,ArrowRight,Camera,Download,ExternalLink,Mouse,Compass,PanelLeft,Microscope,Check,SlidersHorizontal,Copy,HeartPulse,Clock,ArrowLeft} from 'lucide-react'
import {general,refs,pubmed,paperLinks,notes,papersLabel,paperUrl,stats,types,curated,rows,find,priceRows,stockLinks,vendors,evidenceOptions} from './catalog.js'
import {relatedExperiments} from './guide.js'
import {restricted,scopeMessage} from './scope.js'
import {coverageCSV,papersCSV,download} from './exports.js'
import {useApp,Link,Alternative,Empty,SearchBox,Notice,AddCompare,Badge,Subnav,Select,Facts,Sources,fmt,Pager,Helix} from './widgets.jsx'
import b6j from '../assets/photos/b6j.jpg'
import b6 from '../assets/photos/b6.jpg'
import nude from '../assets/photos/nude.jpg'
import avy from '../assets/photos/avy.jpg'
import scid from '../assets/photos/scid.jpg'
import fat from '../assets/photos/fat.jpg'
const files={b6j,b6,nude,avy,scid,fat}
const shortCode=x=>x.jax?'JAX #'+x.jax:x.vrc?'维通利华 '+x.vrc:''
export function HeroPhoto({x}){
 const pic=x.photo
 const picture=x.image
 return <div className={'mh-photo '+(pic?'real':'symbol')}>
 {pic?<><img src={files[x.photoId]} alt={pic.name} style={{objectPosition:x.id==='b6j'?'34% center':'center'}}/><div className="mh-attrib"><Camera size={13}/><Link icon={false} href={pic.url} title={pic.name+' · 点击查看原始照片'}>{pic.credit}</Link>{pic.licenseUrl?<Link icon={false} href={pic.licenseUrl}>{pic.license}</Link>:<span>{pic.license}</span>}</div></>:
 <><svg viewBox="0 0 300 160" aria-hidden="true" fill="none" className="mh-animal"><g stroke="currentColor" opacity=".4"><ellipse cx="148" cy="77" rx="100" ry="59"/><ellipse cx="148" cy="77" rx="116" ry="69" strokeDasharray="1 6"/><path d="M18 78h25m209 0h25M148 4v20m0 103v27"/></g>
 <path d="M186 107c24-4 42-3 58 6 21 12 18 27-2 27-27 0-50-11-76-12" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
 <path d="M72 103c10-5 15-24 34-29-11-31 21-33 23-14 35-34 91-15 88 28-1 23-22 30-50 28H96c-17 0-28-5-24-13Z" fill="var(--mh-accent)" opacity=".82"/>
 <path d="M115 81c-16-2-13-26 1-25 14 1 18 21 7 26" fill="var(--mh-tint)" stroke="currentColor" strokeWidth="3"/><circle cx="97" cy="94" r="3" fill="var(--mh-tint)"/><path d="m83 103-20-4m20 7-19 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
 {picture?<Link className="mh-photo-link" href={picture.source}><Camera size={14}/>查看{picture.credit}图片</Link>:<span className="mh-photo-link">品系示意 · 暂无实拍授权</span>}</>}
 </div>
}
function Directory(){
 const {s,set,x,select,go}=useApp()
 const [page,change]=useState(0)
 const [more,expand]=useState(false)
 const box=useRef(null)
 const danger=restricted(s.query)
 const list=useMemo(()=>danger?[]:find(s.query,{type:s.type,vendor:s.vendor,evidence:s.evidence,onlyProfiles:!s.full&&!s.query}),[s.query,s.full,s.type,s.vendor,s.evidence])
 const size=36
 const subset=list.filter(x=>x.curated)
 const showing=more||!!s.evidence
 useEffect(()=>{change(0)},[s.query,s.full,s.type,s.vendor,s.evidence])
 useEffect(()=>{if(box.current)box.current.scrollTop=0},[page,s.query,s.full,s.type,s.vendor,s.evidence])
 useEffect(()=>{if(!s.query&&!s.vendor&&!s.type&&!s.evidence&&s.full){const i=list.findIndex(v=>v.id===s.id);if(i>0)change(Math.floor(i/size))}},[s.full,s.dir])
 return <aside className={'mh-directory mh-card'+(s.dir?' opened':'')}><div className="mh-dir-head">
 <div className="mh-row"><h3><BookOpen size={17} aria-hidden="true"/>品系目录</h3><div className="mh-actions"><Badge>{fmt(list.length)} 条</Badge><button className="bare" aria-label="筛选资料与导出" aria-expanded={showing} title="按资料类型筛选和导出图鉴索引" onClick={()=>{expand(!showing);if(showing)set({evidence:''})}}><SlidersHorizontal/>筛选</button></div></div>
 <SearchBox value={s.query} label="搜索品系" onChange={query=>set({query})} placeholder="名称、别名、货号或 RRID" onEnter={()=>list[0]&&select(list[0].id)}/>
 {stats.entries>stats.profiles&&<div className="mh-segments">{[[false,'图鉴 '+stats.profiles],[true,'全目录 '+fmt(stats.entries)]].map(([v,label])=><button key={label} aria-pressed={s.full===v} onClick={()=>set({full:v,query:'',type:'',vendor:'',evidence:''})}>{label}</button>)}</div>}
 <div className="mh-filters"><Select small label="类别筛选" value={s.type} opts={[[ '', '全部类型'],...types.filter(t=>t!=='目录货号'||s.full||s.query)]} onChange={type=>set({type})}/>
 <Select small label="供应方筛选" value={s.vendor} opts={[[ '','全部来源'],...vendors.filter(v=>rows.some(r=>r.vendors.includes(v.id))).map(v=>[v.id,v.name])]} onChange={vendor=>set({vendor})}/></div>
 {showing&&<div className="mh-evidence-picker"><Select small label="资料筛选" value={s.evidence} opts={[[ '', '全部资料'],...evidenceOptions]} onChange={evidence=>set({evidence})}/>
 <button className="bare" disabled={!subset.length} onClick={()=>download('MouseHome-profiles.csv',coverageCSV(subset))}><Download/>导出匹配图鉴（{subset.length}）</button></div>}
 </div>
 {danger?<Notice warn>{scopeMessage}</Notice>:<div className="mh-dir-list" ref={box}>
 {s.query&&<div className="mh-result-label">搜索全部条目 · {fmt(list.length)} 项匹配</div>}
 {list.slice(page*size,(page+1)*size).map(y=><button className="mh-entry" key={y.id} aria-pressed={x.id===y.id} onClick={()=>select(y.id)}>
 <span><strong>{y.name}</strong><small>{y.type}{shortCode(y)&&' · '+shortCode(y)}</small></span><ChevronRight size={16}/></button>)}
 {!list.length&&<Empty action={<div className="mh-actions"><button onClick={()=>set({query:'',type:'',vendor:'',evidence:''})}>重置筛选</button><button onClick={()=>go('library',{lib:'db',libq:'IMSR'})}>查资源库</button></div>}>未找到匹配。可试试完整亚系或编号。</Empty>}</div>}
 <Pager page={page} size={size} n={list.length} change={change}/>
 </aside>
}
function FactsCard({Icon,title,children}){
 return <section className="mh-mini"><h4><span className="mh-fact-icon"><Icon aria-hidden="true"/></span>{title}</h4>{children}</section>
}
function Overview({x}){
 const {go,set}=useApp()
 if(!x.curated)return <div className="mh-stack"><Notice>这是扩展目录货号，暂未编写独立的遗传、免疫、寿命和用途说明。请点开供应机构原页核实。</Notice><Sources x={x} open/></div>
 return <div className="mh-stack"><div className="mh-two mh-overview">
 <FactsCard Icon={Dna} title="遗传背景"><p>{x.genetics}</p></FactsCard>
 <FactsCard Icon={ShieldCheck} title="免疫背景"><p>{x.immune}</p>{x.biology.h2&&<Link href={x.biology.h2.url}>H2 单倍型 {x.biology.h2.haplotype} · 查 MGI 表 1</Link>}</FactsCard>
 </div>
 <FactsCard Icon={FlaskConical} title="研究方向"><div className="mh-tags">{x.applications.map(a=><Badge key={a} tone="accent">{a}</Badge>)}</div>{relatedExperiments(x.id).length>0&&<button className="bare mh-study-link" onClick={()=>go('learn',{reading:'experiments',studyQuery:x.name,studySection:'',studyId:''})}><FlaskConical/>查看相关实验<ArrowRight/></button>}</FactsCard>
 <Notice warn><strong>选型提醒　</strong>{x.caution}</Notice>
 <div className="mh-bio-strip" role="group" aria-label="快速查阅">{x.biology.life&&<button onClick={()=>set({detail:'life'})}><HeartPulse/>寿命资料 <b>{x.biology.life.length} 项</b><ChevronRight/></button>}
 {x.biology.gestation&&<button onClick={()=>set({detail:'life'})}><Clock/>平均妊娠 <b>{(x.biology.gestation.hours.mean/24).toFixed(1)} 天</b><ChevronRight/></button>}
 <button onClick={()=>go('guide')}><Compass/>按研究目标选鼠<ArrowRight/></button></div>
 {x.biology.mgi&&<Link href={x.biology.mgi.url}>核对 MGI 品系登记 · {x.biology.mgi.id}</Link>}
 <Sources x={x}/>
 </div>
}
function Life({x}){
 const {life,gestation:g,yuan4:u}=x.biology
 const value=v=>v?<><b>{v.days} 天</b><small>{v.n?'n = '+v.n:v.ci?'95% CI '+v.ci:''}</small></>:<>未报告</>
 return <div className="mh-stack">
 {life?<><h3>分性别寿命记录</h3><div className="mh-life">{life.map(z=><div className="mh-life-row" key={z.pmid}><div><Link href={pubmed(z.pmid)}>{z.label} · PMID {z.pmid}</Link> <ArticleLinks pmid={z.pmid}/><small>{z.note}</small></div><div>雌 {value(z.F)}</div><div>雄 {value(z.M)}</div></div>)}</div>
 <p className="muted">研究条件和统计口径不同，数据不能直接合并。NA 表示原文未给出可用界限。单只动物的寿命无法由中位数预测。</p></>:<Notice>{general.life}</Notice>}
 {g&&<div><h3>研究中的生育数据</h3><p>{g.label} 平均妊娠 <b>{g.hours.mean} 小时</b>（n = {g.hours.n}），平均每窝 <b>{g.pups.mean} 只</b>（n = {g.pups.n}）。<Link href={pubmed(g.pmid)}>原始研究</Link> <ArticleLinks pmid={g.pmid}/></p><small>研究中测量的窝仔数不能替代本中心的可用仔数。</small></div>}
 {x.biology.litter&&<div className="mh-stack"><h3>窝仔数与实际来源</h3>{x.biology.litter.map(r=><p key={r.pmid}><Link href={pubmed(r.pmid)}>{r.label}</Link> <ArticleLinks pmid={r.pmid}/>　{r.note}</p>)}<small>仅供查阅。不同来源和饲养条件下的表现可能不同，未用作自动排期参数。</small></div>}
 {x.biology.archive&&<div className="mh-stack"><h3>历史繁殖记录</h3><p>{x.biology.archive.label} 在所引资料中有后代的交配占 {x.biology.archive.productive}%，按首窝出生日回推的首次有效交配平均约 {x.biology.archive.firstWeeks} 周龄，平均每窝 {x.biology.archive.litter} 只。<Link href={x.biology.archive.url}>Silver 表 4.1</Link></p><small>历史群体记录仅作参考，不能据此判断性成熟日龄、适配时间或你所在设施的成功率。</small></div>}
 {u&&<div className="mh-stack"><h3>雌鼠青春期观察</h3><p>{u.label} <b>{u.days} 天</b>（均值标准误 {u.sem} 天，n = {u.n}）。<Link href={u.url}>Yuan 等 · MPD 25402</Link></p><small>{u.note} 本组货号 JAX {u.stock}。不同设施、群体和年代分别列出。</small></div>}
 {x.biology.puberty&&<div className="mh-stack"><h3>发育指标</h3><p>{x.biology.puberty.label}约 <b>{x.biology.puberty.days} 天</b>。{x.biology.puberty.note} <Link href={x.biology.puberty.url}>实验小鼠生物学第 20 章</Link></p></div>}
 <Facts items={[['生育情况',x.fertility||general.fertility],['专项照护',x.care]]}/>
 <h3>物种层面参考</h3><Facts items={[['性成熟',general.maturity],['配种与断奶',general.mating],['环境',general.environment],['饲料和饮水',general.food]]}/>
 <div className="mh-actions">{refs.map(([t,url])=><Link href={url} key={t}>{t}</Link>)}</div>
 </div>
}
function Literature({x}){
 return <div className="mh-stack">
 <div className="mh-row"><h3>论文与关联资料</h3><div className="mh-actions"><Link href={x.searchUrl}>PubMed 检索</Link>{!!x.papers.length&&<button onClick={()=>download('MouseHome-'+x.id+'-papers.csv',papersCSV(x))}><Download/>导出题录</button>}</div></div>
 <Notice>{notes.evidence} 题名链接指向题录或资料页。PubMed 暂不可用时，可以尝试 PMC 全文或 DOI。出版商可能需要订阅。</Notice>
 {x.papers.map((p,i)=><article className="mh-paper" key={i}><div className="mh-actions"><Badge tone={['study','context','methods'].includes(p.where)?'accent':''}>{papersLabel[p.where]}</Badge><small>{[p.year,p.journal,p.pmid&&'PMID '+p.pmid].filter(Boolean).join(' · ')}</small></div><Link href={paperUrl(p)}>{p.title}</Link><small>{p.note}</small><ArticleLinks pmid={p.pmid}/></article>)}
 {!x.papers.length&&<Empty>未收录可核对的文章。可用上方链接检索 {x.term}。</Empty>}
 </div>
}
function ArticleLinks({pmid}){
 if(!pmid)return null
 const {pmcid,pmcUrl,doiUrl}=paperLinks(pmid)
 return pmcUrl||doiUrl?<span className="mh-article-links">{pmcUrl&&<Link href={pmcUrl} aria-label={'PMC 全文 '+pmcid}>PMC 全文</Link>}{doiUrl&&<Link href={doiUrl} aria-label={'出版商 DOI · PMID '+pmid}>DOI</Link>}</span>:null
}
export function Catalog(){
 const {s,set,x,go}=useApp()
 const [copied,copy]=useState('')
 const count=useMemo(()=>priceRows(x,{},s.book).length,[x,s.book])
 const items=[['intro','品系概览'],...(x.curated?[['life','生理与饲养']]:[]),['papers','论文',x.papers.length],['quotes',count?'报价':'报价与询价',count||null]]
 const title=x.jax?'RRID:IMSR_JAX:'+x.jax:x.name
 const links=stockLinks(x)
 return <div className="mh-atlas">
 <button className="mh-mobile-dir" aria-expanded={s.dir} onClick={()=>set({dir:!s.dir})}><PanelLeft/>{s.dir?'收起目录':'查找品系、货号或 RRID'}<ChevronDown/></button>
 <Directory/>
 <article className="mh-card mh-profile">
 <div className="mh-hero"><Helix/><div className="mh-hero-copy">
 <div className="mh-actions"><Badge tone="accent">{x.type}</Badge>{shortCode(x)&&<button className="mh-code" title={'复制 '+title} onClick={async()=>{try{await navigator.clipboard.writeText(title);copy(x.id);setTimeout(()=>copy(''),1500)}catch{copy('manual');setTimeout(()=>copy(''),4000)}}}>{copied===x.id?<><Check/>已复制</>:copied==='manual'?title:<>{shortCode(x)}<Copy/></>}</button>}</div>
 <h1 className={x.name.length>22?'long':''}>{x.name}</h1>
 <p>{x.aliases.length?'又称 '+x.aliases.slice(0,4).join('、'):'供应目录记录 · '+(links[0]?.sku||'原页查证')}</p>
 <div className="mh-actions"><AddCompare x={x}/><button className="primary" onClick={()=>go('plan')}><CalendarRange/>{x.curated?'繁育计划':'需求复核'}</button></div>
 </div><HeroPhoto x={x}/></div>
 <Subnav label="图鉴详情" items={items} value={s.detail} onChange={k=>k==='quotes'?go('prices'):set({detail:k})}/>
 <div className="mh-profile-inner">
 {s.detail==='life'&&x.curated?<Life x={x}/>:s.detail==='papers'?<Literature x={x}/>:<Overview x={x}/>}
 {(x.photo||x.image)&&<div className="mh-picture-note"><Camera size={14}/><span>{x.photo?x.photo.name+'，仅作外观参考。':'示意图无法鉴定品系。'} {x.image&&<Link href={x.image.source}>{x.image.credit} · {x.image.label} 原页</Link>} <Alternative record={x.image}/></span></div>}
 </div></article>
 </div>
}
