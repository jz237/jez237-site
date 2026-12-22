import{A as e,C as t,D as n,E as r,M as i,N as a,O as o,S as s,T as c,_ as l,a as u,b as d,c as f,d as p,f as m,g as h,h as g,i as _,j as v,k as y,l as b,m as x,n as S,o as C,p as w,r as T,s as E,t as ee,u as D,v as O,w as te,x as k,y as ne}from"./engine-scene-B_dJZ2Xu.js";var re=1.25,ie=65535,ae=-65536,oe=2**-24,se=Symbol(`SKIP_GENERATION`),ce={strategy:0,maxDepth:40,targetLeafSize:10,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,verbose:!0,range:null,[se]:!1};function A(e,t,n){return n.min.x=t[e],n.min.y=t[e+1],n.min.z=t[e+2],n.max.x=t[e+3],n.max.y=t[e+4],n.max.z=t[e+5],n}function le(e){let t=-1,n=-1/0;for(let r=0;r<3;r++){let i=e[r+3]-e[r];i>n&&(n=i,t=r)}return t}function ue(e,t,n){for(let r=0;r<3;r++){let i=t[e+2*r],a=t[e+2*r+1],o=i-a,s=i+a;o<n[r]&&(n[r]=o),s>n[r+3]&&(n[r+3]=s)}}function de(e){let t=e[3]-e[0],n=e[4]-e[1],r=e[5]-e[2];return 2*(t*n+n*r+r*t)}function j(e,t){return t[e+15]===ie}function M(e,t){return t[e+6]}function N(e,t){return t[e+14]}function P(e){return e+8}function F(e,t){return e+t[e+6]*8}function fe(e,t){return t[e+7]}function I(e){return e}function pe(e,t,n,r,i){let a=1/0,o=1/0,s=1/0,c=-1/0,l=-1/0,u=-1/0,d=1/0,f=1/0,p=1/0,m=-1/0,h=-1/0,g=-1/0,_=e.offset||0;for(let r=(t-_)*6,i=(t+n-_)*6;r<i;r+=6){let t=e[r+0],n=e[r+1],i=t-n,_=t+n;i<a&&(a=i),_>c&&(c=_),t<d&&(d=t),t>m&&(m=t);let v=e[r+2],y=e[r+3],b=v-y,x=v+y;b<o&&(o=b),x>l&&(l=x),v<f&&(f=v),v>h&&(h=v);let S=e[r+4],C=e[r+5],w=S-C,T=S+C;w<s&&(s=w),T>u&&(u=T),S<p&&(p=S),S>g&&(g=S)}r[0]=a,r[1]=o,r[2]=s,r[3]=c,r[4]=l,r[5]=u,i[0]=d,i[1]=f,i[2]=p,i[3]=m,i[4]=h,i[5]=g}var me=8,he=8,ge=new Int32Array(me),L=new Float32Array(48),_e=new Float32Array(48),R=new Float32Array(6),ve=new Float32Array(6),z=new Int32Array(he),ye=new Float32Array(48);function be(e,t,n,r){for(let i=0;i<3;i++){let a=t[e+2*i],o=t[e+2*i+1],s=a-o,c=a+o;s<n[r+i]&&(n[r+i]=s),c>n[r+i+3]&&(n[r+i+3]=c)}}function xe(e,t){let n=e[t+3]-e[t],r=e[t+4]-e[t+1],i=e[t+5]-e[t+2];return 2*(n*r+r*i+i*n)}function Se(e,t,n,r,i,a){let o=-1,s=0;if(a===0)o=le(t),o!==-1&&(s=(t[o]+t[o+3])/2);else if(a===1)o=le(e),o!==-1&&(s=Ce(n,r,i,o));else if(a===2){let a=de(e),c=re*i,l=n.offset||0,u=(r-l)*6,d=(r+i-l)*6;for(let e=0;e<3;e++){let r=t[e],l=(t[e+3]-r)/me;if(i<he){for(let t=0;t<i;t++){let r=u+t*6,i=n[r+2*e],a=t;for(;a>0&&n[z[a-1]+2*e]>i;)z[a]=z[a-1],a--;z[a]=r}for(let e=0;e<3;e++)R[e]=1/0,R[e+3]=-1/0,ve[e]=1/0,ve[e+3]=-1/0;for(let e=i-1;e>=0;e--)ue(z[e],n,ve),ye.set(ve,e*6);for(let t=0;t<i-1;t++){ue(z[t],n,R);let r=n[z[t+1]+2*e];if(n[z[t]+2*e]===r)continue;let l=t+1,u=i-l,d=de(R)/a,f=xe(ye,l*6)/a,p=1+re*(d*l+f*u);p<c&&(o=e,c=p,s=r)}}else{for(let e=0;e<me;e++){ge[e]=0;for(let t=0;t<3;t++)L[e*6+t]=1/0,L[e*6+t+3]=-1/0}for(let t=u;t<d;t+=6){let i=~~((n[t+2*e]-r)/l);i>=me&&(i=7),ge[i]++,be(t,n,L,i*6)}for(let e=0;e<6;e++)_e[42+e]=L[42+e];for(let e=6;e>=0;e--){let t=e*6,n=t+6;for(let e=0;e<3;e++)_e[t+e]=Math.min(L[t+e],_e[n+e]),_e[t+e+3]=Math.max(L[t+e+3],_e[n+e+3])}let t=0;for(let n=0;n<7;n++){let u=n*6,d=ge[n];if(d!==0)for(let e=0;e<3;e++)t===0?(R[e]=L[u+e],R[e+3]=L[u+e+3]):(R[e]=Math.min(R[e],L[u+e]),R[e+3]=Math.max(R[e+3],L[u+e+3]));t+=d;let f=0,p=0;t!==0&&(f=de(R)/a);let m=i-t;m!==0&&(p=xe(_e,u+6)/a);let h=1+re*(f*t+p*m);h<c&&(o=e,c=h,s=r+l+n*l)}}}}else typeof a==`function`?{axis:o,pos:s}=a(e,t,n,r,i,n.offset):console.warn(`BVH: Invalid build strategy value ${a} used.`);return{axis:o,pos:s}}function Ce(e,t,n,r){let i=0,a=e.offset;for(let o=t,s=t+n;o<s;o++)i+=e[(o-a)*6+r*2];return i/n}function we(e,t,n,r,i,a){let o=r,s=r+i-1,c=a.pos,l=a.axis*2,u=n.offset||0;for(;;){for(;o<=s&&n[(o-u)*6+l]<c;)o++;for(;o<=s&&n[(s-u)*6+l]>=c;)s--;if(o<s){for(let n=0;n<t;n++){let r=e[o*t+n];e[o*t+n]=e[s*t+n],e[s*t+n]=r}for(let e=0;e<6;e++){let t=o-u,r=s-u,i=n[t*6+e];n[t*6+e]=n[r*6+e],n[r*6+e]=i}o++,s--}else return o}}var Te=2**32,Ee=new Float32Array(6),De=new Float32Array(6);function Oe(e,t,n,r,i,a){let{maxDepth:o,verbose:s,targetLeafSize:c,_strictLeafSize:l=1/0,strategy:u,onProgress:d,useSharedArrayBuffer:f=!1}=i,p=e.primitiveBuffer,m=e.primitiveBufferStride,h=new(f?SharedArrayBuffer:ArrayBuffer)(32*Math.max(1,2*Math.ceil(r)-1)),g=new Float32Array(h),_=new Uint32Array(h),v=new Uint16Array(h),y=0,b=!1;return pe(t,n,r,Ee,De),C(n,r,0),h.slice(0,y*32);function x(e){d&&d((e-a.offset)/a.count)}function S(e,t,n){let r=e*2;_[e+6]=t,v[r+14]=n,v[r+15]=ie,x(t+n)}function C(e,n,r){let i=y++,a=i*8;g.set(Ee,a),!b&&r>=o&&(b=!0,s&&console.warn(`BVH: Max depth of ${o} reached when generating BVH. Consider increasing maxDepth.`));let d=n>l;if(n<=c&&!d||r>=o){S(a,e,n);return}let f=Se(Ee,De,t,e,n,u),h=f.axis===-1?-1:we(p,m,t,e,n,f);if(f.axis===-1||h===e||h===e+n){if(!d){S(a,e,n);return}f.axis=Math.max(0,le(Ee)),h=e+Math.max(1,Math.floor(n/2))}_[a+7]=f.axis;let v=h-e;pe(t,e,v,Ee,De),C(e,v,r+1);let x=y-i;if(x>Te)throw Error(`MeshBVH: Cannot store relative child node offset greater than 32 bits.`);_[a+6]=x;let w=n-v;pe(t,h,w,Ee,De),C(h,w,r+1)}}function ke(e,t){let n=e.getRootRanges(t.range),r=n[0],i=n[n.length-1],a={offset:r.offset,count:i.offset+i.count-r.offset},o=new Float32Array(6*a.count);o.offset=a.offset,e.computePrimitiveBounds(a.offset,a.count,o),e._roots=n.map(n=>Oe(e,o,n.offset,n.count,t,a))}var Ae=class{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){let e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}},B=new class{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;let e=[],t=null;this.setBuffer=n=>{t&&e.push(t),t=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}},V,je,Me=[],Ne=new Ae(()=>new S);function Pe(e,t,n,r,i,a){V=Ne.getPrimitive(),je=Ne.getPrimitive(),Me.push(V,je),B.setBuffer(e._roots[t]);let o=Fe(0,e.geometry,n,r,i,a);B.clearBuffer(),Ne.releasePrimitive(V),Ne.releasePrimitive(je),Me.pop(),Me.pop();let s=Me.length;return s>0&&(je=Me[s-1],V=Me[s-2]),o}function Fe(e,t,n,r,i=null,a=0,o=0){let{float32Array:s,uint16Array:c,uint32Array:l}=B,u=e*2;if(j(u,c)){let t=M(e,l),n=N(u,c);return A(I(e),s,V),r(t,n,!1,o,a+e/8,V)}{let u=P(e),d=F(e,l),f=u,p=d,m,h,g,_;if(i&&(g=V,_=je,A(I(f),s,g),A(I(p),s,_),m=i(g),h=i(_),h<m)){f=d,p=u;let e=m;m=h,h=e,g=_}g||(g=V,A(I(f),s,g));let v=j(f*2,c),y=n(g,v,m,o+1,a+f/8),b;if(y===2){let e=w(f);b=r(e,T(f)-e,!0,o+1,a+f/8,g)}else b=y&&Fe(f,t,n,r,i,a,o+1);if(b)return!0;_=je,A(I(p),s,_);let x=j(p*2,c),S=n(_,x,h,o+1,a+p/8),C;if(S===2){let e=w(p);C=r(e,T(p)-e,!0,o+1,a+p/8,_)}else C=S&&Fe(p,t,n,r,i,a,o+1);return!!C;function w(e){let{uint16Array:t,uint32Array:n}=B,r=e*2;for(;!j(r,t);)e=P(e),r=e*2;return M(e,n)}function T(e){let{uint16Array:t,uint32Array:n}=B,r=e*2;for(;!j(r,t);)e=F(e,n),r=e*2;return M(e,n)+N(r,t)}}}var Ie=new B.constructor,Le=new B.constructor,H=new Ae(()=>new S),Re=new S,ze=new S,Be=new S,Ve=new S,He=!1;function Ue(e,t,n,r){if(He)throw Error(`MeshBVH: Recursive calls to bvhcast not supported.`);He=!0;let i=e._roots,a=t._roots,o,s=0,c=0,l=new w().copy(n).invert();for(let e=0,t=i.length;e<t;e++){Ie.setBuffer(i[e]),c=0;let t=H.getPrimitive();A(I(0),Ie.float32Array,t),t.applyMatrix4(l);for(let e=0,i=a.length;e<i&&(Le.setBuffer(a[e]),o=U(0,0,n,l,r,s,c,0,0,t),Le.clearBuffer(),c+=a[e].byteLength/32,!o);e++);if(H.releasePrimitive(t),Ie.clearBuffer(),s+=i[e].byteLength/32,o)break}return He=!1,o}function U(e,t,n,r,i,a=0,o=0,s=0,c=0,l=null,u=!1){let d,f;u?(d=Le,f=Ie):(d=Ie,f=Le);let p=d.float32Array,m=d.uint32Array,h=d.uint16Array,g=f.float32Array,_=f.uint32Array,v=f.uint16Array,y=e*2,b=t*2,x=j(y,h),S=j(b,v),C=!1;if(S&&x)C=u?i(M(t,_),N(t*2,v),M(e,m),N(e*2,h),c,o+t/8,s,a+e/8):i(M(e,m),N(e*2,h),M(t,_),N(t*2,v),s,a+e/8,c,o+t/8);else if(S){let l=H.getPrimitive();A(I(t),g,l),l.applyMatrix4(n);let d=P(e),f=F(e,m);A(I(d),p,Re),A(I(f),p,ze);let h=l.intersectsBox(Re),_=l.intersectsBox(ze);C=h&&U(t,d,r,n,i,o,a,c,s+1,l,!u)||_&&U(t,f,r,n,i,o,a,c,s+1,l,!u),H.releasePrimitive(l)}else{let d=P(t),f=F(t,_);A(I(d),g,Be),A(I(f),g,Ve);let h=l.intersectsBox(Be),v=l.intersectsBox(Ve);if(h&&v)C=U(e,d,n,r,i,a,o,s,c+1,l,u)||U(e,f,n,r,i,a,o,s,c+1,l,u);else if(h){if(x)C=U(e,d,n,r,i,a,o,s,c+1,l,u);else{let t=H.getPrimitive();t.copy(Be).applyMatrix4(n);let l=P(e),f=F(e,m);A(I(l),p,Re),A(I(f),p,ze);let h=t.intersectsBox(Re),g=t.intersectsBox(ze);C=h&&U(d,l,r,n,i,o,a,c,s+1,t,!u)||g&&U(d,f,r,n,i,o,a,c,s+1,t,!u),H.releasePrimitive(t)}}else if(v){if(x)C=U(e,f,n,r,i,a,o,s,c+1,l,u);else{let t=H.getPrimitive();t.copy(Ve).applyMatrix4(n);let l=P(e),d=F(e,m);A(I(l),p,Re),A(I(d),p,ze);let h=t.intersectsBox(Re),g=t.intersectsBox(ze);C=h&&U(f,l,r,n,i,o,a,c,s+1,t,!u)||g&&U(f,d,r,n,i,o,a,c,s+1,t,!u),H.releasePrimitive(t)}}}return C}var We=new class{constructor(){let e=null,t=null,n=null,r=!1;this.root=null,this.buffer=null,this.uint32Array=null,this.uint16Array=null,this.setBVH=(i,a)=>{if(r)throw Error(`BVHTraversalHelper: cannot call setBVH during an active traversal.`);this.root=a,this.buffer=e=i._roots[a],this.uint16Array=n=new Uint16Array(e),this.uint32Array=t=new Uint32Array(e)},this.reset=()=>{this.root=null,this.buffer=e=null,this.uint16Array=n=null,this.uint32Array=t=null},this.getRangeStart=e=>{let r=e*2;for(;!j(r,n);)e=P(e),r=e*2;return M(e,t)},this.getRangeEnd=e=>{let r=e*2;for(;!j(r,n);)e=F(e,t),r=e*2;return M(e,t)+N(r,n)};let i=(e,r,a)=>{let o=j(r*2,n);if(!e(a,o,r)&&!o){let n=P(r),o=F(r,t);i(e,n,a+1),i(e,o,a+1)}};this.traverseBuffer=e=>{if(r)throw Error(`BVHTraversalHelper: cannot start a traversal during an active traversal.`);r=!0;try{i(e,0,0)}finally{r=!1}},this.traverse=r=>{this.traverseBuffer((i,a,o)=>{if(a){let s=o*2,c=t[o+6],l=n[s+14];return r(i,a,new Float32Array(e,o*4,6),c,l)}{let n=fe(o,t);return r(i,a,new Float32Array(e,o*4,6),n)}})}}},Ge=`0.10.1`,Ke=new S,qe=new Float32Array(6);typeof window<`u`&&(window.__THREE_MESH_BVH__?console.warn(`three-mesh-bvh: Multiple instances of three-mesh-bvh being imported.`):window.__THREE_MESH_BVH__=Ge);var Je=class{constructor(){this._roots=null,this.primitiveBuffer=null,this.primitiveBufferStride=null}init(e){e={...ce,...e},ke(this,e)}getRootRanges(){throw Error(`BVH: getRootRanges() not implemented`)}writePrimitiveBounds(){throw Error(`BVH: writePrimitiveBounds() not implemented`)}writePrimitiveRangeBounds(e,t,n,r){let i=1/0,a=1/0,o=1/0,s=-1/0,c=-1/0,l=-1/0;for(let n=e,r=e+t;n<r;n++){this.writePrimitiveBounds(n,qe,0);let[e,t,r,u,d,f]=qe;e<i&&(i=e),u>s&&(s=u),t<a&&(a=t),d>c&&(c=d),r<o&&(o=r),f>l&&(l=f)}return n[r+0]=i,n[r+1]=a,n[r+2]=o,n[r+3]=s,n[r+4]=c,n[r+5]=l,n}computePrimitiveBounds(e,t,n){let r=n.offset||0;for(let i=e,a=e+t;i<a;i++){this.writePrimitiveBounds(i,qe,0);let[e,t,a,o,s,c]=qe,l=(e+o)/2,u=(t+s)/2,d=(a+c)/2,f=(o-e)/2,p=(s-t)/2,m=(c-a)/2,h=(i-r)*6;n[h+0]=l,n[h+1]=f+(Math.abs(l)+f)*oe,n[h+2]=u,n[h+3]=p+(Math.abs(u)+p)*oe,n[h+4]=d,n[h+5]=m+(Math.abs(d)+m)*oe}return n}shiftPrimitiveOffsets(e){let t=this._indirectBuffer;if(t){if(t.BYTES_PER_ELEMENT===2&&t.some(t=>t+e>=2**16)){let e=t.buffer.constructor;t=new Uint32Array(new e(4*t.length)),t.set(this._indirectBuffer),this._indirectBuffer=t}for(let n=0,r=t.length;n<r;n++)t[n]+=e}else{let t=this._roots;for(let n=0;n<t.length;n++){let r=t[n],i=new Uint32Array(r),a=new Uint16Array(r),o=r.byteLength/32;for(let t=0;t<o;t++){let n=8*t;j(2*n,a)&&(i[n+6]+=e)}}}}traverse(e,t=0){We.setBVH(this,t),We.traverse(e),We.reset()}refit(){let e=this._roots;for(let t=0,n=e.length;t<n;t++){let n=e[t],r=new Uint32Array(n),i=new Uint16Array(n),a=new Float32Array(n),o=n.byteLength/32;for(let e=o-1;e>=0;e--){let t=e*8,n=t*2;if(j(n,i)){let e=M(t,r),o=N(n,i);this.writePrimitiveRangeBounds(e,o,qe,0),a.set(qe,t)}else{let e=P(t),n=F(t,r);for(let r=0;r<3;r++){let i=a[e+r],o=a[e+r+3],s=a[n+r],c=a[n+r+3];a[t+r]=i<s?i:s,a[t+r+3]=o>c?o:c}}}}}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(t=>{A(0,new Float32Array(t),Ke),e.union(Ke)}),e}shapecast(e){let{boundsTraverseOrder:t,intersectsBounds:n,intersectsRange:r,intersectsPrimitive:i,scratchPrimitive:a,iterate:o}=e;if(r&&i){let e=r;r=(t,n,r,s,c)=>e(t,n,r,s,c)?!0:o(t,n,this,i,r,s,a)}else r||=i?(e,t,n,r)=>o(e,t,this,i,n,r,a):(e,t,n)=>n;let s=!1,c=0,l=this._roots;for(let e=0,i=l.length;e<i;e++){let i=l[e];if(s=Pe(this,e,n,r,t,c),s)break;c+=i.byteLength/32}return s}bvhcast(e,t,n){let{intersectsRanges:r}=n;return Ue(this,e,t,r)}};function Ye(){return typeof SharedArrayBuffer<`u`}function Xe(e){return e.index?e.index.count:e.attributes.position.count}function Ze(e){return Xe(e)/3}function Qe(e,t=ArrayBuffer){return e>65535?new Uint32Array(new t(4*e)):new Uint16Array(new t(2*e))}function $e(e,t){if(!e.index){let n=e.attributes.position.count,r=Qe(n,t.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer);e.setIndex(new T(r,1));for(let e=0;e<n;e++)r[e]=e}}function et(e,t,n){let r=Xe(e)/n,i=t||e.drawRange,a=i.start/n,o=(i.start+i.count)/n,s=Math.max(0,a),c=Math.min(r,o)-s;return{offset:Math.floor(s),count:Math.floor(c)}}function tt(e,t){return e.groups.map(e=>({offset:e.start/t,count:e.count/t}))}function nt(e,t,n){let r=et(e,t,n),i=tt(e,n);if(!i.length)return[r];let a=[],o=r.offset,s=r.offset+r.count,c=Xe(e)/n,l=[];for(let e of i){let{offset:t,count:n}=e,r=t,i=t+(isFinite(n)?n:c-t);r<s&&i>o&&(l.push({pos:Math.max(o,r),isStart:!0}),l.push({pos:Math.min(s,i),isStart:!1}))}l.sort((e,t)=>e.pos===t.pos?e.type===`end`?-1:1:e.pos-t.pos);let u=0,d=null;for(let e of l){let t=e.pos;u!==0&&t!==d&&a.push({offset:d,count:t-d}),u+=e.isStart?1:-1,d=t}return a}function rt(e,t){let n=e[e.length-1],r=n.offset+n.count>2**16,i=e.reduce((e,t)=>e+t.count,0),a=r?4:2,o=t?new SharedArrayBuffer(i*a):new ArrayBuffer(i*a),s=r?new Uint32Array(o):new Uint16Array(o),c=0;for(let t=0;t<e.length;t++){let{offset:n,count:r}=e[t];for(let e=0;e<r;e++)s[c+e]=n+e;c+=r}return s}var it=class extends Je{get indirect(){return!!this._indirectBuffer}get primitiveStride(){return null}get primitiveBufferStride(){return this.indirect?1:this.primitiveStride}set primitiveBufferStride(e){}get primitiveBuffer(){return this.indirect?this._indirectBuffer:this.geometry.index.array}set primitiveBuffer(e){}constructor(e,t={}){if(!e.isBufferGeometry)throw Error(`BVH: Only BufferGeometries are supported.`);if(e.index&&e.index.isInterleavedBufferAttribute)throw Error(`BVH: InterleavedBufferAttribute is not supported for the index attribute.`);if(t.useSharedArrayBuffer&&!Ye())throw Error(`BVH: SharedArrayBuffer is not available.`);super(),this.geometry=e,this.resolvePrimitiveIndex=t.indirect?e=>this._indirectBuffer[e]:e=>e,this.primitiveBuffer=null,this.primitiveBufferStride=null,this._indirectBuffer=null,t={...ce,...t},t[se]||this.init(t)}init(e){let{geometry:t,primitiveStride:n}=this;if(e.indirect){let r=rt(nt(t,e.range,n),e.useSharedArrayBuffer);this._indirectBuffer=r}else $e(t,e);super.init(e),!t.boundingBox&&e.setBoundingBox&&(t.boundingBox=this.getBoundingBox(new S))}getRootRanges(e){return this.indirect?[{offset:0,count:this._indirectBuffer.length}]:nt(this.geometry,e,this.primitiveStride)}raycastObject3D(){throw Error(`BVH: raycastObject3D() not implemented`)}},W=class{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let n=1/0,r=-1/0;for(let i=0,a=e.length;i<a;i++){let a=e[i][t];n=a<n?a:n,r=a>r?a:r}this.min=n,this.max=r}setFromPoints(e,t){let n=1/0,r=-1/0;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=e.dot(a);n=o<n?o:n,r=o>r?o:r}this.min=n,this.max=r}isSeparated(e){return this.min>e.max||e.min>this.max}};W.prototype.setFromBox=(function(){let e=new i;return function(t,n){let r=n.min,i=n.max,a=1/0,o=-1/0;for(let n=0;n<=1;n++)for(let s=0;s<=1;s++)for(let c=0;c<=1;c++){e.x=r.x*n+i.x*(1-n),e.y=r.y*s+i.y*(1-s),e.z=r.z*c+i.z*(1-c);let l=t.dot(e);a=Math.min(l,a),o=Math.max(l,o)}this.min=a,this.max=o}})();var at=(function(){let e=new i,t=new i,n=new i;return function(r,i,a){let o=r.start,s=e,c=i.start,l=t;n.subVectors(o,c),e.subVectors(r.end,r.start),t.subVectors(i.end,i.start);let u=n.dot(l),d=l.dot(s),f=l.dot(l),p=n.dot(s),m=s.dot(s)*f-d*d,h,g;h=m===0?0:(u*d-p*f)/m,g=(u+h*d)/f,a.x=h,a.y=g}})(),ot=(function(){let e=new v,t=new i,n=new i;return function(r,i,a,o){at(r,i,e);let s=e.x,c=e.y;if(s>=0&&s<=1&&c>=0&&c<=1)r.at(s,a),i.at(c,o);else if(s>=0&&s<=1)c<0?i.at(0,o):i.at(1,o),r.closestPointToPoint(o,!0,a);else if(c>=0&&c<=1)s<0?r.at(0,a):r.at(1,a),i.closestPointToPoint(a,!0,o);else{let e;e=s<0?r.start:r.end;let l;l=c<0?i.start:i.end;let u=t,d=n;if(r.closestPointToPoint(l,!0,t),i.closestPointToPoint(e,!0,n),u.distanceToSquared(l)<=d.distanceToSquared(e)){a.copy(u),o.copy(l);return}a.copy(e),o.copy(d);return}}})(),st=(function(){let e=new i,t=new i,n=new l,r=new p;return function(i,a){let{radius:o,center:s}=i,{a:c,b:l,c:u}=a;if(r.start=c,r.end=l,r.closestPointToPoint(s,!0,e).distanceTo(s)<=o||(r.start=c,r.end=u,r.closestPointToPoint(s,!0,e).distanceTo(s)<=o)||(r.start=l,r.end=u,r.closestPointToPoint(s,!0,e).distanceTo(s)<=o))return!0;let d=a.getPlane(n);if(Math.abs(d.distanceToPoint(s))<=o){let e=d.projectPoint(s,t);if(a.containsPoint(e))return!0}return!1}})(),ct=[`x`,`y`,`z`],G=1e-15,lt=G*G;function K(e){return Math.abs(e)<G}var q=class extends n{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=[,,,,].fill().map(()=>new i),this.satBounds=[,,,,].fill().map(()=>new W),this.points=[this.a,this.b,this.c],this.plane=new l,this.isDegenerateIntoSegment=!1,this.isDegenerateIntoPoint=!1,this.degenerateSegment=new p,this.needsUpdate=!0}intersectsSphere(e){return st(e,this)}update(){let e=this.a,t=this.b,n=this.c,r=this.points,i=this.satAxes,a=this.satBounds,o=i[0],s=a[0];this.getNormal(o),s.setFromPoints(o,r);let c=i[1],l=a[1];c.subVectors(e,t),l.setFromPoints(c,r);let u=i[2],d=a[2];u.subVectors(t,n),d.setFromPoints(u,r);let f=i[3],p=a[3];f.subVectors(n,e),p.setFromPoints(f,r);let m=c.length(),h=u.length(),g=f.length();this.isDegenerateIntoPoint=!1,this.isDegenerateIntoSegment=!1,m<G?h<G||g<G?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(e),this.degenerateSegment.end.copy(n)):h<G?g<G?this.isDegenerateIntoPoint=!0:(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(t),this.degenerateSegment.end.copy(e)):g<G&&(this.isDegenerateIntoSegment=!0,this.degenerateSegment.start.copy(n),this.degenerateSegment.end.copy(t)),this.plane.setFromNormalAndCoplanarPoint(o,e),this.needsUpdate=!1}};q.prototype.closestPointToSegment=(function(){let e=new i,t=new i,n=new p;return function(r,i=null,a=null){this.needsUpdate&&this.update();let{start:o,end:s}=r,c=this.points,l,u=1/0;if(this.plane.distanceToPoint(o)*this.plane.distanceToPoint(s)<0&&this.plane.intersectLine(r,e)!==null&&this.containsPoint(e))return i&&i.copy(e),a&&a.copy(e),0;for(let o=0;o<3;o++){let s=(o+1)%3;n.start.copy(c[o]),n.end.copy(c[s]),ot(n,r,e,t),l=e.distanceToSquared(t),l<u&&(u=l,i&&i.copy(e),a&&a.copy(t))}return this.closestPointToPoint(o,e),l=o.distanceToSquared(e),l<u&&(u=l,i&&i.copy(e),a&&a.copy(o)),this.closestPointToPoint(s,e),l=s.distanceToSquared(e),l<u&&(u=l,i&&i.copy(e),a&&a.copy(s)),Math.sqrt(u)}})(),q.prototype.intersectsTriangle=(function(){let e=new q,t=new W,n=new W,r=new i,a=new i,o=new i,s=new i,c=new p,l=new p,u=new i,d=new v,f=new v;function m(e,i,a,o){let c=r;!e.isDegenerateIntoPoint&&!e.isDegenerateIntoSegment?c.copy(e.plane.normal):c.copy(i.plane.normal);let l=e.satBounds,u=e.satAxes;for(let r=1;r<4;r++){let a=l[r],o=u[r];if(t.setFromPoints(o,i.points),a.isSeparated(t)||(s.copy(c).cross(o),t.setFromPoints(s,e.points),n.setFromPoints(s,i.points),t.isSeparated(n)))return!1}let d=i.satBounds,f=i.satAxes;for(let r=1;r<4;r++){let a=d[r],o=f[r];if(t.setFromPoints(o,e.points),a.isSeparated(t)||(s.crossVectors(c,o),t.setFromPoints(s,e.points),n.setFromPoints(s,i.points),t.isSeparated(n)))return!1}return a&&(o||console.warn(`ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0.`),a.start.set(0,0,0),a.end.set(0,0,0)),!0}function h(e,t,n,r,i,a,o,s,c,l,u){let d=o/(o-s);l.x=r+(i-r)*d,u.start.subVectors(t,e).multiplyScalar(d).add(e),d=o/(o-c),l.y=r+(a-r)*d,u.end.subVectors(n,e).multiplyScalar(d).add(e)}function g(e,t,n,r,i,a,o,s,c,l,u){if(i>0)h(e.c,e.a,e.b,r,t,n,c,o,s,l,u);else if(a>0)h(e.b,e.a,e.c,n,t,r,s,o,c,l,u);else if(s*c>0||o!=0)h(e.a,e.b,e.c,t,n,r,o,s,c,l,u);else if(s!=0)h(e.b,e.a,e.c,n,t,r,s,o,c,l,u);else if(c!=0)h(e.c,e.a,e.b,r,t,n,c,o,s,l,u);else return!0;return!1}function _(e,t,n,i){let a=t.degenerateSegment,o=e.plane.distanceToPoint(a.start),s=e.plane.distanceToPoint(a.end);return K(o)?K(s)?m(e,t,n,i):(n&&(n.start.copy(a.start),n.end.copy(a.start)),e.containsPoint(a.start)):K(s)?(n&&(n.start.copy(a.end),n.end.copy(a.end)),e.containsPoint(a.end)):e.plane.intersectLine(a,r)!=null&&(n&&(n.start.copy(r),n.end.copy(r)),e.containsPoint(r))}function y(e,t,n){let r=t.a;return K(e.plane.distanceToPoint(r))&&e.containsPoint(r)?(n&&(n.start.copy(r),n.end.copy(r)),!0):!1}function b(e,t,n){let i=e.degenerateSegment,a=t.a;return i.closestPointToPoint(a,!0,r),a.distanceToSquared(r)<lt&&(n&&(n.start.copy(a),n.end.copy(a)),!0)}function x(e,t,n,i){if(e.isDegenerateIntoSegment){if(t.isDegenerateIntoSegment){let i=e.degenerateSegment,s=t.degenerateSegment,c=a,l=o;i.delta(c),s.delta(l);let u=r.subVectors(s.start,i.start),d=c.x*l.y-c.y*l.x;if(K(d))return!1;let f=(u.x*l.y-u.y*l.x)/d,p=-(c.x*u.y-c.y*u.x)/d;return f<0||f>1||p<0||p>1?!1:K(i.start.z+c.z*f-(s.start.z+l.z*p))?(n&&(n.start.copy(i.start).addScaledVector(c,f),n.end.copy(i.start).addScaledVector(c,f)),!0):!1}return t.isDegenerateIntoPoint?b(e,t,n):_(t,e,n,i)}if(e.isDegenerateIntoPoint)return t.isDegenerateIntoPoint?t.a.distanceToSquared(e.a)<lt&&(n&&(n.start.copy(e.a),n.end.copy(e.a)),!0):t.isDegenerateIntoSegment?b(t,e,n):y(t,e,n);if(t.isDegenerateIntoPoint)return y(e,t,n);if(t.isDegenerateIntoSegment)return _(e,t,n,i)}return function(t,n=null,r=!1){this.needsUpdate&&this.update(),t.isExtendedTriangle?t.needsUpdate&&t.update():(e.copy(t),e.update(),t=e);let i=x(this,t,n,r);if(i!==void 0)return i;let s=this.plane,p=t.plane,h=p.distanceToPoint(this.a),_=p.distanceToPoint(this.b),v=p.distanceToPoint(this.c);K(h)&&(h=0),K(_)&&(_=0),K(v)&&(v=0);let y=h*_,b=h*v;if(y>0&&b>0)return!1;let S=s.distanceToPoint(t.a),C=s.distanceToPoint(t.b),w=s.distanceToPoint(t.c);K(S)&&(S=0),K(C)&&(C=0),K(w)&&(w=0);let T=S*C,E=S*w;if(T>0&&E>0)return!1;a.copy(s.normal),o.copy(p.normal);let ee=a.cross(o),D=0,O=Math.abs(ee.x),te=Math.abs(ee.y);te>O&&(O=te,D=1),Math.abs(ee.z)>O&&(D=2);let k=ct[D],ne=this.a[k],re=this.b[k],ie=this.c[k],ae=t.a[k],oe=t.b[k],se=t.c[k];if(g(this,ne,re,ie,y,b,h,_,v,d,c)||g(t,ae,oe,se,T,E,S,C,w,f,l))return m(this,t,n,r);if(d.y<d.x){let e=d.y;d.y=d.x,d.x=e,u.copy(c.start),c.start.copy(c.end),c.end.copy(u)}if(f.y<f.x){let e=f.y;f.y=f.x,f.x=e,u.copy(l.start),l.start.copy(l.end),l.end.copy(u)}return d.y<f.x||f.y<d.x?!1:(n&&(f.x>d.x?n.start.copy(l.start):n.start.copy(c.start),f.y<d.y?n.end.copy(l.end):n.end.copy(c.end)),!0)}})(),q.prototype.distanceToPoint=(function(){let e=new i;return function(t){return this.closestPointToPoint(t,e),t.distanceTo(e)}})(),q.prototype.distanceToTriangle=(function(){let e=new i,t=new i,n=[`a`,`b`,`c`],r=new p,a=new p;return function(i,o=null,s=null){let c=o||s?r:null;if(this.intersectsTriangle(i,c,!0))return(o||s)&&(o&&c.getCenter(o),s&&c.getCenter(s)),0;let l=1/0;for(let t=0;t<3;t++){let r,a=n[t],c=i[a];this.closestPointToPoint(c,e),r=c.distanceToSquared(e),r<l&&(l=r,o&&o.copy(e),s&&s.copy(c));let u=this[a];i.closestPointToPoint(u,e),r=u.distanceToSquared(e),r<l&&(l=r,o&&o.copy(u),s&&s.copy(e))}for(let c=0;c<3;c++){let u=n[c],d=n[(c+1)%3];r.set(this[u],this[d]);for(let c=0;c<3;c++){let u=n[c],d=n[(c+1)%3];a.set(i[u],i[d]),ot(r,a,e,t);let f=e.distanceToSquared(t);f<l&&(l=f,o&&o.copy(e),s&&s.copy(t))}}return Math.sqrt(l)}})();var J=class{constructor(e,t,n){this.isOrientedBox=!0,this.min=new i,this.max=new i,this.matrix=new w,this.invMatrix=new w,this.points=Array(8).fill().map(()=>new i),this.satAxes=[,,,].fill().map(()=>new i),this.satBounds=[,,,].fill().map(()=>new W),this.alignedSatBounds=[,,,].fill().map(()=>new W),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),n&&this.matrix.copy(n)}set(e,t,n){this.min.copy(e),this.max.copy(t),this.matrix.copy(n),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}};J.prototype.update=(function(){return function(){let e=this.matrix,t=this.min,n=this.max,r=this.points;for(let i=0;i<=1;i++)for(let a=0;a<=1;a++)for(let o=0;o<=1;o++){let s=r[1*i|2*a|4*o];s.x=i?n.x:t.x,s.y=a?n.y:t.y,s.z=o?n.z:t.z,s.applyMatrix4(e)}let i=this.satBounds,a=this.satAxes,o=r[0];for(let e=0;e<3;e++){let t=a[e],n=i[e],s=r[1<<e];t.subVectors(o,s),n.setFromPoints(t,r)}let s=this.alignedSatBounds;s[0].setFromPointsField(r,`x`),s[1].setFromPointsField(r,`y`),s[2].setFromPointsField(r,`z`),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}})(),J.prototype.intersectsBox=(function(){let e=new W;return function(t){this.needsUpdate&&this.update();let n=t.min,r=t.max,i=this.satBounds,a=this.satAxes,o=this.alignedSatBounds;if(e.min=n.x,e.max=r.x,o[0].isSeparated(e)||(e.min=n.y,e.max=r.y,o[1].isSeparated(e))||(e.min=n.z,e.max=r.z,o[2].isSeparated(e)))return!1;for(let n=0;n<3;n++){let r=a[n],o=i[n];if(e.setFromBox(r,t),o.isSeparated(e))return!1}return!0}})(),J.prototype.intersectsTriangle=(function(){let e=new q,t=[,,,],n=new W,r=new W,a=new i;return function(i){this.needsUpdate&&this.update(),i.isExtendedTriangle?i.needsUpdate&&i.update():(e.copy(i),e.update(),i=e);let o=this.satBounds,s=this.satAxes;t[0]=i.a,t[1]=i.b,t[2]=i.c;for(let e=0;e<3;e++){let r=o[e],i=s[e];if(n.setFromPoints(i,t),r.isSeparated(n))return!1}let c=i.satBounds,l=i.satAxes,u=this.points;for(let e=0;e<3;e++){let t=c[e],r=l[e];if(n.setFromPoints(r,u),t.isSeparated(n))return!1}for(let e=0;e<3;e++){let i=s[e];for(let e=0;e<4;e++){let o=l[e];if(a.crossVectors(i,o),n.setFromPoints(a,t),r.setFromPoints(a,u),n.isSeparated(r))return!1}}return!0}})(),J.prototype.closestPointToPoint=(function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}})(),J.prototype.distanceToPoint=(function(){let e=new i;return function(t){return this.closestPointToPoint(t,e),t.distanceTo(e)}})(),J.prototype.distanceToBox=(function(){let e=[`x`,`y`,`z`],t=Array(12).fill().map(()=>new p),n=Array(12).fill().map(()=>new p),r=new i,a=new i;return function(i,o=0,s=null,c=null){if(this.needsUpdate&&this.update(),this.intersectsBox(i))return(s||c)&&(i.getCenter(a),this.closestPointToPoint(a,r),i.clampPoint(r,a),s&&s.copy(r),c&&c.copy(a)),0;let l=o*o,u=i.min,d=i.max,f=this.points,p=1/0;for(let e=0;e<8;e++){let t=f[e];a.copy(t).clamp(u,d);let n=t.distanceToSquared(a);if(n<p&&(p=n,s&&s.copy(t),c&&c.copy(a),n<l))return Math.sqrt(n)}let m=0;for(let r=0;r<3;r++)for(let i=0;i<=1;i++)for(let a=0;a<=1;a++){let o=(r+1)%3,s=(r+2)%3,c=i<<o|a<<s,l=1<<r|i<<o|a<<s,p=f[c],h=f[l];t[m].set(p,h);let g=e[r],_=e[o],v=e[s],y=n[m],b=y.start,x=y.end;b[g]=u[g],b[_]=i?u[_]:d[_],b[v]=a?u[v]:d[v],x[g]=d[g],x[_]=i?u[_]:d[_],x[v]=a?u[v]:d[v],m++}for(let e=0;e<=1;e++)for(let t=0;t<=1;t++)for(let n=0;n<=1;n++){a.x=e?d.x:u.x,a.y=t?d.y:u.y,a.z=n?d.z:u.z,this.closestPointToPoint(a,r);let i=a.distanceToSquared(r);if(i<p&&(p=i,s&&s.copy(r),c&&c.copy(a),i<l))return Math.sqrt(i)}for(let e=0;e<12;e++){let i=t[e];for(let e=0;e<12;e++){let t=n[e];ot(i,t,r,a);let o=r.distanceToSquared(a);if(o<p&&(p=o,s&&s.copy(r),c&&c.copy(a),o<l))return Math.sqrt(o)}}return Math.sqrt(p)}})();var Y=new class extends Ae{constructor(){super(()=>new q)}},ut=new i,dt=new i;function ft(e,t,n={},r=0,i=1/0){let a=r*r,o=i*i,s=1/0,c=null;if(e.shapecast({boundsTraverseOrder:e=>(ut.copy(t).clamp(e.min,e.max),ut.distanceToSquared(t)),intersectsBounds:(e,t,n)=>n<s&&n<o,intersectsTriangle:(e,n)=>{e.closestPointToPoint(t,ut);let r=t.distanceToSquared(ut);return r<s&&(dt.copy(ut),s=r,c=n),r<a}}),s===1/0)return null;let l=Math.sqrt(s);return n.point?n.point.copy(dt):n.point=dt.clone(),n.distance=l,n.faceIndex=c,n}var pt=!0,X=new i,mt=new i,Z=new i,ht=new v,gt=new v,_t=new v,vt=new i,yt=new i,bt=new i,xt=new i;function St(e,t,n,r,i,a,o,s){let c;if(c=a===1?e.intersectTriangle(r,n,t,!0,i):e.intersectTriangle(t,n,r,a!==2,i),c===null)return null;let l=e.origin.distanceTo(i);return l<o||l>s?null:{distance:l,point:i.clone()}}function Ct(e,t,r,a,o,s,c,l,u,d,f){X.fromBufferAttribute(t,s),mt.fromBufferAttribute(t,c),Z.fromBufferAttribute(t,l);let p=St(e,X,mt,Z,xt,u,d,f);if(p){if(a){ht.fromBufferAttribute(a,s),gt.fromBufferAttribute(a,c),_t.fromBufferAttribute(a,l),p.uv=new v;let e=n.getInterpolation(xt,X,mt,Z,ht,gt,_t,p.uv);pt||(p.uv=e)}if(o){ht.fromBufferAttribute(o,s),gt.fromBufferAttribute(o,c),_t.fromBufferAttribute(o,l),p.uv1=new v;let e=n.getInterpolation(xt,X,mt,Z,ht,gt,_t,p.uv1);pt||(p.uv1=e)}if(r){vt.fromBufferAttribute(r,s),yt.fromBufferAttribute(r,c),bt.fromBufferAttribute(r,l),p.normal=new i;let t=n.getInterpolation(xt,X,mt,Z,vt,yt,bt,p.normal);p.normal.dot(e.direction)>0&&p.normal.multiplyScalar(-1),pt||(p.normal=t)}let t={a:s,b:c,c:l,normal:new i,materialIndex:0};if(n.getNormal(X,mt,Z,t.normal),p.face=t,p.faceIndex=s,pt){let e=new i;n.getBarycoord(xt,X,mt,Z,e),p.barycoord=e}}return p}function wt(e){return e&&e.isMaterial?e.side:e}function Tt(e,t,n,r,i,a,o){let s=r*3,c=s+0,l=s+1,u=s+2,{index:d,groups:f}=e;e.index&&(c=d.getX(c),l=d.getX(l),u=d.getX(u));let{position:p,normal:m,uv:h,uv1:g}=e.attributes;if(Array.isArray(t)){let e=r*3;for(let s=0,d=f.length;s<d;s++){let{start:d,count:_,materialIndex:v}=f[s];if(e>=d&&e<d+_){let e=wt(t[v]),s=Ct(n,p,m,h,g,c,l,u,e,a,o);if(s){if(s.faceIndex=r,s.face.materialIndex=v,i)i.push(s);else return s}}}}else{let e=wt(t),s=Ct(n,p,m,h,g,c,l,u,e,a,o);if(s){if(s.faceIndex=r,s.face.materialIndex=0,i)i.push(s);else return s}}return null}function Q(e,t,n,r){let i=e.a,a=e.b,o=e.c,s=t,c=t+1,l=t+2;n&&(s=n.getX(s),c=n.getX(c),l=n.getX(l)),i.x=r.getX(s),i.y=r.getY(s),i.z=r.getZ(s),a.x=r.getX(c),a.y=r.getY(c),a.z=r.getZ(c),o.x=r.getX(l),o.y=r.getY(l),o.z=r.getZ(l)}function Et(e,t,n,r,i,a,o,s){let{geometry:c,_indirectBuffer:l}=e;for(let e=r,l=r+i;e<l;e++)Tt(c,t,n,e,a,o,s)}function Dt(e,t,n,r,i,a,o){let{geometry:s,_indirectBuffer:c}=e,l=1/0,u=null;for(let e=r,c=r+i;e<c;e++){let r;r=Tt(s,t,n,e,null,a,o),r&&r.distance<l&&(u=r,l=r.distance)}return u}function Ot(e,t,n,r,i,a,o){let{geometry:s}=n,{index:c}=s,l=s.attributes.position;for(let n=e,s=t+e;n<s;n++){let e;if(e=n,Q(o,e*3,c,l),o.needsUpdate=!0,r(o,e,i,a))return!0}return!1}function kt(e,t=null){t&&Array.isArray(t)&&(t=new Set(t));let n=e.geometry,r=n.index?n.index.array:null,i=n.attributes.position,a,o,s,c,l=0,u=e._roots;for(let e=0,t=u.length;e<t;e++)a=u[e],o=new Uint32Array(a),s=new Uint16Array(a),c=new Float32Array(a),d(0,l),l+=a.byteLength;function d(e,n,a=!1){let l=e*2;if(j(l,s)){let t=M(e,o),n=N(l,s),a=1/0,u=1/0,d=1/0,f=-1/0,p=-1/0,m=-1/0;for(let e=3*t,o=3*(t+n);e<o;e++){let t=r[e],n=i.getX(t),o=i.getY(t),s=i.getZ(t);n<a&&(a=n),n>f&&(f=n),o<u&&(u=o),o>p&&(p=o),s<d&&(d=s),s>m&&(m=s)}return c[e+0]!==a||c[e+1]!==u||c[e+2]!==d||c[e+3]!==f||c[e+4]!==p||c[e+5]!==m?(c[e+0]=a,c[e+1]=u,c[e+2]=d,c[e+3]=f,c[e+4]=p,c[e+5]=m,!0):!1}{let r=P(e),i=F(e,o),s=a,l=!1,u=!1;if(t){if(!s){let e=r/8+n/32,a=i/8+n/32;l=t.has(e),u=t.has(a),s=!l&&!u}}else l=!0,u=!0;let f=s||l,p=s||u,m=!1;f&&(m=d(r,n,s));let h=!1;p&&(h=d(i,n,s));let g=m||h;if(g)for(let t=0;t<3;t++){let n=r+t,a=i+t,o=c[n],s=c[n+3],l=c[a],u=c[a+3];c[e+t]=o<l?o:l,c[e+t+3]=s>u?s:u}return g}}}function $(e,t,n,r,i){let a,o,s,c,l,u,d=1/n.direction.x,f=1/n.direction.y,p=1/n.direction.z,m=n.origin.x,h=n.origin.y,g=n.origin.z,_=t[e],v=t[e+3],y=t[e+1],b=t[e+3+1],x=t[e+2],S=t[e+3+2];return d>=0?(a=(_-m)*d,o=(v-m)*d):(a=(v-m)*d,o=(_-m)*d),f>=0?(s=(y-h)*f,c=(b-h)*f):(s=(b-h)*f,c=(y-h)*f),a>c||s>o||((s>a||isNaN(a))&&(a=s),(c<o||isNaN(o))&&(o=c),p>=0?(l=(x-g)*p,u=(S-g)*p):(l=(S-g)*p,u=(x-g)*p),a>u||l>o)?!1:((l>a||a!==a)&&(a=l),(u<o||o!==o)&&(o=u),a<=i&&o>=r)}function At(e,t,n,r,i,a,o,s){let{geometry:c,_indirectBuffer:l}=e;for(let e=r,u=r+i;e<u;e++)Tt(c,t,n,l?l[e]:e,a,o,s)}function jt(e,t,n,r,i,a,o){let{geometry:s,_indirectBuffer:c}=e,l=1/0,u=null;for(let e=r,d=r+i;e<d;e++){let r;r=Tt(s,t,n,c?c[e]:e,null,a,o),r&&r.distance<l&&(u=r,l=r.distance)}return u}function Mt(e,t,n,r,i,a,o){let{geometry:s}=n,{index:c}=s,l=s.attributes.position;for(let s=e,u=t+e;s<u;s++){let e;if(e=n.resolveTriangleIndex(s),Q(o,e*3,c,l),o.needsUpdate=!0,r(o,e,i,a))return!0}return!1}function Nt(e,t,n,r,i,a,o){B.setBuffer(e._roots[t]),$(0,B.float32Array,r,a,o)&&Pt(0,e,n,r,i,a,o),B.clearBuffer()}function Pt(e,t,n,r,i,a,o){let{float32Array:s,uint16Array:c,uint32Array:l}=B,u=e*2;if(j(u,c))Et(t,n,r,M(e,l),N(u,c),i,a,o);else{let c=P(e);$(c,s,r,a,o)&&Pt(c,t,n,r,i,a,o);let u=F(e,l);$(u,s,r,a,o)&&Pt(u,t,n,r,i,a,o)}}var Ft=[`x`,`y`,`z`];function It(e,t,n,r,i,a){B.setBuffer(e._roots[t]);let o=null;return $(0,B.float32Array,r,i,a)&&(o=Lt(0,e,n,r,i,a)),B.clearBuffer(),o}function Lt(e,t,n,r,i,a){let{float32Array:o,uint16Array:s,uint32Array:c}=B,l=e*2;if(j(l,s))return Dt(t,n,r,M(e,c),N(l,s),i,a);{let s=fe(e,c),l=Ft[s],u=r.direction[l]>=0,d,f;u?(d=P(e),f=F(e,c)):(d=F(e,c),f=P(e));let p=$(d,o,r,i,a)?Lt(d,t,n,r,i,a):null;if(p){let e=p.point[l];if(u?e<=o[f+s]:e>=o[f+s+3])return p}let m=$(f,o,r,i,a)?Lt(f,t,n,r,i,a):null;return p&&m?p.distance<=m.distance?p:m:p||m||null}}var Rt=new S,zt=new q,Bt=new q,Vt=new w,Ht=new J,Ut=new J;function Wt(e,t,n,r){B.setBuffer(e._roots[t]);let i=Gt(0,e,n,r);return B.clearBuffer(),i}function Gt(e,t,n,r,i=null){let{float32Array:a,uint16Array:o,uint32Array:s}=B,c=e*2;if(i===null&&(n.boundingBox||n.computeBoundingBox(),Ht.set(n.boundingBox.min,n.boundingBox.max,r),i=Ht),j(c,o)){let i=t.geometry,l=i.index,u=i.attributes.position,d=n.index,f=n.attributes.position,p=M(e,s),m=N(c,o);if(Vt.copy(r).invert(),n.boundsTree)return A(I(e),a,Ut),Ut.matrix.copy(Vt),Ut.needsUpdate=!0,n.boundsTree.shapecast({intersectsBounds:e=>Ut.intersectsBox(e),intersectsTriangle:e=>{e.a.applyMatrix4(r),e.b.applyMatrix4(r),e.c.applyMatrix4(r),e.needsUpdate=!0;for(let t=p*3,n=(m+p)*3;t<n;t+=3)if(Q(Bt,t,l,u),Bt.needsUpdate=!0,e.intersectsTriangle(Bt))return!0;return!1}});{let e=Ze(n);for(let t=p*3,n=(m+p)*3;t<n;t+=3){Q(zt,t,l,u),zt.a.applyMatrix4(Vt),zt.b.applyMatrix4(Vt),zt.c.applyMatrix4(Vt),zt.needsUpdate=!0;for(let t=0,n=e*3;t<n;t+=3)if(Q(Bt,t,d,f),Bt.needsUpdate=!0,zt.intersectsTriangle(Bt))return!0}}}else{let o=P(e),c=F(e,s);return A(I(o),a,Rt),!!(i.intersectsBox(Rt)&&Gt(o,t,n,r,i)||(A(I(c),a,Rt),i.intersectsBox(Rt)&&Gt(c,t,n,r,i)))}}var Kt=new w,qt=new J,Jt=new J,Yt=new i,Xt=new i,Zt=new i,Qt=new i;function $t(e,t,n,r={},i={},a=0,o=1/0){t.boundingBox||t.computeBoundingBox(),qt.set(t.boundingBox.min,t.boundingBox.max,n),qt.needsUpdate=!0;let s=e.geometry,c=s.attributes.position,l=s.index,u=t.attributes.position,d=t.index,f=Y.getPrimitive(),p=Y.getPrimitive(),m=Yt,h=Xt,g=null,_=null;i&&(g=Zt,_=Qt);let v=1/0,y=null,b=null;return Kt.copy(n).invert(),Jt.matrix.copy(Kt),e.shapecast({boundsTraverseOrder:e=>qt.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o&&(t&&(Jt.min.copy(e.min),Jt.max.copy(e.max),Jt.needsUpdate=!0),!0),intersectsRange:(e,r)=>{if(t.boundsTree)return t.boundsTree.shapecast({boundsTraverseOrder:e=>Jt.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o,intersectsRange:(t,i)=>{for(let o=t,s=t+i;o<s;o++){Q(p,3*o,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let t=e,n=e+r;t<n;t++){Q(f,3*t,l,c),f.needsUpdate=!0;let e=f.distanceToTriangle(p,m,g);if(e<v&&(h.copy(m),_&&_.copy(g),v=e,y=t,b=o),e<a)return!0}}}});{let i=Ze(t);for(let t=0,o=i;t<o;t++){Q(p,3*t,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let n=e,i=e+r;n<i;n++){Q(f,3*n,l,c),f.needsUpdate=!0;let e=f.distanceToTriangle(p,m,g);if(e<v&&(h.copy(m),_&&_.copy(g),v=e,y=n,b=t),e<a)return!0}}}}}),Y.releasePrimitive(f),Y.releasePrimitive(p),v===1/0?null:(r.point?r.point.copy(h):r.point=h.clone(),r.distance=v,r.faceIndex=y,i&&(i.point?i.point.copy(_):i.point=_.clone(),i.point.applyMatrix4(Kt),h.applyMatrix4(Kt),i.distance=h.sub(i.point).length(),i.faceIndex=b),r)}function en(e,t=null){t&&Array.isArray(t)&&(t=new Set(t));let n=e.geometry,r=n.index?n.index.array:null,i=n.attributes.position,a,o,s,c,l=0,u=e._roots;for(let e=0,t=u.length;e<t;e++)a=u[e],o=new Uint32Array(a),s=new Uint16Array(a),c=new Float32Array(a),d(0,l),l+=a.byteLength;function d(n,a,l=!1){let u=n*2;if(j(u,s)){let t=M(n,o),a=N(u,s),l=1/0,d=1/0,f=1/0,p=-1/0,m=-1/0,h=-1/0;for(let n=t,o=t+a;n<o;n++){let t=3*e.resolveTriangleIndex(n);for(let e=0;e<3;e++){let n=t+e;n=r?r[n]:n;let a=i.getX(n),o=i.getY(n),s=i.getZ(n);a<l&&(l=a),a>p&&(p=a),o<d&&(d=o),o>m&&(m=o),s<f&&(f=s),s>h&&(h=s)}}return c[n+0]!==l||c[n+1]!==d||c[n+2]!==f||c[n+3]!==p||c[n+4]!==m||c[n+5]!==h?(c[n+0]=l,c[n+1]=d,c[n+2]=f,c[n+3]=p,c[n+4]=m,c[n+5]=h,!0):!1}{let e=P(n),r=F(n,o),i=l,s=!1,u=!1;if(t){if(!i){let n=e/8+a/32,o=r/8+a/32;s=t.has(n),u=t.has(o),i=!s&&!u}}else s=!0,u=!0;let f=i||s,p=i||u,m=!1;f&&(m=d(e,a,i));let h=!1;p&&(h=d(r,a,i));let g=m||h;if(g)for(let t=0;t<3;t++){let i=e+t,a=r+t,o=c[i],s=c[i+3],l=c[a],u=c[a+3];c[n+t]=o<l?o:l,c[n+t+3]=s>u?s:u}return g}}}function tn(e,t,n,r,i,a,o){B.setBuffer(e._roots[t]),$(0,B.float32Array,r,a,o)&&nn(0,e,n,r,i,a,o),B.clearBuffer()}function nn(e,t,n,r,i,a,o){let{float32Array:s,uint16Array:c,uint32Array:l}=B,u=e*2;if(j(u,c))At(t,n,r,M(e,l),N(u,c),i,a,o);else{let c=P(e);$(c,s,r,a,o)&&nn(c,t,n,r,i,a,o);let u=F(e,l);$(u,s,r,a,o)&&nn(u,t,n,r,i,a,o)}}var rn=[`x`,`y`,`z`];function an(e,t,n,r,i,a){B.setBuffer(e._roots[t]);let o=null;return $(0,B.float32Array,r,i,a)&&(o=on(0,e,n,r,i,a)),B.clearBuffer(),o}function on(e,t,n,r,i,a){let{float32Array:o,uint16Array:s,uint32Array:c}=B,l=e*2;if(j(l,s))return jt(t,n,r,M(e,c),N(l,s),i,a);{let s=fe(e,c),l=rn[s],u=r.direction[l]>=0,d,f;u?(d=P(e),f=F(e,c)):(d=F(e,c),f=P(e));let p=$(d,o,r,i,a)?on(d,t,n,r,i,a):null;if(p){let e=p.point[l];if(u?e<=o[f+s]:e>=o[f+s+3])return p}let m=$(f,o,r,i,a)?on(f,t,n,r,i,a):null;return p&&m?p.distance<=m.distance?p:m:p||m||null}}var sn=new S,cn=new q,ln=new q,un=new w,dn=new J,fn=new J;function pn(e,t,n,r){B.setBuffer(e._roots[t]);let i=mn(0,e,n,r);return B.clearBuffer(),i}function mn(e,t,n,r,i=null){let{float32Array:a,uint16Array:o,uint32Array:s}=B,c=e*2;if(i===null&&(n.boundingBox||n.computeBoundingBox(),dn.set(n.boundingBox.min,n.boundingBox.max,r),i=dn),j(c,o)){let i=t.geometry,l=i.index,u=i.attributes.position,d=n.index,f=n.attributes.position,p=M(e,s),m=N(c,o);if(un.copy(r).invert(),n.boundsTree)return A(I(e),a,fn),fn.matrix.copy(un),fn.needsUpdate=!0,n.boundsTree.shapecast({intersectsBounds:e=>fn.intersectsBox(e),intersectsTriangle:e=>{e.a.applyMatrix4(r),e.b.applyMatrix4(r),e.c.applyMatrix4(r),e.needsUpdate=!0;for(let n=p,r=m+p;n<r;n++)if(Q(ln,3*t.resolveTriangleIndex(n),l,u),ln.needsUpdate=!0,e.intersectsTriangle(ln))return!0;return!1}});{let e=Ze(n);for(let n=p,r=m+p;n<r;n++){Q(cn,3*t.resolveTriangleIndex(n),l,u),cn.a.applyMatrix4(un),cn.b.applyMatrix4(un),cn.c.applyMatrix4(un),cn.needsUpdate=!0;for(let t=0,n=e*3;t<n;t+=3)if(Q(ln,t,d,f),ln.needsUpdate=!0,cn.intersectsTriangle(ln))return!0}}}else{let o=P(e),c=F(e,s);return A(I(o),a,sn),!!(i.intersectsBox(sn)&&mn(o,t,n,r,i)||(A(I(c),a,sn),i.intersectsBox(sn)&&mn(c,t,n,r,i)))}}var hn=new w,gn=new J,_n=new J,vn=new i,yn=new i,bn=new i,xn=new i;function Sn(e,t,n,r={},i={},a=0,o=1/0){t.boundingBox||t.computeBoundingBox(),gn.set(t.boundingBox.min,t.boundingBox.max,n),gn.needsUpdate=!0;let s=e.geometry,c=s.attributes.position,l=s.index,u=t.attributes.position,d=t.index,f=Y.getPrimitive(),p=Y.getPrimitive(),m=vn,h=yn,g=null,_=null;i&&(g=bn,_=xn);let v=1/0,y=null,b=null;return hn.copy(n).invert(),_n.matrix.copy(hn),e.shapecast({boundsTraverseOrder:e=>gn.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o&&(t&&(_n.min.copy(e.min),_n.max.copy(e.max),_n.needsUpdate=!0),!0),intersectsRange:(r,i)=>{if(t.boundsTree){let s=t.boundsTree;return s.shapecast({boundsTraverseOrder:e=>_n.distanceToBox(e),intersectsBounds:(e,t,n)=>n<v&&n<o,intersectsRange:(t,o)=>{for(let x=t,S=t+o;x<S;x++){let t=s.resolveTriangleIndex(x);Q(p,3*t,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let t=r,n=r+i;t<n;t++){let n=e.resolveTriangleIndex(t);Q(f,3*n,l,c),f.needsUpdate=!0;let r=f.distanceToTriangle(p,m,g);if(r<v&&(h.copy(m),_&&_.copy(g),v=r,y=t,b=x),r<a)return!0}}}})}{let o=Ze(t);for(let t=0,s=o;t<s;t++){Q(p,3*t,d,u),p.a.applyMatrix4(n),p.b.applyMatrix4(n),p.c.applyMatrix4(n),p.needsUpdate=!0;for(let n=r,o=r+i;n<o;n++){let r=e.resolveTriangleIndex(n);Q(f,3*r,l,c),f.needsUpdate=!0;let i=f.distanceToTriangle(p,m,g);if(i<v&&(h.copy(m),_&&_.copy(g),v=i,y=n,b=t),i<a)return!0}}}}}),Y.releasePrimitive(f),Y.releasePrimitive(p),v===1/0?null:(r.point?r.point.copy(h):r.point=h.clone(),r.distance=v,r.faceIndex=y,i&&(i.point?i.point.copy(_):i.point=_.clone(),i.point.applyMatrix4(hn),h.applyMatrix4(hn),i.distance=h.sub(i.point).length(),i.faceIndex=b),r)}function Cn(e,t,n){return e===null?null:(e.point.applyMatrix4(t.matrixWorld),e.distance=e.point.distanceTo(n.ray.origin),e.object=t,e)}var wn=new J,Tn=new s,En=new i,Dn=new w,On=new i,kn=[`getX`,`getY`,`getZ`],An=class e extends it{static serialize(e,t={}){t={cloneBuffers:!0,...t};let n=e.geometry,r=e._roots,i=e._indirectBuffer,a=n.getIndex(),o={version:1,roots:null,index:null,indirectBuffer:null};return t.cloneBuffers?(o.roots=r.map(e=>e.slice()),o.index=a?a.array.slice():null,o.indirectBuffer=i?i.slice():null):(o.roots=r,o.index=a?a.array:null,o.indirectBuffer=i),o}static deserialize(t,n,r={}){r={setIndex:!0,indirect:!!t.indirectBuffer,...r};let{index:i,roots:a,indirectBuffer:o}=t;t.version||(console.warn(`MeshBVH.deserialize: Serialization format has been changed and will be fixed up. It is recommended to regenerate any stored serialized data.`),c(a));let s=new e(n,{...r,[se]:!0});if(s._roots=a,s._indirectBuffer=o||null,r.setIndex){let e=n.getIndex();if(e===null){let e=new T(t.index,1,!1);n.setIndex(e)}else e.array!==i&&(e.array.set(i),e.needsUpdate=!0)}return s;function c(e){for(let t=0;t<e.length;t++){let n=e[t],r=new Uint32Array(n),i=new Uint16Array(n);for(let e=0,t=n.byteLength/32;e<t;e++){let t=8*e;j(2*t,i)||(r[t+6]=r[t+6]/8-e)}}}}get primitiveStride(){return 3}get resolveTriangleIndex(){return this.resolvePrimitiveIndex}shiftTriangleOffsets(e){return super.shiftPrimitiveOffsets(e)}writePrimitiveBounds(e,t,n){let r=this.geometry,i=this._indirectBuffer,a=r.attributes.position,o=r.index?r.index.array:null,s=(i?i[e]:e)*3,c=s+0,l=s+1,u=s+2;o&&(c=o[c],l=o[l],u=o[u]);for(let e=0;e<3;e++){let r=a[kn[e]](c),i=a[kn[e]](l),o=a[kn[e]](u),s=r;i<s&&(s=i),o<s&&(s=o);let d=r;i>d&&(d=i),o>d&&(d=o),t[n+e]=s,t[n+e+3]=d}return t}computePrimitiveBounds(e,t,n){let r=this.geometry,i=this._indirectBuffer,a=r.attributes.position,o=r.index?r.index.array:null,s=a.normalized;if(e<0||t+e-n.offset>n.length/6)throw Error(`MeshBVH: compute triangle bounds range is invalid.`);let c=a.array,l=a.offset||0,u=3;a.isInterleavedBufferAttribute&&(u=a.data.stride);let d=[`getX`,`getY`,`getZ`],f=n.offset;for(let r=e,p=e+t;r<p;r++){let e=(i?i[r]:r)*3,t=(r-f)*6,p=e+0,m=e+1,h=e+2;o&&(p=o[p],m=o[m],h=o[h]),s||(p=p*u+l,m=m*u+l,h=h*u+l);for(let e=0;e<3;e++){let r,i,o;s?(r=a[d[e]](p),i=a[d[e]](m),o=a[d[e]](h)):(r=c[p+e],i=c[m+e],o=c[h+e]);let l=r;i<l&&(l=i),o<l&&(l=o);let u=r;i>u&&(u=i),o>u&&(u=o);let f=(u-l)/2,g=e*2;n[t+g+0]=l+f,n[t+g+1]=f+(Math.abs(l)+f)*oe}}return n}raycastObject3D(e,t,n=[]){let{material:r}=e;if(r===void 0)return;Dn.copy(e.matrixWorld).invert(),Tn.copy(t.ray).applyMatrix4(Dn),On.setFromMatrixScale(e.matrixWorld),En.copy(Tn.direction).multiply(On);let i=En.length(),a=t.near/i,o=t.far/i;if(t.firstHitOnly===!0){let i=this.raycastFirst(Tn,r,a,o);i=Cn(i,e,t),i&&n.push(i)}else{let i=this.raycast(Tn,r,a,o);for(let r=0,a=i.length;r<a;r++){let a=Cn(i[r],e,t);a&&n.push(a)}}return n}refit(e=null){return(this.indirect?en:kt)(this,e)}raycast(e,t=0,n=0,r=1/0){let i=this._roots,a=[],o=this.indirect?tn:Nt;for(let s=0,c=i.length;s<c;s++)o(this,s,t,e,a,n,r);return a}raycastFirst(e,t=0,n=0,r=1/0){let i=this._roots,a=null,o=this.indirect?an:It;for(let s=0,c=i.length;s<c;s++){let i=o(this,s,t,e,n,r);i!=null&&(a==null||i.distance<a.distance)&&(a=i)}return a}intersectsGeometry(e,t){let n=!1,r=this._roots,i=this.indirect?pn:Wt;for(let a=0,o=r.length;a<o&&(n=i(this,a,e,t),!n);a++);return n}shapecast(e){let t=Y.getPrimitive(),n=super.shapecast({...e,intersectsPrimitive:e.intersectsTriangle,scratchPrimitive:t,iterate:this.indirect?Mt:Ot});return Y.releasePrimitive(t),n}bvhcast(t,n,r){let{intersectsRanges:i,intersectsTriangles:a}=r,o=Y.getPrimitive(),s=this.geometry.index,c=this.geometry.attributes.position,l=Y.getPrimitive(),u=t.geometry.index,d=t.geometry.attributes.position;if(a){if(!(t instanceof e))throw Error(`MeshBVH: "intersectsTriangles" callback can only be used with another MeshBVH.`);let r=(e,r,i,f,p,m,h,g)=>{for(let _=i,v=i+f;_<v;_++){let i=t.resolveTriangleIndex(_);Q(l,i*3,u,d),l.a.applyMatrix4(n),l.b.applyMatrix4(n),l.c.applyMatrix4(n),l.needsUpdate=!0;for(let t=e,n=e+r;t<n;t++){let e=this.resolveTriangleIndex(t);if(Q(o,e*3,s,c),o.needsUpdate=!0,a(o,l,e,i,p,m,h,g))return!0}}return!1};if(i){let e=i;i=function(t,n,i,a,o,s,c,l){return e(t,n,i,a,o,s,c,l)?!0:r(t,n,i,a,o,s,c,l)}}else i=r}return super.bvhcast(t,n,{intersectsRanges:i})}intersectsBox(e,t){return wn.set(e.min,e.max,t),wn.needsUpdate=!0,this.shapecast({intersectsBounds:e=>wn.intersectsBox(e),intersectsTriangle:e=>wn.intersectsTriangle(e)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,n={},r={},i=0,a=1/0){return(this.indirect?Sn:$t)(this,e,t,n,r,i,a)}closestPointToPoint(e,t={},n=0,r=1/0){return ft(this,e,t,n,r)}};function jn(e){switch(e){case 1:return`R`;case 2:return`RG`;case 3:return`RGBA`;case 4:return`RGBA`}throw Error()}function Mn(e){switch(e){case 1:return t;case 2:return d;case 3:return O;case 4:return O}}function Nn(e){switch(e){case 1:return te;case 2:return k;case 3:return ne;case 4:return ne}}var Pn=class extends C{constructor(){super(),this.minFilter=h,this.magFilter=h,this.generateMipmaps=!1,this.overrideItemSize=null,this._forcedType=null}updateFrom(t){let n=this.overrideItemSize,i=t.itemSize,a=t.count;if(n!==null){if(i*a%n!==0)throw Error(`VertexAttributeTexture: overrideItemSize must divide evenly into buffer length.`);t.itemSize=n,t.count=a*i/n}let s=t.itemSize,c=t.count,l=t.normalized,d=t.array.constructor,f=d.BYTES_PER_ELEMENT,p=this._forcedType,m=s;if(p===null)switch(d){case Float32Array:p=E;break;case Uint8Array:case Uint16Array:case Uint32Array:p=y;break;case Int8Array:case Int16Array:case Int32Array:p=D}let h,g,_,v,b=jn(s);switch(p){case E:_=1,g=Mn(s),l&&f===1?(v=d,b+=`8`,d===Uint8Array?h=o:(h=u,b+=`_SNORM`)):(v=Float32Array,b+=`32F`,h=E);break;case D:b+=f*8+`I`,_=l?2**(d.BYTES_PER_ELEMENT*8-1):1,g=Nn(s),f===1?(v=Int8Array,h=u):f===2?(v=Int16Array,h=r):(v=Int32Array,h=D);break;case y:b+=f*8+`UI`,_=l?2**(d.BYTES_PER_ELEMENT*8-1):1,g=Nn(s),f===1?(v=Uint8Array,h=o):f===2?(v=Uint16Array,h=e):(v=Uint32Array,h=y)}m===3&&(g===1023||g===1033)&&(m=4);let x=Math.ceil(Math.sqrt(c))||1,S=m*x*x,C=new v(S),w=t.normalized;t.normalized=!1;for(let e=0;e<c;e++){let n=m*e;C[n]=t.getX(e)/_,s>=2&&(C[n+1]=t.getY(e)/_),s>=3&&(C[n+2]=t.getZ(e)/_,m===4&&(C[n+3]=1)),s>=4&&(C[n+3]=t.getW(e)/_)}t.normalized=w,this.internalFormat=b,this.format=g,this.type=h,this.image.width=x,this.image.height=x,this.image.data=C,this.needsUpdate=!0,this.dispose(),t.itemSize=i,t.count=a}},Fn=class extends Pn{constructor(){super(),this._forcedType=y}},In=class extends Pn{constructor(){super(),this._forcedType=E}},Ln=class{constructor(){this.index=new Fn,this.position=new In,this.bvhBounds=new C,this.bvhContents=new C,this._cachedIndexAttr=null,this.index.overrideItemSize=3}updateFrom(e){let{geometry:t}=e;if(zn(e,this.bvhBounds,this.bvhContents),this.position.updateFrom(t.attributes.position),e.indirect){let n=e._indirectBuffer;if(this._cachedIndexAttr===null||this._cachedIndexAttr.count!==n.length){if(t.index)this._cachedIndexAttr=t.index.clone();else{let e=Qe(Xe(t));this._cachedIndexAttr=new T(e,1,!1)}}Rn(t,n,this._cachedIndexAttr),this.index.updateFrom(this._cachedIndexAttr)}else this.index.updateFrom(t.index)}dispose(){let{index:e,position:t,bvhBounds:n,bvhContents:r}=this;e&&e.dispose(),t&&t.dispose(),n&&n.dispose(),r&&r.dispose()}};function Rn(e,t,n){let r=n.array,i=e.index?e.index.array:null;for(let e=0,n=t.length;e<n;e++){let n=3*e,a=3*t[e];for(let e=0;e<3;e++)r[n+e]=i?i[a+e]:a+e}}function zn(e,t,n){let r=e._roots;if(r.length!==1)throw Error(`MeshBVHUniformStruct: Multi-root BVHs not supported.`);let i=r[0],a=new Uint16Array(i),o=new Uint32Array(i),s=new Float32Array(i),c=i.byteLength/32,l=2*Math.ceil(Math.sqrt(c/2)),u=new Float32Array(4*l*l),d=Math.ceil(Math.sqrt(c)),f=new Uint32Array(2*d*d);for(let e=0;e<c;e++){let t=e*32/4,n=t*2,r=I(t);for(let t=0;t<3;t++)u[8*e+0+t]=s[r+0+t],u[8*e+4+t]=s[r+3+t];if(j(n,a)){let r=N(n,a),i=M(t,o),s=ae|r;f[e*2+0]=s,f[e*2+1]=i}else{let n=o[t+6],r=fe(t,o);f[e*2+0]=r,f[e*2+1]=n}}t.image.data=u,t.image.width=l,t.image.height=l,t.format=O,t.type=E,t.internalFormat=`RGBA32F`,t.minFilter=h,t.magFilter=h,t.generateMipmaps=!1,t.needsUpdate=!0,t.dispose(),n.image.data=f,n.image.width=d,n.image.height=d,n.format=k,n.type=y,n.internalFormat=`RG32UI`,n.minFilter=h,n.magFilter=h,n.generateMipmaps=!1,n.needsUpdate=!0,n.dispose()}var Bn=`
precision highp usampler2D;
precision highp isampler2D;
#define BVH_STACK_DEPTH 44


// A stack of uint32 indices can can store the indices for
// a perfectly balanced tree with a depth up to 31. Lower stack
// depth gets higher performance.
//
// However not all trees are balanced. Best value to set this to
// is the trees max depth.
#ifndef BVH_STACK_DEPTH
#define BVH_STACK_DEPTH 60
#endif

#ifndef INFINITY
#define INFINITY 1e20
#endif

// Utilities
uvec4 uTexelFetch1D( usampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

ivec4 iTexelFetch1D( isampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

vec4 texelFetch1D( sampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

vec4 textureSampleBarycoord( sampler2D tex, vec3 barycoord, uvec3 faceIndices ) {

	return
		barycoord.x * texelFetch1D( tex, faceIndices.x ) +
		barycoord.y * texelFetch1D( tex, faceIndices.y ) +
		barycoord.z * texelFetch1D( tex, faceIndices.z );

}

void ndcToCameraRay(
	vec2 coord, mat4 cameraWorld, mat4 invProjectionMatrix,
	out vec3 rayOrigin, out vec3 rayDirection
) {

	// get camera look direction and near plane for camera clipping
	vec4 lookDirection = cameraWorld * vec4( 0.0, 0.0, - 1.0, 0.0 );
	vec4 nearVector = invProjectionMatrix * vec4( 0.0, 0.0, - 1.0, 1.0 );
	float near = abs( nearVector.z / nearVector.w );

	// get the camera direction and position from camera matrices
	vec4 origin = cameraWorld * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec4 direction = invProjectionMatrix * vec4( coord, 0.5, 1.0 );
	direction /= direction.w;
	direction = cameraWorld * direction - origin;

	// slide the origin along the ray until it sits at the near clip plane position
	origin.xyz += direction.xyz * near / dot( direction, lookDirection );

	rayOrigin = origin.xyz;
	rayDirection = direction.xyz;

}


struct BVH {

	usampler2D index;
	sampler2D position;

	sampler2D bvhBounds;
	usampler2D bvhContents;

};



#ifndef TRI_INTERSECT_EPSILON
#define TRI_INTERSECT_EPSILON 1e-5
#endif

// Raycasting
bool intersectsBounds( vec3 rayOrigin, vec3 rayDirection, vec3 boundsMin, vec3 boundsMax, out float dist ) {

	// https://www.reddit.com/r/opengl/comments/8ntzz5/fast_glsl_ray_box_intersection/
	// https://tavianator.com/2011/ray_box.html
	vec3 invDir = 1.0 / rayDirection;

	// find intersection distances for each plane
	vec3 tMinPlane = invDir * ( boundsMin - rayOrigin );
	vec3 tMaxPlane = invDir * ( boundsMax - rayOrigin );

	// get the min and max distances from each intersection
	vec3 tMinHit = min( tMaxPlane, tMinPlane );
	vec3 tMaxHit = max( tMaxPlane, tMinPlane );

	// get the furthest hit distance
	vec2 t = max( tMinHit.xx, tMinHit.yz );
	float t0 = max( t.x, t.y );

	// get the minimum hit distance
	t = min( tMaxHit.xx, tMaxHit.yz );
	float t1 = min( t.x, t.y );

	// set distance to 0.0 if the ray starts inside the box
	dist = max( t0, 0.0 );

	return t1 >= dist;

}

bool intersectsTriangle(
	vec3 rayOrigin, vec3 rayDirection, vec3 a, vec3 b, vec3 c,
	out vec3 barycoord, out vec3 norm, out float dist, out float side
) {

	// https://stackoverflow.com/questions/42740765/intersection-between-line-and-triangle-in-3d
	vec3 edge1 = b - a;
	vec3 edge2 = c - a;
	norm = cross( edge1, edge2 );

	float det = - dot( rayDirection, norm );
	float invdet = 1.0 / det;

	vec3 AO = rayOrigin - a;
	vec3 DAO = cross( AO, rayDirection );

	vec4 uvt;
	uvt.x = dot( edge2, DAO ) * invdet;
	uvt.y = - dot( edge1, DAO ) * invdet;
	uvt.z = dot( AO, norm ) * invdet;
	uvt.w = 1.0 - uvt.x - uvt.y;

	// set the hit information
	barycoord = uvt.wxy; // arranged in A, B, C order
	dist = uvt.z;
	side = sign( det );
	norm = side * normalize( norm );

	// add an epsilon to avoid misses between triangles
	uvt += vec4( TRI_INTERSECT_EPSILON );

	return all( greaterThanEqual( uvt, vec4( 0.0 ) ) );

}

bool intersectTriangles(
	// geometry info and triangle range
	sampler2D positionAttr, usampler2D indexAttr, uint offset, uint count,

	// ray
	vec3 rayOrigin, vec3 rayDirection,

	// outputs
	inout float minDistance, inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist
) {

	bool found = false;
	vec3 localBarycoord, localNormal;
	float localDist, localSide;
	for ( uint i = offset, l = offset + count; i < l; i ++ ) {

		uvec3 indices = uTexelFetch1D( indexAttr, i ).xyz;
		vec3 a = texelFetch1D( positionAttr, indices.x ).rgb;
		vec3 b = texelFetch1D( positionAttr, indices.y ).rgb;
		vec3 c = texelFetch1D( positionAttr, indices.z ).rgb;

		if (
			intersectsTriangle( rayOrigin, rayDirection, a, b, c, localBarycoord, localNormal, localDist, localSide )
			&& localDist < minDistance
		) {

			found = true;
			minDistance = localDist;

			faceIndices = uvec4( indices.xyz, i );
			faceNormal = localNormal;

			side = localSide;
			barycoord = localBarycoord;
			dist = localDist;

		}

	}

	return found;

}

bool intersectsBVHNodeBounds( vec3 rayOrigin, vec3 rayDirection, sampler2D bvhBounds, uint currNodeIndex, out float dist ) {

	uint cni2 = currNodeIndex * 2u;
	vec3 boundsMin = texelFetch1D( bvhBounds, cni2 ).xyz;
	vec3 boundsMax = texelFetch1D( bvhBounds, cni2 + 1u ).xyz;
	return intersectsBounds( rayOrigin, rayDirection, boundsMin, boundsMax, dist );

}

// use a macro to hide the fact that we need to expand the struct into separate fields
#define	bvhIntersectFirstHit(		bvh,		rayOrigin, rayDirection, faceIndices, faceNormal, barycoord, side, dist	)	_bvhIntersectFirstHit(		bvh.position, bvh.index, bvh.bvhBounds, bvh.bvhContents,		rayOrigin, rayDirection, faceIndices, faceNormal, barycoord, side, dist	)

bool _bvhIntersectFirstHit(
	// bvh info
	sampler2D bvh_position, usampler2D bvh_index, sampler2D bvh_bvhBounds, usampler2D bvh_bvhContents,

	// ray
	vec3 rayOrigin, vec3 rayDirection,

	// output variables split into separate variables due to output precision
	inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist
) {

	// stack needs to be twice as long as the deepest tree we expect because
	// we push both the left and right child onto the stack every traversal
	int pointer = 0;
	uint stack[ BVH_STACK_DEPTH ];
	stack[ 0 ] = 0u;

	float triangleDistance = INFINITY;
	bool found = false;
	while ( pointer > - 1 && pointer < BVH_STACK_DEPTH ) {

		uint currNodeIndex = stack[ pointer ];
		pointer --;

		// check if we intersect the current bounds
		float boundsHitDistance;
		if (
			! intersectsBVHNodeBounds( rayOrigin, rayDirection, bvh_bvhBounds, currNodeIndex, boundsHitDistance )
			|| boundsHitDistance > triangleDistance
		) {

			continue;

		}

		uvec2 boundsInfo = uTexelFetch1D( bvh_bvhContents, currNodeIndex ).xy;
		bool isLeaf = bool( boundsInfo.x & 0xffff0000u );

		if ( isLeaf ) {

			uint count = boundsInfo.x & 0x0000ffffu;
			uint offset = boundsInfo.y;

			found = intersectTriangles(
				bvh_position, bvh_index, offset, count,
				rayOrigin, rayDirection, triangleDistance,
				faceIndices, faceNormal, barycoord, side, dist
			) || found;

		} else {

			uint leftIndex = currNodeIndex + 1u;
			uint splitAxis = boundsInfo.x & 0x0000ffffu;
			uint rightIndex = currNodeIndex + boundsInfo.y;

			bool leftToRight = rayDirection[ splitAxis ] >= 0.0;
			uint c1 = leftToRight ? leftIndex : rightIndex;
			uint c2 = leftToRight ? rightIndex : leftIndex;

			// set c2 in the stack so we traverse it later. We need to keep track of a pointer in
			// the stack while we traverse. The second pointer added is the one that will be
			// traversed first
			pointer ++;
			stack[ pointer ] = c2;

			pointer ++;
			stack[ pointer ] = c1;

		}

	}

	return found;

}

uniform BVH tree;
uniform sampler2D paint, film, depthMap, previous;
uniform float iteration, gloss;
uniform mat4 toWorld,toClip;
uniform vec3 eye;
varying vec2 coord;
vec3 surface(vec2 uv) {
  vec4 p=toWorld*vec4(uv*2.-1.,textureLod(depthMap,uv,0.).x*2.-1.,1.);
  return p.xyz/p.w;
}
vec2 randomPair() {
  vec3 p=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.xx+p.yz)*p.zy+floor(iteration*.5)*vec2(.75487767,.569840296));
}
vec3 hemisphere(vec3 n,vec2 xi){
  vec3 axis=abs(n.z)<.98?vec3(0.,0.,1.):vec3(1.,0.,0.);
  vec3 b=normalize(cross(axis,n));
  float a=xi.x*6.2831853;
  return (cos(a)*b+sin(a)*cross(n,b))*sqrt(xi.y)+n*sqrt(1.-xi.y);
}
vec4 trace(vec3 p,vec3 normal) {
  vec3 v=normalize(eye-p);
  vec3 n=faceforward(normal,-v,normal);
  float f=pow(1.-clamp(dot(v,n),0.,1.),3.);
  vec3 h=hemisphere(n,randomPair());
  bool specular=mod(iteration,2.)<.5;
  vec3 dir=specular?normalize(reflect(-v,n)+h*mix(.31,.055,gloss)):h;
  vec3 start=p+n*.0035;
  uvec4 ids=uvec4(0u);
  vec3 hitNormal=vec3(0.),bary=vec3(0.);
  float side=0.,dist=0.;
  if(!bvhIntersectFirstHit(tree,start,dir,ids,hitNormal,bary,side,dist) || dist<.001)return vec4(0.);
  vec4 tint=texelFetch1D(paint,ids.x);
  vec3 hit=start+dir*dist;
  vec4 clipPoint=toClip*vec4(hit,1.);
  vec2 q=clipPoint.xy/clipPoint.w*.5+.5;
  float lit=.22+.94*max(0.,dot(hitNormal,vec3(.36,.8,.48)));
  vec3 radiance=tint.rgb*tint.rgb*lit;
  if(clipPoint.w>0. && min(q.x,q.y)>.0 && max(q.x,q.y)<1.){
    // On a visible hit reuse the detailed, textured lighting of that part.
    float separation=distance(hit,surface(q));
    vec3 measured=textureLod(film,q,0.).rgb;
    radiance=mix(radiance,min(measured,vec3(3.)),1.-smoothstep(.015,.09,separation));
  }
  if(specular){
    float weight=(.08+.24*gloss+.32*f)*(1.-.3*tint.a)*(1.-smoothstep(1.,5.8,dist));
    return vec4(radiance*weight,weight);
  }
  float contact=.36*(1.-smoothstep(.0,.52,dist));
  return vec4(min(radiance,vec3(1.5))*.29*contact,contact);
}
void main() {
  vec3 p=surface(coord);
  vec3 g=cross(dFdx(p),dFdy(p));
  vec4 value=vec4(0.);
  if(dot(p,p)<59. && dot(g,g)>1.e-19) value=trace(p,normalize(g));
  if(iteration>.0)value=mix(textureLod(previous,coord,0.),value,1./(iteration+1.));
  gl_FragColor=value;
}`;function Vn(e){let t=[];e.updateMatrixWorld(!0);let n=new w;return e.traverseVisible(e=>{if(!(e instanceof x)||e.userData.batched||e.userData.sectionHelper||e.userData.effect)return;let r=e.material;if(!(r instanceof g)||!r.visible||r.opacity<.65||!r.depthWrite)return;let i=e.geometry,a=i.getAttribute(`position`);if(!(a instanceof T)||!(a.array instanceof Float32Array)||a.itemSize!==3||(i.boundingSphere||i.computeBoundingSphere(),(i.boundingSphere?.radius??0)*e.matrixWorld.getMaxScaleOnAxis()<.016))return;let o=r.clippingPlanes?.[0],s=o?[...o.normal.toArray(),o.constant]:null,c=r.color.clone().add(r.emissive.clone().multiplyScalar(r.emissiveIntensity)).toArray().map(e=>Math.round(255*Math.sqrt(m.clamp(e,0,1))));c.push(Math.round(m.clamp(r.roughness,0,1)*255));let l=e instanceof b?e.count:1;for(let r=0;r<l;r++)e instanceof b?(e.getMatrixAt(r,n),n.premultiply(e.matrixWorld)):n.copy(e.matrixWorld),t.push({points:a.array,triangles:i.index?.array??null,matrix:n.toArray(),clip:s,color:c})}),t}function Hn(){return new a(1,1,{depthBuffer:!1,type:f})}function Un(e,t,n){let r=new Ln,a={tree:{value:r},paint:{value:null},film:{value:null},depthMap:{value:null},previous:{value:null},iteration:{value:0},gloss:{value:.55},toWorld:{value:new w},toClip:{value:new w},eye:{value:new i}},s=new c({uniforms:a,depthTest:!1,depthWrite:!1,fragmentShader:Bn,vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`}),l=new ee(s),u=Hn(),d=Hn(),f,p=``,m=``,h=``,g=0,v=!1,y=!1,b=``,x=0,S=()=>y?16:32,E=e=>{b!==e&&n(b=e)};function D(){f?.terminate(),f=void 0}function te(){D(),r.dispose(),a.paint.value?.dispose(),a.paint.value=null,u.dispose(),d.dispose(),m=``,x=0}function k(){v=!0,te(),E(`Ray tracing unavailable. Standard 4K export still works.`)}function ne({data:e}){D();try{let t=new _().setAttribute(`position`,new T(e.positions,3)),n=An.deserialize(e.tree,t);r.updateFrom(n),a.paint.value=new C(e.paint,e.size,e.size,O,o),a.paint.value.needsUpdate=!0,E(`Tracing reflections…`)}catch{k()}}function re(t,n,r,i){if(!v&&(h=r,a.gloss.value=i,p!==t&&(te(),p=t,g=performance.now()+185,E(`Waiting for parts to settle…`)),!a.paint.value&&!f&&performance.now()>=g)){E(`Building reflection geometry…`);try{f=new Worker(new URL(new URL(`trace-worker-JZQbg40I.js`,import.meta.url).href,``+import.meta.url),{type:`module`}),f.onmessage=ne,f.onerror=k,f.onmessageerror=k,f.postMessage({parts:Vn(e),windows:n})}catch{k()}}}function ie(e,n){if(!a.paint.value||!n.depthTexture)return null;let r=e.getRenderTarget();try{let r=y?1:Math.min(1,Math.sqrt(165e4/(n.width*n.height))),i=Math.max(1,Math.round(n.width*r)),o=Math.max(1,Math.round(n.height*r)),s=[h,i,o,y,...t.projectionMatrix.elements,...t.matrixWorld.elements].map(e=>typeof e==`number`?e.toFixed(5):e).join(`,`);return m!==s&&(m=s,u.setSize(i,o),d.setSize(i,o),x=0),x<S()&&(a.toClip.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),a.toWorld.value.copy(a.toClip.value).invert(),a.eye.value.copy(t.position),a.film.value=n.texture,a.depthMap.value=n.depthTexture,a.previous.value=u.texture,a.iteration.value=x,e.setRenderTarget(d),l.render(e),[u,d]=[d,u],x++,(x%2==0||x===1)&&E(y?`Rendering 4K · `+x+` / `+S():x===S()?`Refined · `+x+` samples per pixel`:`Tracing · `+x+` / `+S())),u.texture}catch{return k(),null}finally{e.setRenderTarget(r)}}return{prepare:re,draw:ie,ready:()=>!!a.paint.value&&x>0,refining:()=>!v&&x<S(),setExport(e){y=e,m=``,x=0},dispose(){te(),s.dispose(),l.dispose()}}}export{Un as createRayPhoto};