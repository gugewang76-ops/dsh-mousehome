import {byVendor,resolve,queryText} from './catalog.js'
import {key,guard} from './scope.js'
import {regionsForLive} from './quote-markets.js'

export const emptyLive=()=>({region:'CN',vendor:'',weeks:'',sex:'',year:'',grade:'',buyer:''})
export function preciseStrain(value){
 const row=resolve(value),id=queryText(value).toLowerCase(),word=key(id)
 if(row.id===id||row.terms.includes(word)||row.jax&&word.replace(/^(?:rrid)?(?:imsr)?jax/,'').padStart(6,'0')===row.jax)return row
 throw Error('请先用图鉴确认完整品系名、亚系、ID 或货号，再查官网报价。')
}
const lookup=[]
for(const [region,ids] of Object.entries(regionsForLive)){
 for(const id of ids){
  const company=byVendor[id]
  lookup.push({region,id,names:[id,company.name,company.full].filter(Boolean).map(key)})
 }
}
const exact={查询官网报价:'refresh',重新核价:'refresh',取消查询:'cancel',导出核价单:'download',另存为:'saveAs',重置:'reset',品系图鉴:'atlas',查价与预算:'prices',官方实时价:'prices',试用说明:'about',使用说明:'about'}
export function quickCommand(raw){
 const text=String(raw??'').trim().normalize('NFKC').replace(/。$/u,'').trim()
 if(!text||text.length>156||/[\r\n\u0000-\u0008]/.test(text))throw Error('请每次输入一条核价指令。')
 guard(text)
 if(Object.hasOwn(exact,text))return {action:exact[text]}
 const match=text.match(/^(?:查价|核价|比价)[\s:，,]+(.+)$/u)
 if(!match)throw Error('例如「查价 ICR 8周 雌」，可在末尾加企业名称。')
 const f=emptyLive(),name=[]
 let chosen=false
 for(const token of match[1].split(/[\s,，、]+/u).filter(Boolean)){
  const age=token.match(/^(\d{1,3})周(?:龄)?$/)
  const sex=token.match(/^([雌雄])(?:性|鼠)?$/)
  const grade=/^(VAF|ELITE)\/SPF$/i.test(token)||token==='SPF'||/^SPF级$/i.test(token)
  const suppliers=lookup.filter(v=>v.names.includes(key(token)))
  if(age){
   if(f.weeks||+age[1]<1||+age[1]>156)throw Error('周龄请填 1 至 156 的整数，且只填一次。')
   f.weeks=String(+age[1])
  }else if(sex){
   if(f.sex)throw Error('一次查询只能指定一个性别。')
   f.sex=sex[1]
  }else if(grade){
   if(f.grade)throw Error('一次查询只能指定一个等级。')
   f.grade=/^vaf/i.test(token)?'VAF/SPF':/^elite/i.test(token)?'Elite/SPF':'SPF'
  }else if(suppliers.length||['全部','全部企业','中国大陆'].includes(token)){
   if(chosen)throw Error('请选择单家供应商或全部企业。')
   if(suppliers.length>1)throw Error('该供应商有多个市场，请用下方市场选择框核价。')
   chosen=true
   if(suppliers.length){f.region=suppliers[0].region;f.vendor=suppliers[0].id}
  }else name.push(token)
 }
 if(!name.length)throw Error('请注明完整品系名，例如 ICR 或 C57BL/6J。')
 if(f.grade&&(f.region!=='CN'||f.vendor&&f.vendor!==(f.grade==='SPF'?'bst':'vr')))throw Error('该供应商未按此等级标价，请移除等级或改选供应商。')
 const row=preciseStrain(name.join(' '))
 return {action:'query',id:row.id,filters:f}
}
