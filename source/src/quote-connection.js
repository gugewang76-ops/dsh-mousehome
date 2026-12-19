import {quoteRoute,regionsForLive} from './quote-markets.js'
import {inquiryFor} from './domestic-inquiry.js'
export async function requestQuotes(args,signal,carrier=globalThis.__DSH_TRANSPORT__?.fetch??globalThis.fetch.bind(globalThis),base=document.baseURI){
 const timeout=AbortSignal.timeout(62000)
 const response=await carrier(new URL(quoteRoute,base),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(args),
  signal:AbortSignal.any([signal,timeout])})
 if(!response.ok)throw Object.assign(Error('host-status'),{status:response.status})
 try{return await response.json()}catch{throw Error('invalid-report')}
}
export function quoteProblem(e){
 if(e?.status===404)return '当前 DSH 会话尚未加载核价接口（404）。请从应用菜单完全退出 Harness 后重新打开，再核价。没有读取到供应商价格。'
 if([401,403].includes(e?.status))return '当前 DSH 会话无权请求核价服务。请重新连接自己的 Harness 会话。'
 if(e?.status===400)return '核价服务没有接受这组查询条件，请确认品系、市场与周龄后重试。'
 if(e?.name==='TimeoutError'||e?.status===504)return '本次核价超时，暂未生成核价单。请稍后重试。'
 if(e?.message==='old-contact-service')return '核价服务仍在运行旧版，暂未取得新版询价资料。请从应用菜单完全退出并重新打开 Harness。'
 if(e?.message==='invalid-report')return '核价服务返回的数据不完整或与所选条件不一致，暂未生成核价单。请重新核价。'
 return '未连接到 DSH 核价服务。请稍后重试，升级后可从应用菜单完全退出并重新打开桌面版。'
}
export function validQuoteResponse(info,q){
 if(!info?.ok||info.mode!=='live'||info.strain!==q.strain||info.region!==q.region||
   !Array.isArray(info.items)||!Array.isArray(info.companies)||!Number.isFinite(Date.parse(info.queriedAt)))return false
 const ids=q.vendor?[q.vendor]:regionsForLive[q.region]
 if(!ids?.length||info.companies.length!==ids.length||info.total!==info.items.length)return false
 const seen=new Set()
 const proof=p=>typeof p?.url==='string'&&p.url.startsWith('https://')&&!!p.sourceTitle&&p.region===q.region
 if(!info.items.every(p=>proof(p)&&p.kind==='live'&&p.id===q.strain&&ids.includes(p.v)&&
  Number.isFinite(p.amount)&&p.amount>0&&p.currency&&Number.isFinite(Date.parse(p.checkedAt))&&(!q.grade||q.grade===p.grade)))return false
 for(const c of info.companies){
  if(!proof(c)||!ids.includes(c.v)||seen.has(c.v)||c.count!==info.items.filter(p=>p.v===c.v).length||
    c.status!==(c.count?'已查到':'需询价')||!c.count&&!c.reason||c.count&&!c.requested)return false
  const channel=inquiryFor(c.v,q.strain)
  if(channel&&['url','phone','email','checkedOn'].some(k=>c.inquiry?.[k]!==channel[k]))return false
  seen.add(c.v)
 }
 return info.quoted===info.companies.filter(c=>c.count).length&&info.quoted+info.needInquiry===ids.length&&info.contacted===info.companies.filter(c=>c.requested).length
}
