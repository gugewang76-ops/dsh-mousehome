import test from 'node:test'
import assert from 'node:assert/strict'
import {articles,sections,lessonsFor} from '../src/knowledge.js'
import {topics,experimentsFor,recommend,goalDraft,relatedExperiments} from '../src/guide.js'
import {definitions} from '../src/server.js'
import {curated,index} from '../src/catalog.js'
import {reviewed} from '../src/reading.js'
const invoke=async(name,args)=>JSON.parse(await definitions.find(d=>d.name==='mousehome_'+name).execute(args))
test('Harness recommendation and study lookup preserve the requested outcome across turns',async()=>{
 const root='乳腺癌原位荷瘤'
 for(const [tail,check] of [['，想看肺转移',/肺转移/],['，不看转移，只看原发灶',/原发灶/],['，只看免疫浸润，不看转移',/免疫/],['',/原发灶/]]){
  const goal=root+tail
  const r=await invoke('recommend',{goal})
  const e=await invoke('resources',{kind:'experiments',query:goal})
  assert.ok(r.ok&&e.ok,goal)
  assert.match(r.experiments[0].endpoint,check,goal)
  assert.equal(e.detail.goal,goal)
  assert.equal(e.detail.endpoint,r.experiments[0].endpoint)
  assert.equal(e.detail.steps.length,4)
 }
 const k=await invoke('resources',{kind:'knowledge',query:root})
 assert.equal(k.detail.id,'oncology')
 assert.equal(k.detail.checklist.length,3)
})
function evidence(row){
 assert.ok(row.refs.length>=2,row.id)
 assert.ok(row.refs.every(r=>r.label.length>4&&new URL(r.url).protocol==='https:'&&r.url.length<240),row.id)
 assert.equal(new Set(row.refs.map(r=>r.url)).size,row.refs.length,row.id)
 assert.equal(row.reviewed,reviewed)
}
test('Knowledge chapters have distinct IDs, real cross links and checklists',()=>{
 const ids=new Set(articles.map(a=>a.id))
 assert.equal(ids.size,articles.length)
 assert.ok(articles.length>=27)
 for(const group of sections)assert.ok(lessonsFor('',group).length>=3,group)
 for(const row of articles){
  assert.equal(row.checklist.length,3)
  assert.ok(row.sections.length>=4&&row.sections.every(s=>s.heading&&s.text.length>=28),row.id)
  evidence(row)
  assert.ok(row.related.every(id=>ids.has(id)&&id!==row.id))
  assert.equal(lessonsFor(row.id)[0].id,row.id)
  assert.equal(lessonsFor(row.title)[0].id,row.id)
 }
})
test('Knowledge search recognizes practical questions, not an accidental generic word',()=>{
 for(const [q,id] of Object.entries({'出生几周能配种':'pairing','怎么繁殖小鼠':'pairing','什么时候断奶':'wean','断奶后怎么分笼':'wean','小鼠饲养环境':'housing','小鼠怀孕多久生':'pregnancy','成年小鼠吃什么':'food','小鼠可以活多久':'aging','合笼后一直不生':'trouble','笼卡':'records','笼效应':'units','肿瘤人道终点':'stop','乳腺癌原位荷瘤':'oncology','杂合':'ratios'}))assert.equal(lessonsFor(q)[0]?.id,id,q)
 assert.equal(lessonsFor('完全没有匹配的名词').length,0)
 assert.equal(recommend('学习小鼠怎么饲养').reading[0].id,'housing')
 assert.equal(recommend('学习小鼠怎么饲养').matches.length,0)
})
test('Each study can be opened by name, ID, category and linked strain',()=>{
 const rows=experimentsFor()
 assert.equal(rows.length,topics.length)
 assert.equal(new Set(rows.map(r=>r.id)).size,topics.length)
 assert.ok(rows.length>=44)
 for(const t of topics){
  const s=experimentsFor(t.name)[0]
  assert.equal(s?.id,t.code,t.name)
  assert.equal(experimentsFor(t.code)[0].id,t.code)
  assert.ok(s.steps.length>=3&&s.cautions.length>0&&s.control&&s.overview&&s.endpoint&&s.question&&s.scope.includes('伦理'))
  evidence(s)
  for(const id of t.ids)assert.ok(index.has(id)&&relatedExperiments(id).includes(t.name),id)
 }
 for(const x of curated.filter(x=>relatedExperiments(x.id).length)){
  const list=experimentsFor(x.name)
  assert.ok(list.length>0,x.name)
 }
})
test('DSH answers carry the same source conditions and experimental outline as the panel',async()=>{
 const goal='乳腺癌原位荷瘤'
 const response=await invoke('recommend',{goal})
 const local=recommend(goal)
 assert.ok(response.ok)
 assert.deepEqual(response.experiments,local.experiments)
 assert.deepEqual(response.signals,local.signals)
 assert.ok(response.matches.every(m=>m.reasons.length))
 const draft=goalDraft(goal)
 for(const term of ['实验介绍','注意事项','仅调用一次','本次不要联网',goal])assert.ok(draft.includes(term))
 assert.ok(JSON.stringify(response).length<6500)
})
test('DSH knowledge and experiment queries support list, keyword, detail by ID and pagination',async()=>{
 const d=await invoke('resources',{kind:'knowledge',limit:2})
 assert.equal(d.total,articles.length)
 assert.equal(d.next,2)
 assert.equal(d.detail,undefined)
 const d2=await invoke('resources',{kind:'knowledge',offset:d.next,limit:2})
 assert.equal(d2.items[0].id,articles[2].id)
 const a=await invoke('resources',{kind:'knowledge',query:'什么时候断奶'})
 assert.equal(a.detail.id,'wean')
 assert.deepEqual(a.detail,(await invoke('resources',{kind:'knowledge',query:'wean'})).detail)
 assert.equal(a.checked,reviewed)
 const b=await invoke('resources',{kind:'experiments',query:'4T1 原位'})
 assert.equal(b.detail.id,'breast')
 assert.match(b.detail.overview,/原位/)
 assert.equal(b.detail.goal,'4T1 原位')
 assert.equal((await invoke('resources',{kind:'experiments'})).total,topics.length)
 assert.ok((await invoke('resources',{kind:'coverage'})).stats.profiles>=116)
 assert.equal((await invoke('resources',{kind:'knowledge',query:'完全无此内容的词语'})).total,0)
})
test('Knowledge and study queries cannot bypass field and scope checks',async()=>{
 for(const kind of ['knowledge','experiments']){
  for(const q of ['病 原 挑战','病原体选择','感染挑战','x'.repeat(402)])assert.equal((await invoke('resources',{kind,query:q})).ok,false)
  assert.equal((await invoke('resources',{kind,query:'构建模型',limit:23})).ok,false)
 }
 assert.throws(()=>lessonsFor('病原研究'))
 assert.throws(()=>experimentsFor('感染研究'))
})
