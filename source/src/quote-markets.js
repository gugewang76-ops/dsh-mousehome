import {byVendor,markets,stockLinks} from './catalog.js'
import {inquiryFor} from './domestic-inquiry.js'
// Institutions are sources of reference rates, never company quotes.
export const regionsForLive={
 CN:['vr','lncs','cavens','gpt','smo','spf','slac','bio','cya','hfk','gdjd','bst'],
 'US-CA':['jax','tac','crl','inotiv'],INTL:['jax'],JP:['jaxjp','clea','slc'],NORD:['jan'],EU:['geno']
}
export const companyIds=[...new Set(Object.values(regionsForLive).flat())]
export const quoteRoute='/api/mousehome/official-prices'
export function chooseMarket({region,vendor}){
 const k=region||(vendor?byVendor[vendor]?.region:'CN')
 if(!Object.hasOwn(regionsForLive,k)||vendor&&!regionsForLive[k].includes(vendor))throw Error('请选同一市场内的企业。院校参考价请在本地快照中查看。')
 return k
}
export function companySource(row,v){
 const company=byVendor[v]
 const fixed={
  bst:['https://bestest100.com/cpmlyjgb','官方报价入口','价目内容需在官网手动核对，未取得该规格的有效单价。'],
  cya:['https://www.cyagen.cn/store','智鼠商城','商城未核实到该规格的公开单价，可在中国站提交咨询。'],
  hfk:[company.url,'许可信息','未取得官网公开价目。可查看企业宣传页的公众号二维码。'],
  gdjd:[company.url,'院校资料','院校托管的价表不能作为厂商当前报价。'],
  slac:[company.url,'单位信息','未核实到可直接采用的官方单价，可联系实验动物销售部。']
 }[v]
 if(fixed)return {url:fixed[0],urlLabel:fixed[1],reason:fixed[2]}
 const linked=stockLinks(row).find(t=>t.v===v&&t.kind!=='campus'&&t.url&&!t.sourceTitle&&new URL(t.url).origin===new URL(company.url).origin)
 return {url:linked?.url||company.url,urlLabel:linked?.urlLabel||company.urlLabel||(linked?'产品资料':'企业入口'),
  reason:linked?'有品系或产品线索，未核实到该规格的公开价表。':'未找到该精确品系对应的官方公开报价。不代表有货或无货。'}
}
export const chinaTime=t=>new Date(new Date(t).valueOf()+8*3600000).toISOString().slice(0,19).replace('T',' ')+' +08:00'
export const displayTime=t=>t?chinaTime(t).slice(0,19):'未查询'
export const periodOf=p=>p.validFrom&&p.validTo?p.validFrom+' 至 '+p.validTo:p.validFrom?'自 '+p.validFrom+' 起，截止日未标注':p.year?p.year+' 年目录':'有效期未标注'
export const liveNotice='按官网公开资料核对，均为每只原币。查询时间是本次发起时间，官网更新时间仅采用明确的报价更新日期。缺价不作零元，不保证有货，不含未列的运输、税费等。'
export function failedRows(row,query,at,reason){
 const market=chooseMarket(query)
 return {ok:true,mode:'live',name:row.name,region:market,market:markets[market],queriedAt:at,items:[],total:0,
  companies:(query.vendor?[query.vendor]:regionsForLive[market]).map(v=>({v,vendor:byVendor[v].name,region:market,currency:byVendor[v].currency,
   ...companySource(row,v),inquiry:inquiryFor(v,row.id),sourceTitle:byVendor[v].name+' · '+row.name,status:'需询价',count:0,reason,updatedAt:null,queriedAt:at,checkedAt:null,requested:false})),
  notice:liveNotice}
}
