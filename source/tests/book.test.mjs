import test from 'node:test'
import assert from 'node:assert/strict'
import {index,priceRows} from '../src/catalog.js'
import {saveBook,importBook,localPrice,fresh,mergeBook,template} from '../src/local-prices.js'
import {budgetCSV,quoteId,inquiry,sums} from '../src/exports.js'
const today='2026-12-18'
const row=index.get('b6j')
const fields={...fresh(row,today),vendor:'自填商户',sku:'SKU,08',amount:'45.25',age:'6-8周',sex:'雌',expiry:'2027-01-21',evidence:'线下书面 "示例", 测试'}
const p=localPrice(fields,today)
test('Personal quotes preserve CSV punctuation, explicit dates, currency and unknown vendor',()=>{
 const data=saveBook([p])
 assert.ok(data.includes('SKU,08'))
 assert.equal(importBook(data,today).length,1)
 assert.deepEqual(importBook(data,today)[0],p)
 assert.equal(p.url,undefined)
 const usd=localPrice({...fields,currency:'USD'},today)
 assert.notEqual(quoteId(usd),quoteId(p))
 assert.equal(mergeBook([p],[usd]).length,2)
 assert.equal(sums([{p,n:1},{p:usd,n:1}]).length,2)
 assert.ok(inquiry(p,3).includes('自填商户'))
 assert.match(template(row),/"b6j"/)
 assert.match(budgetCSV([{p,n:4}]),/个人报价/)
 assert.equal(sums([{p,n:4}])[0].total,181)
 assert.equal(localPrice({...fields,expiry:'2026-12-18'},'2026-12-20').state,'已过期')
})
test('Mounted price book remains distinct from vendor lists',()=>{
 const before=priceRows(row)
 const personal=localPrice({...fields,vendor:'卡文斯'},today)
 assert.equal(priceRows(row,{},[personal]).length,before.length+1)
 assert.equal(priceRows(row).length,before.length)
 assert.equal(priceRows(index.get('b6n'),{},[personal]).some(x=>x.kind==='local'),false)
 assert.ok(priceRows(row,{sex:'雌',weeks:7,vendor:'cavens'},[personal]).some(x=>x.kind==='local'))
 assert.equal(priceRows(row,{sex:'雄'},[personal]).some(x=>x.kind==='local'),false)
 assert.equal(before.length,0)
 const sample={...personal,kind:'live',amount:12}
 assert.equal(sums([{p:personal,n:1},{p:sample,n:1}]).length,2)
 assert.equal(mergeBook([p],[p]).length,1)
 assert.notEqual(quoteId(personal),quoteId(p))
})
test('Reject malformed, oversized or unsafe rows atomically',()=>{
 for(const bad of [{vendor:'=SUM(1,2)'},{vendor:'@x'},{vendor:'\t+2'},{vendor:'\u200b+2'},{id:'missing'},{region:'bad'},{checked:'2027-01-01'},{expiry:'2026-11-01'},{amount:'10.596'},{amount:'0'},{age:''},{evidence:'病毒感染'}])assert.throws(()=>localPrice({...fields,...bad},today))
 for(const bad of ['x'.repeat(1100000),'wrong,columns\n1,2',saveBook([p])+'"bad"',saveBook([p])+'"oops'])assert.throws(()=>importBook(bad,today))
 assert.throws(()=>mergeBook([],Array.from({length:301},(_,id)=>({...p,sku:String(id)}))))
})
