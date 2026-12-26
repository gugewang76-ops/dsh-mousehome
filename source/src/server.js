import { stats,checked,notes,index,resolve,find,summaryOf,sampleOf,priceRows,vendors,markets,stockLinks,resources,papersLabel,paperUrl,general,refs,vendorSummary,evidenceOptions } from './catalog.js'
import { recommend,experimentsFor,studyPreview } from './guide.js'
import { lessonsFor,lessonPreview } from './knowledge.js'
import { reviewed } from './reading.js'
import { plan,fieldDefs,sexes,rollingOptions } from './planner.js'
import { key,guard } from './scope.js'
import {officialQuotes} from './quote-engine.js'
import {inquiryFor} from './domestic-inquiry.js'
import {quoteRoute} from './quote-markets.js'
const text=(description,maxLength=160)=>({type:'string',description,minLength:1,maxLength})
const pick=(description,values)=>({type:'string',description,enum:values})
const int=(description,minimum,maximum)=>({type:'integer',description,minimum,maximum})
const object=(properties,required=[])=>({type:'object',properties,required,additionalProperties:false})
const strain=text('明确的品系名、ID、供应商编号或 JAX:000664 形式的货号。')
const goal=text('低风险、非感染性研究的正向主要终点。不要发送个人或项目标识。',400)
const paging={offset:int('跳过的记录条数，默认 0。',0,100000),limit:int('返回条数，默认 8，至多 20。',1,20)}
const output={schema:{type:'string'},render:(_args,v)=>[{type:'text',text:v}]}
function page(items,{offset=0,limit=8}){
 return {total:items.length,offset,next:offset+limit<items.length?offset+limit:undefined,items:items.slice(offset,offset+limit)}
}
// Code-mode callers can supply catalog IDs and displayed age labels directly.
// Keep one documented schema and canonicalize only lossless alternate forms.
function normaliseCall(name,args){
 if(!args||typeof args!=='object'||Array.isArray(args))return args
 const a={...args}
 if(['lookup','papers','prices','plan'].includes(name)&&Object.hasOwn(a,'id')){
   const field=name==='lookup'?'query':'strain'
   if(Object.hasOwn(a,field))throw Error('品系参数重复。请只传 '+field+'，不要同时传 id。')
   const id=typeof a.id==='string'&&a.id.length<=160?a.id.trim().toLowerCase():''
   if(!id||!index.has(id))throw Error('id 只接受图鉴返回的品系 ID。名称或货号请使用 '+field+'。')
   a[field]=id
   delete a.id
 }
 if(name==='plan'&&a.sex==='雌雄各半')a.sex='各半'
 if(name==='prices'){
   if(typeof a.vendor==='string'){
    const matched=vendors.find(v=>v.name===a.vendor||v.full===a.vendor)
    if(matched)a.vendor=matched.id
   }
   if(a.mode==='live'||a.mode==='snapshot'){
    if(Object.hasOwn(a,'live'))throw Error('请只传 live 选择实时或快照。')
    a.live=a.mode==='live'
    delete a.mode
   }
   if(Number.isSafeInteger(a.year))a.year=String(a.year)
   if(Object.hasOwn(a,'age')){
     if(Object.hasOwn(a,'weeks'))throw Error('周龄参数重复。请只传整数 weeks。')
     const m=typeof a.age==='string'&&a.age.length<=24&&/^([1-9]\d{0,2})\s*(?:周龄?|weeks?|w)$/i.exec(a.age.trim())
     if(!m)throw Error('请用 weeks 提供单个整数周龄。日龄、周龄范围和无单位的 age 不能自动换算。')
     a.weeks=Number(m[1])
     delete a.age
   }
 }
 return a
}
function validate(args,schema){
 if(!args||typeof args!=='object'||Array.isArray(args))throw Error('请提供对象参数。')
 for(const k of schema.required)if(!Object.hasOwn(args,k))throw Error('缺少必填项 '+schema.required.filter(f=>!Object.hasOwn(args,f)).join('、')+'。可用参数 '+Object.keys(schema.properties).join('、'))
 for(const [k,v] of Object.entries(args)){
   if(!Object.hasOwn(schema.properties,k))throw Error('包含未知参数。可用参数 '+Object.keys(schema.properties).join('、'))
   const p=schema.properties[k]
   if(p.type==='integer'&&(!Number.isSafeInteger(v)||v<p.minimum||v>p.maximum))throw Error(k+' 请输入 '+p.minimum+' 至 '+p.maximum+' 的整数。')
   if(p.type==='string'){
     if(typeof v!=='string'||!v.trim()||v.length>(p.maxLength??160)||(p.enum&&!p.enum.includes(v)))throw Error(k+(p.enum?' 请使用以下文字选项之一 '+p.enum.join('、'):' 需要有效文本。'))
     guard(v)
   }
   if(p.type==='boolean'&&typeof v!=='boolean')throw Error(k+' 需要布尔值。')
 }
}
const fullPlanFields=['litter','success','survival','eligible','confidence','capacity','lead']
const definitions=[]
function define(name,description,parameters,fn){
 definitions.push({name:'mousehome_'+name,description,parameters,output,async execute(args,{signal}={}){
   signal?.throwIfAborted()
   try{
     args=normaliseCall(name,args)
     const schema=name==='plan'?{...parameters,required:[...parameters.required,...(args?.stockOnly===true?['existingF','existingM']:fullPlanFields)]}:parameters
     validate(args,schema)
     const data=await fn(args,{signal})
     return JSON.stringify({ok:true,...(data.mode==='live'?{}:{checked}),...data})
   }
   catch(e){return JSON.stringify({ok:false,message:e instanceof Error?e.message:'输入有误，请核对。'})}
 }})
}
define('lookup','用 query 传品系名、图鉴 id 或 RRID。按实验小鼠品系、别名、RRID、用途或货号查背景、免疫表型、照护、性成熟、生育力、研究寿命、照片和来源。匹配多条时先确认，再把 ID 传给 query。仅限常规非感染性研究。',object({
 query:strain,vendor:pick('供应方 ID，可单独列出其关联条目。',vendors.map(v=>v.id)),
 evidence:pick('限定证据类型。'+evidenceOptions.map(([code,name])=>code+' '+name).join('，'),evidenceOptions.map(v=>v[0])),...paging
}),a=>{
 if(!a.query&&!a.vendor&&!a.evidence)throw Error('请提供搜索词、供应方编号或资料类型。')
 const matches=find(a.query??'',a),result=page(matches.map(x=>({...summaryOf(x),suppliers:x.vendors})),a)
 let row
 if(a.query)try{
   const resolved=resolve(a.query)
   if(matches.includes(resolved))row=resolved
 }catch{}
 return {...result,detail:row?sampleOf(row):undefined,general:row?.curated?{scope:'以下为物种层面参考，不得替代品系数据。',...general,refs}:undefined,
  coverage:stats,notice:[notes.availability,notes.evidence],prompt:!matches.length?'未匹配当前条件，请核对筛选、货号或查询 IMSR。':!row?'按 ID 查看详情。比较前应核对亚系和来源。':undefined}
})
define('recommend','从常规非感染性的小鼠研究目标筛选候选。默认只用插件数据，不自动请求外部页面。识别自然语言、细胞系与观察指标。返回候选条件、实验介绍、预计实验周期及起止条件、设计、对照、非预期结果与核对项、参考链接。不要用于感染、病原体、毒素或高风险研究。',object({goal},['goal']),a=>recommend(a.goal))
define('prices','查实验小鼠官方实时报价用 {"strain":"b6j","region":"CN","weeks":8,"sex":"雌","live":true}。默认市场中国大陆，企业可用 vr、lncs、bst 或公司名。实时取官网，逐家列金额或需询价、来源网址、官网更新日和查询时间。需询价时请列 inquiry 内的入口、电话、邮箱及限制，勿发送询价。年份不指定可含有效期未标页。US-CA 是美加。只查本地、禁止联网或查历史时 live=false，不作现价。',object({
 live:{type:'boolean',description:'明确需要官网核价时设为 true。false 或省略只查本地快照，不访问网络。'},
 grade:text('可选，精确等级，如 SPF、VAF/SPF、Elite/SPF。',45),
 strain,region:pick('市场代号，CN 为中国大陆，INTL 为 JAX 国际价。',Object.keys(markets)),vendor:pick('供应商 ID，可按企业名选定，省略可跨厂商查看。',vendors.flatMap(v=>[v.id,v.name,v.full]).filter((x,i,a)=>x&&a.indexOf(x)===i)),
 year:pick('目录年份，undated 只选无年份价目。未指定时请省略此参数。',[...new Set(['2025','2026','2027',String(new Date().getUTCFullYear()),String(new Date().getUTCFullYear()+1),'undated'])]),
 weeks:int('指定周龄，仅匹配明确覆盖该周龄的规格。',1,156),sex:pick('指定性别，包含明确雌雄同价的规格。',['雌','雄']),
 buyer:pick('JAX 客户类别，包含未分客户类型的报价。',['商业','非营利']),includeCampus:{type:'boolean',description:'是否附加院校参考的区域资料，默认关闭。'},...paging
},['strain']),(a,{signal})=>{
 if(a.live)return officialQuotes(a,{signal})
 const row=resolve(a.strain)
 const prices=priceRows(row,a)
 return {mode:'snapshot',name:row.name,...page(prices,a),suppliers:stockLinks(row).filter(r=>(!a.vendor||a.vendor===r.v)&&(!a.region||a.region===vendors.find(v=>v.id===r.v)?.region||a.region==='INTL'&&r.v==='jax')&&(a.includeCampus||r.kind!=='campus')).slice(0,10).map(o=>({...o,vendor:vendors.find(v=>v.id===o.v)?.name})),
  markets,notice:'公开版不附批量价格快照，本次未实时核价。查询官网请明确设置 live=true。'+notes.price+' 如有 sourceTitle，金额来自所列快照。url 是身份核对入口，不能作为报价凭证，备用入口也不能核价。单位为每只原币。有效期未标的、未来的、院校参考的分别标记。核实完整基因型和对照角色。',action:prices.length?undefined:'未匹配有效规格，请确认过滤条件或向供方询价，不得将空值计作零。'}
})
define('papers','用 strain 传品系或图鉴 id。第 n 条起传 offset=n-1，limit 为条数。获取品系相关 PubMed 论文出处、原始研究、背景文献与厂商文章线索。可返回 pmcUrl 全文与 doiUrl 出版商入口。区分题名或摘要匹配，未核实的货号不作具体使用证明。',object({strain,...paging},['strain']),a=>{
 const x=resolve(a.strain)
 return {name:x.name,term:x.term,search:x.searchUrl,...page(x.papers.map(p=>({...p,url:paperUrl(p),level:papersLabel[p.where]})),a),notice:notes.evidence}
})
define('resources','用 kind=knowledge 查饲养、繁育、遗传、福利等小鼠知识，experiments 查实验介绍、预计实验周期、非预期结果及简短设计，resources 查机构、vendors 查供应商。query 传问题、名称或条目 ID。查官方实验小鼠资源库、设计与福利指南、供应机构或覆盖统计。严格按 urlLabel 说明入口用途，使用工具返回的完整网址。供应商 ID 可用于过滤报价。',object({
 kind:pick('knowledge 为小鼠知识，experiments 为实验介绍，resources 为机构资源，vendors 为供应方，coverage 为本版统计。',['resources','vendors','coverage','knowledge','experiments']),query:text('可选，名称、地区代号、知识问题、实验目标或返回的条目 ID。'),...paging
}),a=>{
 const kind=a.kind??'resources'
 if(kind==='coverage')return {stats,knowledge:lessonsFor().length,experiments:experimentsFor().length,reviewed,notice:notes.availability}
 if(kind==='knowledge'||kind==='experiments'){
  const learning=kind==='knowledge'
  const hits=learning?lessonsFor(a.query):experimentsFor(a.query)
  const list=page(hits.map(learning?lessonPreview:studyPreview),a)
  return {kind,checked:reviewed,...list,detail:a.query&&hits[list.offset]||undefined,
   notice:!hits.length?'没有对应条目。请补充正向研究终点或在索引中选择。':'detail 对应本页第一条，其他条目请用其 id 作为 query。仅供学习和设计讨论，请遵照本机构批准的方案与兽医要求。'}
 }
 const q=key(a.query)
 return {kind,markets,counts:kind==='vendors'?'coverage 中 profiles 为关联图鉴数，entries 含扩展条目，list 为厂商标价规格，campus 为院校参考规格。零表示本包未附该资料。':undefined,...page((kind==='vendors'?vendors.map(v=>({...v,coverage:vendorSummary[v.id],inquiry:inquiryFor(v.id)})):resources).filter(o=>!q||key(Object.values(o).join(' ')).includes(q)),a),notice:notes.availability}
})
const numeric=Object.fromEntries(Object.entries(fieldDefs).map(([k,vals])=>[k,int(...vals)]))
define('plan','用 strain、count、sex（雌雄各半传“各半”）、weeks、date，合格雌雄库存分别传 existingF、existingM。仅核库存加 stockOnly=true。完整计划另必填 litter、success、survival、eligible、confidence、capacity、lead，百分比用整数。不代填缺失值。为常规、低风险小鼠群体估算繁育需求缺口、组次、容量、时间窗和 3R 核对点。先收集本中心历史参数。特殊品系仅作需求复核。切勿代替伦理或统计设计。',object({
 strain,goal:{...goal,description:'可选的科学研究终点。仅核对存量或日历时请省略，不要把核对存量当作研究终点。'},...numeric,date:text('首次入组日期 YYYY-MM-DD。',10),sex:pick('目标性别，各半要求偶数，自定另填 femaleTarget。',sexes),
 stockOnly:{type:'boolean',description:'只核对存量和缺口，另必填 existingF、existingM，不估算新增组次与排期。'},mode:pick('分批入组时需另填 interval。',rollingOptions)
},['strain','count','sex','weeks','date']),a=>plan(a))
// The DSH host admits the owner and verifies request origin before exact route dispatch.
export function officialRoute(){
 const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}})
 const allowed=['strain','region','vendor','year','weeks','sex','grade','buyer']
 const schema=definitions.find(t=>t.name==='mousehome_prices').parameters
 return {path:quoteRoute,methods:['POST'],requestBody:'buffered',async fetch(request){
  if(request.method!=='POST'||request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reply({ok:false,message:'需要 JSON 查询。'},415)
  if(Number(request.headers.get('content-length'))>3072)return reply({ok:false,message:'请求过长。'},413)
  try{
   const raw=await request.text()
   if(raw.length>2048)return reply({ok:false,message:'请求过长。'},413)
   const query=JSON.parse(raw)
   if(!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!allowed.includes(k)))throw Error('不支持的查询字段。')
   const args=normaliseCall('prices',query)
   validate(args,schema)
   return reply(await officialQuotes(args,{signal:request.signal,panel:true}))
  }catch(e){
   const message=e instanceof SyntaxError?'查询格式无效。':e?.name==='AbortError'?'已取消查询。':(e?.message?.slice(0,135)||'暂时无法核价，需询价。')
   return reply({ok:false,message},400)
  }
 }}
}
export {definitions,stats}
