// The published rate sheet is an image. Read the current page, its public
// layout and verify the original JPEG on every request. Never execute the site's JS.
import {createHash} from 'node:crypto'
import {parse,parseFragment} from 'parse5'
export const bestestPage='https://bestest100.com/cpmlyjgb'
export const bestestBackup='https://www.bestest100.com/cpmlyjgb'
const origin='https://nwzimg.wezhan.cn'
const layout=origin+'/pubsf/10284/10284135/cdn-static-pages/pages/pc/509215_zh-cn.html.Body.js?version='
const sheet=origin+'/contents/sitefiles2056/10284135/images/54820684.jpg'
const digest='ff147f99e4f0c2c2f6a975480e39e0c2c3c6779115e1df291ac662978e1d4358'
// Strong HTTP validator observed on two independently downloaded copies of
// this exact HTTPS resource, both matching the reviewed size and SHA-256.
// Revalidate that representation only. Never treat a tag as a content hash.
const sheetTag='"8BA79E314CD678230E1F5A62BFDD8571"'
export const unchangedSheet=Symbol('Bestest reviewed JPEG revalidated')
export function sheetValidator(src){
 return src.asset==='jpeg'&&src.url===sheet&&!src.unconditional?sheetTag:undefined
}
const period={year:2025,validFrom:'2025-01-01',validTo:null,updatedAt:null}
const group=['0-2周','3-5周','6-8周','>8周']
const inbred=['0-2周','3-5周','6-8周','9-10周','11-12周']
const table={
 km:['KM',group,[14,18,20,22]],nih:['NIH',group,[14,18,20,22]],icr:['ICR',group,[14,18,20,22]],
 b6:['C57BL/6',inbred,[26,38,42,52,62]],balb:['BALB/c',inbred,[25,37,40,50,60]],
 scid:['SCID',['3-5周','6-10周'],[150,200]],nodscid:['NOD SCID',['3-5周','6-10周'],[200,250]],
 nude:['BALB/c Nude',['3-5周','6-8周','>8周'],[100,110,115]],
 bndg:['B-NDG',['5周','6周','7周','8周'],[275,285,295,305]]
}
export function bestestFor(id){
 if(Object.hasOwn(table,id))return {v:'bst',parser:'bst',url:bestestPage,title:'珠海百试通 · 产品目录与价格表'}
}
const decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b)
const attr=(n,key)=>n.attrs?.find(a=>a.name===key)?.value
function nodes(n,tag){
 const found=[],stack=[n]
 let count=0
 while(stack.length){
  if(++count>65000)throw Error('layout size')
  const v=stack.pop()
  if(v.tagName===tag)found.push(v)
  if(v.childNodes)for(const child of v.childNodes)stack.push(child)
 }
 return found
}
export function layoutFor(bytes,referer=bestestPage){
 const doc=parse(decode(bytes))
 const titles=nodes(doc,'title')
 if(titles.length!==1||titles[0].childNodes[0]?.value?.trim()!=='产品目录与价格表-珠海百试通生物科技有限公司')return
 const entries=nodes(doc,'script').map(n=>attr(n,'src')).filter(s=>s?.startsWith(layout))
 if(entries.length!==1)return
 const v=entries[0].slice(layout.length)
 if(/^\d{14}$/.test(v))return {url:layout+v,asset:'layout',v:'bst',referer}
}
export function imageFor(bytes,referer=bestestPage){
 // Limit parsing to the one previously reviewed component. A template or
 // asset change must be reviewed before any transcribed number may be used.
 const markup=decode(bytes).replace(/\\u([a-f0-9]{4})/ig,(_,n)=>String.fromCharCode(parseInt(n,16))).replaceAll('\\"','"').replaceAll('\\r\\n','\n')
 const matches=Array.from(markup.matchAll(/<img\s[^<>]{1,1800}>/gi)).filter(m=>m[0].includes('img_smv_con_5_42'))
 if(matches.length!==1)return
 const [node]=nodes(parseFragment(matches[0][0]),'img')
 if(!node||attr(node,'id')!=='img_smv_con_5_42'||attr(node,'src')!==sheet.slice(6)||attr(node,'srcset')||attr(node,'hidden')!=null)return
 if(attr(node,'style')?.replace(/\s/g,'')!=='width:822px;height:1208px;')return
 return {url:sheet,asset:'jpeg',v:'bst',referer}
}
export function readBestest(bytes,id,day){
 const confirmed=bytes===unchangedSheet
 if(!Object.hasOwn(table,id)||!confirmed&&(bytes.length!==2140758||createHash('sha256').update(bytes).digest('hex')!==digest))return {rows:[],issue:'changed'}
 if(day<period.validFrom)return {...period,rows:[],issue:'outOfDate'}
 const [label,ages,amounts]=table[id]
 const note=(confirmed?'官网确认原图未变。':'本次已核对完整原图。')+'2025 版未注明截止日。执行价、包装及运输费请再向供方确认。'
 const rows=ages.map((age,i)=>({label,sku:'',age,sex:'雌雄同价',grade:'SPF',amount:amounts[i],note}))
 return {...period,rows,verification:confirmed?'etag':'sha256',evidenceUrl:sheet,evidenceHash:digest}
}
