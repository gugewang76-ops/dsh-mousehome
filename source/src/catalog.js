import identities from '../data/identities.json' with {type:'json'}
import sources from '../data/vendors.json' with {type:'json'}
import listings from '../data/offers.json' with {type:'json'}
import direct from '../data/quotes.json' with {type:'json'}
import images from '../data/photo-links.json' with {type:'json'}
import bio from '../data/biology.json' with {type:'json'}
import identifiers from '../data/paper-ids.json' with {type:'json'}
import evidence from '../data/evidence.json' with {type:'json'}
import resources from '../data/resources.json' with {type:'json'}
import {profiles, general,refs} from '../data/profiles.js'
import supplement from './supplement.js'
import {guard, key, restricted} from './scope.js'

export { general, resources, refs }
export const checked='2026-12-18'
export const isTrial=!!supplement.lists.length
export const markets={CN:'中国大陆','US-CA':'美国及加拿大',INTL:'JAX 国际',JP:'日本',NORD:'北欧',EU:'欧洲'}
export const byVendor=Object.fromEntries(sources.map(v=>[v.id,v]))
export const vendors=sources
export const notes={
  price:'公开目录不含批量价目。官网价格按地区、年份和规格匹配。自录报价请以个人凭据为准。请向供方复核库存、许可、运费、税费、包装及检疫。编号相似或归在同一参考条目不代表可以互换。',
  availability:'目录收录不表示在库可订。请确认活体、冷冻或恢复供应、交付范围和用途限制。',
  evidence:'题名或摘要匹配只能提供检索线索。请在原文 Methods 中核实货号、亚系、背景、性别、周龄与处理。',
  planning:'仅为资源和日历估算。样本量需由统计设计确定，繁育须经伦理审批、动物中心与兽医核准。'
}
export const papersLabel={methods:'文中明示',study:'原始数据',context:'背景论文',vendor:'厂商列举',title:'题名命中',abstract:'摘要命中',related:'相关背景'}
export const pubmed=pmid=>'https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/'
export const paperUrl=p=>p.pmid?pubmed(p.pmid):p.url
export function paperLinks(pmid){
 const rec=identifiers[pmid]
 if(!rec)return {}
 const {pmcid,doi}=rec
 return {...rec,pmcUrl:pmcid?'https://pmc.ncbi.nlm.nih.gov/articles/'+pmcid+'/':undefined,
  doiUrl:doi?'https://doi.org/'+doi.split('/').map(encodeURIComponent).join('/'):undefined}
}
export const listingUrl=sku=>'https://www.jax.org/strain/'+sku
export const photos={
 scid:{name:'SCID 家族示例，未指定亚系',credit:'NCI / NIH',license:'公有领域',url:'https://commons.wikimedia.org/wiki/File:Scid_mouse.jpg'},
 fat:{name:'肥胖体型对照示例，不代表特定基因型',credit:'ORNL / U.S. DOE',license:'公有领域',url:'https://commons.wikimedia.org/wiki/File:Fatmouse.jpg'},
 b6:{name:'C57BL/6 家族示例',credit:'Wualex',license:'公有领域',url:'https://commons.wikimedia.org/wiki/File:Black_6_mouse_eating.jpg'},
 b6j:{name:'C57BL/6J 示例',credit:'Shipelin',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',url:'https://commons.wikimedia.org/wiki/File:%D0%A157Black-6j_such_a_small_and_light_mouse.jpg'},
 nude:{name:'BALB/c 裸鼠示例',credit:'Sulev Kuuse',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',url:'https://commons.wikimedia.org/wiki/File:Balb-C_nude_hiired_e._Balb-C_immuunpuudulikud_hiired.jpg'},
 avy:{name:'Agouti 表型示例',credit:'Randy Jirtle / Dana Dolinoy',license:'CC BY 3.0',licenseUrl:'https://creativecommons.org/licenses/by/3.0/',url:'https://commons.wikimedia.org/wiki/File:Agouti_Mice.jpg'}
}
const grouped=(rows,field)=>{const map=new Map();for(const x of rows){let s=map.get(x[field]);if(!s)map.set(x[field],s=[]);s.push(x)}return map}
const listingsById=grouped(listings,'id')
const directById=grouped(direct,'id')
const standardMap=new Map(identities.filter(i=>i.jax).map(i=>[i.jax,i.id]))
const stocks=new Map()
let jaxCount=0
for(const list of supplement.lists){
  for(const [sku,x] of Object.entries(list.stocks)){
    if(restricted(x.name)||x.tiers.some(t=>restricted(t.g)))continue
    if(!stocks.has(sku)) stocks.set(sku,{name:x.name,lists:[]})
    stocks.get(sku).lists.push({year:list.year,region:list.region,stock:x})
    for(const t of x.tiers)for(const r of t.v)for(let j=2;j<r.length;j++)if(r[j]>0)jaxCount++
  }
}
export function navigation(p){
 const {url,urlLabel,sourceTitle,sourceNote,sourceRef,fallbackUrl,fallbackLabel}=p
 return {url,urlLabel,sourceTitle,sourceNote,sourceRef,fallbackUrl,fallbackLabel}
}
export function stockLinks(row){
 const result=[...row.offers]
 const seen=new Set(result.map(r=>r.v+'|'+r.sku+'|'+r.label))
 for(const p of directById.get(row.id)??[]){
   const k=p.v+'|'+p.sku+'|'+p.label
   if(!seen.has(k))result.push({v:p.v,sku:p.sku,label:p.label,...navigation(p),kind:p.kind,note:p.note})
   seen.add(k)
 }
 return result
}
function make(row,info){
 const x=stocks.get(row.jax)
 const aliases=[...row.aliases]
 if(x&&key(x.name)!==key(row.name))aliases.push(x.name)
 const photoId=Object.hasOwn(photos,row.id)?row.id:row.family==='b6'&&row.id!=='alb'?'b6':row.family==='scid'?'scid':['ob','db','db6','dio','kkay','nzo'].includes(row.id)?'fat':null
 const offers=listingsById.get(row.id)??(row.jax?[{id:row.id,v:'jax',sku:row.jax,label:row.name,url:listingUrl(row.jax),note:notes.availability}]:[])
 const papers=(evidence[row.id]??[]).map(p=>p.pmid?{...p,...paperLinks(p.pmid)}:p), biology=bio[row.id]??{}
 const item={...row,...info,aliases,curated:!!info,offers,papers,biology,photoId,photo:photos[photoId],image:images[row.id]?.credit==='Janvier Labs'?{...images[row.id],fallbackUrl:byVendor.jan.fallbackUrl,fallbackLabel:byVendor.jan.fallbackLabel}:images[row.id],
   searchUrl:'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent('"'+row.term+'"[Title/Abstract] AND mice'),
   imsr:'https://www.findmice.org/summary?query='+encodeURIComponent(row.term),
   type:info?.type||'目录货号',applications:info?.applications??[],caution:info?.caution??'仅收录厂家目录名称与规格。遗传、用途及繁育信息需核对原始品系页。'}
 const refs=stockLinks(item)
 item.vendors=[...new Set(refs.map(o=>o.v))]
 item.codes=[row.jax,row.vrc,...refs.map(o=>o.sku)].filter(Boolean)
 item.terms=[row.name,row.id,...aliases,...item.codes].map(key).filter(Boolean)
 item.search=[...item.terms,...refs.map(o=>key(o.label)),...item.applications.map(key),key(item.type),key(item.genetics)].join(' ')
 return item
}
export const curated=identities.map(r=>make(r,profiles[r.id]))
export const rows=[...curated,...[...stocks].filter(([sku])=>!standardMap.has(sku)).sort(([a],[b])=>a.localeCompare(b)).map(([sku,x])=>make({id:'j'+sku,name:x.name,jax:sku,aliases:[],vrc:'',term:x.name,family:'jax'}))]
export const index=new Map(rows.map(x=>[x.id,x]))
export const stats={
 entries:rows.length,profiles:curated.length,jaxStocks:stocks.size,
 list:direct.filter(x=>x.kind==='list').length+jaxCount,regional:direct.filter(x=>x.kind==='campus').length,
 vendors:vendors.length,priced:new Set([...direct.filter(x=>x.kind==='list').map(q=>q.v),...(jaxCount?['jax']:[])]).size,
 universities:vendors.filter(v=>v.organization==='university').length,h2:curated.filter(x=>x.biology.h2).length,reproduction:curated.filter(x=>x.biology.archive).length,resources:resources.length,life:curated.filter(x=>x.biology.life).length,gestation:curated.filter(x=>x.biology.gestation).length,litter:curated.filter(x=>x.biology.gestation||x.biology.litter).length,puberty:curated.filter(x=>x.biology.puberty||x.biology.yuan4).length,yuan4:curated.filter(x=>x.biology.yuan4).length,
 publications:new Set(curated.flatMap(x=>x.papers.map(p=>paperUrl(p)))).size,
 linked:curated.filter(x=>x.papers.length).length,photos:Object.keys(photos).length,photoLinks:curated.filter(x=>x.image).length
}
export const types=[...new Set(rows.map(x=>x.type))]
// Coverage is counted by reference entry and by priced specification separately.
// No browsing and no individual quote fields enter the aggregated vendor summary.
const catalogCounts=Object.fromEntries(vendors.map(v=>[v.id,{profiles:0,entries:0,list:0,campus:0,years:new Set()}]))
for(const record of rows)for(const vendor of record.vendors){
 const c=catalogCounts[vendor]
 c.entries++
 c.profiles+=Number(record.curated)
}
for(const rec of direct){
 const c=catalogCounts[rec.v]
 c[rec.kind]++
 c.years.add(String(rec.year??'有效期未标'))
}
catalogCounts.jax.list+=jaxCount
for(const s of supplement.lists)catalogCounts.jax.years.add(String(s.year))
export const vendorSummary=Object.fromEntries(vendors.map(v=>{
 const c=catalogCounts[v.id]
 return [v.id,{...c,years:[...c.years].sort()}]
}))
const withPrice=new Set(direct.filter(r=>r.kind==='list').map(r=>r.id))
const withCampus=new Set(direct.filter(r=>r.kind==='campus').map(r=>r.id))
export const evidenceOptions=[
 ['life','有分性别寿命'],['maturity','有雌鼠发育指标'],['gestation','有妊娠时长'],['litter','有窝仔数研究'],['h2','有 H2 单倍型'],
 ['illustration','有示例照片或图片页'],['photoPage','有供方图片页'],['study','有原始数据或方法明示'],
 ...(stats.list?[['list','有厂商标价']]:[]),...(stats.regional?[['campus','有院校参考价']]:[])
]
export function hasEvidence(x,field,vendor=''){
 if(!field)return true
 const b=x.biology
 if(field==='life')return !!b.life
 if(field==='maturity')return !!(b.yuan4||b.puberty)
 if(field==='gestation')return !!b.gestation
 if(field==='litter')return !!(b.gestation||b.litter)
 if(field==='h2')return !!b.h2
 if(field==='illustration')return !!(x.photo||x.image)
 if(field==='photoPage')return !!x.image
 if(field==='study')return x.papers.some(p=>p.where==='study'||p.where==='methods')
 if(field==='list'||field==='campus'){
  if(field==='list'&&(!vendor||vendor==='jax')&&stocks.has(x.jax))return true
  if(!vendor)return (field==='list'?withPrice:withCampus).has(x.id)
  return (directById.get(x.id)??[]).some(r=>r.kind===field&&r.v===vendor)
 }
 return false
}
export function queryText(value){
 const raw=String(value??'').normalize('NFKC').trim()
 const name=raw.replace(/^(?:你好[，, ]*)?(?:能否|可以|麻烦|请问|想问|想了解|我想了解|哪些研究适合|介绍一下|帮我查一下|请介绍|查找|查询|介绍|请|查一查)\s*/,'')
   .replace(/(?:这种)?(?:实验)?(?:小鼠|品系|鼠)?(?:能做|能用于|适合做|适合用于|适用于|适合|可以用于|可以做|可用于|主要用于|做)(?:哪[些种类]|什么)(?:研究|实验|试验|课题|模型|用途|项目)?(?:[呢吗啊 ]+)?[?？。!！]*$/,'')
   .replace(/(?:实验)?(?:小鼠|品系|鼠)?的?(?:主要)?(?:免疫背景|遗传背景|生命周期|寿命|资料|研究方向|实验用途|用途|应用|性成熟时间|论文|报价|价格)(?:是|有)?(?:什么|哪些|多少|多久|多长)?[呢吗啊?？。!！ ]*$/,'')
   .replace(/^(?:what (?:can|is)|which (?:experiments|studies) (?:are|is))\s+/i,'').replace(/\s+(?:be used for|used for|suitable for|suited for)\??$/i,'')
   .trim()
 return name||raw
}
export function find(query='',{type='',vendor='',onlyProfiles=false,evidence=''}={}){
 guard(query)
 const raw=queryText(query).toLowerCase()
 const a=key(raw)
 const q=a.replace(/^(?:rrid)?(?:imsr)?(?:jax)(?=\d{4,6}$)/,'')
 const jaxOnly=/^(?:rrid)?(?:imsr)?jax\d{4,6}$/.test(a)||/^#\d{6}$/.test(raw)
 const tokens=raw.split(/\s+/).map(key).filter(Boolean)
 const result=[]
 for(const x of onlyProfiles?curated:rows){
  if(type&&type!==x.type||vendor&&!x.vendors.includes(vendor))continue
  if(evidence&&!hasEvidence(x,evidence,vendor))continue
  if(jaxOnly&&x.jax!==q.padStart(6,'0')) continue
  let rank=0
  if(!q&&raw)continue
  if(!q)rank=10
  else if(x.jax===q||jaxOnly)rank=100
  else if(key(x.name)===q)rank=97
  else if(x.id===raw||x.vrc===q)rank=95
  else if(x.terms.includes(q))rank=90
  else if(x.terms.some(z=>z.startsWith(q)))rank=80
  else if(x.search.includes(q)||(tokens.length&&tokens.every(t=>x.search.includes(t))))rank=50
  if(rank)result.push({x,rank:rank+Number(x.curated)})
 }
 return result.sort((a,b)=>b.rank-a.rank).map(r=>r.x)
}
export function resolve(value){
 guard(value)
 const id=queryText(value).toLowerCase()
 if(index.has(id))return index.get(id)
 if(!id)throw Error('请输入完整品系名或货号。')
 const all=find(id)
 if(!all.length)throw Error('无精确记录。请用完整品系名、亚系或 JAX 货号查询。')
 const x=all[0],exact=all.filter(y=>y.terms.includes(key(id)))
 if(all.length===1||key(x.name)===key(id)||x.jax===id||exact.length===1)return x
 throw Error('有多个可能条目，请补充准确名称或货号。候选为 '+all.slice(0,6).map(y=>y.name+' ['+y.id+']').join('、'))
}
export const yearState=(y,now=new Date().getFullYear())=>!y?'有效期未标':y<now?'历史价':y>now?'未来价':'当年目录'
export const currency=(n,code)=>code+' '+n.toLocaleString('zh-CN',{minimumFractionDigits:code==='JPY'?0:2,maximumFractionDigits:2})
export function ageMatch(age,weeks){
 if(!weeks)return true
 if(age==='>8周')return weeks>8
 if(age==='11天-8周')return weeks*7>=11&&weeks<=8
 const m=age.replace(/\s/g,'').match(/^(\d+)(?:[-–~至](\d+))?(周|天)(以内)?$/u)
 if(!m)return false
 const k=m[3]==='天'?weeks*7:weeks
 return (m[4]||k>=+m[1])&&k<=+(m[2]||m[1])
}
export function priceRows(row,filters={},local=[]){
 const {vendor,year,region,weeks,sex,buyer,includeCampus=false,grade}=filters
 const wantWeek=Number(weeks)
 if(weeks&&(!Number.isInteger(wantWeek)||wantWeek<1||wantWeek>156))throw Error('周龄请输入 1 至 156 的整数，或留空查看原始规格。')
 const out=[]
 function add(p){
  const v=byVendor[p.v]??(p.kind==='local'?p:null)
  if(!v||!(p.amount>0))return
  if((!includeCampus&&p.kind==='campus')||(vendor&&p.v!==vendor)||(year&&String(p.year??'undated')!==String(year))||(grade&&p.grade!==grade))return
  if(sex&&![sex,'雌雄同价'].includes(p.sex)||region&&region!==(p.region||v.region)||buyer&&p.buyer&&buyer!==p.buyer||!ageMatch(p.age,wantWeek))return
  out.push({vendor:v.name,currency:v.currency,region:v.region,...p,checked:p.checked||checked,state:p.kind==='local'?p.state:yearState(p.year)})
 }
 for(const p of local)if(p.kind==='local'&&p.id===row.id)add(p)
 for(const p of directById.get(row.id)??[])add(p)
 if(!vendor||vendor==='jax'){
  for(const l of stocks.get(row.jax)?.lists??[]){
   if(year&&String(l.year)!==String(year)||region&&l.region!==region)continue
   const {stock}=l
   for(const t of stock.tiers)for(const [week,page,...numbers] of t.v){
    if(wantWeek&&wantWeek!==week)continue
    for(let i=0;i<t.n;i++){
      if(!(numbers[i]>0))continue
      add({id:row.id,v:'jax',sku:row.jax,label:stock.name,genotype:t.g,age:week+'周',sex:i%2?'雄':'雌',grade:'见供方报告',
       buyer:t.n===4?(i<2?'商业':'非营利'):'',amount:numbers[i]/100,year:l.year,region:l.region,kind:'list',page,status:stock.status,
       url:byVendor.jax.url,note:'JAX 年度价格 PDF，第 '+page+' 页。状态为采集时的目录描述。'})
    }
   }
  }
 }
 return out.sort((a,b)=>Number(b.kind==='local')-Number(a.kind==='local')||Number(a.kind==='campus')-Number(b.kind==='campus')||Number(a.year!==new Date().getFullYear())-Number(b.year!==new Date().getFullYear())||
  (+a.year||9999)-(+b.year||9999)||a.vendor.localeCompare(b.vendor,'zh')||parseInt(a.age)-parseInt(b.age))
}
export function summaryOf(x){
 return {id:x.id,name:x.name,type:x.type,stock:x.jax?'JAX:'+x.jax:undefined,vrc:x.vrc||undefined,applications:x.applications,genetics:x.genetics,immune:x.immune,caution:x.caution,source:stockLinks(x)[0]?.url,sourcePurpose:stockLinks(x)[0]?.sourceNote}
}
export function sampleOf(x){
 return {...summaryOf(x),aliases:x.aliases,care:x.care||undefined,fertility:x.curated?(x.fertility||general.fertility):undefined,
  biology:x.biology,illustration:x.photo,sourcePhoto:x.image?{label:x.image.label,credit:x.image.credit,url:x.image.source,fallbackUrl:x.image.fallbackUrl,fallbackLabel:x.image.fallbackLabel}:undefined,
  suppliers:stockLinks(x).map(r=>({...r,vendor:byVendor[r.v].name})).slice(0,14),pubmed:x.searchUrl,imsr:x.imsr,
  publications:x.papers.slice(0,6).map(p=>({...p,url:paperUrl(p),level:papersLabel[p.where]}))}
}
