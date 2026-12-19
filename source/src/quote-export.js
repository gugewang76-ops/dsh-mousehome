import {csv,download} from './exports.js'
import {byVendor,markets} from './catalog.js'
import {periodOf,displayTime} from './quote-markets.js'
import {inquiryFor,contactText} from './domestic-inquiry.js'
const defined=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!==''&&v!=null&&v!==false))
export function liveParams(id,f){
 if(f.weeks!==''&&f.weeks!=null&&(!/^\d{1,3}$/.test(String(f.weeks))||+f.weeks<1||+f.weeks>156))throw Error('周龄请填 1 至 156 的整数，或留空。')
 return defined({strain:id,region:f.region,vendor:f.vendor,sex:f.sex,weeks:f.weeks?Number(f.weeks):undefined,year:f.year,grade:f.grade,buyer:f.buyer})
}
export function liveDraft(id,f){
 const args=liveParams(id,f)
 return [
  '请使用 mousehome 技能，调用一次 mousehome_prices 实时核对官方报价。只允许本插件读取固定的企业价目页，不另行联网、操作文件、发消息或下单。',
  '按公司列出单价、币种、规格、报价来源和完整链接。区分官网标注的报价更新时间、适用期和本次查询时间，注明北京时间。若更新时间未标注要直说。',
  '没有匹配金额的企业列为“需询价”。注明未取得价格的原因及 inquiry 中的询价入口、电话、邮箱、来源和核对日期。不要套用历史价、院校价或其他亚系的价格。企业介绍只能核对身份。不要为同一条件批量重查。',
  '参数 '+JSON.stringify({...args,live:true})
 ].join('\n')
}
export const quoteUpdate=p=>p.updatedAt||(!p.checkedAt||['product','directory'].includes(p.verification)||['format','changed'].includes(p.issue)?'未取得':'官网未标注')
export function officialCSV(report,q){
 const rows=[['品系','企业','市场','状态','货号','名称','报价规格','性别','等级','基因型','客户','币种','每只金额','来源','链接用途','链接','页码','官网报价更新时间','适用期','本次查询时间（北京时间）','已请求官网','成功读取时间（北京时间）','筛选周龄','筛选性别','筛选等级','筛选年份','客户筛选','备注','体重条件',
  '询价方式','询价入口','联系电话','联系邮箱','联系资料来源','联系资料链接','联系资料核对日','联系提示','电话另据','补充资料（非现价）','补充资料链接','价表原件','原件 SHA-256']]
 for(const c of report.companies){
  const items=report.items.filter(p=>p.v===c.v)
  const channel=inquiryFor(c.v,report.strain)||{}
  for(const p of items.length?items:[c]){
   rows.push([report.name,p.vendor,markets[p.region],c.status,p.sku?'编号 '+p.sku:c.productCode?'编号 '+c.productCode:'',p.label,p.age,p.sex,p.grade,p.genotype,p.buyer,p.currency,
    p.amount??'',p.sourceTitle,p.urlLabel,p.url,p.page,quoteUpdate(p),c.count||p.verification&&!['product','directory'].includes(p.verification)&&!['format','changed'].includes(p.issue)?periodOf(p):'未取得',displayTime(report.queriedAt),c.requested?'是':'否',
    p.checkedAt?displayTime(p.checkedAt):'',q.weeks||'',q.sex||'',q.grade||'',q.year==='undated'?'仅未标年份':q.year||'',q.buyer||'',[...new Set([c.reason,c.partial,p.note].filter(Boolean))].join(' · '),p.weight??'',
    channel.label,channel.url,channel.phone,channel.email,channel.source,channel.sourceUrl,channel.checkedOn,channel.note,channel.phoneSource,channel.reference,channel.referenceUrl,p.evidenceUrl,p.evidenceHash])
  }
 }
 return csv(rows)
}
// Desktop owns the Downloads folder and the save dialog. Only the trusted DSH
// application frame has this bridge. Chromium's download attribute has no completion event.
export function nativeSheetSave(host=globalThis){
 return host.location?.protocol==='dsh-app:'&&host.location.hostname==='app'&&typeof host.dshDesktop?.fileActions?.save==='function'
}
export async function saveQuoteSheet(report,filters,mode='download',host=globalThis){
 if(!['download','saveAs','browser'].includes(mode))throw Error('未知的保存方式。')
 const id=String(report.strain??'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,70)||'report'
 const name='MouseHome-官网核价-'+id+'.csv'
 const content=officialCSV(report,filters)
 if(mode==='browser'||!nativeSheetSave(host)){
  download(name,content)
  return {status:'requested',name}
 }
 const blob=new Blob([content],{type:'text/csv;charset=utf-8'})
 const url=URL.createObjectURL(blob)
 try{
  const result=await host.dshDesktop.fileActions.save({url,name,mediaType:blob.type,mode})
  if(result?.status==='cancelled')return {status:'cancelled'}
  if(result?.status==='saved'&&typeof result.path==='string'&&result.path.trim()){
   return {status:'saved',name:result.path.split(/[\\/]/).pop(),path:result.path}
  }
  throw Error('未收到桌面端的保存确认。')
 }finally{URL.revokeObjectURL(url)}
}
export function inquiryOnly(company,row,q){
 const channel=inquiryFor(company.v,row.id)
 const local=channel?['供自行联系 · 以下信息未发送',channel.label+'　'+channel.url,contactText(channel),channel.source+'　资料核对日 '+channel.checkedOn,channel.sourceUrl!==channel.url&&channel.sourceUrl,channel.phoneSource&&'电话来源　'+channel.phoneSource,channel.note,channel.reference,channel.referenceUrl].filter(Boolean):[]
 return [...(local.length?[...local,'','—— 以下为询价正文 ——','']:[]),byVendor[company.v].full+' 您好，','',
 '请协助确认以下品系的供货情况与有效报价。','品系　'+row.name,...(company.productCode?['产品编号　'+company.productCode]:[]),
 '规格　'+[q.weeks?q.weeks+' 周龄':'周龄待填',q.sex||'性别待填',q.grade,q.buyer].filter(Boolean).join(' · '),
 '数量　待填','交付地区　'+markets[company.region]+'（具体地点待填）','',
 '烦请注明正式品系名、贵司货号、每只含税单价、价格生效日期与截止时间、包装运输和检疫费用及预计交期。','谢谢！'].join('\n')
}
