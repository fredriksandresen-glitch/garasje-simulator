import {study,initial} from './src/craneMath.mjs'
import assert from 'node:assert/strict'
const c={height:1.45,width:2.438}
const run=o=>study({...initial,...o},c,16.85)
for(const over of [true,false])for(let levels=1;levels<=9;levels++){
 const {need}=run({over,levels})
 for(const delta of [-.01,0,.01]){
  const r=run({over,levels,roof:need+delta})
  assert.ok(Math.abs(r.free-delta)<1e-8)
  assert.equal(r.max,levels+(delta<0?-1:0))
 }}
assert.equal(run({offset:6}).reach,run({offset:-6}).reach)
assert.ok(run({width:4,offset:7}).reach<0)
console.log(run({}))
