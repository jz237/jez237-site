import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {placeScene,outline,simplerIndex} from '../source/dispatch.js'

test('Objects hidden during a scene update inherit the latest pose when they return',()=>{
 const scene=new T.Scene(),coast=new T.Group(),island=new T.Group(),building=new T.Group()
 scene.add(coast);coast.add(island);island.add(building)
 coast.position.set(4,1,0)
 island.matrixAutoUpdate=false
 island.matrix.makeTranslation(5,-1,2);island.matrixWorldNeedsUpdate=true
 building.matrixAutoUpdate=false
 building.matrix.makeTranslation(3,2,1)
 const world=()=>new T.Vector3().setFromMatrixPosition(building.matrixWorld).toArray()
 placeScene(scene)
 assert.deepEqual(world(),[12,2,3])
 island.visible=false;coast.position.x=-30
 placeScene(scene)
 assert.deepEqual(world(),[12,2,3])
 coast.matrixAutoUpdate=false;island.visible=true
 placeScene(scene)
 assert.deepEqual(world(),[-22,2,3])
})

test('A mirror index retains the colour and normal buffers and leaves the main view intact',()=>{
 const full=new T.BoxGeometry(5,3,2,4,4,4),ref=new T.BoxGeometry(1,1,1)
 const original=Array.from(full.index.array)
 const corners=outline(full,ref)
 assert.equal(corners.length,36)
 const simple=simplerIndex(full,[[0,original.length,0,corners]])
 assert.equal(simple.index.count,36)
 for(const key of ['position','normal','uv'])assert.equal(simple.attributes[key],full.attributes[key])
 assert.deepEqual(Array.from(full.index.array),original)
 const coords=new Set()
 for(const j of simple.index.array)coords.add(new T.Vector3().fromBufferAttribute(full.attributes.position,j).toArray().join(','))
 assert.equal(coords.size,8)
 assert.equal(simplerIndex(ref,[]),undefined)
})

test('Pier caps at both ends of a reduced span retain their original indices',()=>{
 const geo=new T.BoxGeometry(1,1,1,3,3,3)
 const span=[6,geo.index.count-6,4,[0,1,2]]
 const g=simplerIndex(geo,[span])
 assert.deepEqual([...g.index.array],[...geo.index.array.slice(0,6),4,5,6,...geo.index.array.slice(-6)])
})
