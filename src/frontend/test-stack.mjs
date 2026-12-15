import {buildSync} from 'esbuild'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {createRequire} from 'node:module'
import {stackStatus} from './src/stackStatus.mjs'
const require=createRequire(import.meta.url)
const out=buildSync({entryPoints:['src/StackView.jsx'],platform:'node',bundle:true,external:['react'],loader:{'.css':'empty'},write:false})
const mod={}
new Function('module','require',out.outputFiles[0].text)(mod,require)
const {default:View,slots}=mod.exports
const s=readFileSync('src/main.jsx','utf8')
const {loadTypes,containerTypes,getPackingStudy}=new Function(s.slice(s.indexOf('const loadTypes'),s.indexOf('const containerTypes'))+s.slice(s.indexOf('const containerTypes'),s.indexOf('\n};',s.indexOf('const containerTypes'))+3)+s.slice(s.indexOf('function evaluatePackingOrientation'),s.indexOf('function buildContainerReportLoadRows'))+';return {loadTypes,containerTypes,getPackingStudy}')()
const spec={stackingTestLoad:35000,tare:1500,payload:8000,maxGross:9500,certifiedMax:6}
assert.equal(stackStatus(true,spec,{}),'pass')
for(const key in spec)for(const value of [0,null,undefined,NaN,-1]){
  assert.equal(stackStatus(true,{...spec,[key]:value},{}),'pending')
  assert.equal(stackStatus(false,{...spec,[key]:value},{}),'fail')
}
const c=containerTypes.hardtop10hhbk2
assert.equal(stackStatus(true,spec,c),'pending')
let cases=0
for(const load of Object.values(loadTypes))for(const g of [0,.04,.05,.2,.5]){
 const p=getPackingStudy(c,load,'auto',g)
 for(const quantity of [0,1,5,p.count,p.count+1]){
 const level={capacity:{packing:p,geometricCount:p.count},quantity,load,ownPass:quantity<=p.count,grossWeight:6000,loadAbove:0}
 const a=slots(level,c,g)
 assert.equal(a.length,Math.min(quantity,p.count))
 for(const b of a)assert.ok(b.x>=0&&b.y>=0&&b.z>=0&&b.x+b.w<=c.length+1e-6&&b.y+b.d<=c.width+1e-6&&b.z+b.h<=c.height+1e-6)
 const html=renderToStaticMarkup(React.createElement(View,{levels:Array(5).fill(level),container:c,spacing:g,roof:6,reserve:.2,limit:4}))
 assert.ok(!/NaN|undefined/.test(html))
 assert.ok(html.includes('Overskridelse'))
 assert.equal(html.match(/<svg/g)?.length,1)
 assert.ok(html.includes('Fra toppen av nivå'))
 assert.ok(!html.includes('Sett ovenfra'))
 assert.equal(html.includes('uten plass'),quantity>p.count)
 cases++
 }}
console.log(cases,'side renders passed, including missing spec checks')

import {targetLevel,reorderLevels} from './src/stackDrag.mjs'
let moves=0
for(let n=1;n<=12;n++){
 const original=Array.from({length:n},(_,i)=>({quantity:i+1,loadKey:"item"+i}))
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const target=targetLevel(i,(i-j)*37,37,n)
  assert.equal(target,j)
  const next=reorderLevels(original,i,target)
  assert.equal(next[j],original[i])
  assert.deepEqual(next.filter((_,k)=>k!==j),original.filter((_,k)=>k!==i))
  assert.deepEqual(reorderLevels(next,j,i),original)
  moves++
 }
 assert.equal(targetLevel(0,-9999,37,n),n-1)
 assert.equal(targetLevel(n-1,9999,37,n),0)
}
console.log(moves,'reorder checks passed')
import {margins} from './src/stackMargins.mjs'
const n3=q=>margins({unitWeight:4941,payloadWeight:q*4941,grossWeight:1520+q*4941},{payload:8640,maxGross:10160})
assert.equal(n3(2).rest,-1242)
assert.equal(n3(1).rest,3699)
assert.equal(n3(2).details.length,2)
assert.match(n3(2).reduction,/1 færre/)
console.log(n3(2),n3(1))
assert.match(margins({quantity:2,payloadWeight:9882,grossWeight:11402},{payload:8640,maxGross:10160}).perUnit,/621 kg over/)
