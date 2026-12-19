import {notes,resolve,refs} from './catalog.js'
import {recommend} from './guide.js'
import {stringArg} from './scope.js'

export const sexes=['不限','雌','雄','各半','自定']
export const rollingOptions=['单一批次','分批入组']
export const fieldDefs={
 count:['目标总数',1,500],femaleTarget:['其中需雌鼠',0,500],existingF:['已有合格雌鼠',0,500],existingM:['已有合格雄鼠',0,500],
 weeks:['入组周龄',4,104],litter:['每成功窝出生数',1,20],success:['每组成功产窝率 %',1,100],survival:['可用率 %',1,100],eligible:['目标资格比例 %',1,100],
 confidence:['把握度 %',50,99],capacity:['每批可用繁育组数',1,500],interval:['批次间隔天数',1,365],lead:['准备及等待天数',0,120],
 quota:['获批的最大繁育组次',0,1000]
}
export const dateISO=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
export function shift(iso,days){
 const t=new Date(iso+'T00:00:00Z')
 if(!Number.isFinite(t.getTime())||t.toISOString().slice(0,10)!==iso)throw Error('日期无效，请使用 YYYY-MM-DD。')
 return new Date(t.getTime()+days*86400000).toISOString().slice(0,10)
}
export const demo=()=>({strain:'b6j',goal:'',count:24,sex:'各半',femaleTarget:12,existingF:0,existingM:0,weeks:8,litter:6,success:80,
 survival:90,eligible:100,confidence:90,capacity:10,interval:14,lead:7,quota:0,mode:'单一批次',date:shift(dateISO(),115)})
export const canPlan=row=>row?.curated&&['近交系','远交群'].includes(row.type)&&(!row.fertility||['icr','km','nih','swiss','nmri'].includes(row.id))
const integer=(name,value)=>{
 const [label,min,max]=fieldDefs[name]
 if(!Number.isSafeInteger(value)||value<min||value>max)throw Error(label+'应为 '+min+'–'+max+' 的整数。')
 return value
}
// Coefficients up to k-1 of the distribution of usable pups. Missing mass
// represents meeting the threshold. A failed breeding group contributes zero.
export function distribution(k,litter,success,p){
 const pmf=new Float64Array(litter+1)
 pmf[0]=1
 for(let j=0;j<litter;j++){
   for(let i=j+1;i>=1;i--)pmf[i]=pmf[i]*(1-p)+pmf[i-1]*p
   pmf[0]*=1-p
 }
 for(let j=0;j<=litter;j++)pmf[j]*=success
 pmf[0]+=1-success
 let prior=new Float64Array(k),next=new Float64Array(k)
 prior[0]=1
 return ()=>{
   let missing=0
   for(let i=0;i<k;i++){
     let x=0
     for(let j=0;j<=Math.min(i,litter);j++)x+=pmf[j]*prior[i-j]
     next[i]=x
     missing+=x
   }
   const temp=prior;prior=next;next=temp
   return Math.max(0,Math.min(1,missing))
 }
}
export function estimate({needs,litter,success,survival,eligible,confidence,capacity,quota}){
 const p=survival/100*eligible/100
 const q=success/100
 const goals=needs.filter(n=>n.n>0)
 const average=q*litter*p
 const expected=Math.max(0,...goals.map(g=>Math.ceil(g.n/(average*g.fraction)-1e-12)))
 if(!goals.length)return {average,expected:0,groups:0,bound:1,perBatch:1,projectedBorn:0}
 const fns=goals.map(g=>distribution(g.n,litter,q,p*g.fraction))
 let bound=0,groups=0,perBatch=0,quotaBound
 for(let i=1;i<=1000;i++){
   // Union bound is valid even though sex counts are dependent.
   const b=Math.max(0,1-fns.reduce((v,fn)=>v+fn(),0))
   if(i===capacity)perBatch=b
   if(i===quota)quotaBound=b
   if(!groups&&b+1e-12>=confidence/100){groups=i;bound=b}
   if(groups&&i>=Math.max(capacity,quota))break
 }
 return {average,expected,groups:groups||null,bound:groups?bound:null,perBatch,quotaBound,
  projectedBorn:groups?groups*q*litter:null}
}
export function plan(request,today=dateISO()){
 if(!request||typeof request!=='object')throw Error('请提供计划输入。')
 const row=resolve(stringArg(request.strain,'品系'))
 const goal=stringArg(request.goal,'研究目标',400,true)
 const screening=goal?recommend(goal):null
 const num=name=>integer(name,request[name])
 const count=num('count')
 const sex=request.sex
 if(!sexes.includes(sex))throw Error('请选择性别要求。')
 if(sex==='各半'&&count%2)throw Error('雌雄各半需要偶数总量，或改用自定比例。')
 const f=sex==='雌'?count:sex==='各半'?count/2:sex==='自定'?num('femaleTarget'):0
 if(f>count)throw Error('雌鼠目标不能超过总数。')
 const existingF=integer('existingF',request.existingF??0),existingM=integer('existingM',request.existingM??0)
 const needs=sex==='不限'?[{sex:'不限',n:Math.max(0,count-existingF-existingM),fraction:1}]:
  [{sex:'雌',n:Math.max(0,f-existingF),fraction:0.5},{sex:'雄',n:Math.max(0,count-f-existingM),fraction:0.5}]
 const gap=needs.reduce((s,g)=>s+g.n,0)
 const date=stringArg(request.date,'首次入组日期',10)
 if(!/^(20\d{2})-\d\d-\d\d$/.test(date)||shift(date,0)!==date)throw Error('请提供有效的首次入组日期。')
 const weeks=num('weeks')
 const warnings=[]
 const base={strain:row.name,id:row.id,date,weeks,count,sex,existingF,existingM,used:count-gap,gap,needs,screening:screening?{suggestions:screening.matches.map(m=>m.name),prompt:screening.prompt}:undefined,
  warnings,notice:notes.planning,sources:[refs[0][1],refs[1][1],row.offers[0]?.url].filter(Boolean)}
 if(date<today)warnings.push('首次入组日期已过。')
 if(screening&&!screening.matches.some(m=>m.id===row.id))warnings.push('所选条目未命中该目标的候选。先核对选型依据，排期不证明适用。')
 if(request.stockOnly===true&&(request.existingF==null||request.existingM==null))throw Error('只核库存需要同时填写 existingF 和 existingM，无存量时请明确填 0。')
 if(request.stockOnly===true&&gap)return {...base,status:'库存不足',schedule:[],action:'现有合格动物未覆盖需求。仅核库存，未推算新增组次和排期。'}
 if(!gap)return {...base,status:'已覆盖',groups:0,schedule:[],action:'现有合格动物数已覆盖需求，不需新增繁育。确认年龄、窝别与来源。'}
 if(!canPlan(row))return {...base,status:'需专门复核',action:row.fertility||row.caution,review:['确认完整品系、遗传和免疫背景','核实生育记录、授权、交付方式和年龄范围','向动物中心提交需求缺口，评估外购或共享资源'],schedule:[]}
 const mode=request.mode??'单一批次'
 if(!rollingOptions.includes(mode))throw Error('请选择单一批次或分批入组。')
 const capacity=num('capacity'),lead=num('lead'),quota=integer('quota',request.quota??0)
 const interval=mode==='分批入组'?num('interval'):0
 const options={litter:num('litter'),success:num('success'),survival:num('survival'),eligible:num('eligible'),confidence:num('confidence'),capacity,quota}
 const m=estimate({...options,needs})
 const {groups}=m
 const formula='每组至多一窝。成功窝大小按输入固定，每只依次计入可用率、资格比例和性别比例。组间独立，分性别用联合界估计同时达标概率下限。'
 const data={...base,...m,assumptions:{...options,mode,lead,interval},formula}
 if(!groups){
   warnings.push('在 1,000 组次的计算范围内未达到所选把握度。请复核输入和替代来源，不能据此扩大繁育。')
   return {...data,status:'超出计算范围',schedule:[]}
 }
 if(quota>0&&groups>quota)warnings.push('超出获批组次上限。请先复核需求、可共享资源及审批范围。')
 if(!quota)warnings.push('尚未填报获批组次上限。数量和雌雄拆分仍需动物中心核准。')
 const single=mode==='单一批次'
 if(single&&groups>capacity)warnings.push('单批容量不足。固定日龄与入组日相同时，多批动物不能直接合并。')
 const waves=single?1:Math.ceil(groups/capacity)
 if(waves>52)warnings.push('超过 52 批，暂不生成日程。请复核需求和设备容量。')
 const start=shift(date,-weeks*7-20-lead)
 if(start<today)warnings.push('按当前假设已错过准备日期。请评估延后入组或使用已有合格动物。')
 if(!single&&waves>1)warnings.push('按批平移入组日期。这里估计所有批次合计达标概率，各批数量不保证相等。需平衡分组并处理批次效应。')
 if(!single&&waves>1&&interval<lead+20+21)warnings.push('批次可能占用重叠笼位。每批容量按独立资源计算，未假设重复使用同一繁育组。')
 if(options.eligible<100||sex!=='不限')warnings.push('请预先确认未入组仔鼠的合规安排，避免为凑比例过量繁育。')
 const invalid=!!(quota&&groups>quota)||single&&groups>capacity||waves>52||start<today
 const schedule=[]
 if(!invalid)for(let i=0;i<waves;i++){
   const entry=shift(date,i*interval),birth=shift(entry,-weeks*7)
   const birthFrom=shift(birth,-1),birthTo=shift(birth,1)
   schedule.push({batch:i+1,groups:Math.min(capacity,groups-i*capacity),start:shift(birth,-20-lead),
    birthFrom,birthTo,weanFrom:shift(birthFrom,21),weanTo:shift(birthTo,21),entry})
 }
 return {...data,status:invalid?'约束不满足':quota?'待复核草案':'容量模拟',waves,start,schedule,
  timeline:'按目标周龄倒推，等待天数另计。示意妊娠 19–21 天，断奶约出生后 21 天。断奶已含在入组年龄内。实际日龄和健康状况需逐只确认。',
  review:['优先评估替代、共享和已有动物。确认样本量依据与实际可用比例。','按成功窝、可用仔数和日期更新本中心记录。达到目标时停止新增。','核对窝别、性别、批次、随机化、笼位、审批和福利终点。']}
}
