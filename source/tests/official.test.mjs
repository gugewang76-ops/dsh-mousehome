import test from 'node:test'
import assert from 'node:assert/strict'
import {definitions,officialRoute} from '../src/server.js'
import {officialQuotes,sourcesFor,preciseStrain} from '../src/quote-engine.js'
import {regionsForLive,chooseMarket,displayTime,periodOf} from '../src/quote-markets.js'
import {officialCSV,nativeSheetSave,saveQuoteSheet,liveDraft,liveParams,quoteUpdate,inquiryOnly} from '../src/quote-export.js'
import {quickCommand} from '../src/quote-input.js'
import {quoteProblem,requestQuotes,validQuoteResponse} from '../src/quote-connection.js'
import {readOfficialHTML,filterRows} from '../src/official-html.js'
import {budgetCSV,sums} from '../src/exports.js'
import {byVendor,index} from '../src/catalog.js'
const day='2026-06-01'
const now=()=>new Date('2026-05-31T17:28:41Z')
const vrHead='<table><tr><th>品系代码</th><th>品系名称</th><th>日/周龄</th><th>性别</th><th>VAF/SPF 级</th><th>Elite/SPF 级</th></tr>'
const valid='以上规格与价格自2026年1月1日至2026年12月31日有效'
const vrRow='<tr><td>201</td><td>CD-1® (ICR) IGS</td><td>1-8周</td><td>雄/雌</td><td>24</td><td>35</td></tr>'
const vr=(rows=vrRow,period=valid)=>'维通利华'+vrHead+rows+'</table>'+period
const ln=(amount='17',label='ICR小鼠')=>'辽宁长生生物技术股份有限公司'+vrHead.replace('<th>VAF/SPF 级</th><th>Elite/SPF 级</th>','<th>价格</th>')+
 '<tr><td rowspan=2>106</td><td rowspan=2>'+label+'</td><td>1-8周</td><td>雄</td><td>19</td></tr><tr><td>1-8周</td><td>雌</td><td>'+amount+'</td></tr></table>'
const ask=(extra={},request=async()=>Buffer.from(vr()))=>officialQuotes({strain:'icr',vendor:'vr',weeks:8,sex:'雌',...extra},{request,now,panel:true})
const prices=definitions.find(t=>t.name==='mousehome_prices')
const invoke=async x=>JSON.parse(await prices.execute(x))
const tls=()=>{throw Object.assign(Error('unpublished text'),{cause:{code:'CERT_HAS_EXPIRED'}})}

test('quick quotes parse precise names and labelled options locally without forwarding arbitrary text',()=>{
 const op=quickCommand('查价 C57BL/6J 8周龄 雌性 辽宁长生。')
 assert.deepEqual(op,{action:'query',id:'b6j',filters:{region:'CN',vendor:'lncs',sex:'雌',weeks:'8',year:'',grade:'',buyer:''}})
 assert.deepEqual(liveParams(op.id,op.filters),{strain:'b6j',region:'CN',vendor:'lncs',sex:'雌',weeks:8})
 assert.equal(quickCommand('比价 ICR 8周 雌').id,'icr')
 assert.equal(quickCommand('查价 ICR / CD-1 8周 雌 VAF/SPF').filters.grade,'VAF/SPF')
 assert.equal(quickCommand('查价 C57BL/6J 8周 雌 JAX日本').filters.region,'JP')
 assert.equal(quickCommand('查价 ICR 80周 维通利华').filters.vendor,'vr')
 assert.equal(quickCommand('核价 ICR 全部企业').filters.vendor,'')
 for(const [text,command] of [['导出核价单。','download'],['重新核价','refresh'],['取消查询','cancel'],['重置','reset'],['另存为','saveAs']]){
  assert.deepEqual(quickCommand(text),{action:command})
 }
 for(const invalid of ['','查价 8周 雌','ICR','查价 ICR 0周','查价 ICR 157周','查价 ICR 8周 10周','查价 ICR 雌 雄','查价 ICR 8周 雌 辽宁长生 维通利华','查价 ICR 辽宁长生 VAF/SPF','查价 ICR 8周 未知厂商','查价 ICR https://example.org','导出核价单到 C:/','查价 ICR\n导出核价单','查价 ICR 感染挑战'])assert.throws(()=>quickCommand(invalid),invalid)
})
test('desktop transport reports a stale host separately from genuine inquiries and validates every company',async()=>{
 const q={strain:'icr',region:'CN',vendor:'vr',sex:'雌',weeks:8}
 const signal=new AbortController().signal
 const call=fn=>requestQuotes(q,signal,fn,'dsh-app://app/')
 for(const status of [400,401,403,404,503,504]){
  await assert.rejects(call(async(url,init)=>{
   assert.equal(url.href,'dsh-app://app/api/mousehome/official-prices')
   assert.equal(init.method,'POST')
   assert.deepEqual(JSON.parse(init.body),q)
   return new Response('internal diagnostic',{status})
  }),e=>{
   assert.equal(e.status,status)
   const hint=quoteProblem(e)
   if(status===404)assert.match(hint,/404/)
   if([401,403].includes(status))assert.match(hint,/无权/)
   assert.doesNotMatch(hint,/internal|需询价/)
   return true
  })
 }
 await assert.rejects(call(async()=>new Response('<html>invalid</html>')),/invalid-report/)
 const real=await ask()
 const sheet=await call(async()=>Response.json(real))
 assert.ok(validQuoteResponse(sheet,q))
 const none=await ask({weeks:80})
 assert.ok(validQuoteResponse(none,{...q,weeks:80}))
 for(const bad of [null,{}, {...sheet,strain:'b6j'},{...sheet,companies:[]},{...sheet,items:[]},{...sheet,items:sheet.items.map(p=>({...p,amount:0}))},{...sheet,items:sheet.items.map(p=>({...p,url:'http://untrusted/'}))},{...sheet,quoted:0}])assert.equal(validQuoteResponse(bad,q),false)
 assert.equal(validQuoteResponse(sheet,{...q,grade:'Elite/SPF'}),false)
 assert.equal(validQuoteResponse(none,{...q,vendor:'lncs'}),false)
})
test('China first, per-company matches, no stale backfill, update dates and inquiry sources',async()=>{
 const contacted=[]
 const r=await ask({vendor:undefined},async src=>{
  contacted.push(new URL(src.url).hostname)
  if(src.parser==='cavens')tls()
  if(src.v==='smo')return Buffer.from('<title>ICR-南模生物</title>目录号 SM-006 品系状态 活体')
  if(src.v==='spf')return Buffer.from('<title>封闭群小鼠-斯贝福</title>产品 ICR小鼠')
  return Buffer.from(src.parser==='lncs'?ln():vr(undefined,valid+valid)+'价格更新时间：2026年04月18日')
 })
 assert.equal(r.mode,'live')
 assert.equal(r.region,'CN')
 assert.equal(r.market,'中国大陆')
 assert.deepEqual(contacted.sort(),['bestest100.com','biocytogen.com.cn','cn.gempharmatech.com','www.cavens.com.cn','www.lncssw.com','www.modelorg.com','www.spfbiotech.com','www.vitalriver.com'])
 assert.deepEqual([r.quoted,r.contacted,r.needInquiry,r.companies.length],[2,8,10,12])
 assert.deepEqual(r.items.map(i=>[i.amount,i.grade,i.updatedAt]),[[24,'VAF/SPF','2026-04-18'],[35,'Elite/SPF','2026-04-18'],[17,'原页未分档',null]])
 for(const c of r.companies){
  assert.equal(!!c.requested,!!c.requestedPages)
  assert.ok(c.sourceTitle&&c.urlLabel&&c.url.startsWith('https://'))
  if(!c.count)assert.ok(c.reason&&c.status==='需询价'&&!('amount' in c))
 }
 const product=r.companies.find(c=>c.v==='smo')
 assert.equal(product.productCode,'SM-006')
 assert.equal(product.issue,'productOnly')
 assert.equal(product.status,'需询价')
 assert.equal(product.urlLabel,'官方产品页')
 assert.equal(quoteUpdate(product),'未取得')
 assert.equal(product.checkedAtBeijing,'2026-06-01 01:28:41 +08:00')
 assert.equal(r.queriedAtBeijing,product.checkedAtBeijing)
 const failed=r.companies.find(c=>c.v==='cavens')
 assert.ok(failed.issue==='tls'&&failed.checkedAt===null&&quoteUpdate(failed)==='未取得')
 assert.ok(!failed.url.includes('www.cavens.com.cn'))
 assert.match(r.items[0].url,/\/201-cd-1-icr\.html$/)
 assert.equal(quoteUpdate(r.items[2]),'官网未标注')
 assert.equal(displayTime(r.queriedAt),'2026-06-01 01:28:41')
 assert.equal(periodOf(r.items[0]),'2026-01-01 至 2026-12-31')
 assert.equal(periodOf(r.items[2]),'有效期未标注')
 const out=officialCSV(r,{weeks:8,sex:'雌'})
 assert.equal(out.trim().split('\r\n').length,14)
 for(const t of ['需询价','官网报价更新时间','2026-04-18','2026-06-01 01:28:41','官网未标注','未取得','106','证书校验失败',r.items[0].url])assert.ok(out.includes(t),t)
 assert.doesNotMatch(out,/unpublished text|undefined|\bnull\b/)
 const lines=[{p:r.items[0],n:3},{p:{...r.items[0],kind:'list'},n:1}]
 assert.equal(sums(lines).length,2)
 assert.match(budgetCSV(lines),/官网核价.*2026-04-18.*2026-06-01 01:28:41/)
 assert.match(inquiryOnly(failed,preciseStrain('icr'),{weeks:8,sex:'雌'}),/8 周龄 · 雌/)
})
test('exact strain, market, grade, age, sex and optional year restrictions',async()=>{
 assert.equal(preciseStrain('JAX:000664').id,'b6j')
 assert.equal(preciseStrain('C57BL/6JNifdc').id,'b6nf')
 assert.equal((await ask({strain:'b6j'})).contacted,0)
 assert.equal((await ask({strain:'b6'})).total,0)
 assert.throws(()=>preciseStrain('https://invalid.invalid/'))
 assert.throws(()=>chooseMarket({region:'JP',vendor:'lncs'}))
 assert.equal(chooseMarket({vendor:'vr'}),'CN')
 assert.equal(chooseMarket({vendor:'jaxjp'}),'JP')
 await assert.rejects(ask({includeCampus:true}),/院校/)
 const only=await ask({grade:'Elite/SPF'})
 assert.deepEqual(only.items.map(p=>p.amount),[35])
 for(const [query,issue] of [[{weeks:9},'noMatch'],[{grade:'SPF'},'noMatch'],[{year:'2025'},'noYear']]){
  const r=await ask(query)
  assert.equal(r.total,0)
  assert.equal(r.companies[0].issue,issue)
 }
 for(const [year,n] of [['2026',0],['undated',1],[undefined,1]]){
  const r=await ask({vendor:'lncs',year},async()=>Buffer.from(ln()))
  assert.equal(r.total,n)
  if(n)assert.equal(r.items[0].amount,17)
  else assert.equal(r.companies[0].issue,'undated')
 }
 assert.equal((await ask({vendor:'lncs',sex:'雄'},async()=>Buffer.from(ln()))).items[0].amount,19)
})
test('fail closed on invalid period, schema changes, substitutions, conflicting rows, blank and placeholder amounts',async()=>{
 const bad=[
 [vr(vrRow,valid.replaceAll('2026','2025')),'outOfDate'],
 [vr(vrRow,valid.replaceAll('2026','2027')),'outOfDate'],
 [vr(vrRow,valid+valid.replace('12月31日','12月29日')),'format'],
 [vr(vrRow,valid.replace('12月31日','2月31日')),'format'],
 [vr(vrRow,''),'format'],[vr().replace('201','202'),'format'],[vr().replace('IGS','J'), 'format'],
 [vr().replace('VAF/SPF','CNY'),'format'],[vr().replace('24','0').replace('35','咨询'),'format'],
 [vr(vrRow+vrRow.replace('24','25')),'overlap'],[vr()+vr(),'format'],
 ['<script>'+vr()+'</script>','format'],['<div style="display:none">'+vr()+'</div>','format']
 ]
 for(const [s,kind] of bad){
  const r=await ask({},async()=>Buffer.from(s))
  assert.equal(r.total,0,kind)
  assert.equal(r.companies[0].status,'需询价')
  assert.equal(r.companies[0].issue,kind)
 }
 for(const amount of ['0','0.00','--','询价','待定','-10','1e4','18-26','<script>12</script>','45元/箱']){
  assert.equal((await ask({vendor:'lncs'},async()=>Buffer.from(ln(amount)))).total,0)
 }
 assert.equal((await ask({vendor:'lncs'},async()=>Buffer.from(ln('56','他品系')))).total,0)
 const r=await ask({},async()=>Buffer.from(vr()+'页脚修改时间2026年3月1日 价格更新时间2026.03.22 价格更新时间2026.03.23'))
 assert.equal(r.items[0].updatedAt,null)
})
test('catalogue rejects a future period and expired HTML without relying on a bulk PDF snapshot',async()=>{
 const reqs=[]
 const fetcher=async s=>{reqs.push(s.parser);return Buffer.from(s.pdf?'unreviewed file':vr())}
 const before=await officialQuotes({strain:'icr',vendor:'vr',year:'2027'},{now,request:fetcher})
 assert.equal(before.total,0)
 assert.equal(before.companies[0].issue,'noYear')
 assert.deepEqual(reqs,['vr'])
 const after=await officialQuotes({strain:'icr',vendor:'vr'},{now:()=>new Date('2026-12-31T16:00:00Z'),request:fetcher})
 assert.equal(after.total,0)
 assert.equal(after.companies[0].issue,'outOfDate')
 assert.equal(after.companies[0].requestedPages,1)
 assert.deepEqual(reqs,['vr','vr'])
 const fresh=await officialQuotes({strain:'icr',vendor:'vr'},{now:()=>new Date('2027-01-02T01:00:00Z'),request:async()=>Buffer.from(vr().replaceAll('2026','2027').replace('24','32'))})
 assert.equal(fresh.items[0].amount,32)
 assert.equal(fresh.companies[0].requestedPages,1)
})
test('product and JS-only directory pages never turn navigation, catalog codes or page footers into prices',async()=>{
 const a=await ask({vendor:'smo'},async()=>Buffer.from('<title>ICR-南模生物</title>目录号 SM-003 品系状态 活体 价格 200'))
 assert.equal(a.companies[0].issue,'format')
 const b=await ask({vendor:'bst',strain:'balb'},async()=>Buffer.from('<title>产品目录与价格表-珠海百试通生物科技有限公司</title><script>price=150</script>'))
 assert.equal(b.total,0)
 assert.equal(b.companies[0].urlLabel,'官方报价入口')
 assert.equal(quoteUpdate(b.companies[0]),'未取得')
 assert.match(b.companies[0].url,/bestest100\.com\/cpmlyjgb/)
 const c=await ask({vendor:'bio',strain:'bndg'},async()=>Buffer.from('<title>NDG | 百奥赛图</title>Catalog Number 110586 B-NDG 获取报价'))
 assert.equal(c.companies[0].issue,'onRequest')
 assert.equal(c.companies[0].productCode,'110586')
 assert.equal(c.companies[0].count,0)
 assert.doesNotMatch(officialCSV(c,{}),/undefined|null/)
})
test('JP product and sex checks, weight and yen parsing',()=>{
 const src=sourcesFor(index.get('b6j'),'jaxjp',{sex:'雌'})[0]
 const html='<h2>メス</h2><dl><dt>商品コード</dt><dd>00JA02</dd><dt>系統名</dt><dd>C57BL/6J</dd><dt>微生物グレード</dt><dd>SPF/VAF</dd><dt>標準価格</dt><dd>円</dd></dl><select id="variation_select"><option value="a/00JA02-08/15~23g/3,250">8W</option><option value="a/00JA01-07//3,250">7W</option></select>'
 const r=readOfficialHTML(Buffer.from(html),src,day)
 assert.equal(r.rows.length,1)
 assert.equal(r.rows[0].amount,3250)
 assert.equal(r.rows[0].age,'8周')
 assert.equal(r.rows[0].sex,'雌')
 assert.equal(r.rows[0].weight,'15~23g')
 const c={v:'jaxjp',region:'JP',vendor:'JAX 日本',requested:true,count:1,partial:'另有规格未核实',status:'已查到'}
 const item={...r.rows[0],...c,url:src.url,checkedAt:now(),currency:'JPY'}
 const out=officialCSV({name:'C57BL/6J',items:[item],companies:[c],queriedAt:now()},{weeks:8,sex:'雌',year:'undated'})
 assert.match(out,/"体重条件"/)
 assert.match(out,/"15~23g"/)
 assert.match(out,/另有规格未核实/)
 assert.match(out,/官网标准价/)
 assert.match(out,/仅未标年份/)
 assert.throws(()=>readOfficialHTML(Buffer.from(html.replace('メス','オス')),src,day))
})
test('desktop quote sheet keeps the UTF-8 blob alive through native completion and respects cancellation',async()=>{
 const {resolveObjectURL}=await import('node:buffer')
 const sample=await ask()
 const filters={weeks:'8',sex:'雌'}
 const expected=officialCSV(sample,filters)
 const calls=[]
 let result={status:'saved',path:'C:\\Downloads\\MouseHome-官网核价-icr (1).csv'}
 const host={location:{protocol:'dsh-app:',hostname:'app'},dshDesktop:{fileActions:{async save(req){
  calls.push(req)
  assert.match(req.url,/^blob:/)
  assert.equal(req.name,'MouseHome-官网核价-icr.csv')
  assert.equal(req.mediaType,'text/csv;charset=utf-8')
  await new Promise(resolve=>setImmediate(resolve))
  const b=Buffer.from(await resolveObjectURL(req.url).arrayBuffer())
  assert.equal(b.toString('utf8'),expected)
  assert.equal(b[0],0xef)
  if(result instanceof Error)throw result
  return result
 }}}}
 assert.equal(nativeSheetSave(host),true)
 assert.equal(nativeSheetSave({...host,location:{protocol:'https:',hostname:'app'}}),false)
 assert.equal(nativeSheetSave({...host,location:{protocol:'dsh-app:',hostname:'shell'}}),false)
 assert.equal(nativeSheetSave({}),false)
 assert.deepEqual(await saveQuoteSheet(sample,filters,'download',host),{...result,name:'MouseHome-官网核价-icr (1).csv'})
 assert.equal(calls[0].mode,'download')
 result={status:'cancelled'}
 assert.deepEqual(await saveQuoteSheet(sample,filters,'saveAs',host),result)
 assert.equal(calls[1].mode,'saveAs')
 result={status:'saved'}
 await assert.rejects(saveQuoteSheet(sample,filters,'saveAs',host),/保存确认/)
 result=new Error('disk full')
 await assert.rejects(saveQuoteSheet(sample,filters,'download',host),/disk full/)
 await assert.rejects(saveQuoteSheet(sample,filters,'invalid',host),/保存方式/)
 assert.equal(calls.length,4)
 assert.ok(calls.every(c=>!resolveObjectURL(c.url)))
})
test('no-price quote sheets use the same 42 columns, including contact sources and proof',async()=>{
 const sample=await ask({weeks:80})
 const out=officialCSV(sample,{weeks:80,sex:'雌'})
 const [keys,row]=out.replace(/^\uFEFF/,'').trim().split('\r\n').map(line=>line.slice(1,-1).split('","'))
 assert.equal(keys.length,42)
 assert.equal(row.length,keys.length)
 const at=k=>row[keys.indexOf(k)]
 assert.equal(at('状态'),'需询价')
 assert.equal(at('每只金额'),'')
 assert.equal(at('体重条件'),'')
 assert.equal(at('联系邮箱'),'Order@criver.cn')
 assert.equal(at('联系资料核对日'),'2026-12-19')
 assert.equal(at('原件 SHA-256'),'')
 assert.equal(at('筛选周龄'),'80')
 assert.equal(at('筛选性别'),'雌')
 assert.equal(at('链接'),sample.companies[0].url)
 assert.equal(at('备注'),sample.companies[0].reason)
})
test('guidance price parser rejects ambiguous sex, unlisted age, other species and overlapping rates',()=>{
 const src=sourcesFor(index.get('b6j'),'cavens',{})[0]
 const header='常州卡文斯实验动物有限公司 销售指导价 2026年卡文斯实验动物报价表<table><tr><th>序号</th><th>品系编码</th><th>品系简称</th><th>所属品种</th><th>性别</th><th>体重/周龄</th><th>价格（元/只）</th></tr>'
 const row=(age,v)=>'<tr><td>1</td><td>CO00101</td><td>C57BL/6J</td><td>小鼠</td><td>雄/雌</td><td>'+age+'</td><td>'+v+'</td></tr>'
 const body=row('3周以内','30')+row('3-5周','40')+row('8周','50/60')+row('10周','12').replace('小鼠','大鼠')+row('退役','20')
 const parsed=readOfficialHTML(Buffer.from(header+body+'</table>'),src,day)
 assert.equal(parsed.rows.length,2)
 assert.equal(filterRows(parsed.rows,{weeks:3}).issue,'overlap')
 assert.equal(filterRows(parsed.rows,{weeks:5}).rows[0].amount,40)
 assert.equal(filterRows(parsed.rows,{weeks:10}).rows.length,0)
})
test('one inaccessible site does not hide other suppliers, abort and safe failure messages',async()=>{
 for(const [err,kind] of [[Object.assign(Error('private'),{name:'TimeoutError'}),'timeout'],[Error('private'),'offline'],[{issue:'redirect'},'redirect'],[{issue:'tooLarge'},'tooLarge']]){
  const res=await ask({},async()=>{throw err})
  assert.equal(res.companies[0].issue,kind)
  assert.equal(res.companies[0].checkedAt,null)
  assert.doesNotMatch(JSON.stringify(res),/private/)
 }
 const ac=new AbortController()
 ac.abort()
 await assert.rejects(officialQuotes({strain:'icr'},{signal:ac.signal}),{name:'AbortError'})
})
test('transport uses an explicit allowlist, never follows redirects, and reloads every time',async t=>{
 let hits=0
 const make=(body,status=200,type='text/html',len=null)=>new Response(body,{status,headers:{'content-type':type,...(len?{'content-length':String(len)}:{})}})
 const replies=[make(vr()),make(vr().replace('24','26')),make('',302),make(vr(),200,'application/json'),make('',200,'text/html',9000000),make('',403),make('')]
 const log=[]
 t.mock.method(globalThis,'fetch',async(url,opts)=>{log.push([url,opts]);return replies[hits++]})
 const args={strain:'icr',region:'CN',vendor:'vr',sex:'雌',weeks:8}
 for(const [i,issue] of [null,null,'redirect','format','tooLarge','unavailable','format'].entries()){
  const r=await officialQuotes(args,{now})
  if(issue)assert.equal(r.companies[0].issue,issue)
  else assert.equal(r.items[0].amount,i?26:24)
 }
 assert.equal(hits,7)
 for(const [url,init] of log){
  assert.equal(url,'https://www.vitalriver.com/rm-find-model/201-cd-1-icr.html')
  assert.equal(init.credentials,'omit')
  assert.equal(init.redirect,'manual')
  assert.equal(init.cache,'no-store')
  assert.ok(!init.body)
  assert.ok(!init.headers.cookie&&!init.headers.authorization)
 }
})
test('no arbitrary destinations, no network on snapshots or unlinked pages, Chinese names mapped, panel allowlist',async t=>{
 const calls=t.mock.method(globalThis,'fetch',async()=>{throw Error('unexpected')})
 const args={strain:'b6j',vendor:'斯贝福',weeks:8}
 const snap=await invoke({...args,live:false})
 assert.equal(snap.mode,'snapshot')
 const live=await invoke({...args,live:true})
 assert.equal(live.companies[0].v,'spf')
 assert.equal(live.companies[0].status,'需询价')
 assert.equal(live.contacted,0)
 for(const bad of [{url:'https://example.net/'},{weeks:157},{sex:'a'},{live:'false'},{region:'JP'},{mode:'live'},{strain:'http://localhost'}])assert.equal((await invoke({...args,live:true,...bad})).ok,false)
 const route=officialRoute()
 assert.deepEqual(route.methods,['POST'])
 const send=(obj,ct='application/json')=>route.fetch(new Request('https://localhost'+route.path,{method:'POST',headers:{'content-type':ct},body:JSON.stringify(obj)}))
 const panel=await send({...args,vendor:'spf'})
 assert.equal(panel.status,200)
 assert.equal(panel.headers.get('cache-control'),'no-store')
 assert.equal((await panel.json()).companies[0].issue,'noSource')
 for(const obj of [{},{strain:'b6j',url:'https://example.net'},{strain:'icr',offset:1},{strain:'b6j',live:false},{strain:'icr',region:'JP',vendor:'vr'},{strain:'icr',vendor:'__proto__'}])assert.equal((await send(obj)).status,400)
 assert.equal((await send(args,'text/plain')).status,415)
 assert.equal((await send({strain:'x'.repeat(3200)})).status,413)
 assert.equal(calls.mock.callCount(),0)
})
test('descriptive draft retains only selected public fields and no personal quote data',()=>{
 const f={vendor:'vr',region:'CN',weeks:'8',sex:'雌',year:'',buyer:'',private:'never include',note:'do not transmit'}
 assert.deepEqual(liveParams('icr',f),{strain:'icr',region:'CN',weeks:8,vendor:'vr',sex:'雌'})
 for(const weeks of ['0','-1','4.5','157','8周'])assert.throws(()=>liveParams('icr',{...f,weeks}))
 const prompt=liveDraft('icr',f)
 assert.match(prompt,/mousehome_prices.*实时/)
 assert.match(prompt,/"live":true/)
 assert.doesNotMatch(prompt,/never include|do not transmit|"year"/)
})
test('every enterprise has a valid inquiry endpoint even without a precise price table',async()=>{
 const ids=new Set()
 for(const [region,group] of Object.entries(regionsForLive)){
  const report=await officialQuotes({strain:'b6',region},{now,request:tls})
  assert.equal(report.companies.length,group.length)
  for(const c of report.companies){
   assert.ok(c.reason&&c.urlLabel&&new URL(c.url).protocol==='https:')
   assert.notEqual(byVendor[c.v].organization,'university')
   ids.add(c.v)
  }
 }
 assert.equal(ids.size,21)
})
