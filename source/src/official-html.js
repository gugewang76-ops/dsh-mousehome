// Strict, inert extraction. Never evaluate scripts or take URLs from supplier HTML.
import {parse} from 'parse5'
import {publicProduct} from './official-products.js'
import {ageMatch} from './catalog.js'
const omit=new Set(['script','style','noscript','template','svg','iframe','object','canvas'])
function* walk(base){
 const stack=[base]
 let visited=0
 while(stack.length){
  if(++visited>100000)throw Error('document size')
  const x=stack.pop()
  if(omit.has(x.tagName)||x.attrs?.some(a=>a.name==='hidden'||a.name==='style'&&/display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.value)))continue
  yield x
  if(x.childNodes)for(let k=x.childNodes.length-1;k>=0;k--)stack.push(x.childNodes[k])
 }
}
const attr=(node,name)=>node?.attrs?.find(a=>a.name===name)?.value
const nodes=(x,tag)=>Array.from(walk(x)).filter(n=>n.tagName===tag)
const plain=x=>Array.from(walk(x)).filter(n=>n.nodeName==='#text').map(n=>n.value).join(' ').replace(/\s+/g,' ').trim()
const compact=t=>t.normalize('NFKC').replace(/[\s\u200b-\u200f\ufeff]/gu,'')
const field=x=>compact(plain(x))
const money=s=>/^[1-9]\d{0,6}(?:\.\d{1,2})?$/.test(s)?Number(s):null
const dateText=(y,m,d)=>[String(y),String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-')
function goodDay(d){
 const stamp=Date.parse(d+'T00:00:00Z')
 return Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===d
}
function disclosure(s){
 const dm=[...s.matchAll(/(?:报价更新时间|价目更新日期|价格更新日期|价格更新时间|最近调价时间|価格改定日)[:：]?((?:20)\d{2})[年.\/-](\d{1,2})[月.\/-](\d{1,2})日?/gu)].map(m=>dateText(...m.slice(1)))
 return new Set(dm).size===1&&goodDay(dm[0])?dm[0]:null
}
function tableMatrix(t){
 const rows=nodes(t,'tr')
 if(rows.length>450)throw Error('new format')
 const cells=[]
 for(let i=0;i<rows.length;i++){
  let col=0
  cells[i]??=[]
  for(const c of rows[i].childNodes.filter(n=>n.tagName==='td'||n.tagName==='th')){
   const text=field(c), h=Number(attr(c,'rowspan')??1), w=Number(attr(c,'colspan')??1)
   if(!Number.isInteger(h)||!Number.isInteger(w)||h<1||h>40||w<1||w>20||text.length>180)throw Error('unrecognized cells')
   while(cells[i][col]!==undefined)col++
   if(col+w>30)throw Error('wide table')
   for(let j=i;j<i+h;j++)for(let z=col;z<col+w;z++){
    cells[j]??=[]
    if(cells[j][z]!==undefined)throw Error('ambiguous span')
    cells[j][z]=text
   }
   col+=w
  }
 }
 return cells
}
function priceTable(dom,head){
 const found=[]
 for(const t of nodes(dom,'table')){
  if(nodes(t,'table').length>1)continue
  const first=nodes(t,'tr')[0]
  if(!first||!field(first).includes(head[0]))continue
  const mat=tableMatrix(t)
  if(head.every((h,i)=>mat[0]?.[i]===h))found.push(mat)
 }
 if(found.length!==1)throw Error('price table not unique')
 return found[0]
}
function standardAge(raw){
 const age=raw.replace(/[-至~–—－]/g,'-').replace(/日$/u,'天')
 return /^(?:\d{1,3}(?:-\d{1,3})?(?:天|周)(?:以内)?|7-8月龄鼠|订单生产)$/.test(age)?age:''
}
function unitSex(text){
 return ['雄/雌','雌/雄','♀/♂','♂/♀','雌雄同价'].includes(text)?'雌雄同价':({雄:'雄',雌:'雌','♂':'雄','♀':'雌','单性别':'单性别'})[text]
}
function chinese(dom,src,s,day){
 const vr=src.parser==='vr'
 const head=['品系代码','品系名称','日/周龄','性别',...(vr?['VAF/SPF级','Elite/SPF级']:['价格'])]
 const grid=priceTable(dom,head)
 if(grid[0].length!==head.length||!(vr?/维通利华/.test(s):/辽宁长生生物技术股份有限公司/.test(s)))throw Error('wrong publisher')
 let period={}
 if(vr){
  const ds=[...s.matchAll(/以上规格与价格自(20\d{2})年(\d{1,2})月(\d{1,2})日至(20\d{2})年(\d{1,2})月(\d{1,2})日有效/g)]
  if(!ds.length||new Set(ds.map(d=>d.slice(1,7).join('/'))).size!==1)throw Error('unknown period')
  const validFrom=dateText(...ds[0].slice(1,4)),validTo=dateText(...ds[0].slice(4,7))
  if(!goodDay(validFrom)||!goodDay(validTo)||validFrom>validTo)throw Error('period')
  period={validFrom,validTo,year:Number(validFrom.slice(0,4))}
  if(day<validFrom||day>validTo)return {...period,rows:[],issue:'outOfDate'}
 }
 const rows=[]
 for(const c of grid.slice(1)){
  const [sku,n,rawAge,sexText,...prices]=c
  const model=src.codes.find(r=>r.sku===sku)
  if(!model||compact(model.name).toLowerCase()!==n?.toLowerCase())continue
  const age=standardAge(rawAge),sex=unitSex(sexText)
  if(!age||!sex||c.length!==head.length)continue
  prices.forEach((v,i)=>{
   const amount=money(v)
   if(amount!=null)rows.push({sku,label:model.label,age,sex,grade:vr?(i?'Elite/SPF':'VAF/SPF'):'原页未分档',amount})
  })
 }
 return {...period,rows}
}
function cavens(dom,src,s,day){
 if(!s.includes('常州卡文斯实验动物有限公司')||!s.includes('销售指导价'))throw Error('wrong publisher')
 const year=Number(s.match(/(20\d{2})年卡文斯实验动物报价表/)?.[1])
 if(!year)throw Error('no year')
 if(year!==Number(day.slice(0,4)))return {rows:[],year,issue:'outOfDate'}
 const header=['序号','品系编码','品系简称','所属品种','性别','体重/周龄']
 const grid=priceTable(dom,header)
 if(grid[0].length!==7||!/^价格\(?元\/只\)?$/.test(grid[0][6]))throw Error('price units')
 const rows=[]
 for(const [,sku,label,species,mark,ageLabel,v] of grid.slice(1)){
  if(species!=='小鼠'||sku!==src.sku||label!==src.name)continue
  const amount=money(v),sex=unitSex(mark),age=standardAge(ageLabel||'')
  if(age&&sex&&amount!=null)rows.push({sku,label,age,sex,amount,grade:'原页未分档',note:'销售指导价，不含包装及运输。'})
 }
 return {year,rows}
}
function japanese(dom,src){
 const defs=new Map()
 for(const x of nodes(dom,'dt')){
  const fields=x.parentNode.childNodes.filter(n=>n.tagName)
  const v=fields[fields.indexOf(x)+1]
  if(v?.tagName==='dd')defs.set(field(x).replace(/:$/u,''),field(v))
 }
 const heading=field(nodes(dom,'h2')[0]||{}),name=defs.get('系統名'),grade=defs.get('微生物グレード')
 if(defs.get('商品コード')!==src.sku||!name||!compact(src.label).includes(name)||grade!==compact(src.grade)
    ||heading.includes('メス')===heading.includes('オス')||(heading.includes('メス')?'雌':'雄')!==src.sex)throw Error('unrecognized code')
 const sel=nodes(dom,'select').find(x=>attr(x,'id')==='variation_select')
 if(!sel||!defs.get('標準価格')?.includes('円'))throw Error('not a price')
 const rows=[]
 for(const o of nodes(sel,'option')){
  const vals=(attr(o,'value')??'').split('/')
  if(vals.length!==4)continue
  const [,sub,wt,price]=vals,[sku,weeks]=sub.split('-')
  if(sku!==src.sku||!/^\d{1,3}$/.test(weeks)||field(o)!==Number(weeks)+'W'||!/^(?:\d{1,3}(?:,\d{3})+|\d+)$/.test(price))continue
  const amount=money(price.replaceAll(',',''))
  if(!amount||+weeks<1||+weeks>156||wt.length>36||!/^[-0-9~\s.g～]*$/i.test(wt))continue
  rows.push({sku,label:src.label,age:Number(weeks)+'周',grade:src.grade,sex:src.sex,amount,weight:wt,note:'官网标准价，运输费等另计。'})
 }
 return {rows}
}
export function readOfficialHTML(bytes,src,day){
 const markup=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
 const dom=parse(markup),s=field(dom)
 if(src.parser==='product')return publicProduct(src,field(nodes(dom,'title')[0]||{}),s)
 let result
 if(src.parser==='vr'||src.parser==='lncs')result=chinese(dom,src,s,day)
 else if(src.parser==='cavens')result=cavens(dom,src,s,day)
 else if(src.parser==='jp')result=japanese(dom,src)
 else throw Error('unsupported supplier')
 return {...result,updatedAt:disclosure(s)}
}
export function filterRows(rows,filters){
 const out=rows.filter(p=>
  (!filters.sex||[filters.sex,'雌雄同价'].includes(p.sex))
  &&(!filters.buyer||!p.buyer||p.buyer===filters.buyer)
  &&(!filters.grade||p.grade===filters.grade)
  &&ageMatch(p.age,Number(filters.weeks)))
 // Overlapping ranges for the same exact specification require confirmation.
 const seen=new Map()
 for(const p of out){
  const k=[p.sku,p.sex,p.grade,p.buyer,p.genotype,p.weight,filters.weeks?'':p.age].join('|')
  if(seen.has(k)&&seen.get(k).amount!==p.amount)return {rows:[],issue:'overlap'}
  if(!seen.has(k))seen.set(k,p)
 }
 return {rows:[...seen.values()]}
}
