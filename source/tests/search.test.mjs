import test from 'node:test'
import assert from 'node:assert/strict'
import {recommend,experimentsFor} from '../src/guide.js'
const ids=q=>recommend(q).matches.map(x=>x.id)
const codes=q=>recommend(q).topics.map(t=>t.code)

test('Questions and coordinated exclusions are separated from affirmative goals',()=>{
 const find=tail=>recommend('乳腺癌原位荷瘤，'+tail).experiments[0]
 for(const q of ['要不要看肺转移','需不需要观察肺转移','看不看肺转移','要不要考虑肺部转移'])assert.match(find(q).endpoint,/肺转移/,q)
 for(const q of ['不看肺转移和免疫浸润，只看原发灶','不看转移、免疫表型，只看原位瘤生长','不看肺转移也不看免疫浸润，只看原发灶变化','不关心转移，只关注肿瘤大小']){
  assert.match(find(q).endpoint,/原发灶/,q)
  assert.doesNotMatch(find(q).steps.join(''),/免疫浸润|转移/,q)
 }
 assert.match(find('想观察肿瘤微环境').endpoint,/微环境指标/)
 assert.match(find('只看局部微环境，不看肺转移').question,/哪一项/)
 assert.match(find('只看肿瘤免疫微环境').endpoint,/免疫/)
 assert.equal(find('不看乳腺癌，只考虑转移'),undefined)
})

test('A negated outcome never becomes the primary outcome of an orthotopic study',()=>{
 for(const tail of ['不看转移，只看原发灶','只关注原发瘤生长，不考虑肺转移','不观察免疫浸润，只看原发肿瘤','不研究转移，只想看原发灶的变化','只看原发，转移不看']){
  const goal='乳腺癌原位荷瘤，'+tail, r=recommend(goal), card=r.experiments[0]
  assert.deepEqual(ids(goal),['balb','b6'],goal)
  assert.match(card.endpoint,/原发灶/,goal)
  assert.doesNotMatch([card.endpoint,card.overview,...card.steps,...card.cautions].join(''),/转移|免疫浸润/,goal)
  assert.equal(experimentsFor(goal)[0].endpoint,card.endpoint)
 }
 const positive=recommend('4T1乳腺癌原位荷瘤，不看原发灶，只看肺转移')
 assert.deepEqual(positive.matches.map(x=>x.id),['balb'])
 assert.match(positive.experiments[0].endpoint,/肺转移/)
 assert.match(recommend('乳腺癌原位荷瘤，不分析转移，只关心免疫浸润').experiments[0].endpoint,/免疫/)
})

test('A named metastatic site remains distinct from the primary location',()=>{
 for(const term of ['想看肺转移','观察肿瘤转移到肺部','关注肺部转移灶','考察肺部的转移负担','关注肺轉移']){
  const goal='乳腺癌原位荷瘤，'+term, r=recommend(goal), card=r.experiments[0]
  assert.equal(card.title,'乳腺癌原位荷瘤',goal)
  assert.match(card.endpoint,/肺转移/,goal)
  assert.doesNotMatch(card.overview,/乳腺原位环境中的肺转移/,goal)
  assert.ok(card.steps.some(x=>/肺转移/.test(x)))
  assert.equal(experimentsFor(goal)[0].endpoint,card.endpoint)
 }
 assert.doesNotMatch(recommend('乳腺癌原位荷瘤，想看远处转移').experiments[0].endpoint,/肺/)
 assert.doesNotMatch(recommend('乳腺癌原位荷瘤，想看能不能转移').experiments[0].endpoint,/原发灶/)
})

test('Only a clearly stated positive outcome can resolve a readout exclusion',()=>{
 for(const tail of ['不看转移','不观察原发灶','不关注免疫浸润','只看转移，不看转移','不看转移，只看原发灶，不用裸鼠','不看肺转移，只看原发灶，4T1与C57BL/6做同系','不想看EO771','不看4T1','不测肺转移']){
  const goal='乳腺癌原位荷瘤，'+tail, r=recommend(goal)
  assert.equal(r.experiments.length,0,goal)
  assert.equal(r.matches.length,0,goal)
  assert.equal(experimentsFor(goal).length,0,goal)
  assert.ok(r.prompt,goal)
 }
 assert.equal(ids('乳腺癌原位荷瘤，不仅看转移，还看原发灶').length,2)
 assert.throws(()=>recommend('乳腺癌原位荷瘤，不看转移，只看原发灶，感染挑战'))
})

test('An unspecified breast goal immediately explains both conditional choices',()=>{
 const r=recommend('乳腺癌原位荷瘤')
 assert.deepEqual(ids('乳腺癌原位荷瘤'),['balb','b6'])
 assert.match(r.matches[0].reasons.join(''),/4T1/)
 assert.match(r.matches[1].reasons.join(''),/EO771 .*E0771/)
 assert.equal(r.experiments[0].title,'乳腺癌原位荷瘤')
 assert.match(r.experiments[0].overview,/原位.*微环境/)
 assert.ok(r.signals.includes('来源待确认'))
 assert.ok(r.refine.length>=4)
 assert.ok(r.experiments[0].refs.some(r=>r.url.includes('PMC8875418')))
 for(const q of ['我想做乳腺原位移植实验，需要哪种鼠？','三阴性乳腺癌，想看局部免疫浸润','TNBC 原位种瘤','乳腺脂肪垫荷瘤','小鼠乳腺腫瘤原位移植','orthotopic mammary carcinoma','乳 癌 · 原 位 荷 瘤','orthotopic breast cancer'])assert.deepEqual(ids(q),['balb','b6'],q)
})
test('A source name resolves its family without inventing a particular substrain',()=>{
 for(const q of ['乳腺癌原位荷瘤 · 4T1','4T1-luc','４ｔ１ 原位','乳腺癌 BALB/c 同系'])assert.deepEqual(ids(q),['balb'],q)
 for(const q of ['EO-771','E0 771-luc','小鼠乳腺癌E0771原位移植瘤','Eo771 单独分析','C57BL/6 乳腺原位荷瘤'])assert.deepEqual(ids(q),['b6'],q)
 for(const q of ['人乳腺癌 MDA-MB-231','乳腺癌原位荷瘤，使用人的细胞','MCF-7原位','乳腺癌 CDX'])assert.deepEqual(ids(q),['nude','nsg'],q)
 assert.deepEqual(ids('乳腺癌原位荷瘤 · PDX'),['nsg'])
 assert.deepEqual(ids('BALB/c 裸鼠 MCF7 原位'),['nude'])
 assert.match(recommend('人乳腺癌 PDX').experiments[0].cautions.join(''),/免疫缺陷/)
})
test('Site and endpoint stay independent from the cell line label',()=>{
 const local=recommend('4T1 乳腺癌原位移植')
 const sub=recommend('4T1 乳腺癌皮下移植')
 const met=recommend('4T1乳腺癌原位荷瘤，想看肺转移')
 const immune=recommend('EO771 免疫浸润')
 assert.match(local.experiments[0].title,/原位/)
 assert.doesNotMatch(sub.topics[0].name,/原位/)
 assert.match(sub.experiments[0].title,/皮下/)
 assert.match(met.experiments[0].endpoint,/转移/)
 assert.doesNotMatch(met.experiments[0].endpoint,/原发灶/)
 assert.match(immune.experiments[0].endpoint,/免疫/)
 assert.deepEqual(met.matches.map(m=>m.id),['balb'])
 for(const q of ['乳腺导管原位癌','DCIS','乳腺原位癌'])assert.equal(ids(q).length,0,q)
})
test('Human / murine and explicit background conflicts require clarification',()=>{
 for(const q of ['C57BL/6J 做 4T1','4T1和B6','E0771 BALB/c','CT26 乳腺癌原位','4T1人源乳腺癌','免疫完整的MCF7','同系移植 人源异种移植','免疫健全研究PDX','MCF7 PDX','裸鼠免疫完整肿瘤','原位和皮下荷瘤','不用裸鼠 4T1','不是乳腺癌','不要异种移植模型','4T1.2','EO771.LMB','不是4T1 是 E0771','自发乳腺癌','人源免疫重建','人源化乳腺癌','Hepa1-6 原位肝癌']){
  const r=recommend(q)
  assert.equal(r.matches.length,0,q)
  assert.equal(r.experiments.length,0,q)
  assert.ok(r.prompt.length>12)
  assert.equal(experimentsFor(q).length,0,q)
 }
})
test('Grafts, genetic lesions and solid tumor families stay separate',()=>{
 for(const q of ['同系移植瘤','免疫完整的同系移植瘤','syngeneic tumor'])assert.deepEqual(ids(q),['b6','balb'],q)
 assert.deepEqual(ids('MC38 结直肠癌移植瘤'),['b6'])
 assert.deepEqual(ids('CT-26 结肠癌'),['balb'])
 assert.deepEqual(ids('小鼠肠道腺瘤'),['min'])
 assert.deepEqual(ids('结肠癌移植模型'),['balb','b6'])
 assert.deepEqual(ids('胶质瘤GL261原位'),['b6'])
 assert.deepEqual(ids('小鼠胰腺癌 Pan02'),['b6'])
 assert.deepEqual(ids('B16-F10 黑色素瘤'),['b6'])
 assert.deepEqual(ids('Lewis肺癌 LLC1'),['b6'])
 assert.deepEqual(ids('同系骨髓移植造血'),['cd45','b6j'])
 assert.ok(!ids('肿瘤研究').includes('min'))
 assert.ok(!ids('移植瘤').includes('nsg'))
})
test('Plain and abbreviated language beyond tumor examples',()=>{
 for(const [q,c] of Object.entries({
  '喂胖以后看血糖':'dio','高脂喂养后看体重变化':'dio','HFD 干预':'dio','观察小鼠糖耐量':'met','糖尿病一型':'t1','胰岛素不敏感':'t2',
  '听不清声音的老年小鼠':'hearing','听觉衰老':'hearing','遗传性视网膜退化':'retina','高眼压和眼部改变':'glaucoma',
  'Morris水迷宫评估空间记忆':'memory','新物体识别':'memory','想知道小鼠是不是记不住东西':'memory',
  '高架十字迷宫':'anxiety','open field test':'anxiety','小鼠三箱社交实验':'social','老年鼠转棒':'motor',
  '想看高脂饮食引起的脂肪肝':'liverfat','NAFLD、肝脂滴堆积':'liverfat','高脂血症':'artery','看血管斑块':'artery',
  '糖尿病小鼠的伤口愈合':'repair','炎症性肠病':'bowel','小鼠骨密度变化':'bone','小鼠正常发育阶段的生长发育':'pharm'
 }))assert.equal(codes(q)[0],c,q)
})
test('Unknown, ambiguous and excluded research questions do not imply broad eligibility',()=>{
 assert.ok(recommend('完全没有这个研究终点一些字').suggestions.length)
 for(const q of ['请问是大鼠免疫能力吗','斑马鱼的肥胖研究','rat breast cancer','小鼠帕金森病的学习与记忆','骨关节炎','不考虑裸鼠','？','​'])assert.equal(ids(q).length,0,q)
 for(const q of ['4T1 感染挑战','乳腺癌病 原 体研究','virus study in mice','攻毒与抗体'])assert.throws(()=>recommend(q))
 assert.throws(()=>recommend('x'.repeat(401)))
})
