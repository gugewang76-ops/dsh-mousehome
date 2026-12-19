import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {apply,name,inject} from '../../index.js'
import {stats,definitions,officialRoute} from '../../lib/server.js'
import {demo} from '../src/planner.js'
import {quickCommand} from '../src/quote-input.js'

const tool=k=>definitions.find(t=>t.name==='mousehome_'+k)
const call=async (key,args)=>JSON.parse(await tool(key).execute(args))
const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'))

test('The public package registers a single skill, six tools and one quote endpoint',async()=>{
 const tools=new Map()
 let provider,route
 apply({
  tools:{register:t=>tools.set(t.name,t)},
  skills:{registerProvider:register=>{provider=register()}},
  inject:(keys,init)=>{
   assert.deepEqual(keys,['connection'])
   init({effect:callback=>callback(),connection:{fetch:{register:r=>{route=r}}}})
  }
 })
 assert.deepEqual(inject,['tools','skills'])
 assert.equal(name,'mousehome')
 assert.equal(tools.size,6)
 const list=await provider.list()
 assert.equal(list.complete,true)
 assert.equal(list.candidates.length,1)
 assert.equal(list.candidates[0].name,name)
 assert.equal(await provider.get({name:'unrelated'}),undefined)
 const skill=await provider.get({name})
 for (const t of tools.values()){
  assert.ok(skill.content.includes(t.name))
  assert.equal(t.parameters.additionalProperties,false)
  assert.deepEqual(t.output.render({},'ok'),[{type:'text',text:'ok'}])
 }
 assert.deepEqual(route.methods,['POST'])
 assert.equal(route.path,officialRoute().path)
})
test('Public catalogue includes references and contact routes but no offline price book',async()=>{
 const pkg=await read('../../package.json')
 assert.equal(pkg.name,'dsh-mousehome')
 assert.equal(pkg.version,(await read('../package.json')).version)
 assert.equal(pkg.scripts,undefined)
 assert.deepEqual(await read('../data/quotes.json'),[])
 assert.equal(stats.entries,116)
 assert.equal(stats.list,0)
 assert.equal(stats.priced,0)
 const v=await call('resources',{kind:'vendors',limit:3})
 assert.equal(v.total,stats.vendors)
 assert.equal(v.next,3)
 assert.ok(v.items.every(item=>item.coverage.list===0))
 const p=await call('prices',{strain:'icr',region:'CN',weeks:8,sex:'雌',live:false})
 assert.equal(p.ok,true)
 assert.equal(p.total,0)
 assert.deepEqual(p.items,[])
 assert.ok(p.suppliers.length)
})
test('The bundled tools resolve documented examples and handle a demo estimate',async()=>{
 const a=await call('lookup',{query:'JAX:000664'})
 assert.equal(a.detail.name,'C57BL/6J')
 assert.ok(a.general.refs.length&&a.detail.source)
 assert.equal((await call('lookup',{evidence:'life'})).total,stats.life)
 const p=await call('papers',{strain:'b6j',limit:3})
 assert.ok(p.items.length>0&&p.items.length<=3)
 assert.ok(p.items.every(item=>item.url.startsWith('https:')))
 assert.ok((await call('recommend',{goal:'动脉粥样硬化'})).matches.length)
 const {goal,...args}=demo()
 assert.equal((await call('plan',args)).groups,9)
 assert.ok(quickCommand('比价 ICR 8周 雌'))
})
test('The quote endpoint rejects arbitrary destinations, invalid formats and oversized bodies',async()=>{
 const route=officialRoute()
 const request=(body,type='application/json')=>route.fetch(new Request('https://localhost'+route.path,{method:'POST',headers:{'content-type':type},body}))
 for (const [body,status,type] of [
  [JSON.stringify({strain:'icr',url:'https://example.invalid/'}),400],
  ['{',400], ['{}',415,'text/plain'], ['x'.repeat(2049),413]
 ]){
  const response=await request(body,type)
  assert.equal(response.status,status)
  assert.equal(response.headers.get('cache-control'),'no-store')
  assert.equal((await response.json()).ok,false)
 }
})
test('Invalid and out-of-scope requests fail without performing a live lookup',async()=>{
 for(const [k,args] of [['lookup',{query:' '}],['recommend',{goal:'毒 素'}],['resources',{query:'感染'}],['plan',{...demo(),goal:'病毒'}],['lookup',{query:'b6j',limit:10000}],['resources',{kind:'arbitrary'}],['lookup',{query:'b6j',foo:1}],['prices',{strain:'b6j',weeks:'30'}]]){
  const v=await call(k,args)
  assert.equal(v.ok,false)
  assert.ok(v.message)
 }
 const abort=new AbortController()
 abort.abort()
 await assert.rejects(()=>tool('lookup').execute({query:'B6J'},{signal:abort.signal}),{name:'AbortError'})
})
