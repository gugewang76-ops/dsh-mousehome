// Private quotes never enter the compiled catalog or DSH context. Explicit import/export only.
import {index,byVendor,vendors,markets} from './catalog.js'
import {dateISO,shift} from './planner.js'
import {guard} from './scope.js'
import {csv,quoteId} from './exports.js'

export const columns=[
 ['id','图鉴ID'],['vendor','供应方'],['region','地区代码'],['currency','币种'],['label','报价品名'],['sku','货号'],
 ['age','日周龄或规格'],['sex','性别'],['grade','等级'],['genotype','基因型'],['buyer','客户类别'],
 ['amount','每只单价'],['checked','报价日'],['expiry','有效至'],['evidence','凭据说明']
]
export const localSex=['未分列','雌雄同价','雌','雄']
export const currencies=['CNY','USD','JPY','EUR','GBP','HKD','SGD','CAD','AUD','CHF','KRW']
const maxRecords=300
export const fresh=(x,today=dateISO())=>({id:x.id,vendor:'',label:x.name,sku:'',age:'',sex:'未分列',grade:'',genotype:'',buyer:'',region:'CN',currency:'CNY',amount:'',checked:today,expiry:'',evidence:''})
export function localPrice(data,today=dateISO()){
 const p={}
 for(const [field,name] of columns){
   const str=String(data[field]??'').normalize('NFC').trim()
   if(str.length>160||/[\u0000-\u001f\u007f\p{Cf}]/u.test(str)||/^[=+@＝＋＠]|^-(?!\/-)/u.test(str))throw Error(name+' 无效，限 160 字且不支持公式或控制符。')
   guard(str)
   p[field]=str
 }
 const row=index.get(p.id)
 if(!row)throw Error('找不到图鉴 ID，请使用当前条目的报价模板。')
 if(!p.vendor||!p.label||!p.age||!p.evidence)throw Error('请填写供应方、品名、日周龄或规格和凭据说明。')
 if(!Object.hasOwn(markets,p.region)||!currencies.includes(p.currency)||!localSex.includes(p.sex))throw Error('请核对地区代码、币种和性别。')
 if(!/^\d{1,8}(\.\d{1,2})?$/.test(p.amount)||!(+p.amount>0)||+p.amount>10000000)throw Error('每只单价应为正数，至多两位小数。')
 function valid(s){return /^20\d\d-\d\d-\d\d$/.test(s)&&shift(s,0)===s}
 if(!valid(p.checked)||p.checked>today)throw Error('报价日不能晚于今天。')
 if(p.expiry&&(!valid(p.expiry)||p.expiry<p.checked))throw Error('有效至必须为有效日期且不早于报价日。')
 const v=vendors.find(v=>v.name===p.vendor||v.full===p.vendor)
 return {...p,v:v?.id??'local-other',grade:p.grade||'未注明',kind:'local',amount:+p.amount,year:+p.checked.slice(0,4),
  note:'个人录入，未经核验 · '+p.evidence+(p.expiry?' · 有效至 '+p.expiry:''),state:!p.expiry?'有效期未标':p.expiry<today?'已过期':'个人报价',url:v?.url}
}
export function saveBook(rows){return csv([columns.map(c=>c[1]),...rows.map(p=>columns.map(([k])=>p[k]))])}
export function template(row){return saveBook([fresh(row)])}
export function mergeBook(prev,incoming){
 const records=new Map(prev.map(p=>[quoteId(p),p]))
 for(const p of incoming){
   if(p.kind!=='local')throw Error('只能导入个人报价。')
   records.set(quoteId(p),p)
 }
 if(records.size>maxRecords)throw Error('当前会话最多保留 '+maxRecords+' 条个人报价。')
 return [...records.values()]
}
function parse(text){
 if(typeof text!=='string'||text.length>1024*1024)throw Error('仅支持不超过 1 MB 的 UTF-8 CSV。')
 const s=text.replace(/^\ufeff/,'').replace(/\r\n?/g,'\n')
 const delim=s.slice(0,s.indexOf('\n')).includes('\t')?'\t':','
 const rows=[]
 let row=[],value='',quoted=false,closed=false
 for(let i=0;i<=s.length;i++){
  const c=i===s.length?'\n':s[i]
  if(quoted){
    if(c==='"'){
      if(s[i+1]==='"'){value+='"';i++}
      else {quoted=false;closed=true}
    }else value+=c
  }else if(c===delim||c==='\n'){
    row.push(value);value='';closed=false
    if(row.length>columns.length)throw Error('列数过多，请下载原始模板。')
    if(c==='\n'){
      if(row.some(v=>v.trim()))rows.push(row)
      row=[]
    }
  }else if(c==='"'&&!value&&!closed)quoted=true
  else if(c==='"'||closed)throw Error('引号位置不正确。')
  else value+=c
  if(value.length>250||rows.length>maxRecords+1)throw Error('单元格或记录数超过限制。')
 }
 if(quoted)throw Error('存在未闭合的引号。')
 return rows
}
export function importBook(text,today=dateISO()){
 const [head,...raw]=parse(text)
 if(!head||head.length!==columns.length||columns.some((c,i)=>head[i]!==c[1]))throw Error('表头与模板不一致，请使用本页下载的模板和 UTF-8 编码。')
 if(!raw.length)throw Error('没有报价记录。')
 const out=raw.map((r,i)=>{
   try{
     if(r.length!==columns.length)throw Error('列数不匹配。')
     return localPrice(Object.fromEntries(columns.map(([k],j)=>[k,r[j]])),today)
   }catch(e){throw Error('第 '+(i+2)+' 行 · '+e.message)}
 })
 return mergeBook([],out)
}
