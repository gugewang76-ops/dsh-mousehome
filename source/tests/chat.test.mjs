import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {definitions} from '../src/server.js'
import {demo} from '../src/planner.js'

const call=async (name,args)=>JSON.parse(await definitions.find(d=>d.name==='mousehome_'+name).execute(args))
const only={strain:'C57BL/6J',count:24,sex:'各半',weeks:8,date:'2027-06-01',stockOnly:true,existingF:12,existingM:12}

test('Desktop RRID and code-mode ID lookup keep the same paper ordering',async()=>{
 const strain=await call('lookup',{query:'RRID:IMSR_JAX:000664'})
 assert.equal(strain.detail.id,'b6j')
 const q=Object.freeze({id:strain.detail.id,offset:6,limit:2})
 const data=await call('papers',q)
 assert.deepEqual(data,await call('papers',{strain:'b6j',offset:6,limit:2}))
 assert.deepEqual(data.items.map(p=>[p.pmid,p.pmcid]),[['33105070','PMC7681063'],['20811634','PMC2928290']])
 assert.equal((await call('lookup',{id:'b6j'})).detail.id,'b6j')
 for(const a of [{id:'b6j',strain:'b6n'},{id:'b6j',strain:'b6j'},{id:''},{id:16},{id:'db/db'},{id:'__proto__'},{id:'b6j',extra:1}]){
  assert.equal((await call('papers',a)).ok,false)
 }
})
test('Desktop numeric year and single week labels retain all price filters',async()=>{
 for(const region of ['CN','US-CA']){
  const canonical=await call('prices',{strain:'b6j',year:'2026',weeks:8,sex:'雌',region})
  assert.equal(canonical.ok,true)
  for(const age of ['8周','8 周龄','8 weeks']){
   assert.deepEqual(await call('prices',{strain:'b6j',year:2026,age,sex:'雌',region}),canonical)
   assert.deepEqual(await call('prices',{id:'b6j',year:'2026',age,sex:'雌',region}),canonical)
  }
 }
 const noPrice=await call('prices',{strain:'b6j',year:2026,region:'CN',age:'155周',sex:'雌'})
 assert.equal(noPrice.total,0)
 assert.match(noPrice.action,/询价/)
 for(const q of [{year:2026.5},{year:1900},{weeks:'8'},{age:'8天'},{age:8},{age:'8'},{age:'6-8周'},{age:'157周'},{age:'8周',weeks:9},{region:'海外'},{sex:'每只'}]){
   assert.equal((await call('prices',{strain:'b6j',...q})).ok,false,JSON.stringify(q))
 }
})
test('Stock-only plan can verify each sex without inventing reproductive parameters',async()=>{
 const ok=await call('plan',only)
 assert.equal(ok.status,'已覆盖')
 assert.deepEqual([ok.existingF,ok.existingM,ok.used,ok.gap,ok.groups],[12,12,24,0,0])
 assert.deepEqual(ok.schedule,[])
 assert.deepEqual(await call('plan',{...only,sex:'雌雄各半'}),ok)
 const gap=await call('plan',{...only,existingF:15,existingM:9})
 assert.deepEqual([gap.status,gap.used,gap.gap,gap.groups],['库存不足',21,3,undefined])
 assert.deepEqual(gap.schedule,[])
 const {existingM,...noMale}=only
 assert.equal((await call('plan',noMale)).ok,false)
 assert.equal((await call('plan',{...only,stockOnly:'true'})).ok,false)
 assert.equal((await call('plan',{...only,sex:'mixed'})).ok,false)
 const {goal,...full}=demo()
 assert.equal((await call('plan',full)).groups,9)
})
test('Tool errors name the contract in a single response and keep user values out',async()=>{
 const full=await call('plan',{strain:'b6j'})
 assert.equal(full.ok,false)
 for(const k of ['count','sex','weeks','date','litter','success','survival','eligible','confidence','capacity','lead','existingF','existingM'])assert.ok(full.message.includes(k),k)
 const bad=await call('prices',{strain:'b6j',unrecognisedInput:'private content'})
 assert.equal(bad.ok,false)
 assert.match(bad.message,/weeks/)
 assert.doesNotMatch(bad.message,/private content|unrecognisedInput/)
 const doc=readFileSync(new URL('../../skills/mousehome/SKILL.md',import.meta.url),'utf8')
 for(const d of definitions)assert.ok(doc.includes(d.name))
 for(const k of ['stockOnly','existingF','existingM','offset','weeks','US-CA','各半'])assert.ok(doc.includes(k),k)
})
