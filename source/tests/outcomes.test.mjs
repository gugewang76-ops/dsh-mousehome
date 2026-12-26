import assert from 'node:assert/strict'
import test from 'node:test'
import {topics,recommend,experimentsFor,goalDraft} from '../src/guide.js'
import {definitions} from '../src/server.js'
const invoke=async(k,p)=>JSON.parse(await definitions.find(t=>t.name==='mousehome_'+k).execute(p))
const example='乳腺癌原位荷瘤'
const card=goal=>recommend(goal).experiments[0]

test('Every direction has a bounded, sourced observation period and concrete discordant outcomes',()=>{
 const rows=experimentsFor()
 assert.equal(rows.length,44)
 const observations=new Set()
 for(const t of topics){
  const x=rows.find(row=>row.id===t.code)
  const c=x.cycle
  assert.equal(c.estimate,card(t.name).cycle.estimate,t.code)
  assert.ok(c.estimate&&c.timing.length>=20&&c.limits.length>=10&&c.sources.length,t.code)
  assert.match(c.timing+c.estimate,/\d.*(周|日|天|分钟|小时|月)/,t.code)
  for(const source of c.sources){
   assert.match(source.url,/^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC\d+\/$/)
   assert.ok(x.refs.some(r=>r.url===source.url),t.code)
  }
  assert.ok(x.unexpected.length>=2,t.code)
  for(const u of x.unexpected){
   assert.ok(u.finding.length>=8&&u.why.length>=12&&u.check.length>=14,t.code)
   assert.ok(!observations.has(u.finding),t.code)
   observations.add(u.finding)
   if(u.source)assert.ok(x.refs.some(r=>r.url===u.source.url))
  }
 }
})
test('Desktop draft and both Harness tools preserve study timing, source and the meaning of a negative outcome',async()=>{
 assert.match(goalDraft(example),/预计实验周期.*非预期结果/)
 for(const goal of [example,example+'，不看转移，只看原发灶',example+'，想看肺转移',example+'，想看免疫浸润','水迷宫看记忆','高脂诱导肥胖']){
  const a=(await invoke('recommend',{goal})).experiments[0]
  const b=(await invoke('resources',{kind:'experiments',query:goal})).detail
  assert.deepEqual(a.cycle,b.cycle,goal)
  assert.deepEqual(a.unexpected,b.unexpected,goal)
  assert.deepEqual(a.unexpected,card(goal).unexpected,goal)
 }
 assert.equal(card(example).cycle.estimate,'约 3 周')
 assert.equal(card(example).unexpected.length,3)
 assert.match(card(example).unexpected.find(x=>x.source).source.url,/PMC5006904/)
 const local=card(example+'，不看转移，只看原发灶')
 assert.doesNotMatch(JSON.stringify([local.cycle,local.unexpected]),/转移/)
 assert.equal(local.unexpected.length,2)
})
test('Breast cohorts keep separate clocks and avoid cross-applying site or cell line evidence',()=>{
 const at=q=>card(example+'，'+q)
 assert.match(at('4T1').cycle.timing,/19–21 天/)
 assert.doesNotMatch(at('4T1').cycle.timing,/E0771/)
 assert.doesNotMatch(JSON.stringify(at('EO771').unexpected),/4T1/)
 assert.match(at('E0771').cycle.timing,/21 天/)
 assert.match(at('想看肺转移').cycle.estimate,/5–11 周/)
 assert.match(at('想看肺转移').cycle.timing,/14–21 天.*3–8 周/)
 assert.match(at('4T1 免疫浸润').cycle.timing,/第 7、14、18 天/)
 for(const q of ['想看骨转移','EO771 免疫浸润','人源细胞系 想看肺转移'])assert.equal(at(q).cycle.estimate,'尚无匹配的周期',q)
 assert.equal(card('乳腺癌皮下荷瘤').cycle.basis,'异条件参照')
 assert.match(at('人源PDX').cycle.timing,/119 天/)
 assert.match(at('MCF7').cycle.timing,/第 10 周/)
 assert.match(at('MDA-MB-231').cycle.timing,/49 天/)
 assert.equal(card('4T1 同系 C57BL/6'),undefined)
 assert.equal(card(example+'，不看转移'),undefined)
})
test('Timing on a measuring day is not duration of the experiment',()=>{
 assert.match(card('水迷宫').cycle.timing,/5 天.*次日/)
 assert.match(card('糖耐量').cycle.limits,/复测/)
 assert.match(card('免疫表型').cycle.limits,/等待期/)
 assert.match(card('肌营养不良').cycle.estimate,/月龄/)
 assert.match(card('视觉').cycle.estimate,/单次/)
 assert.match(card('乳腺癌原位荷瘤，想看肺转移').unexpected[0].check,/阳性/)
})
