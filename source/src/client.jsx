import React from 'react'
import {App,initial} from './app.jsx'
import {requestQuotes as liveQuery} from './quote-connection.js'
export const inject=['slots','locale','layout','uiWorkspace']
export function Icon({size=20}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m2 10 9-7a1.6 1.6 0 0 1 2 0l9 7M4 10v8a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-8"/><path d="M7.5 15.8c.3-.8 1.2-1.5 2.1-2-1-3.2 3.3-4 3.5-1.3 3.3-.5 4.9 4.4 1.3 4.4H8.6q-1.8-.1-1.1-1.1Z" fill="currentColor" stroke="none"/><path d="M15 16.8c3.6-.4 3.6-2.5 2-2.5" strokeWidth="1.2"/></svg>}
export function apply(ctx){
 const id='mousehome',session={current:initial()}
 ctx.effect(()=>ctx.locale.register(id,{zh:{panel:'实验小鼠之家'},en:{panel:'MouseHome · 实验小鼠之家'}}),'mousehome locale')
 const t=ctx.locale.bind(id)
 const compose=prompt=>ctx.uiWorkspace.startSession(undefined,{prompt,whenDraftExists:'append'})
 ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:id,locale:id},()=> <App session={session} compose={compose} liveQuery={liveQuery}/>))
 ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id,order:25,locale:id,label:()=>t('panel')},Icon))
}
