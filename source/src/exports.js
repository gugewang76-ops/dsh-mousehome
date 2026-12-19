import {markets,paperUrl,notes,checked,papersLabel,stockLinks,byVendor,vendorSummary} from './catalog.js'
import {shift} from './planner.js'
import {displayTime,periodOf} from './quote-markets.js'
function cell(input){
 const value=String(input??'').replace(/[\u0000-\u001f]+/g,' ')
 const safe=/^[\s\u200b-\u200f\ufeff]*[-+=@＝＋－＠]/u.test(value)?"'"+value:value
 return '"'+safe.replaceAll('"','""')+'"'
}
export const csv=rows=>'\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n'
export const quoteId=p=>JSON.stringify([p.v,p.sku,p.id,p.label,p.genotype,p.age,p.sex,p.grade,p.buyer,p.region,p.currency,p.year,p.amount,p.weight,p.kind,p.vendor,p.checked,p.expiry,p.evidence])
export const quantity=(n)=>{if(!Number.isSafeInteger(n)||n<=0||n>100000)throw Error('数量为 1 至 100000 的整数。');return n}
export const cost=(p,n)=>Math.round(p.amount*100)*quantity(n)/100
export function sums(lines){
 const totals=new Map()
 for(const {p,n} of lines){
  const id=[p.currency,p.region,p.year,p.kind].join('|')
  const x=totals.get(id)??{currency:p.currency,region:p.region,year:p.year,kind:p.kind,cents:0}
  x.cents+=Math.round(p.amount*100)*quantity(n)
  totals.set(id,x)
 }
 return [...totals.values()].map(x=>({...x,total:x.cents/100}))
}
export const budgetCSV=lines=>csv([
 ['供应方','地区','目录年','时效','口径','原页货号','供应品名','基因型','周龄或规格','性别','等级','体重条件','客户','币种','每只','数量','小计','核对日','参考入口','页码','补充说明','链接用途','报价依据','来源页编号','核实提示','备用入口','备用用途','官网报价更新','价目适用期','实时核验时间（北京时间）'],
 ...lines.map(({p,n})=>[p.vendor,markets[p.region],p.year,p.state,p.kind==='campus'?'院校参考':p.kind==='local'?'个人报价':p.kind==='live'?'官网核价':'厂商标价（快照）','编号 '+p.sku,p.label,p.genotype,p.age,p.sex,p.grade,p.weight,p.buyer,p.currency,p.amount,n,cost(p,n),p.checked,p.url,p.page,p.note,p.urlLabel,p.sourceTitle,p.sourceRef,p.sourceNote,p.fallbackUrl,p.fallbackLabel,p.kind==='live'?p.updatedAt||'官网未标注':'',p.kind==='live'?periodOf(p):'',p.kind==='live'?displayTime(p.checkedAt):'']),
 [],['分组小计','地区','目录年','口径','币种','金额'],
 ...sums(lines).map(t=>['小计',markets[t.region],t.year??'未标',t.kind==='campus'?'院校参考':t.kind==='local'?'个人报价':t.kind==='live'?'官网核价':'厂商标价（快照）',t.currency,t.total]),[],[notes.price]
])
export function suppliersCSV(items){
 return csv([['单位或站点','全称','来源地区','编号','资料类别','相关图鉴条目','可检索条目','厂商标价规格','院校参考规格','已收录价格年份','资料入口','核实提示','核对日','链接用途','备用入口','备用用途'],
 ...items.map(item=>{
   const c=vendorSummary[item.id]
   return [item.name,item.full,markets[item.region],item.id,item.organization==='university'?'院校平台':'供方或区域线索',c.profiles,c.entries,c.list,c.campus,c.years.join(' / '),item.url,item.note,checked,item.urlLabel,item.fallbackUrl,item.fallbackLabel]
 })])
}
export function coverageCSV(items){
 return csv([['图鉴ID','全名','类型','JAX 货号','供应线索','H2 单倍型','寿命记录数','雌鼠发育记录','妊娠研究','示例照片来源','供方图片页','论文线索数','原始研究或方法明示数','PubMed 检索','核对日'],
 ...items.filter(x=>x.curated).map(x=>[x.id,x.name,x.type,x.jax?'JAX:'+x.jax:'',x.vendors.map(v=>byVendor[v].name).join(' / '),x.biology.h2?.haplotype,
   x.biology.life?.length||0,x.biology.yuan4?.url||x.biology.puberty?.url,x.biology.gestation?'PMID '+x.biology.gestation.pmid:'',x.photo?.url,x.image?.source,x.papers.length,
   x.papers.filter(p=>p.where==='methods'||p.where==='study').length,x.searchUrl,checked])])
}
export function comparisonsCSV(rows){
 return csv([['参考名称','类型','JAX 货号','遗传背景','免疫背景','方向','注意','生育','资料链接','核对日','H2 单倍型','H2 资料','雌鼠阴道开口平均日龄','均值标准误（天）','雌鼠样本量','发育指标出处','寿命记录（天，按原文口径）','链接用途','核实提示'],
 ...rows.map(x=>[x.name,x.type,x.jax?'JAX:'+x.jax:'',x.genetics,x.immune,x.applications.join(' / '),x.caution,x.fertility||'按群体核实',stockLinks(x)[0]?.url,checked,x.biology.h2?.haplotype,x.biology.h2?.url,x.biology.yuan4?.days,x.biology.yuan4?.sem,x.biology.yuan4?.n,x.biology.yuan4?.url,x.biology.life?.map(r=>'PMID '+r.pmid+' '+r.note+' 雌 '+(r.F?.days??'未报告')+' 雄 '+(r.M?.days??'未报告')).join(' / '),stockLinks(x)[0]?.urlLabel,stockLinks(x)[0]?.sourceNote])])
}
export function papersCSV(x){
 return csv([['图鉴名称','证据类型','题名','期刊','年份','PMID','链接','说明','PMCID','PMC 全文','DOI','出版商入口'],...x.papers.map(p=>[x.name,papersLabel[p.where],p.title,p.journal,p.year,p.pmid,paperUrl(p),p.note,p.pmcid,p.pmcUrl,p.doi,p.doiUrl])])
}
export function inquiry(p,n){
 return ['# 实验小鼠询价草稿','',(byVendor[p.v]?.full||p.vendor)+' 您好，','', '请协助确认以下科研用实验小鼠的供货情况与含税到货报价。','',
 '• 品名与编号　'+p.label+' / '+p.sku,'• 规格　'+[p.genotype,p.sex,p.age,p.grade,p.weight,p.buyer].filter(Boolean).join(' · '),
 '• 数量　'+quantity(n)+' 只','• 交付地区　'+markets[p.region]+'（请补充具体地点）','• 到货日期　待填','',
 '烦请列出单价、最小订量、报价有效期、包装、运输、检疫、税费与预计交付时间。请提供确切亚系、性别与日龄范围、近期健康报告、遗传质控及使用和繁育许可条款。','',
 p.kind==='local'?'报价日期 '+p.checked:p.kind==='live'?'官网资料 '+p.sourceTitle+' · '+displayTime(p.checkedAt)+' 北京时间核验，实际单价待确认。\n'+p.url:p.sourceTitle?'历史资料 '+p.sourceTitle+'（请重新核价）\n'+p.urlLabel+' '+p.url:'参考页 '+p.url,'','谢谢！'].join('\n')
}
export function planCSV(p){
 return csv([['品系','状态','总需求','性别要求','可用存量','缺口','入组周龄','首次入组','估计组次','达标概率下限','按均值估计组次'],
 [p.strain,p.status,p.count,p.sex,p.used,p.gap,p.weeks,p.date,p.groups,p.bound,p.expected],
 [],['模型输入','成功窝仔数','产窝成功率%','可用率%','资格比例%','把握度%','单批上限','审批组次上限（0 为未填）','准备等待天数','间隔天数'],
 ...(p.assumptions?[[p.assumptions.mode,...['litter','success','survival','eligible','confidence','capacity','quota','lead','interval'].map(k=>p.assumptions[k])]]:[]),
 ...p.needs.map(g=>['仍需'+g.sex,g.n]),[],['批号','预计组次','准备','预计出生起','预计出生止','断奶复核起','断奶复核止','入组核对'],
 ...p.schedule.map(e=>[e.batch,e.groups,e.start,e.birthFrom,e.birthTo,e.weanFrom,e.weanTo,e.entry]),
 [],...[p.notice,p.action,p.formula,p.timeline,...p.warnings,...p.review??[],...p.sources].filter(Boolean).map(n=>[n])])
}
// RFC 5545, all-day inclusive ranges, folded on UTF-8 character boundaries.
const fold=s=>{
 let count=0,out=''
 const enc=new TextEncoder()
 for(const c of s){
  const bytes=enc.encode(c).length
  if(count+bytes>74){out+='\r\n ';count=1}
  count+=bytes;out+=c
 }
 return out
}
const escapeICS=s=>s.replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;')
export function calendar(p,stamp=new Date()){
 if(!p.schedule.length)throw Error('没有可导出的日程。')
 const list=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MouseHome//Cohort Review//ZH','CALSCALE:GREGORIAN']
 const d=s=>s.replaceAll('-','')
 for(const e of p.schedule){
  for(const [key,label,from,to] of [['plan','准备复核',e.start],['birth','预计出生窗口',e.birthFrom,e.birthTo],['wean','断奶评估',e.weanFrom,e.weanTo],['entry','入组核对',e.entry]]){
    list.push('BEGIN:VEVENT','UID:'+p.id+'-'+p.date+'-'+e.batch+'-'+key+'@mousehome.local',
    'DTSTAMP:'+stamp.toISOString().replace(/[-:]|\.\d{3}/g,''),
    'DTSTART;VALUE=DATE:'+d(from),'DTEND;VALUE=DATE:'+d(shift(to||from,1)),
    'SUMMARY:'+escapeICS('草案 · '+p.strain+' · '+e.batch+' 批 · '+label),
    'DESCRIPTION:'+escapeICS(p.notice+' '+p.timeline),'STATUS:TENTATIVE','END:VEVENT')
  }
 }
 return [...list,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'
}
export function download(file,text,mime='text/csv'){
 const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url;a.download=file
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1200)
}
