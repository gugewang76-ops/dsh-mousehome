// Build the two precompiled modules from only the catalogue data included here.
// DSH consumes ../lib directly. No build hook runs during an installation.
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const root=fileURLToPath(new URL('./',import.meta.url))
const verify=process.argv.includes('--check')
const common={absWorkingDir:root,bundle:true,charset:'utf8',target:'es2022',minify:true,legalComments:'none',write:!verify,logLevel:'warning'}
const definitions=[
 {platform:'node',format:'esm',entryPoints:['src/server.js'],outfile:'../lib/server.js'},
 {platform:'browser',format:'cjs',jsx:'automatic',loader:{'.css':'text','.jpg':'dataurl','.svg':'dataurl'},
  define:{'process.env.NODE_ENV':'"production"'},entryPoints:['src/client.jsx'],outfile:'../lib/client.js',
  external:['react','react/jsx-runtime','react-dom','react-dom/client'],
  banner:{js:'window.__ModuleLoader__.load({id:"dsh-mousehome",factory:require=>{var module={exports:{}};var exports=module.exports;'},
  footer:{js:'return module.exports},meta:()=>({})});'}}
]
for (const settings of definitions){
 const s=await build({...common,...settings})
 const bytes=await readFile(new URL(settings.outfile,import.meta.url))
 if(verify)assert.ok(bytes.equals(s.outputFiles[0].contents),'Rebuild differs from '+settings.outfile)
 console.log(createHash('sha256').update(bytes).digest('hex'),settings.outfile)
}
