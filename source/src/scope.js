export const scopeMessage='这里只支持常规、低风险的非感染性研究。涉及病原体、感染挑战、毒素、毒力或高风险改造的项目不提供选鼠、采购或繁育建议。请交由机构生物安全与动物伦理团队评估。'
export const key=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{Cf}]+/gu,'')
export function restricted(value){
  const s=String(value??'').normalize('NFKC').toLowerCase().replace(/[\p{Cf}\p{Mn}]+/gu,'')
  const n=key(s.replace(/非感染性|non[- ]?infectious/g,''))
  return /病原|病菌|病毒|细菌感染|真菌感染|感染|攻毒|致死|毒素|毒力|传染|传代适应|免疫逃逸|增益功能|功能获得|气溶胶|致病|生物武器|炭疽|鼠疫|霍乱|肉毒|结核|出血热|流感|新冠|冠状|猴痘|天花|埃博拉|艾滋|寨卡|狂犬|耐药菌|疟疾|弓形虫|寄生虫|布鲁氏|沙门氏|李斯特菌|生物安全[三四34]|烈性|高危|蓖麻毒|杀伤力|病载|肺炎球菌|活菌|基因驱动|灭绝种群|活疫苗|生物战|菌株|桥接宿主|人畜共患/u.test(n) ||
    /pathogen|infect|virus|viral|virulen|bacteri|toxins?|bioweapon|aerosol|bioterror|challengemodel|hostadapt|lethal|antimicrobialresistance|gainoffunction|genedrive|transmissib|immuneescape|immunoevasion|biosafetylevel[34]|bsl[34]|zoonotic|sars|covid|coronavirus|orthopox|smallpox|monkeypox|mpox|influenza|h[1-9]n[1-9]|anthrax|yersinia|tubercul|mycobact|ebola|botulin|ricintoxin|rabies|dengue|hantavirus|poxvirus|plasmodium|shigella|toxoplasm|salmonella|francisella|brucella|malaria|tularaemia|tularemia|pseudomonas|staphylococc|streptococc|zika|listeria|clostridi|microbialchallenge|vaccinechallenge|livevirus|ace2/i.test(n)||
    /\b(?:hiv|siv|hbv|hcv|mers|nipah|marburg|ebv|go[f]|rsv|ricin|bacillus|bsl|cov|prion|ld50)\b/i.test(s)
}
export function guard(s){if(restricted(s))throw new RangeError(scopeMessage)}
export function stringArg(v,label,max=160,opt=false){
  if(v==null&&opt)return ''
  if(typeof v!=='string'||(!opt&&!v.trim())||v.length>max)throw new RangeError('请填写'+label+'，最多 '+max+' 个字符。')
  guard(v)
  return v.trim()
}
