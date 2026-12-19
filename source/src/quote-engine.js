import {createHash} from 'node:crypto'
import {byVendor,markets,priceRows,isTrial} from './catalog.js'
import {preciseStrain} from './quote-input.js'
import {inquiryFor} from './domestic-inquiry.js'
export {preciseStrain} from './quote-input.js'
import map from '../data/live-map.json' with {type:'json'}
import {readOfficialHTML,filterRows} from './official-html.js'
import {chooseMarket,chinaTime,companySource,liveNotice,regionsForLive} from './quote-markets.js'
import {readJax} from './official-jax.js'
import {productFor} from './official-products.js'
import {bestestFor,bestestPage,bestestBackup,layoutFor,imageFor,readBestest,sheetValidator,unchangedSheet} from './official-bestest.js'

const domestic={
 lncs:{icr:[67,'106','ICR小鼠'],nih:[68,'107','NIH小鼠'],b6j:[70,'108','C57BL/6J小鼠'],nude:[71,'109','BALB/c_nu小鼠'],nyg:[72,'110','NYG小鼠']},
 cavens:{b6j:['CO00101','C57BL/6J'],b6n:['C000104','C57BL/6N'],balb:['C000102','BALB/c'],icr:['C000120','ICR'],nude:['C000103','BALB/c-Nude']}
}
const vr27Digest='3ff8311243c73b91a1083e81135ecc3b6b9c1b1ea210cf88519d04a62b62171e'
const vr27Url='https://www.vitalriver.com/storage/upload/files/'+encodeURIComponent('2027年动物模型价格.pdf')
const janDigest='9ab91536940a2449fe277cc879628d40e75f76a78a2b3474fc8a87c1ede4f485'
const pdfJan='https://janvier-labs.com/wp-content/uploads/Janvier-Labs-2026-Price-Catalog-Nordics.pdf'
const cav='https://www.cavens.com.cn/price/100.html'
const supported=new Set(['www.vitalriver.com','www.lncssw.com','www.cavens.com.cn','www.modelorg.com','www.spfbiotech.com','bestest100.com','www.bestest100.com','nwzimg.wezhan.cn','cn.gempharmatech.com','biocytogen.com.cn','anytime.jax.or.jp','www.jax.org','janvier-labs.com'])
const reasons={
 manual:'已找到官网报价入口，未能自动读取该规格的有效单价。请打开链接手动核对。',productOnly:'已核对官方产品页，未找到能确认该规格单价的公开价表。',onRequest:'官方产品页提供询价入口，未取得该规格的公开单价。',
 tls:'官网证书校验失败，没有采用该站点的数字。',timeout:'官网响应超时，请稍后重查或联系供方。',offline:'官网暂时无法访问，请稍后重查或联系供方。',
 unavailable:'官网未返回可读取的公开价目。',redirect:'官网地址发生跳转，暂不采用未核对的新页面。',tooLarge:'官网文件超出核验范围。',
 format:'官网表格或品系标识不匹配，未采用不确定的数字。',noMatch:'公开价目没有匹配所选周龄、性别或等级的有效单价。',
 outOfDate:'价格不在标注的有效期内。',overlap:'同一规格出现不同金额，请供方确认适用价格。',undated:'官网未写明价格年份，无法确认指定年度。',
 noYear:'官网所示价目与指定目录年不同。',changed:'公开文件已更新，需重新核对该版表格。',unverified:'官网未能确认报价原图版本，需重新核对。',busy:'当前核价请求较多，请稍后重试。'
}
function fault(issue){return Object.assign(Error(issue),{issue})}
function asIssue(e){
 if(e?.issue&&Object.hasOwn(reasons,e.issue))return e.issue
 const code=String(e?.cause?.code||e?.code||'')
 if(/CERT|TLS|SSL|ISSUER|UNABLE_TO_VERIFY/.test(code))return 'tls'
 if(e?.name==='TimeoutError'||e?.name==='AbortError'||code.includes('TIMEOUT'))return 'timeout'
 return 'offline'
}
// Outbound URLs are built only from package metadata, never from an HTTP request or a model.
function sourcesFor(row,v,q){
 const id=row.id
 if(v==='bst'){
  const target=bestestFor(id)
  return target?[target]:[]
 }
 const product=productFor(v,id)
 if(product)return [product]
 if(v==='vr'&&map.vr[id])return [{parser:'vr',url:map.vr[id][0].url,codes:map.vr[id],title:'维通利华 · '+row.name+' 价格规格'}]
 if(v==='lncs'&&domestic.lncs[id]){
  const [page,sku,name]=domestic.lncs[id]
  return [{parser:'lncs',url:'https://www.lncssw.com/sys-pd/'+page+'.html',title:'辽宁长生 · '+name+' 价格规格',codes:[{sku,name,label:name}]}]
 }
 if(v==='cavens'&&domestic.cavens[id]){
  const [sku,name]=domestic.cavens[id]
  return [{parser:'cavens',url:cav,title:'卡文斯 · 实验动物销售指导价',sku,name}]
 }
 if(v==='jaxjp')return (map.jp[id]||[]).filter(r=>!q.sex||q.sex===r.sex).map(r=>({...r,parser:'jp',title:'JAX 日本 · '+r.label+' 标准价',url:'https://anytime.jax.or.jp/show?product_code='+r.sku}))
 if(v==='jax'&&isTrial&&/^\d{6}$/.test(row.jax)){
  const target=q.region==='INTL'?'International':'Domestic'
  return [{parser:'jax',title:'JAX · '+markets[q.region]+' 年度价格表',pdf:true,
   url:'https://www.jax.org/Pricelist/PricelistPDF?location='+target+'&period=Current&researchArea='}]
 }
 if(v==='jan'&&isTrial&&priceRows(row,{vendor:'jan',year:'2026'}).length)return [{parser:'jan',pdf:true,url:pdfJan,title:'Janvier Labs · 北欧 2026 价格目录'}]
 return []
}
function transient(e){
 const issue=asIssue(e)
 return issue==='timeout'||issue==='offline'&&['ECONNRESET','EAI_AGAIN','UND_ERR_SOCKET'].includes(e?.cause?.code||e?.code)
}
let running=0
async function publicDocument(src,signal){
 const u=new URL(src.url)
 if(u.protocol!=='https:'||!supported.has(u.hostname)||u.port||u.username||u.password||u.hash)throw fault('unavailable')
 const asset=u.hostname==='nwzimg.wezhan.cn'
 if(asset!==!!src.asset||asset&&(src.v!=='bst'||![bestestPage,bestestBackup].includes(src.referer)||!['layout','jpeg'].includes(src.asset)))throw fault('unavailable')
 const tag=sheetValidator(src)
 const timeout=AbortSignal.timeout(src.pdf?42000:src.asset==='jpeg'?36000:asset?12500:src.parser==='bst'?10000:7800)
 const abort=signal?AbortSignal.any([timeout,signal]):timeout
 const types=src.pdf?['application/pdf','application/octet-stream']:src.asset==='jpeg'?['image/jpeg','image/jpg']:src.asset==='layout'?['application/javascript','text/javascript']:['text/html','application/xhtml+xml']
 const res=await fetch(u.href,{method:'GET',redirect:'manual',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:abort,
  headers:{'Accept':src.pdf?'application/pdf':types.join(','),...(asset?{Referer:src.referer}:{}),...(tag?{'If-None-Match':tag}:{}),'Cache-Control':'no-cache','User-Agent':'MouseHome/0.1.13 (public catalog verification)'}})
 abort.throwIfAborted()
 if(res.status===304){
  // If-None-Match can use weak comparison. Require the very same strong
  // validator in the reply as well. A 200 always takes the full hash path.
  await res.body?.cancel()
  if(!tag||res.headers.has('location')||res.redirected||res.url&&res.url!==u.href)throw fault('unverified')
  const reply=res.headers.get('etag')
  if(reply===null)throw fault('missingValidator')
  if(reply!==tag)throw fault('unverified')
  return unchangedSheet
 }
 const type=res.headers.get('content-type')?.split(';')[0].trim().toLowerCase()||''
 const ceiling=src.pdf?9*1024*1024:src.asset==='jpeg'?3*1024*1024:1.5*1024*1024
 const problem=res.status>=300&&res.status<400?'redirect':res.status!==200||!res.body?'unavailable':
  !types.includes(type)?'format':
  Number(res.headers.get('content-length'))>ceiling?'tooLarge':null
 if(problem){await res.body?.cancel();throw fault(problem)}
 const chunks=[]
 let size=0
 for await(const part of res.body){
  abort.throwIfAborted()
  size+=part.byteLength
  if(size>ceiling)throw fault('tooLarge')
  chunks.push(part)
 }
 const bytes=Buffer.concat(chunks,size)
 if(!bytes.length||src.pdf&&bytes.subarray(0,5).toString()!=='%PDF-')throw fault('format')
 return bytes
}
async function parseDocument(src,bytes,row,q,day,signal){
 if(src.parser==='bst')return readBestest(bytes,row.id,day)
 if(src.parser==='jax')return readJax(bytes,row,q,day,signal)
 if(src.parser==='vr27'){
  const period={validFrom:'2027-01-01',validTo:'2027-12-31',year:2027}
  if(day<period.validFrom||day>period.validTo)return {rows:[],...period,issue:'outOfDate'}
  if(createHash('sha256').update(bytes).digest('hex')!==vr27Digest)return {rows:[],issue:'changed'}
  const rows=priceRows(row,{vendor:'vr',year:'2027'}).filter(r=>r.kind==='list'&&r.url.split('#')[0]===vr27Url)
    .map(({sku,label,age,sex,amount,grade,genotype,page})=>({sku,label,age,sex,amount,grade,genotype,page,note:'本次下载的官方 PDF 与已核对版本完全一致。'}))
  return {rows,...period,verification:'sha256'}
 }
 if(src.parser==='jan'){
  if(day.slice(0,4)!=='2026')return {rows:[],year:2026,issue:'outOfDate'}
  if(createHash('sha256').update(bytes).digest('hex')!==janDigest)return {rows:[],issue:'changed'}
  const rows=priceRows(row,{vendor:'jan',year:'2026'}).map(({sku,label,age,sex,amount,grade,genotype,page})=>({sku,label,age,sex,amount,grade,genotype,page,note:'整份官方 PDF 与已核对版本逐字节一致。'}))
  return {rows,year:2026,verification:'sha256'}
 }
 return readOfficialHTML(bytes,src,day)
}
async function gather(src,row,q,env){
 let bytes,priorRequests=0,stage
 // Bound the complete image catalogue chain, including failover and retries,
 // below the desktop deadline so other suppliers' results remain available.
 const signal=src.parser==='bst'?AbortSignal.any([AbortSignal.timeout(55000),...(env.signal?[env.signal]:[])]):env.signal
 try{
  try{bytes=await env.request(src,signal)}
  catch(e){
   env.signal?.throwIfAborted()
   // Only a transport failure before receiving the catalogue can use the
   // second first-party hostname. An unreviewed page or redirect is final.
   const failure=asIssue(e)
   if(src.parser==='bst'&&src.url===bestestPage&&['timeout','offline'].includes(failure)){
    src={...src,url:bestestBackup}
   }else{
    // One bounded retry for transient CN HTML failures. Never retry refused
    // pages, certificates, cancellation, redirection or unrecognized content.
    if(!transient(e)||q.region!=='CN'||src.pdf||Date.now()>env.retryUntil)throw e
   }
   priorRequests++
   bytes=await env.request(src,signal)
  }
  if(src.parser==='bst'){
   for(const getSource of [layoutFor,imageFor]){
    env.signal?.throwIfAborted()
    let file
    try{file=getSource(bytes,src.url)}catch{throw fault('format')}
    if(!file)throw fault('changed')
    priorRequests++
    stage=file.asset
    try{bytes=await env.request(file,signal)}
    catch(e){
     signal.throwIfAborted()
     // A missing validator is inconclusive. Request the complete file once.
     // A contradictory validator or a TLS error can never authorize a quote.
     if(file.asset==='jpeg'&&e?.issue==='missingValidator')file={...file,unconditional:true}
     else if(!transient(e)||Date.now()>env.retryUntil)throw e
     priorRequests++
     bytes=await env.request(file,signal)
    }
   }
  }
 }catch(e){env.signal?.throwIfAborted();return {src,priorRequests,stage,issue:asIssue(e),rows:[]}}
 const checkedAt=env.now().toISOString()
 const day=chinaTime(checkedAt).slice(0,10)
 try{
  const data=await parseDocument(src,bytes,row,q,day,env.signal)
  const metadata={src,priorRequests,checkedAt,evidenceUrl:data.evidenceUrl,evidenceHash:data.evidenceHash,updatedAt:data.updatedAt||null,validFrom:data.validFrom,validTo:data.validTo,year:data.year??null,verification:data.verification||(src.pdf?'pdf':'html')}
  if(data.issue||!data.rows.length)return {...metadata,issue:data.issue||'format',rows:[]}
  if(q.year&&(String(data.year||'undated')!==q.year))return {...metadata,issue:data.year?'noYear':'undated',rows:[]}
  const match=filterRows(data.rows,q)
  if(match.issue||!match.rows.length)return {...metadata,rows:[],issue:match.issue||'noMatch'}
  return {...metadata,rows:match.rows}
 }catch(e){
  env.signal?.throwIfAborted()
  return {src,priorRequests,checkedAt,rows:[],issue:'format'}
 }
}
async function pool(list,workers,fn,signal){
 const results=[]
 let i=0
 await Promise.all(Array.from({length:Math.min(workers,list.length)},async()=>{
  while(i<list.length){signal?.throwIfAborted();const index=i++;results[index]=await fn(list[index])}
 }))
 return results
}
function describe(row,v,q,queriedAt,records){
 const source=byVendor[v],base=companySource(row,v)
 const summary={v,vendor:source.name,currency:source.currency,region:q.region,queriedAt,inquiry:inquiryFor(v,row.id),
  sourceTitle:source.name+' · '+row.name,url:base.url,urlLabel:base.urlLabel,updatedAt:null,checkedAt:null,
  requested:!!records.length,status:'需询价',count:0}
 if(!records.length)return {summary:{...summary,issue:'noSource',reason:base.reason},items:[]}
 const best=records.find(r=>r.rows.length)||records.find(r=>r.verification)||records[0]
 const issues=[...new Set(records.map(r=>r.issue).filter(Boolean))]
 const safe=!!best.verification&&!['format','changed'].includes(best.issue)
 const meta=r=>({sourceTitle:r.src.title,evidenceUrl:r.evidenceUrl,evidenceHash:r.evidenceHash,year:r.year??null,validFrom:r.validFrom,validTo:r.validTo,updatedAt:r.updatedAt||null,checkedAt:r.checkedAt||null,checkedAtBeijing:r.checkedAt?chinaTime(r.checkedAt):null,verification:r.verification})
 const items=records.flatMap(r=>r.rows.map(p=>({
  ...p,id:row.id,v,vendor:source.name,currency:source.currency,region:q.region,...meta(r),kind:'live',status:'官方标价',
  state:r.year?'官网价目':'官网价目 · 年份未标',queriedAt,checked:chinaTime(r.checkedAt).slice(0,10),url:r.src.url+(p.page?'#page='+p.page:''),urlLabel:'官方价目',
  sourceNote:r.verification==='etag'?'官网已确认价表原图未变。SHA-256 为经核对原件的摘要。':r.verification==='sha256'?'已比对整份官方价目文件。':'从本次读取的官方价目中按货号和规格匹配。'
 })))
 const failed=issues.filter(k=>!['noMatch','noYear','undated'].includes(k))
 const problem=failed[0]||issues[0]
 const detail=problem==='productOnly'&&v==='gpt'?'订购须知已确认货号，未列明对应的公开单价。':
  best.src.parser==='bst'&&['offline','timeout'].includes(problem)?(best.stage==='jpeg'?'报价原图读取失败。':best.stage==='layout'?'报价版面读取失败。':'两个官网目录入口均未成功读取。')+reasons[problem]:reasons[problem]
 const link=safe?{url:best.src.url,urlLabel:best.verification==='product'?(best.src.urlLabel||'官方产品页'):best.verification==='directory'?'官方报价入口':'官方价目'}:
  best.src.parser==='product'&&v!=='bst'?{url:source.url,urlLabel:'企业目录'}:{url:base.url,urlLabel:base.urlLabel}
 return {summary:{...summary,...meta(best),...link,count:items.length,status:items.length?'已查到':'需询价',
  issue:items.length?undefined:problem,reason:items.length?undefined:detail||reasons.noMatch,
  partial:items.length&&failed.length?'另有规格未核实，需询价。'+reasons[failed[0]]:undefined,
  requestedPages:records.reduce((n,r)=>n+1+(r.priorRequests||0),0),productCode:best.verification==='product'?best.src.sku||undefined:undefined},items}
}
export async function officialQuotes(args,{signal,request=publicDocument,now=()=>new Date(),panel=false}={}){
 signal?.throwIfAborted()
 const region=chooseMarket(args)
 if(args.includeCampus)throw Error('官网核价不包含院校参考价，请在快照中另查。')
 const q={...args,region},row=preciseStrain(args.strain)
 const queriedAt=now().toISOString(),ids=q.vendor?[q.vendor]:regionsForLive[region]
 const env={signal,request,now,retryUntil:Date.now()+30000}
 if(running>=5)throw Error('查询繁忙，请稍后重查。暂未核实的价格需询价。')
 running++
 try{
  // Start the longer multi-document check immediately. Preserve UI order.
  const work=ids.includes('bst')?['bst',...ids.filter(v=>v!=='bst')]:ids
  const groups=await pool(work,3,async v=>{
   const list=sourcesFor(row,v,q)
   let records=await pool(list,2,src=>gather(src,row,q,env),signal)
   // The next-year PDF is only eligible within its effective dates. When the SKU page
   // already has current terms it remains authoritative, even without an exact match.
   if(v==='vr'&&chinaTime(queriedAt).startsWith('2027-')&&(!q.year||q.year==='2027')&&
    (!records.length||records[0].issue==='outOfDate')&&priceRows(row,{vendor:'vr',year:'2027'}).some(p=>p.kind==='list')){
    const current=await gather({parser:'vr27',pdf:true,url:vr27Url,title:'维通利华 · 2027 年动物模型价格'},row,q,env)
    records=[{...current,priorRequests:records.reduce((n,r)=>n+1+(r.priorRequests||0),0)}]
   }
   return describe(row,v,q,queriedAt,records)
  },signal)
  signal?.throwIfAborted()
  groups.sort((a,b)=>Number(!a.items.length)-Number(!b.items.length)||ids.indexOf(a.summary.v)-ids.indexOf(b.summary.v))
  const all=groups.flatMap(g=>g.items),companies=groups.map(g=>g.summary)
  const offset=panel?0:q.offset??0,limit=panel?all.length:q.limit??20
  return {ok:true,mode:'live',name:row.name,strain:row.id,region,market:markets[region],queriedAt,completedAt:now().toISOString(),
   timezone:'Asia/Shanghai',queriedAtBeijing:chinaTime(queriedAt),total:all.length,offset,next:!panel&&offset+limit<all.length?offset+limit:undefined,
   items:all.slice(offset,offset+limit),companies,quoted:companies.filter(c=>c.count).length,
   contacted:companies.filter(c=>c.requested).length,needInquiry:companies.filter(c=>!c.count).length,
   notice:liveNotice+' inquiry 为公开咨询渠道，checkedOn 是资料核对日期。询价时列明电话、邮箱、入口、资料年份和核实限制。referenceUrl 仅供查看，禁止作现价。未经用户要求不要发送询价。requested=false 表示没有对应的已接入价目或产品页，未发起网络请求。产品页只供核实品系。查询时间使用 queriedAtBeijing，读取时间使用 checkedAtBeijing。未查得金额的企业一律写“需询价”。',
   action:all.length?undefined:'需询价。没有查到符合条件的官方单价，禁止沿用历史快照或填零。'}
 }finally{running--}
}
export {sourcesFor}
