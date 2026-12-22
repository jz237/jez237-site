import {tissue} from './matter.js'
const result=tissue()
self.postMessage(result,[result.atlas.buffer])
