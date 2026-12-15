import {geology,solar} from './ore.js?v=70'
import {T} from './atelier.js?v=70'
const {pos,ink,index}=geology(),geo=new T.BufferGeometry()
geo.setAttribute('position',new T.BufferAttribute(pos,3))
geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals()
const norm=geo.attributes.normal.array
const shade=solar(pos,index)
self.postMessage({pos,norm,index,ink,shade},[shade.buffer,pos.buffer,norm.buffer,index.buffer,ink.buffer])
