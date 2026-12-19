// Only public manufacturer product records reviewed for identity, never a price source
// unless a separate, explicitly validated parser for that site's price table is present.
const smo={
 b6:['Conventional',124421,'SM-001','C57BL/6'],balb:['Conventional',124422,'SM-003','BALB/c'],icr:['Conventional',124424,'SM-006','ICR'],
 nude:['Conventional',124423,'SM-014','BALB/c Nude'],c3h:['Inbreeding',168607,'SM-008','C3H'],
 nodscid:['Inbreeding',125042,'SM-019','NOD SCID'],mnsg:['immunodeficiency',841,'NM-NSG-001','M-NSG']
}
const spf={icr:['11/78','ICR'],b6nf:['13/88','C57BL/6JNifdc'],balb:['13/87','BALB/c'],nodscid:['14/274','NOD—SCID'],scid:['14/273','SCID']}
const gpt={
 icr:['N000294','ICR'],b6g:['N000013','C57BL/6JGpt'],balbg:['N000020','BALB/cJGpt'],
 nude:['D000521','BALB/c-Nude'],ncg:['T001475','NCG'],nodscid:['T001492','NOD-Scid']
}
export function productFor(v,id){
 const product=(vendor,label,url,sku='')=>({parser:'product',v,url,sku,label,title:vendor+' · '+label+(sku?' · '+sku:'')+' 产品页'})
 if(v==='gpt'&&Object.hasOwn(gpt,id)){
  const [sku,label]=gpt[id]
  return {...product('集萃药康',label,'https://cn.gempharmatech.com/service/product_onelevel_5846834.html',sku),title:'集萃药康 · '+label+' · '+sku+' 订购须知',urlLabel:'官方订购须知'}
 }
 if(v==='bio'&&id==='icr')return product('百奥赛图','ICR mice','https://biocytogen.com.cn/icr-mice','113257')
 if(v==='smo'&&Object.hasOwn(smo,id)){
  const [group,page,sku,label]=smo[id]
  return product('南模生物',label,'https://www.modelorg.com/'+group+'/'+page+'/post_type/3.html',sku)
 }
 if(v==='spf'&&Object.hasOwn(spf,id)){
  const [path,label]=spf[id]
  return product('斯贝福',label,'https://www.spfbiotech.com/product/ratdetail/'+path)
 }
 if(v==='bio'&&id==='bndg')return product('百奥赛图','B-NDG','https://biocytogen.com.cn/immunodeficient-models/b-ndg-mice?category=4','110586')
}
export function publicProduct(src,title,text){
 const verified=src.v==='smo'?title.includes('南模生物')&&title.startsWith(src.label.replaceAll(' ',''))&&text.includes('目录号'+src.sku+'品系状态'):
  src.v==='spf'?title.includes('斯贝福')&&text.includes('产品'+src.label+'小鼠'):
  src.v==='gpt'?title.includes('订购须知')&&title.includes('GemPharmatech')&&text.includes(src.sku+src.label+(src.sku==='N000294'?'符合该品系生长曲线范围':'')):
  src.v==='bio'&&title.includes('百奥赛图')&&text.includes('CatalogNumber'+src.sku)&&
  (src.sku==='113257'?title.startsWith('ICRmice')&&text.includes('ICRmiceCatalogNumber113257'):text.includes('B-NDG'))
 if(!verified)throw Error('product identity')
 return {rows:[],verification:'product',issue:/获取报价|咨询价格|联系询价/.test(text)?'onRequest':'productOnly'}
}
