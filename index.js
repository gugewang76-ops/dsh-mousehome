import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {definitions,officialRoute} from './lib/server.js?mousehome=0.1.13'

export const name='mousehome'
export const inject=['tools','skills']
export function apply(ctx){
 const location=new URL('./skills/mousehome/SKILL.md',import.meta.url)
 const source=readFileSync(location,'utf8').replaceAll('\r\n','\n')
 const match=/^---\nname: mousehome\ndescription: (.+)\n---\n([\s\S]*)$/.exec(source)
 if(!match)throw Error('Invalid bundled MouseHome skill')
 const provider='dsh-mousehome'
 const summary={name,provider,description:match[1],source:'bundled',
  invocation:{userInvocable:true,modelInvocable:true},
  resourceBase:{kind:'directory',path:fileURLToPath(new URL('.',location)).replaceAll('\\','/')}}
 ctx.skills.registerProvider(()=>({
  name:provider,
  async list(){return {complete:true,candidates:[{...summary,rank:600,locator:fileURLToPath(location)}]}},
  async get(candidate){if(candidate.name===name)return {...summary,content:match[2]}}
 }))
 for(const tool of definitions)ctx.tools.register(tool)
 ctx.inject?.(['connection'],c=>{
  c.effect(()=>c.connection.fetch.register(officialRoute()),'mousehome: authenticated price checks')
 })
}
