// Curated customer-service channels. They are for the user to open or copy.
// No HTTP requests, personal data, automatic drafts or sending in this registry.
const sourceDate='2026-12-19'
const orderGuide='https://cn.gempharmatech.com/service/product_onelevel_5846834.html'
const table2026='https://www.polyu-cafsz.com/uploadfiles/2026/02/20260211170538593.pdf'
const channels={
 vr:{
  label:'官方订购指南',url:'https://www.vitalriver.com/rm-ordering-guide.html',
  phone:'010-84744555',email:'Order@criver.cn',source:'维通利华官网订购说明'
 },
 lncs:{
  label:'拨打订购热线',phone:'024-45689202',source:'辽宁长生官网产品页底部的订购热线'
 },
 cavens:{
  label:'销售邮箱',phone:'0519-85517971',email:'cavenslasales@126.com',
  source:'卡文斯官网「联系我们」公开收录页',note:'另有客服热线 400-828-8663。官网连接异常时可电话或邮件核价。'
 },
 gpt:{
  label:'官方订购须知',url:orderGuide,phone:'400-966-0890',email:'services@gempharmatech.com',
  source:'集萃药康官网订购须知及客服栏'
 },
 smo:{
  label:'订购与技术热线',url:'https://www.modelorg.com/about-modelorg/contact-us.html',
  phone:'400-728-0660 转 8566',email:'info@modelorg.com',source:'南模生物官网「联系我们」'
 },
 spf:{
  label:'官方销售中心',url:'https://www.spfbiotech.com/contact',phone:'400-8010-696',email:'spfanimals@126.com',
  source:'斯贝福官网「联系我们」',note:'订购专线 010-61165517、010-61165514。'
 },
 slac:{
  label:'销售邮箱',phone:'400-820-7686',email:'sales@slaccas.com',
  source:'上海斯莱克官网产品服务栏公开收录页',note:'官网访问不稳定，建议直接联系销售。'
 },
 bio:{
  label:'官方联系方式',url:'https://biocytogen.com.cn/contact-us',
  phone:'010-56967680',email:'info@biocytogen.com.cn',source:'百奥赛图官网「联系我们」'
 },
 cya:{
  label:'官网咨询表单',url:'https://www.cyagen.cn/contact-us',
  phone:'400-680-8038',email:'info@cyagen.com',source:'赛业生物中国站「联系赛业生物」'
 },
 hfk:{
  label:'官微二维码 · 第 20 页',url:'https://www.medicilon.com.cn/d/file/20240306/65e815c1854e3.pdf#page=20',
  phone:'010-60758158',source:'华阜康生物企业宣传页（2024 年会议手册）',
  note:'可扫码关注「华阜康生物」咨询。电话来自企业名录，请先复核。',phoneSource:'https://www.chemicalbook.com/ShowSupplierProductsDetail_1461367_0_EN.aspx'
 },
 gdjd:{
  label:'销售邮箱',phone:'400-881-9598',email:'hnslkjd@163.com',
  source:'广东斯嘉景达与湖南斯莱克景达联名产品册（2023 年）',
  sourceUrl:'https://www.polyu-cafsz.com/uploadfiles/2023/04/20230427090733709.pdf#page=5',
  note:'联名册所列共用渠道，请确认广东公司的供货地区及当前执行价。'
 },
 bst:{
  label:'官网下单咨询',url:'https://bestest100.com/xddg',
  phone:'400-8892-551',email:'Sales@bestest100.cn',source:'珠海百试通官网订购及联系页',sourceUrl:'https://bestest100.com/lxwm'
 }
}
export function inquiryFor(v,id){
 if(!Object.hasOwn(channels,v))return
 const c=channels[v]
 const url=c.url||(c.email?'mailto:'+c.email:'tel:'+c.phone.replace(/-/g,''))
 const entry={...c,url,sourceUrl:c.sourceUrl||c.url,checkedOn:sourceDate}
 if(v==='bio'&&id==='icr')Object.assign(entry,{url:'https://biocytogen.com.cn/icr-mice',label:'产品页「获取报价」'})
 if(v==='gpt'&&id==='icr')Object.assign(entry,{note:'订购须知中的周龄为发货体重参考范围。请另核实所需周龄的价格。',referenceUrl:table2026+'#page=2',reference:'院校托管的 2026 年定价表 · 第 2 页，适用范围请向供方确认。'})
 if(v==='gdjd'&&['icr','km','balb','b6j'].includes(id))Object.assign(entry,{referenceUrl:table2026+'#page=13',reference:'院校托管的厂商盖章价表 · 第 13 页，未明确性别和有效期。'})
 return entry
}
export function contactText(c){
 return [c.phone,c.email].filter(Boolean).join('  ·  ')
}
