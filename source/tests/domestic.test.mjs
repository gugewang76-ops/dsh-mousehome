import test from 'node:test'
import assert from 'node:assert/strict'
import {officialQuotes,sourcesFor} from '../src/quote-engine.js'
import {inquiryFor} from '../src/domestic-inquiry.js'
import {quickCommand,preciseStrain} from '../src/quote-input.js'
import {periodOf,regionsForLive,failedRows} from '../src/quote-markets.js'
import {inquiryOnly,officialCSV} from '../src/quote-export.js'
import {validQuoteResponse} from '../src/quote-connection.js'
import {layoutFor,imageFor} from '../src/official-bestest.js'

const now=()=>new Date('2026-12-19T03:00:00Z')
const q={strain:'icr',region:'CN',weeks:8,sex:'雌'}
const html=Buffer.from('<title>产品目录与价格表-珠海百试通生物科技有限公司</title><script src="https://nwzimg.wezhan.cn/pubsf/10284/10284135/cdn-static-pages/pages/pc/509215_zh-cn.html.Body.js?version=20261021104255"></script>')
const js=Buffer.from(String.raw`unused="\u003cimg src=\"//nwzimg.wezhan.cn/contents/sitefiles2056/10284135/images/54820684.jpg\" id=\"img_smv_con_5_42\" style=\"width: 822px; height:1208px;\"\u003e"; throw Error("never execute supplier script")`)
test('a failed query still carries domestic business channels with dates and context, never a price',async()=>{
 const quote=await officialQuotes(q,{now,panel:true,request:async()=>{throw Error('offline')}})
 assert.equal(quote.quoted,0)
 assert.equal(quote.needInquiry,12)
 assert.ok(validQuoteResponse(quote,q))
 assert.equal(quote.companies.filter(c=>!!c.inquiry?.email).length,10)
 for(const c of quote.companies){
  const a=c.inquiry
  assert.equal(a.checkedOn,'2026-12-19')
  assert.ok(a.phone&&a.source&&a.label&&['https:','mailto:','tel:'].includes(new URL(a.url).protocol))
  if(a.url.startsWith('mailto:'))assert.equal(a.url,'mailto:'+a.email)
  assert.equal(c.status,'需询价')
  assert.equal(c.amount,undefined)
  assert.ok(inquiryOnly(c,preciseStrain('icr'),q).includes(a.phone))
 }
 assert.equal(failedRows(preciseStrain('icr'),q,now().toISOString(),'offline').companies.filter(c=>c.inquiry).length,12)
 const csv=officialCSV(quote,q)
 const rows=csv.trim().split('\r\n').map(line=>line.slice(1,-1).split('","'))
 assert.equal(rows.length,13)
 assert.ok(rows.slice(1).every(c=>c.length===42&&c[12]===''&&c[29]&&c[30]&&c[31]&&c[33]&&c[35]==='2026-12-19'))
 assert.equal(inquiryFor('jax'),undefined)
 assert.equal(inquiryFor('__proto__'),undefined)
 assert.deepEqual(regionsForLive.CN,quote.companies.map(c=>c.v))
 const bad=structuredClone(quote)
 bad.companies[0].inquiry.url='https://unexpected.invalid/'
 assert.equal(validQuoteResponse(bad,q),false)
})
test('product codes match exact ICR product and ordering records, never unrelated numbers',async()=>{
 for(const [vendor,sku,markup] of [
   ['bio','113257','<title>ICR mice | 动物和细胞系模型 | 百奥赛图</title>ICR mice Catalog Number 113257 获取报价 1.00'],
   ['gpt','N000294','<title>订购须知_GemPharmatech</title>N000294 ICR 符合该品系生长曲线范围 ≤7 周 24.00']
 ]){
  const read=async t=>(await officialQuotes({...q,vendor},{now,request:async()=>Buffer.from(t)})).companies[0]
  const x=await read(markup)
  assert.equal(x.productCode,sku)
  assert.equal(x.count,0)
  assert.equal(x.status,'需询价')
  assert.equal(x.verification,'product')
  assert.ok(inquiryOnly(x,preciseStrain('icr'),q).includes(sku))
  for(const bad of [markup.replace(sku,'N000293'),markup.replaceAll('ICR','KM')]){
   const y=await read(bad)
   assert.equal(y.productCode,undefined)
   assert.equal(y.issue,'format')
  }
 }
 assert.ok(!inquiryFor('gpt','b6j').referenceUrl)
 assert.match(inquiryFor('gdjd','icr').reference,/有效期/)
 assert.equal(inquiryFor('bio','icr').url,'https://biocytogen.com.cn/icr-mice')
})
test('only the reviewed Bestest template, CDN, path and content are eligible',async()=>{
 assert.equal(layoutFor(html).asset,'layout')
 assert.equal(imageFor(js).asset,'jpeg')
 for(const v of ['https://127.0.0.1/', 'http://nwzimg.wezhan.cn/','https://nwzimg.wezhan.cn@evil.invalid/']){
  assert.equal(layoutFor(Buffer.from(html.toString().replace('https://nwzimg.wezhan.cn/',v))),undefined)
 }
 assert.equal(layoutFor(Buffer.concat([html,html])),undefined)
 assert.equal(layoutFor(Buffer.from(html.toString().replace('104255','104255&x=2'))),undefined)
 assert.equal(imageFor(Buffer.from(js.toString().replace('54820684','54820685'))),undefined)
 assert.equal(imageFor(Buffer.concat([js,js])),undefined)
 const calls=[]
 const r=await officialQuotes({...q,vendor:'bst'},{now,request:async s=>{
  calls.push(s)
  return s.asset==='jpeg'?Buffer.alloc(2140758):s.asset?js:html
 }})
 assert.equal(calls.length,3)
 assert.equal(r.companies[0].requestedPages,3)
 assert.equal(r.total,0)
 assert.equal(r.companies[0].issue,'changed')
 assert.equal(r.companies[0].inquiry.phone,'400-8892-551')
 assert.ok(!r.companies[0].evidenceUrl)
 const ac=new AbortController()
 await assert.rejects(officialQuotes({...q,vendor:'bst'},{signal:ac.signal,request:async()=>{ac.abort();return html}}),{name:'AbortError'})
})
test('sheet and CDN are verified on every request, including MIME, redirect and size checks',async t=>{
 const requests=[]
 let stage='type'
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  requests.push(url)
  assert.equal(init.redirect,'manual')
  assert.equal(init.credentials,'omit')
  assert.equal(init.cache,'no-store')
  if(url.includes('bestest100.com'))return new Response(html,{headers:{'content-type':'text/html'}})
  assert.equal(init.headers.Referer,'https://bestest100.com/cpmlyjgb')
  if(url.includes('Body.js'))return new Response(js,{headers:{'content-type':'application/javascript'}})
  if(stage==='type')return new Response('<html>error</html>',{headers:{'content-type':'text/html'}})
  if(stage==='redirect')return new Response(null,{status:302,headers:{location:'https://example.invalid/'}})
  if(stage==='size')return new Response('x',{headers:{'content-type':'image/jpg','content-length':'4194305'}})
  throw Object.assign(Error('test'),{cause:{code:'CERT_HAS_EXPIRED'}})
 })
 for(const [caseId,issue] of [['type','format'],['redirect','redirect'],['size','tooLarge'],['tls','tls']]){
  stage=caseId
  const r=await officialQuotes({...q,vendor:'bst'},{now})
  assert.equal(r.needInquiry,1)
  assert.equal(r.companies[0].issue,issue)
  assert.equal(r.companies[0].checkedAt,null)
 }
 assert.equal(requests.length,12)
 assert.ok(requests.every(u=>['bestest100.com','nwzimg.wezhan.cn'].includes(new URL(u).hostname)))
})
test('Bestest has a single same-site transport fallback. It cannot replace changed, redirected or invalid sources',async()=>{
 const urls=['https://bestest100.com/cpmlyjgb','https://www.bestest100.com/cpmlyjgb']
 const fail=()=>{throw Object.assign(new Error('timeout'),{name:'TimeoutError'})}
 const calls=[]
 const result=await officialQuotes({...q,vendor:'bst'},{now,request:async src=>{
  calls.push(src)
  if(src.url===urls[0])return fail()
  if(src.url===urls[1])return html
  if(src.asset==='layout')return js
  return Buffer.alloc(2140758)
 }})
 assert.equal(result.companies[0].requestedPages,4)
 assert.deepEqual(calls.slice(0,2).map(s=>s.url),urls)
 assert.ok(calls.slice(2).every(s=>s.referer===urls[1]))
 assert.equal(result.companies[0].issue,'changed')
 const offline=await officialQuotes({...q,vendor:'bst'},{now,request:fail})
 assert.equal(offline.companies[0].requestedPages,2)
 assert.match(offline.companies[0].reason,/两个官网/)
 for(const issue of ['format','redirect','tls','changed','tooLarge','unavailable']){
  const r=await officialQuotes({...q,vendor:'bst'},{now,request:async()=>{throw Object.assign(new Error(),{issue})}})
  assert.equal(r.companies[0].requestedPages,1)
  assert.equal(r.companies[0].issue,issue)
  assert.equal(r.total,0)
 }
 const ac=new AbortController()
 let attempts=0
 await assert.rejects(officialQuotes({...q,vendor:'bst'},{now,signal:ac.signal,request:async()=>{attempts++;ac.abort();fail()}}),{name:'AbortError'})
 assert.equal(attempts,1)
})
test('one short-lived domestic connection failure can recover without changing company or inventing a price',async()=>{
 const urls=[]
 const r=await officialQuotes({...q,vendor:'gpt'},{now,request:async src=>{
  urls.push(src.url)
  if(urls.length===1)throw Object.assign(Error('network'),{name:'TimeoutError'})
  return Buffer.from('<title>订购须知_GemPharmatech</title>N000294 ICR 符合该品系生长曲线范围 ≤7 周')
 }})
 assert.equal(urls.length,2)
 assert.equal(urls[0],urls[1])
 assert.equal(r.contacted,1)
 assert.equal(r.companies[0].requestedPages,2)
 assert.equal(r.companies[0].productCode,'N000294')
 assert.equal(r.total,0)
 const fail=await officialQuotes({...q,vendor:'gpt'},{now,request:async()=>{throw Object.assign(Error('test'),{cause:{code:'CERT_HAS_EXPIRED'}})}})
 assert.equal(fail.companies[0].requestedPages,1)
 assert.equal(fail.companies[0].issue,'tls')
})
test('grade and exact mouse IDs are retained without fallback to a subline or expired assumption',()=>{
 for(const id of ['km','nih','icr','b6','balb','scid','nodscid','nude','bndg'])assert.equal(sourcesFor({id},'bst',q)[0].parser,'bst')
 for(const id of ['b6j','b6n','b6nf','b6g','balbg','balbj','ncg'])assert.equal(sourcesFor({id},'bst',q).length,0)
 assert.equal(sourcesFor({id:'b6j'},'gpt',q).length,0)
 assert.equal(sourcesFor({id:'b6g'},'gpt',q)[0].sku,'N000013')
 assert.equal(quickCommand('查价 ICR 8周 雌 百试通 SPF级。').filters.grade,'SPF')
 assert.equal(quickCommand('查价 ICR 8周 雌 spf。').filters.vendor,'spf')
 assert.throws(()=>quickCommand('查价 ICR 8周 雌 百试通 VAF/SPF。'))
 assert.match(periodOf({validFrom:'2025-01-01',year:2025}),/2025-01-01.*截止日未标注/)
})

const tag='"8BA79E314CD678230E1F5A62BFDD8571"'
function mockSheet(t,respond,at='image'){
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  const stage=url.includes('bestest100.com')?'page':url.includes('Body.js')?'layout':'image'
  const sent=init.headers['If-None-Match']
  calls.push({stage,sent,url,cache:init.cache})
  if(stage===at)return respond(sent,calls)
  if(stage==='page')return new Response(html,{headers:{'content-type':'text/html'}})
  if(stage==='layout')return new Response(js,{headers:{'content-type':'application/javascript'}})
  throw Error('unexpected image')
 })
 return calls
}
const verified=()=>new Response(null,{status:304,headers:{ETag:tag}})
test('confirmed 304 must follow a fresh page and matching layout and preserve the reviewed terms',async t=>{
 const calls=mockSheet(t,verified)
 for(const args of [{},{weeks:9},{year:'2026'},{grade:'Elite/SPF'}]){
  const f={...q,vendor:'bst',...args}
  const r=await officialQuotes(f,{now,panel:true})
  assert.ok(validQuoteResponse(r,f))
  const c=r.companies[0]
  assert.equal(c.verification,'etag')
  assert.equal(c.year,2025)
  assert.equal(c.updatedAt,null)
  assert.match(c.evidenceHash,/^ff147f99[0-9a-f]{56}$/)
  assert.equal(c.requestedPages,3)
  if(args.year||args.grade){
   assert.equal(c.issue,args.year?'noYear':'noMatch')
   assert.equal(r.total,0)
  }else{
   assert.equal(r.items[0].amount,args.weeks?22:20)
   assert.match(r.items[0].sourceNote,/已确认价表原图未变/)
   assert.match(officialCSV(r,f),/官网确认原图未变。2025 版未注明截止日/)
  }
 }
 assert.equal(calls.length,12)
 for(let i=0;i<12;i+=3){
  assert.deepEqual(calls.slice(i,i+3).map(x=>[x.stage,x.sent,x.cache]),[['page',undefined,'no-store'],['layout',undefined,'no-store'],['image',tag,'no-store']])
  assert.equal(calls[i+2].url,'https://nwzimg.wezhan.cn/contents/sitefiles2056/10284135/images/54820684.jpg')
 }
})
test('no mismatched or weak validator, redirect, failed image or 200 with an unreviewed body can authorize a price',async t=>{
 const replies=[
  [()=>new Response(null,{status:304,headers:{ETag:'W/'+tag}}),'unverified'],
  [()=>new Response(null,{status:304,headers:{ETag:'"another"'}}),'unverified'],
  [()=>new Response(null,{status:304,headers:{ETag:tag,location:'https://invalid.example/'}}),'unverified'],
  [()=>new Response(Buffer.alloc(2140758),{headers:{ETag:tag,'content-type':'image/jpeg'}}),'changed'],
  [()=>new Response(null,{status:503,headers:{ETag:tag}}),'unavailable']
 ]
 const calls=mockSheet(t,()=>replies[0][0]())
 while(replies.length){
  const r=await officialQuotes({...q,vendor:'bst'},{now})
  assert.equal(r.total,0)
  assert.equal(r.companies[0].issue,replies.shift()[1])
  assert.equal(r.companies[0].evidenceHash,undefined)
  assert.equal(r.companies[0].requestedPages,3)
 }
 assert.equal(calls.length,15)
})
test('when a validator is absent the one full retry cannot use another 304',async t=>{
 const calls=mockSheet(t,sent=>sent?new Response(null,{status:304}):verified())
 const r=await officialQuotes({...q,vendor:'bst'},{now})
 assert.deepEqual(calls.map(c=>c.sent),[undefined,undefined,tag,undefined])
 assert.equal(r.companies[0].requestedPages,4)
 assert.equal(r.companies[0].issue,'unverified')
 assert.equal(r.total,0)
})
test('a 304 on the HTML directory cannot stand in for an image',async t=>{
 const calls=mockSheet(t,verified,'page')
 const r=await officialQuotes({...q,vendor:'bst'},{now})
 assert.equal(calls.length,1)
 assert.equal(calls[0].sent,undefined)
 assert.equal(r.companies[0].issue,'unverified')
 assert.equal(r.total,0)
})
test('a transient asset failure permits a single bounded retry and honors cancellation',async t=>{
 let attempt=0,cancel
 const calls=mockSheet(t,()=>{
  if(cancel)cancel.abort()
  if(++attempt===2)return verified()
  throw Object.assign(Error('transport'),{name:'TimeoutError'})
 })
 const run=()=>officialQuotes({...q,vendor:'bst'},{now,signal:cancel?.signal})
 const ok=await run()
 assert.equal(ok.companies[0].requestedPages,4)
 assert.equal(ok.items[0].amount,20)
 const failed=await run()
 assert.equal(failed.companies[0].requestedPages,4)
 assert.equal(failed.total,0)
 assert.match(failed.companies[0].reason,/报价原图读取失败/)
 cancel=new AbortController()
 await assert.rejects(run(),{name:'AbortError'})
 assert.equal(attempt,5)
 assert.equal(calls.length,11)
})
