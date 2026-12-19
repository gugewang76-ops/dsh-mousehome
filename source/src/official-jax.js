import {priceRows} from './catalog.js'
// Only a byte buffer from the fixed JAX price-list endpoint is accepted. No PDF
// action, annotation, link, rendering, external font or embedded file is used.
async function readLines(doc,n,signal){
 signal?.throwIfAborted()
 const page=await doc.getPage(n)
 try{
  const tokens=(await page.getTextContent()).items.filter(t=>t.str?.trim()).map(t=>({x:t.transform[4],y:t.transform[5],str:t.str.trim()}))
  if(tokens.length>4000||tokens.some(t=>t.str.length>640))throw Error('layout')
  const lines=[]
  for(const t of tokens.sort((a,b)=>b.y-a.y||a.x-b.x)){
   if(!lines.length||Math.abs(t.y-lines.at(-1).y)>7)lines.push({y:t.y,items:[]})
   lines.at(-1).items.push(t)
  }
  return lines.map(l=>l.items.sort((a,b)=>a.x-b.x).map(t=>t.str).join(' ').replace(/\s+/g,' ').trim()).filter(l=>l&&!l.includes('PriceList')&&!l.includes('/Pricelist'))
 }finally{page.cleanup()}
}
const stockId=line=>line.replace(/\s/g,'').match(/^STOCKNUMBER(\d{6})$/)?.[1]
const money=/^\$\d{1,3}(?:,\d{3})*\.\d{2}$|^\$\d{1,6}\.\d{2}$/
const cleanName=s=>s.replace(/[^\p{L}\p{N}\s.,()_/<>=:–+?~-]/gu,'').trim().slice(0,175)
function decodeTiers(lines,row){
 let columns=2,reading=false,identified=false,available=false,genotype='',name=''
 const rows=[]
 for(const [page,l] of lines){
  const compact=l.replace(/\s/g,'')
  if(compact.startsWith('STRAINNAME')){
   name=cleanName(l.replace(/^S\s*T\s*R\s*A\s*I\s*N\s*N\s*A\s*M\s*E\s*/,''))
   identified=!!name
   continue
  }
  if(/^Standard Supply /.test(l)){available=true;genotype='';columns=2;reading=false;continue}
  if(l.startsWith('Genotype ')){genotype=cleanName(l.slice(9));columns=2;reading=false;continue}
  if(l.startsWith('Pricing ')){
   if(l!=='Pricing Commercial Not-for-Profit')throw Error('buyer')
   columns=4;reading=false;continue
  }
  if(l.startsWith('Price ')){
   if(!(identified&&available)||l!=='Price'+' Female Male'.repeat(columns/2))throw Error('header')
   reading=true;continue
  }
  const m=l.match(/^(\d{1,4}) Weeks (.+)$/)
  if(m){
   if(!reading)throw Error('missing header')
   const week=Number(m[1]),nums=m[2].replace(/\$\s+/g,'$').split(' ')
   if(nums.length!==columns||nums.some(z=>z!=='N/A'&&!money.test(z)))throw Error('column count')
   if(week<1||week>156)continue
   for(const [i,val] of nums.entries()){
    if(val==='N/A')continue
    const amount=Number(val.substring(1).replaceAll(',',''))
    if(amount>0)rows.push({sku:row.jax,label:name,genotype,age:week+'周',grade:'见供方报告',page,
     buyer:columns===4?(i<2?'商业':'非营利'):'',sex:i%2?'雄':'雌',amount})
   }
   continue
  }
  if(/\$|N\/A|Weeks|STOCKNUMBER/.test(compact))throw Error('unexpected columns')
  if(!reading&&genotype)genotype=cleanName(genotype+' '+l)
  else if(identified&&!available)name=cleanName(name+' '+l)
 }
 return rows
}
export async function readJax(bytes,row,q,day,signal){
 const {getDocument}=await import('unpdf/pdfjs')
 signal?.throwIfAborted()
 const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,
  disableAutoFetch:true,disableRange:true,disableStream:true,stopAtErrors:true,verbosity:0,isOffscreenCanvasSupported:false,
  useWorkerFetch:false,maxImageSize:1000000})
 const stop=()=>{void task.destroy().catch(()=>{})}
 signal?.addEventListener('abort',stop,{once:true})
 try{
  const doc=await task.promise
  if(doc.numPages>1600)throw Error('pdf length')
  const pages=new Map()
  async function page(n){
   if(n<1||n>doc.numPages)return []
   if(!pages.has(n))pages.set(n,await readLines(doc,n,signal))
   return pages.get(n)
  }
  const first=(await page(1)).join(' ')
  const market=q.region==='INTL'?'International':'U.S. & Canada'
  const y=first.match(/JANUARY (20\d{2}) - DECEMBER \1 JAX MICE,/)
  if(!y||!first.includes('The Jackson Laboratory')||!first.includes('Pricing: '+market)||!first.includes('Current Year'))throw Error('market or year')
  const year=Number(y[1])
  if(String(year)!==day.slice(0,4))return {year,issue:'outOfDate',rows:[]}
  // The old directory only supplies a page hint. All amounts and age bands are
  // re-read from the response, validated against the full six-digit stock ID.
  const hints=priceRows(row,{region:q.region,vendor:'jax',year:String(year)}).map(r=>r.page)
  const hint=hints.length?Math.min(...hints):1
  let start=0,index=-1
  for(const off of [0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6,-7,7,-8,8]){
   const n=hint+off,block=await page(n)
   const j=block.findIndex(l=>stockId(l)===row.jax)
   if(j>=0){start=n;index=j;break}
  }
  if(!start)return {year,rows:[],issue:'noMatch'}
  const lines=[]
  let ended=false
  outer:for(let n=start;n<=Math.min(start+13,doc.numPages);n++){
   const block=await page(n)
   for(const l of block.slice(n===start?index+1:0)){
    if(stockId(l)){ended=true;break outer}
    lines.push([n,l])
   }
   if(n===doc.numPages)ended=true
  }
  if(!ended)throw Error('truncated')
  return {year,validFrom:year+'-01-01',validTo:year+'-12-31',rows:decodeTiers(lines,row)}
 }finally{
  signal?.removeEventListener('abort',stop)
  await task.destroy().catch(()=>{})
 }
}
