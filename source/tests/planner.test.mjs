import test from 'node:test'
import assert from 'node:assert/strict'
import {plan,demo,distribution,shift,canPlan} from '../src/planner.js'
import {index} from '../src/catalog.js'
import {calendar,planCSV} from '../src/exports.js'
const now='2026-12-18'
const run=(patch={})=>plan({...demo(),date:'2027-04-12',...patch},now)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b)
test('One group can fail as a whole, not an independent per-pup loss',()=>{
 const f=distribution(2,2,0.5,1)
 near(f(),0.5);near(f(),0.25);near(f(),0.125)
 const g=distribution(1,2,0.5,0.5)
 near(g(),0.625);near(g(),0.625**2)
 const r=run({count:1,sex:'不限',success:50,survival:100,litter:6,confidence:90})
 assert.equal(r.groups,4);near(r.bound,0.9375)
})
test('Exact counts for deterministic case and two-sex union lower bound',()=>{
 const p={sex:'不限',count:12,success:100,survival:100,litter:6}
 const r=run(p)
 assert.equal(r.groups,2);near(r.bound,1)
 const both=run({...p,count:2,sex:'各半',litter:2,confidence:90})
 assert.equal(both.groups,3);near(both.bound,1-2*0.5**6)
 const f=run({...p,sex:'雌',count:1,litter:2,confidence:75})
 assert.equal(f.groups,1)
 near(f.bound,0.75)
})
test('Reference simulation and inventory credits, separate sex constraints',()=>{
 const r=run()
 assert.equal(r.groups,9);assert.equal(r.expected,6)
 near(r.projectedBorn,43.2);near(r.bound,0.9167175492555644)
 assert.equal(r.schedule[0].start,'2027-01-19')
 assert.equal(r.schedule[0].entry,'2027-04-12')
 assert.equal(r.schedule[0].birthFrom,'2027-02-14')
 assert.equal(r.schedule[0].weanFrom,'2027-03-07')
 const extra=run({existingF:50,existingM:3})
 assert.equal(extra.gap,9);assert.equal(extra.used,15)
 assert.equal(extra.needs[1].n,9)
 assert.equal(run({existingF:24,existingM:12}).groups,0)
 assert.equal(run({sex:'不限',existingF:24}).groups,0)
 assert.equal(run({sex:'自定',femaleTarget:17,existingM:40}).gap,17)
})
test('Fixed date batch constraint, delay, rolling batches & quotas',()=>{
 const limited=run({capacity:3})
 assert.equal(limited.status,'约束不满足')
 assert.equal(limited.schedule.length,0)
 assert.ok(limited.perBatch<0.9)
 const rolling=run({capacity:3,mode:'分批入组'})
 assert.equal(rolling.schedule.length,3)
 assert.equal(rolling.schedule[2].entry,'2027-05-10')
 assert.equal(rolling.schedule.reduce((v,w)=>v+w.groups,0),rolling.groups)
 assert.equal(run({quota:4}).schedule.length,0)
 assert.equal(run({quota:9}).schedule.length,1)
 assert.equal(run({date:'2026-12-31'}).schedule.length,0)
 assert.equal(run({date:'2023-01-01'}).schedule.length,0)
 assert.equal(shift('2028-02-28',1),'2028-02-29')
})
test('Invalid, impossible and special cases never yield executable dates',()=>{
 for(const opts of [{date:'2027-02-29'},{date:'2026-1-2'},{count:0},{count:11},{count:NaN},{capacity:0},{success:0},{weeks:999},{litter:4.1},{eligible:Infinity},{sex:'自定',femaleTarget:25},{lead:-1},{goal:'病原体感染'},{strain:'not-listed'}]){
   assert.throws(()=>run(opts),undefined,JSON.stringify(opts))
 }
 for(const strain of ['db','ob','nsg','nod','b6c3','cb6','rag1','do','b6','nude','cast','dio','dioc','avy','db6']){
   assert.equal(canPlan(index.get(strain)),false,strain)
   const r=run({strain})
   assert.equal(r.status,'需专门复核')
   assert.equal(r.schedule.length,0)
 }
 const out=run({survival:1,eligible:1,success:1})
 assert.equal(out.groups,null);assert.equal(out.schedule.length,0)
 assert.throws(()=>calendar(out))
})
test('More restrictive requirements cannot lower the estimated groups',()=>{
 const a=run()
 for(const patch of [{survival:70},{success:60},{confidence:95},{count:32},{eligible:50}])assert.ok(run(patch).groups>=a.groups)
 assert.ok(run({existingF:4}).groups<=a.groups)
})
test('CSV audit and RFC 5545 all-day event windows with UTF-8 folding',()=>{
 const r=run(),ics=calendar(r,new Date('2026-12-18T00:00:00Z'))
 assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,4)
 assert.ok(ics.includes('DTEND;VALUE=DATE:20270217'))
 assert.ok(ics.split('\r\n').every(s=>Buffer.byteLength(s)<=75))
 assert.match(planCSV(r),/2027-02-14/)
 assert.match(planCSV(run({strain:'db'})),/需专门复核/)
})
