import assert from 'node:assert/strict'
import {Cadence} from '../app/pacing.js'
const mock={renderer:{getContext:()=>({}),capabilities:{maxSamples:4}},optics:{target:{samples:0,dispose(){}}},resize(factor){this.factor=factor}}
globalThis.devicePixelRatio=1;globalThis.innerWidth=1440;globalThis.innerHeight=900
const pace=new Cadence(mock);let t=0
function push(d,n=120){for(let i=0;i<n;i++)pace.sample(d,3,t+=d)}
push(.01667,119);push(.085,1);assert.equal(pace.factor,1)
push(.08,600);assert(pace.factor<1&&pace.factor>=.55)
let low=pace.factor;push(.0167,120*10);assert(pace.factor>low)
pace.mode='high';pace.resize();assert.equal(mock.factor,1);assert.equal(mock.optics.target.samples,4)
pace.mode='low';pace.resize();assert.equal(mock.factor,.62);assert.equal(mock.optics.target.samples,0)
console.log('Adaptive: rejects isolated stall; backs off from sustained load; recovers. Both overrides pass.')
