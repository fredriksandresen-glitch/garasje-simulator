import fs from 'node:fs'
import assert from 'node:assert/strict'
const s=fs.readFileSync('src/main.jsx','utf8')
function fn(name){let a=s.indexOf('function '+name+'(');return s.slice(a,s.indexOf('\n}',a)+2)}
const {getFootprintFit,getPayloadStyle,containerTypes,loadTypes}=new Function(s.slice(s.indexOf('const loadTypes'),s.indexOf('\n};',s.indexOf('const containerTypes'))+3)+fn('getFootprintFit')+fn('getPayloadStyle')+';return {getFootprintFit,getPayloadStyle,containerTypes,loadTypes}')()
let n=0
for(const container of Object.values(containerTypes))for(const item of Object.values(loadTypes))for(const dir of ['straight','rotated'])for(const containerRotated of [false,true]){
const f=getFootprintFit(container,item.size,dir)
for(let index=0;index<f.count;index++){
 const r=getPayloadStyle({load:{...item,fit:{footprint:f}},container,containerRotated,index})
 const w=parseFloat(r.width)*(containerRotated?container.length:container.width)/100,h=parseFloat(r.height)*(containerRotated?container.width:container.length)/100
 assert.ok(Math.abs(w*h-item.size.width*item.size.length)<1e-7)
 if(item.packKey==='drum')assert.ok(Math.abs(w-h)<1e-7)
 assert.ok(parseFloat(r.left)+parseFloat(r.width)<=100.00001&&parseFloat(r.top)+parseFloat(r.height)<=100.00001)
 n++
}}
assert.ok(n>100)
console.log(n,'positions checked')
const box=loadTypes.steel2,c=containerTypes.hardtop10hhbk2
for(const containerRotated of [true,false]){
const footprint=getFootprintFit(c,box.size)
assert.equal(footprint.count,2)
const [a,b]=[0,1].map(index=>getPayloadStyle({load:{...box,fit:{footprint}},container:c,containerRotated,index}))
const start=containerRotated?'left':'top',size=containerRotated?'width':'height'
assert.ok(parseFloat(b[start])-parseFloat(a[start])-parseFloat(a[size])>0)
}
import {planZones} from './src/planZones.mjs'
const rooms=new Function('const separatorWidth=.5;'+s.slice(s.indexOf('const rooms = ['),s.indexOf('function rectanglesOverlap'))+';return rooms')()
for(const includeMarkedAreas of [false,true])for(const useLager2Extension of [false,true]){
 const zones=rooms.flatMap(r=>planZones({...r,includeMarkedAreas,useLager2Extension}))
 assert.deepEqual(zones.map(z=>z.active),[includeMarkedAreas,includeMarkedAreas,includeMarkedAreas&&useLager2Extension,useLager2Extension])
 const [,front,joint,pink]=zones
 assert.equal(front.y+front.length,joint.y)
 assert.equal(joint.x+joint.width,pink.x)
 assert.equal(pink.x+pink.width,rooms[1].width)
 console.log(includeMarkedAreas,useLager2Extension,joint.active)
}
