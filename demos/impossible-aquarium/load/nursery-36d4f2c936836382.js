(()=>{var bn="03c34e9ed750124dff",wn=l=>l.startsWith("rock")?bn:"rows-2",Ma;function Mn(){return!bn||!globalThis.indexedDB||globalThis.location.protocol==="file:"||globalThis.location.search.includes("nocache")?Promise.resolve(null):Ma??=new Promise(l=>{let t=indexedDB.open("impossible-aquarium-mesh",1);t.onupgradeneeded=()=>t.result.createObjectStore("reef"),t.onsuccess=()=>l(t.result),t.onblocked=t.onerror=()=>l(null)})}async function xi(l){let t;try{return await Promise.race([new Promise(e=>t=setTimeout(()=>e(null),12500)),(async()=>{let e=await Mn();return e?new Promise(i=>{let s=e.transaction("reef").objectStore("reef").getAll(IDBKeyRange.bound([l,0],[l,512]));s.onsuccess=()=>{let[o,...r]=s.result;if(o?.revision!==wn(l)||r.length!==o.blocks)return i(null);r.length&&(o.mesh.rows=r.flat()),i(o.mesh)},s.onerror=()=>i(null)}):null})()])}catch{return null}finally{clearTimeout(t)}}async function oi(l,t,e){try{let i=await Mn();if(!i)return;await new Promise(s=>{let o=i.transaction("reef","readwrite");o.oncomplete=s,o.onabort=o.onerror=()=>{console.warn("Skipping mesh cache",l,o.error?.name),s()};let r=o.objectStore("reef");r.delete(IDBKeyRange.bound([l,0],[l,512]));let c=t.rows||[],n=Math.ceil(c.length/8);r.put({revision:wn(l),blocks:n,mesh:n?{...t,rows:null}:t},[l,0]);for(let a=0;a<n;a++)r.put(c.slice(a*8,a*8+8),[l,a+1]);e?.()})}catch(i){console.warn("Mesh cache unavailable",l,i.name)}}var cs=0,zn=1,gi=2;var kn=1;var Sn=100;var ho=204,fo=205;var po=0,uo=1,mo=2,Gi=3,xo=4,go=5,yo=6,vo=7,An=0;var bo=300;var Te=1e3,Hi=1001,wo=1002,Mo=1003;var ee=1006;var yi=1008,ni=1008,Tn=1009;var ri=1015;var Fe=1023;var ls=1028;var hs="",ie="srgb",zo="srgb-linear",ko="linear",fs="srgb";var ds=7680;var Fn=519;var _n=35044,So=35048;var Wi=2e3,Ao=2001;function Vn(l){for(let t=l.length-1;t>=0;--t)if(l[t]>=65535)return!0;return!1}function To(l){return document.createElementNS("http://www.w3.org/1999/xhtml",l)}var Cn={},ps=null;function Pn(l){let t=l[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=l[1];e&&e.isStackTrace?l[0]+=" "+e.getLocation():l[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return l}function At(...l){l=Pn(l);let t="THREE."+l.shift();if(ps)ps("warn",t,...l);else{let e=l[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...l)}}function Re(...l){l=Pn(l);let t="THREE."+l.shift();if(ps)ps("error",t,...l);else{let e=l[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...l)}}function Yi(...l){let t=l.join(" ");t in Cn||(Cn[t]=!0,At(...l))}var yl={[po]:po,[mo]:yo,[xo]:xo,[Gi]:go,[uo]:uo,[yo]:mo,[vo]:vo,[go]:Gi};var he=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let o=s.indexOf(e);o!==-1&&s.splice(o,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let o=0,r=s.length;o<r;o++)s[o].call(this,t);t.target=null}}};var Yt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var wl=Math.PI/180,Ml=180/Math.PI;function _e(){let l=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Yt[l&255]+Yt[l>>8&255]+Yt[l>>16&255]+Yt[l>>24&255]+"-"+Yt[t&255]+Yt[t>>8&255]+"-"+Yt[t>>16&15|64]+Yt[t>>24&255]+"-"+Yt[e&63|128]+Yt[e>>8&255]+"-"+Yt[e>>16&255]+Yt[e>>24&255]+Yt[i&255]+Yt[i>>8&255]+Yt[i>>16&255]+Yt[i>>24&255]).toLowerCase()}function vt(l,t,e){return Math.max(t,Math.min(e,l))}function Bn(l,t){return(l%t+t)%t}function us(l,t,e){return(1-e)*l+e*t}function ms(l){switch(l.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function vi(l,t){if(t.constructor===Float32Array)return l;let e=ms(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(l/e,-1)}function $t(l,t){if(t.constructor===Float32Array)return l;let e=ms(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(l*e)}var Fo=class Fo{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=vt(this.x,t.x,e.x),this.y=vt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=vt(this.x,t,e),this.y=vt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(vt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(vt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),o=this.x-t.x,r=this.y-t.y;return this.x=o*i-r*s+t.x,this.y=o*s+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Fo.prototype.isVector2=!0;var Vt=Fo;var _t=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,o,r,c){let n=i[s+0],a=i[s+1],h=i[s+2],f=i[s+3],d=o[r+0],p=o[r+1],m=o[r+2],u=o[r+3];if(f!==u||n!==d||a!==p||h!==m){let x=n*d+a*p+h*m+f*u;x<0&&(d=-d,p=-p,m=-m,u=-u,x=-x);let g=1-c;if(x<.9995){let y=Math.acos(x),v=Math.sin(y);g=Math.sin(g*y)/v,c=Math.sin(c*y)/v,n=n*g+d*c,a=a*g+p*c,h=h*g+m*c,f=f*g+u*c}else{n=n*g+d*c,a=a*g+p*c,h=h*g+m*c,f=f*g+u*c;let y=1/Math.sqrt(n*n+a*a+h*h+f*f);n*=y,a*=y,h*=y,f*=y}}t[e]=n,t[e+1]=a,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,i,s,o,r){let c=i[s],n=i[s+1],a=i[s+2],h=i[s+3],f=o[r],d=o[r+1],p=o[r+2],m=o[r+3];return t[e]=c*m+h*f+n*p-a*d,t[e+1]=n*m+h*d+a*f-c*p,t[e+2]=a*m+h*p+c*d-n*f,t[e+3]=h*m-c*f-n*d-a*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,o=t._z,r=t._order,c=Math.cos,n=Math.sin,a=c(i/2),h=c(s/2),f=c(o/2),d=n(i/2),p=n(s/2),m=n(o/2);switch(r){case"XYZ":this._x=d*h*f+a*p*m,this._y=a*p*f-d*h*m,this._z=a*h*m+d*p*f,this._w=a*h*f-d*p*m;break;case"YXZ":this._x=d*h*f+a*p*m,this._y=a*p*f-d*h*m,this._z=a*h*m-d*p*f,this._w=a*h*f+d*p*m;break;case"ZXY":this._x=d*h*f-a*p*m,this._y=a*p*f+d*h*m,this._z=a*h*m+d*p*f,this._w=a*h*f-d*p*m;break;case"ZYX":this._x=d*h*f-a*p*m,this._y=a*p*f+d*h*m,this._z=a*h*m-d*p*f,this._w=a*h*f+d*p*m;break;case"YZX":this._x=d*h*f+a*p*m,this._y=a*p*f+d*h*m,this._z=a*h*m-d*p*f,this._w=a*h*f-d*p*m;break;case"XZY":this._x=d*h*f-a*p*m,this._y=a*p*f-d*h*m,this._z=a*h*m+d*p*f,this._w=a*h*f+d*p*m;break;default:At("Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],o=e[8],r=e[1],c=e[5],n=e[9],a=e[2],h=e[6],f=e[10],d=i+c+f;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(h-n)*p,this._y=(o-a)*p,this._z=(r-s)*p}else if(i>c&&i>f){let p=2*Math.sqrt(1+i-c-f);this._w=(h-n)/p,this._x=.25*p,this._y=(s+r)/p,this._z=(o+a)/p}else if(c>f){let p=2*Math.sqrt(1+c-i-f);this._w=(o-a)/p,this._x=(s+r)/p,this._y=.25*p,this._z=(n+h)/p}else{let p=2*Math.sqrt(1+f-i-c);this._w=(r-s)/p,this._x=(o+a)/p,this._y=(n+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(vt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,o=t._z,r=t._w,c=e._x,n=e._y,a=e._z,h=e._w;return this._x=i*h+r*c+s*a-o*n,this._y=s*h+r*n+o*c-i*a,this._z=o*h+r*a+i*n-s*c,this._w=r*h-i*c-s*n-o*a,this._onChangeCallback(),this}slerp(t,e){let i=t._x,s=t._y,o=t._z,r=t._w,c=this.dot(t);c<0&&(i=-i,s=-s,o=-o,r=-r,c=-c);let n=1-e;if(c<.9995){let a=Math.acos(c),h=Math.sin(a);n=Math.sin(n*a)/h,e=Math.sin(e*a)/h,this._x=this._x*n+i*e,this._y=this._y*n+s*e,this._z=this._z*n+o*e,this._w=this._w*n+r*e,this._onChangeCallback()}else this._x=this._x*n+i*e,this._y=this._y*n+s*e,this._z=this._z*n+o*e,this._w=this._w*n+r*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),o=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),o*Math.sin(e),o*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};var Co=class Co{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(In.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(In.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[3]*i+o[6]*s,this.y=o[1]*e+o[4]*i+o[7]*s,this.z=o[2]*e+o[5]*i+o[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,o=t.elements,r=1/(o[3]*e+o[7]*i+o[11]*s+o[15]);return this.x=(o[0]*e+o[4]*i+o[8]*s+o[12])*r,this.y=(o[1]*e+o[5]*i+o[9]*s+o[13])*r,this.z=(o[2]*e+o[6]*i+o[10]*s+o[14])*r,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,o=t.x,r=t.y,c=t.z,n=t.w,a=2*(r*s-c*i),h=2*(c*e-o*s),f=2*(o*i-r*e);return this.x=e+n*a+r*f-c*h,this.y=i+n*h+c*a-o*f,this.z=s+n*f+o*h-r*a,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s,this.y=o[1]*e+o[5]*i+o[9]*s,this.z=o[2]*e+o[6]*i+o[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=vt(this.x,t.x,e.x),this.y=vt(this.y,t.y,e.y),this.z=vt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=vt(this.x,t,e),this.y=vt(this.y,t,e),this.z=vt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(vt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,o=t.z,r=e.x,c=e.y,n=e.z;return this.x=s*n-o*c,this.y=o*r-i*n,this.z=i*c-s*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return _o.copy(this).projectOnVector(t),this.sub(_o)}reflect(t){return this.sub(_o.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(vt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Co.prototype.isVector3=!0;var G=Co,_o=new G,In=new _t;var Po=class Po{constructor(t,e,i,s,o,r,c,n,a){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,o,r,c,n,a)}set(t,e,i,s,o,r,c,n,a){let h=this.elements;return h[0]=t,h[1]=s,h[2]=c,h[3]=e,h[4]=o,h[5]=n,h[6]=i,h[7]=r,h[8]=a,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,o=this.elements,r=i[0],c=i[3],n=i[6],a=i[1],h=i[4],f=i[7],d=i[2],p=i[5],m=i[8],u=s[0],x=s[3],g=s[6],y=s[1],v=s[4],w=s[7],M=s[2],T=s[5],k=s[8];return o[0]=r*u+c*y+n*M,o[3]=r*x+c*v+n*T,o[6]=r*g+c*w+n*k,o[1]=a*u+h*y+f*M,o[4]=a*x+h*v+f*T,o[7]=a*g+h*w+f*k,o[2]=d*u+p*y+m*M,o[5]=d*x+p*v+m*T,o[8]=d*g+p*w+m*k,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],o=t[3],r=t[4],c=t[5],n=t[6],a=t[7],h=t[8];return e*r*h-e*c*a-i*o*h+i*c*n+s*o*a-s*r*n}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],o=t[3],r=t[4],c=t[5],n=t[6],a=t[7],h=t[8],f=h*r-c*a,d=c*n-h*o,p=a*o-r*n,m=e*f+i*d+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let u=1/m;return t[0]=f*u,t[1]=(s*a-h*i)*u,t[2]=(c*i-s*r)*u,t[3]=d*u,t[4]=(h*e-s*n)*u,t[5]=(s*o-c*e)*u,t[6]=p*u,t[7]=(i*n-a*e)*u,t[8]=(r*e-i*o)*u,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,o,r,c){let n=Math.cos(o),a=Math.sin(o);return this.set(i*n,i*a,-i*(n*r+a*c)+r+t,-s*a,s*n,-s*(-a*r+n*c)+c+e,0,0,1),this}scale(t,e){return Yi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Vo.makeScale(t,e)),this}rotate(t){return Yi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Vo.makeRotation(-t)),this}translate(t,e){return Yi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Vo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Po.prototype.isMatrix3=!0;var Xt=Po,Vo=new Xt;var qn=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Dn=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function za(){let l={enabled:!0,workingColorSpace:zo,spaces:{},convert:function(s,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===fs&&(s.r=xe(s.r),s.g=xe(s.g),s.b=xe(s.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[o].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===fs&&(s.r=ai(s.r),s.g=ai(s.g),s.b=ai(s.b))),s},workingToColorSpace:function(s,o){return this.convert(s,this.workingColorSpace,o)},colorSpaceToWorking:function(s,o){return this.convert(s,o,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===hs?ko:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,o=this.workingColorSpace){return s.fromArray(this.spaces[o].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,o,r){return s.copy(this.spaces[r].fromXYZ).multiply(this.spaces[o].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return l.define({[zo]:{primaries:t,whitePoint:i,transfer:ko,toXYZ:qn,fromXYZ:Dn,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ie},outputColorSpaceConfig:{drawingBufferColorSpace:ie}},[ie]:{primaries:t,whitePoint:i,transfer:fs,toXYZ:qn,fromXYZ:Dn,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ie}}}),l}var fe=za();function xe(l){return l<.04045?l*.0773993808:Math.pow(l*.9478672986+.0521327014,2.4)}function ai(l){return l<.0031308?l*12.92:1.055*Math.pow(l,.41666)-.055}var bi,xs=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{bi===void 0&&(bi=To("canvas")),bi.width=t.width,bi.height=t.height;let s=bi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=bi}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=To("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),o=s.data;for(let r=0;r<o.length;r++)o[r]=xe(o[r]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(xe(e[i]/255)*255):e[i]=xe(e[i]);return{data:e,width:t.width,height:t.height}}else return At("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}};var ka=0,gs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ka++}),this.uuid=_e(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let r=0,c=s.length;r<c;r++)s[r].isDataTexture?o.push(Bo(s[r].image)):o.push(Bo(s[r]))}else o=Bo(s);i.url=o}return e||(t.images[this.uuid]=i),i}};function Bo(l){return typeof HTMLImageElement<"u"&&l instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&l instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&l instanceof ImageBitmap?xs.getDataURL(l):l.data?{data:Array.from(l.data),width:l.width,height:l.height,type:l.data.constructor.name}:(At("Texture: Unable to serialize Texture."),{})}var Sa=0,Io=new G,ci=class l extends he{constructor(t=l.DEFAULT_IMAGE,e=l.DEFAULT_MAPPING,i=Hi,s=Hi,o=ee,r=yi,c=Fe,n=Tn,a=l.DEFAULT_ANISOTROPY,h=hs){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Sa++}),this.uuid=_e(),this.name="",this.source=new gs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=o,this.minFilter=r,this.anisotropy=a,this.format=c,this.internalFormat=null,this.type=n,this.offset=new Vt(0,0),this.repeat=new Vt(1,1),this.center=new Vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Io).x}get height(){return this.source.getSize(Io).y}get depth(){return this.source.getSize(Io).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){At(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){At(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bo)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Te:t.x=t.x-Math.floor(t.x);break;case Hi:t.x=t.x<0?0:1;break;case wo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Te:t.y=t.y-Math.floor(t.y);break;case Hi:t.y=t.y<0?0:1;break;case wo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};ci.DEFAULT_IMAGE=null;ci.DEFAULT_MAPPING=bo;ci.DEFAULT_ANISOTROPY=1;var qo=class qo{constructor(t=0,e=0,i=0,s=1){this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,o=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s+r[12]*o,this.y=r[1]*e+r[5]*i+r[9]*s+r[13]*o,this.z=r[2]*e+r[6]*i+r[10]*s+r[14]*o,this.w=r[3]*e+r[7]*i+r[11]*s+r[15]*o,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,o,n=t.elements,a=n[0],h=n[4],f=n[8],d=n[1],p=n[5],m=n[9],u=n[2],x=n[6],g=n[10];if(Math.abs(h-d)<.01&&Math.abs(f-u)<.01&&Math.abs(m-x)<.01){if(Math.abs(h+d)<.1&&Math.abs(f+u)<.1&&Math.abs(m+x)<.1&&Math.abs(a+p+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(a+1)/2,w=(p+1)/2,M=(g+1)/2,T=(h+d)/4,k=(f+u)/4,S=(m+x)/4;return v>w&&v>M?v<.01?(i=0,s=.707106781,o=.707106781):(i=Math.sqrt(v),s=T/i,o=k/i):w>M?w<.01?(i=.707106781,s=0,o=.707106781):(s=Math.sqrt(w),i=T/s,o=S/s):M<.01?(i=.707106781,s=.707106781,o=0):(o=Math.sqrt(M),i=k/o,s=S/o),this.set(i,s,o,e),this}let y=Math.sqrt((x-m)*(x-m)+(f-u)*(f-u)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(x-m)/y,this.y=(f-u)/y,this.z=(d-h)/y,this.w=Math.acos((a+p+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=vt(this.x,t.x,e.x),this.y=vt(this.y,t.y,e.y),this.z=vt(this.z,t.z,e.z),this.w=vt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=vt(this.x,t,e),this.y=vt(this.y,t,e),this.z=vt(this.z,t,e),this.w=vt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(vt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};qo.prototype.isVector4=!0;var ge=qo;var vs=class vs{constructor(t,e,i,s,o,r,c,n,a,h,f,d,p,m,u,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,o,r,c,n,a,h,f,d,p,m,u,x)}set(t,e,i,s,o,r,c,n,a,h,f,d,p,m,u,x){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=o,g[5]=r,g[9]=c,g[13]=n,g[2]=a,g[6]=h,g[10]=f,g[14]=d,g[3]=p,g[7]=m,g[11]=u,g[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new vs().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,s=1/wi.setFromMatrixColumn(t,0).length(),o=1/wi.setFromMatrixColumn(t,1).length(),r=1/wi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*o,e[5]=i[5]*o,e[6]=i[6]*o,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,o=t.z,r=Math.cos(i),c=Math.sin(i),n=Math.cos(s),a=Math.sin(s),h=Math.cos(o),f=Math.sin(o);if(t.order==="XYZ"){let d=r*h,p=r*f,m=c*h,u=c*f;e[0]=n*h,e[4]=-n*f,e[8]=a,e[1]=p+m*a,e[5]=d-u*a,e[9]=-c*n,e[2]=u-d*a,e[6]=m+p*a,e[10]=r*n}else if(t.order==="YXZ"){let d=n*h,p=n*f,m=a*h,u=a*f;e[0]=d+u*c,e[4]=m*c-p,e[8]=r*a,e[1]=r*f,e[5]=r*h,e[9]=-c,e[2]=p*c-m,e[6]=u+d*c,e[10]=r*n}else if(t.order==="ZXY"){let d=n*h,p=n*f,m=a*h,u=a*f;e[0]=d-u*c,e[4]=-r*f,e[8]=m+p*c,e[1]=p+m*c,e[5]=r*h,e[9]=u-d*c,e[2]=-r*a,e[6]=c,e[10]=r*n}else if(t.order==="ZYX"){let d=r*h,p=r*f,m=c*h,u=c*f;e[0]=n*h,e[4]=m*a-p,e[8]=d*a+u,e[1]=n*f,e[5]=u*a+d,e[9]=p*a-m,e[2]=-a,e[6]=c*n,e[10]=r*n}else if(t.order==="YZX"){let d=r*n,p=r*a,m=c*n,u=c*a;e[0]=n*h,e[4]=u-d*f,e[8]=m*f+p,e[1]=f,e[5]=r*h,e[9]=-c*h,e[2]=-a*h,e[6]=p*f+m,e[10]=d-u*f}else if(t.order==="XZY"){let d=r*n,p=r*a,m=c*n,u=c*a;e[0]=n*h,e[4]=-f,e[8]=a*h,e[1]=d*f+u,e[5]=r*h,e[9]=p*f-m,e[2]=m*f-p,e[6]=c*h,e[10]=u*f+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Aa,t,Ta)}lookAt(t,e,i){let s=this.elements;return se.subVectors(t,e),se.lengthSq()===0&&(se.z=1),se.normalize(),$e.crossVectors(i,se),$e.lengthSq()===0&&(Math.abs(i.z)===1?se.x+=1e-4:se.z+=1e-4,se.normalize(),$e.crossVectors(i,se)),$e.normalize(),ys.crossVectors(se,$e),s[0]=$e.x,s[4]=ys.x,s[8]=se.x,s[1]=$e.y,s[5]=ys.y,s[9]=se.y,s[2]=$e.z,s[6]=ys.z,s[10]=se.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,o=this.elements,r=i[0],c=i[4],n=i[8],a=i[12],h=i[1],f=i[5],d=i[9],p=i[13],m=i[2],u=i[6],x=i[10],g=i[14],y=i[3],v=i[7],w=i[11],M=i[15],T=s[0],k=s[4],S=s[8],b=s[12],z=s[1],F=s[5],C=s[9],I=s[13],A=s[2],_=s[6],q=s[10],R=s[14],V=s[3],B=s[7],D=s[11],N=s[15];return o[0]=r*T+c*z+n*A+a*V,o[4]=r*k+c*F+n*_+a*B,o[8]=r*S+c*C+n*q+a*D,o[12]=r*b+c*I+n*R+a*N,o[1]=h*T+f*z+d*A+p*V,o[5]=h*k+f*F+d*_+p*B,o[9]=h*S+f*C+d*q+p*D,o[13]=h*b+f*I+d*R+p*N,o[2]=m*T+u*z+x*A+g*V,o[6]=m*k+u*F+x*_+g*B,o[10]=m*S+u*C+x*q+g*D,o[14]=m*b+u*I+x*R+g*N,o[3]=y*T+v*z+w*A+M*V,o[7]=y*k+v*F+w*_+M*B,o[11]=y*S+v*C+w*q+M*D,o[15]=y*b+v*I+w*R+M*N,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],o=t[12],r=t[1],c=t[5],n=t[9],a=t[13],h=t[2],f=t[6],d=t[10],p=t[14],m=t[3],u=t[7],x=t[11],g=t[15],y=n*p-a*d,v=c*p-a*f,w=c*d-n*f,M=r*p-a*h,T=r*d-n*h,k=r*f-c*h;return e*(u*y-x*v+g*w)-i*(m*y-x*M+g*T)+s*(m*v-u*M+g*k)-o*(m*w-u*T+x*k)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],s=t[8],o=t[1],r=t[5],c=t[9],n=t[2],a=t[6],h=t[10];return e*(r*h-c*a)-i*(o*h-c*n)+s*(o*a-r*n)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],o=t[3],r=t[4],c=t[5],n=t[6],a=t[7],h=t[8],f=t[9],d=t[10],p=t[11],m=t[12],u=t[13],x=t[14],g=t[15],y=e*c-i*r,v=e*n-s*r,w=e*a-o*r,M=i*n-s*c,T=i*a-o*c,k=s*a-o*n,S=h*u-f*m,b=h*x-d*m,z=h*g-p*m,F=f*x-d*u,C=f*g-p*u,I=d*g-p*x,A=y*I-v*C+w*F+M*z-T*b+k*S;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let _=1/A;return t[0]=(c*I-n*C+a*F)*_,t[1]=(s*C-i*I-o*F)*_,t[2]=(u*k-x*T+g*M)*_,t[3]=(d*T-f*k-p*M)*_,t[4]=(n*z-r*I-a*b)*_,t[5]=(e*I-s*z+o*b)*_,t[6]=(x*w-m*k-g*v)*_,t[7]=(h*k-d*w+p*v)*_,t[8]=(r*C-c*z+a*S)*_,t[9]=(i*z-e*C-o*S)*_,t[10]=(m*T-u*w+g*y)*_,t[11]=(f*w-h*T-p*y)*_,t[12]=(c*b-r*F-n*S)*_,t[13]=(e*F-i*b+s*S)*_,t[14]=(u*v-m*M-x*y)*_,t[15]=(h*M-f*v+d*y)*_,this}scale(t){let e=this.elements,i=t.x,s=t.y,o=t.z;return e[0]*=i,e[4]*=s,e[8]*=o,e[1]*=i,e[5]*=s,e[9]*=o,e[2]*=i,e[6]*=s,e[10]*=o,e[3]*=i,e[7]*=s,e[11]*=o,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),o=1-i,r=t.x,c=t.y,n=t.z,a=o*r,h=o*c;return this.set(a*r+i,a*c-s*n,a*n+s*c,0,a*c+s*n,h*c+i,h*n-s*r,0,a*n-s*c,h*n+s*r,o*n*n+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,o,r){return this.set(1,i,o,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,o=e._x,r=e._y,c=e._z,n=e._w,a=o+o,h=r+r,f=c+c,d=o*a,p=o*h,m=o*f,u=r*h,x=r*f,g=c*f,y=n*a,v=n*h,w=n*f,M=i.x,T=i.y,k=i.z;return s[0]=(1-(u+g))*M,s[1]=(p+w)*M,s[2]=(m-v)*M,s[3]=0,s[4]=(p-w)*T,s[5]=(1-(d+g))*T,s[6]=(x+y)*T,s[7]=0,s[8]=(m+v)*k,s[9]=(x-y)*k,s[10]=(1-(d+u))*k,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let o=this.determinantAffine();if(o===0)return i.set(1,1,1),e.identity(),this;let r=wi.set(s[0],s[1],s[2]).length(),c=wi.set(s[4],s[5],s[6]).length(),n=wi.set(s[8],s[9],s[10]).length();o<0&&(r=-r),ye.copy(this);let a=1/r,h=1/c,f=1/n;return ye.elements[0]*=a,ye.elements[1]*=a,ye.elements[2]*=a,ye.elements[4]*=h,ye.elements[5]*=h,ye.elements[6]*=h,ye.elements[8]*=f,ye.elements[9]*=f,ye.elements[10]*=f,e.setFromRotationMatrix(ye),i.x=r,i.y=c,i.z=n,this}makePerspective(t,e,i,s,o,r,c=Wi,n=!1){let a=this.elements,h=2*o/(e-t),f=2*o/(i-s),d=(e+t)/(e-t),p=(i+s)/(i-s),m,u;if(n)m=o/(r-o),u=r*o/(r-o);else if(c===Wi)m=-(r+o)/(r-o),u=-2*r*o/(r-o);else if(c===Ao)m=-r/(r-o),u=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+c);return a[0]=h,a[4]=0,a[8]=d,a[12]=0,a[1]=0,a[5]=f,a[9]=p,a[13]=0,a[2]=0,a[6]=0,a[10]=m,a[14]=u,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(t,e,i,s,o,r,c=Wi,n=!1){let a=this.elements,h=2/(e-t),f=2/(i-s),d=-(e+t)/(e-t),p=-(i+s)/(i-s),m,u;if(n)m=1/(r-o),u=r/(r-o);else if(c===Wi)m=-2/(r-o),u=-(r+o)/(r-o);else if(c===Ao)m=-1/(r-o),u=-o/(r-o);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+c);return a[0]=h,a[4]=0,a[8]=0,a[12]=d,a[1]=0,a[5]=f,a[9]=0,a[13]=p,a[2]=0,a[6]=0,a[10]=m,a[14]=u,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};vs.prototype.isMatrix4=!0;var Bt=vs,wi=new G,ye=new Bt,Aa=new G(0,0,0),Ta=new G(1,1,1),$e=new G,ys=new G,se=new G;var Rn=new Bt,En=new _t,Ce=class l{constructor(t=0,e=0,i=0,s=l.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,o=s[0],r=s[4],c=s[8],n=s[1],a=s[5],h=s[9],f=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(vt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(d,a),this._z=0);break;case"YXZ":this._x=Math.asin(-vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(c,p),this._z=Math.atan2(n,a)):(this._y=Math.atan2(-f,o),this._z=0);break;case"ZXY":this._x=Math.asin(vt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-r,a)):(this._y=0,this._z=Math.atan2(n,o));break;case"ZYX":this._y=Math.asin(-vt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(n,o)):(this._x=0,this._z=Math.atan2(-r,a));break;case"YZX":this._z=Math.asin(vt(n,-1,1)),Math.abs(n)<.9999999?(this._x=Math.atan2(-h,a),this._y=Math.atan2(-f,o)):(this._x=0,this._y=Math.atan2(c,p));break;case"XZY":this._z=Math.asin(-vt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,a),this._y=Math.atan2(c,o)):(this._x=Math.atan2(-h,p),this._y=0);break;default:At("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Rn.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Rn,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return En.setFromEuler(this),this.setFromQuaternion(En,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ce.DEFAULT_ORDER="XYZ";var bs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}};var Fa=0,Nn=new G,Mi=new _t,Ee=new Bt,ws=new G,Xi=new G,_a=new G,Ca=new _t,Ln=new G(1,0,0),On=new G(0,1,0),Un=new G(0,0,1),Gn={type:"added"},Va={type:"removed"},zi={type:"childadded",child:null},Do={type:"childremoved",child:null},Zt=class l extends he{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fa++}),this.uuid=_e(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=l.DEFAULT_UP.clone();let t=new G,e=new Ce,i=new _t,s=new G(1,1,1);function o(){i.setFromEuler(e,!1)}function r(){e.setFromQuaternion(i,void 0,!1)}e._onChange(o),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Bt},normalMatrix:{value:new Xt}}),this.matrix=new Bt,this.matrixWorld=new Bt,this.matrixAutoUpdate=l.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=l.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Mi.setFromAxisAngle(t,e),this.quaternion.multiply(Mi),this}rotateOnWorldAxis(t,e){return Mi.setFromAxisAngle(t,e),this.quaternion.premultiply(Mi),this}rotateX(t){return this.rotateOnAxis(Ln,t)}rotateY(t){return this.rotateOnAxis(On,t)}rotateZ(t){return this.rotateOnAxis(Un,t)}translateOnAxis(t,e){return Nn.copy(t).applyQuaternion(this.quaternion),this.position.add(Nn.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ln,t)}translateY(t){return this.translateOnAxis(On,t)}translateZ(t){return this.translateOnAxis(Un,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ee.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ws.copy(t):ws.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Xi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ee.lookAt(Xi,ws,this.up):Ee.lookAt(ws,Xi,this.up),this.quaternion.setFromRotationMatrix(Ee),s&&(Ee.extractRotation(s.matrixWorld),Mi.setFromRotationMatrix(Ee),this.quaternion.premultiply(Mi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Re("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Gn),zi.child=t,this.dispatchEvent(zi),zi.child=null):Re("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Va),Do.child=t,this.dispatchEvent(Do),Do.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ee.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ee.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ee),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Gn),zi.child=t,this.dispatchEvent(zi),zi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let r=this.children[i].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let o=0,r=s.length;o<r;o++)s[o].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xi,t,_a),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xi,Ca,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,s=t.z,o=this.matrix.elements;o[12]+=e-o[0]*e-o[4]*i-o[8]*s,o[13]+=i-o[1]*e-o[5]*i-o[9]*s,o[14]+=s-o[2]*e-o[6]*i-o[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let o=this.children;for(let r=0,c=o.length;r<c;r++)o[r].updateWorldMatrix(!1,!0,i)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(c=>({...c,boundingBox:c.boundingBox?c.boundingBox.toJSON():void 0,boundingSphere:c.boundingSphere?c.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(c=>({...c})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function o(c,n){return c[n.uuid]===void 0&&(c[n.uuid]=n.toJSON(t)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(t.geometries,this.geometry);let c=this.geometry.parameters;if(c!==void 0&&c.shapes!==void 0){let n=c.shapes;if(Array.isArray(n))for(let a=0,h=n.length;a<h;a++){let f=n[a];o(t.shapes,f)}else o(t.shapes,n)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let c=[];for(let n=0,a=this.material.length;n<a;n++)c.push(o(t.materials,this.material[n]));s.material=c}else s.material=o(t.materials,this.material);if(this.children.length>0){s.children=[];for(let c=0;c<this.children.length;c++)s.children.push(this.children[c].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let c=0;c<this.animations.length;c++){let n=this.animations[c];s.animations.push(o(t.animations,n))}}if(e){let c=r(t.geometries),n=r(t.materials),a=r(t.textures),h=r(t.images),f=r(t.shapes),d=r(t.skeletons),p=r(t.animations),m=r(t.nodes);c.length>0&&(i.geometries=c),n.length>0&&(i.materials=n),a.length>0&&(i.textures=a),h.length>0&&(i.images=h),f.length>0&&(i.shapes=f),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function r(c){let n=[];for(let a in c){let h=c[a];delete h.metadata,n.push(h)}return n}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Zt.DEFAULT_UP=new G(0,1,0);Zt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Zt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ve=class extends Zt{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Hn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ke={h:0,s:0,l:0},Ms={h:0,s:0,l:0};function Ro(l,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?l+(t-l)*6*e:e<1/2?t:e<2/3?l+(t-l)*6*(2/3-e):l}var Qt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ie){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,fe.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=fe.workingColorSpace){return this.r=t,this.g=e,this.b=i,fe.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=fe.workingColorSpace){if(t=Bn(t,1),e=vt(e,0,1),i=vt(i,0,1),e===0)this.r=this.g=this.b=i;else{let o=i<=.5?i*(1+e):i+e-i*e,r=2*i-o;this.r=Ro(r,o,t+1/3),this.g=Ro(r,o,t),this.b=Ro(r,o,t-1/3)}return fe.colorSpaceToWorking(this,s),this}setStyle(t,e=ie){function i(o){o!==void 0&&parseFloat(o)<1&&At("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let o,r=s[1],c=s[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,e);if(o=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(o[4]),this.setRGB(Math.min(100,parseFloat(o[1]))/100,Math.min(100,parseFloat(o[2]))/100,Math.min(100,parseFloat(o[3]))/100,e);break;case"hsl":case"hsla":if(o=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(c))return i(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,e);break;default:At("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let o=s[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(o,16),e);At("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ie){let i=Hn[t.toLowerCase()];return i!==void 0?this.setHex(i,e):At("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xe(t.r),this.g=xe(t.g),this.b=xe(t.b),this}copyLinearToSRGB(t){return this.r=ai(t.r),this.g=ai(t.g),this.b=ai(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ie){return fe.workingToColorSpace(Jt.copy(this),t),Math.round(vt(Jt.r*255,0,255))*65536+Math.round(vt(Jt.g*255,0,255))*256+Math.round(vt(Jt.b*255,0,255))}getHexString(t=ie){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=fe.workingColorSpace){fe.workingToColorSpace(Jt.copy(this),e);let i=Jt.r,s=Jt.g,o=Jt.b,r=Math.max(i,s,o),c=Math.min(i,s,o),n,a,h=(c+r)/2;if(c===r)n=0,a=0;else{let f=r-c;switch(a=h<=.5?f/(r+c):f/(2-r-c),r){case i:n=(s-o)/f+(s<o?6:0);break;case s:n=(o-i)/f+2;break;case o:n=(i-s)/f+4;break}n/=6}return t.h=n,t.s=a,t.l=h,t}getRGB(t,e=fe.workingColorSpace){return fe.workingToColorSpace(Jt.copy(this),e),t.r=Jt.r,t.g=Jt.g,t.b=Jt.b,t}getStyle(t=ie){fe.workingToColorSpace(Jt.copy(this),t);let e=Jt.r,i=Jt.g,s=Jt.b;return t!==ie?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Ke),this.setHSL(Ke.h+t,Ke.s+e,Ke.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ke),t.getHSL(Ms);let i=us(Ke.h,Ms.h,e),s=us(Ke.s,Ms.s,e),o=us(Ke.l,Ms.l,e);return this.setHSL(i,s,o),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,o=t.elements;return this.r=o[0]*e+o[3]*i+o[6]*s,this.g=o[1]*e+o[4]*i+o[7]*s,this.b=o[2]*e+o[5]*i+o[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Jt=new Qt;Qt.NAMES=Hn;var be=new G,Ne=new G,Eo=new G,Le=new G,ki=new G,Si=new G,Wn=new G,No=new G,Lo=new G,Oo=new G,Uo=new ge,Go=new ge,Ho=new ge,de=class l{constructor(t=new G,e=new G,i=new G){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),be.subVectors(t,e),s.cross(be);let o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(t,e,i,s,o){be.subVectors(s,e),Ne.subVectors(i,e),Eo.subVectors(t,e);let r=be.dot(be),c=be.dot(Ne),n=be.dot(Eo),a=Ne.dot(Ne),h=Ne.dot(Eo),f=r*a-c*c;if(f===0)return o.set(0,0,0),null;let d=1/f,p=(a*n-c*h)*d,m=(r*h-c*n)*d;return o.set(1-p-m,m,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Le)===null?!1:Le.x>=0&&Le.y>=0&&Le.x+Le.y<=1}static getInterpolation(t,e,i,s,o,r,c,n){return this.getBarycoord(t,e,i,s,Le)===null?(n.x=0,n.y=0,"z"in n&&(n.z=0),"w"in n&&(n.w=0),null):(n.setScalar(0),n.addScaledVector(o,Le.x),n.addScaledVector(r,Le.y),n.addScaledVector(c,Le.z),n)}static getInterpolatedAttribute(t,e,i,s,o,r){return Uo.setScalar(0),Go.setScalar(0),Ho.setScalar(0),Uo.fromBufferAttribute(t,e),Go.fromBufferAttribute(t,i),Ho.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(Uo,o.x),r.addScaledVector(Go,o.y),r.addScaledVector(Ho,o.z),r}static isFrontFacing(t,e,i,s){return be.subVectors(i,e),Ne.subVectors(t,e),be.cross(Ne).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return be.subVectors(this.c,this.b),Ne.subVectors(this.a,this.b),be.cross(Ne).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return l.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return l.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,o){return l.getInterpolation(t,this.a,this.b,this.c,e,i,s,o)}containsPoint(t){return l.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return l.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,o=this.c,r,c;ki.subVectors(s,i),Si.subVectors(o,i),No.subVectors(t,i);let n=ki.dot(No),a=Si.dot(No);if(n<=0&&a<=0)return e.copy(i);Lo.subVectors(t,s);let h=ki.dot(Lo),f=Si.dot(Lo);if(h>=0&&f<=h)return e.copy(s);let d=n*f-h*a;if(d<=0&&n>=0&&h<=0&&n-h>0)return r=n/(n-h),e.copy(i).addScaledVector(ki,r);Oo.subVectors(t,o);let p=ki.dot(Oo),m=Si.dot(Oo);if(m>=0&&p<=m)return e.copy(o);let u=p*a-n*m;if(u<=0&&a>=0&&m<=0)return c=a/(a-m),e.copy(i).addScaledVector(Si,c);let x=h*m-p*f;if(x<=0&&f-h>=0&&p-m>=0)return Wn.subVectors(o,s),c=(f-h)/(f-h+(p-m)),e.copy(s).addScaledVector(Wn,c);let g=1/(x+u+d);return r=u*g,c=d*g,e.copy(i).addScaledVector(ki,r).addScaledVector(Si,c)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}};var oe=class{constructor(t=new G(1/0,1/0,1/0),e=new G(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(we.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(we.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=we.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let o=i.getAttribute("position");if(e===!0&&o!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let r=0,c=o.count;r<c;r++)t.isMesh===!0?t.getVertexPosition(r,we):we.fromBufferAttribute(o,r),we.applyMatrix4(t.matrixWorld),this.expandByPoint(we);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),zs.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),zs.copy(i.boundingBox)),zs.applyMatrix4(t.matrixWorld),this.union(zs)}let s=t.children;for(let o=0,r=s.length;o<r;o++)this.expandByObject(s[o],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,we),we.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Zi),ks.subVectors(this.max,Zi),Ai.subVectors(t.a,Zi),Ti.subVectors(t.b,Zi),Fi.subVectors(t.c,Zi),je.subVectors(Ti,Ai),ti.subVectors(Fi,Ti),li.subVectors(Ai,Fi);let e=[0,-je.z,je.y,0,-ti.z,ti.y,0,-li.z,li.y,je.z,0,-je.x,ti.z,0,-ti.x,li.z,0,-li.x,-je.y,je.x,0,-ti.y,ti.x,0,-li.y,li.x,0];return!Wo(e,Ai,Ti,Fi,ks)||(e=[1,0,0,0,1,0,0,0,1],!Wo(e,Ai,Ti,Fi,ks))?!1:(Ss.crossVectors(je,ti),e=[Ss.x,Ss.y,Ss.z],Wo(e,Ai,Ti,Fi,ks))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,we).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(we).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Oe[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Oe[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Oe[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Oe[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Oe[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Oe[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Oe[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Oe[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Oe),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Oe=[new G,new G,new G,new G,new G,new G,new G,new G],we=new G,zs=new oe,Ai=new G,Ti=new G,Fi=new G,je=new G,ti=new G,li=new G,Zi=new G,ks=new G,Ss=new G,hi=new G;function Wo(l,t,e,i,s){for(let o=0,r=l.length-3;o<=r;o+=3){hi.fromArray(l,o);let c=s.x*Math.abs(hi.x)+s.y*Math.abs(hi.y)+s.z*Math.abs(hi.z),n=t.dot(hi),a=e.dot(hi),h=i.dot(hi);if(Math.max(-Math.max(n,a,h),Math.min(n,a,h))>c)return!1}return!0}var Ue=Pa();function Pa(){let l=new ArrayBuffer(4),t=new Float32Array(l),e=new Uint32Array(l),i=new Uint32Array(512),s=new Uint32Array(512);for(let n=0;n<256;++n){let a=n-127;a<-27?(i[n]=0,i[n|256]=32768,s[n]=24,s[n|256]=24):a<-14?(i[n]=1024>>-a-14,i[n|256]=1024>>-a-14|32768,s[n]=-a-1,s[n|256]=-a-1):a<=15?(i[n]=a+15<<10,i[n|256]=a+15<<10|32768,s[n]=13,s[n|256]=13):a<128?(i[n]=31744,i[n|256]=64512,s[n]=24,s[n|256]=24):(i[n]=31744,i[n|256]=64512,s[n]=13,s[n|256]=13)}let o=new Uint32Array(2048),r=new Uint32Array(64),c=new Uint32Array(64);for(let n=1;n<1024;++n){let a=n<<13,h=0;for(;(a&8388608)===0;)a<<=1,h-=8388608;a&=-8388609,h+=947912704,o[n]=a|h}for(let n=1024;n<2048;++n)o[n]=939524096+(n-1024<<13);for(let n=1;n<31;++n)r[n]=n<<23;r[31]=1199570944,r[32]=2147483648;for(let n=33;n<63;++n)r[n]=2147483648+(n-32<<23);r[63]=3347054592;for(let n=1;n<64;++n)n!==32&&(c[n]=1024);return{floatView:t,uint32View:e,baseTable:i,shiftTable:s,mantissaTable:o,exponentTable:r,offsetTable:c}}function Kt(l){Math.abs(l)>65504&&At("DataUtils.toHalfFloat(): Value out of range."),l=vt(l,-65504,65504),Ue.floatView[0]=l;let t=Ue.uint32View[0],e=t>>23&511;return Ue.baseTable[e]+((t&8388607)>>Ue.shiftTable[e])}function _i(l){let t=l>>10;return Ue.uint32View[0]=Ue.mantissaTable[Ue.offsetTable[t]+(l&1023)]+Ue.exponentTable[t],Ue.floatView[0]}var fi=class{static toHalfFloat(t){return Kt(t)}static fromHalfFloat(t){return _i(t)}};var It=new G,As=new Vt,Ba=0,St=class extends he{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ba++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=_n,this.updateRanges=[],this.gpuType=ri,this.version=0,this._normalizationScale=t!==void 0?ms(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)As.fromBufferAttribute(this,e),As.applyMatrix3(t),this.setXY(e,As.x,As.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)It.fromBufferAttribute(this,e),It.applyMatrix3(t),this.setXYZ(e,It.x,It.y,It.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)It.fromBufferAttribute(this,e),It.applyMatrix4(t),this.setXYZ(e,It.x,It.y,It.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)It.fromBufferAttribute(this,e),It.applyNormalMatrix(t),this.setXYZ(e,It.x,It.y,It.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)It.fromBufferAttribute(this,e),It.transformDirection(t),this.setXYZ(e,It.x,It.y,It.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,o){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),s=this._normalize(s),o=this._normalize(o)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=o,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):vi(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):$t(t,this.array)}};var Ts=class extends St{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Fs=class extends St{constructor(t,e,i){super(new Uint32Array(t),e,i)}},Ji=class extends St{constructor(t,e,i){super(new Uint16Array(t),e,i),this.isFloat16BufferAttribute=!0}getX(t){let e=_i(this.array[t*this.itemSize]);return this.normalized&&(e=vi(e,this.array)),e}setX(t,e){return this.normalized&&(e=$t(e,this.array)),this.array[t*this.itemSize]=Kt(e),this}getY(t){let e=_i(this.array[t*this.itemSize+1]);return this.normalized&&(e=vi(e,this.array)),e}setY(t,e){return this.normalized&&(e=$t(e,this.array)),this.array[t*this.itemSize+1]=Kt(e),this}getZ(t){let e=_i(this.array[t*this.itemSize+2]);return this.normalized&&(e=vi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=$t(e,this.array)),this.array[t*this.itemSize+2]=Kt(e),this}getW(t){let e=_i(this.array[t*this.itemSize+3]);return this.normalized&&(e=vi(e,this.array)),e}setW(t,e){return this.normalized&&(e=$t(e,this.array)),this.array[t*this.itemSize+3]=Kt(e),this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=$t(e,this.array),i=$t(i,this.array)),this.array[t+0]=Kt(e),this.array[t+1]=Kt(i),this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=$t(e,this.array),i=$t(i,this.array),s=$t(s,this.array)),this.array[t+0]=Kt(e),this.array[t+1]=Kt(i),this.array[t+2]=Kt(s),this}setXYZW(t,e,i,s,o){return t*=this.itemSize,this.normalized&&(e=$t(e,this.array),i=$t(i,this.array),s=$t(s,this.array),o=$t(o,this.array)),this.array[t+0]=Kt(e),this.array[t+1]=Kt(i),this.array[t+2]=Kt(s),this.array[t+3]=Kt(o),this}},ne=class extends St{constructor(t,e,i){super(new Float32Array(t),e,i)}};var Ia=new oe,Qi=new G,Yo=new G,pe=class{constructor(t=new G,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Ia.setFromPoints(t).getCenter(i);let s=0;for(let o=0,r=t.length;o<r;o++)s=Math.max(s,i.distanceToSquared(t[o]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Qi.subVectors(t,this.center);let e=Qi.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Qi,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Yo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Qi.copy(t.center).add(Yo)),this.expandByPoint(Qi.copy(t.center).sub(Yo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}};var qa=0,ue=new Bt,Xo=new Zt,Ci=new G,re=new oe,$i=new oe,Ut=new G,qt=class l extends he{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qa++}),this.uuid=_e(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Vn(t)?Fs:Ts)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let o=new Xt().getNormalMatrix(t);i.applyNormalMatrix(o),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return ue.makeRotationFromQuaternion(t),this.applyMatrix4(ue),this}rotateX(t){return ue.makeRotationX(t),this.applyMatrix4(ue),this}rotateY(t){return ue.makeRotationY(t),this.applyMatrix4(ue),this}rotateZ(t){return ue.makeRotationZ(t),this.applyMatrix4(ue),this}translate(t,e,i){return ue.makeTranslation(t,e,i),this.applyMatrix4(ue),this}scale(t,e,i){return ue.makeScale(t,e,i),this.applyMatrix4(ue),this}lookAt(t){return Xo.lookAt(t),Xo.updateMatrix(),this.applyMatrix4(Xo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ci).negate(),this.translate(Ci.x,Ci.y,Ci.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,o=t.length;s<o;s++){let r=t[s];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ne(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let o=t[s];e.setXYZ(s,o.x,o.y,o.z||0)}t.length>e.count&&At("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Re("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new G(-1/0,-1/0,-1/0),new G(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let o=e[i];re.setFromBufferAttribute(o),this.morphTargetsRelative?(Ut.addVectors(this.boundingBox.min,re.min),this.boundingBox.expandByPoint(Ut),Ut.addVectors(this.boundingBox.max,re.max),this.boundingBox.expandByPoint(Ut)):(this.boundingBox.expandByPoint(re.min),this.boundingBox.expandByPoint(re.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Re('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new pe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Re("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new G,1/0);return}if(t){let i=this.boundingSphere.center;if(re.setFromBufferAttribute(t),e)for(let o=0,r=e.length;o<r;o++){let c=e[o];$i.setFromBufferAttribute(c),this.morphTargetsRelative?(Ut.addVectors(re.min,$i.min),re.expandByPoint(Ut),Ut.addVectors(re.max,$i.max),re.expandByPoint(Ut)):(re.expandByPoint($i.min),re.expandByPoint($i.max))}re.getCenter(i);let s=0;for(let o=0,r=t.count;o<r;o++)Ut.fromBufferAttribute(t,o),s=Math.max(s,i.distanceToSquared(Ut));if(e)for(let o=0,r=e.length;o<r;o++){let c=e[o],n=this.morphTargetsRelative;for(let a=0,h=c.count;a<h;a++)Ut.fromBufferAttribute(c,a),n&&(Ci.fromBufferAttribute(t,a),Ut.add(Ci)),s=Math.max(s,i.distanceToSquared(Ut))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Re('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Re("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,s=e.normal,o=e.uv,r=this.getAttribute("tangent");(r===void 0||r.count!==i.count)&&(r=new St(new Float32Array(4*i.count),4),this.setAttribute("tangent",r));let c=[],n=[],a=new Uint8Array(i.count);for(let b=0;b<i.count;b++)c[b]=new G,n[b]=new G;let h=new G,f=new G,d=new G,p=new Vt,m=new Vt,u=new Vt,x=new G,g=new G;function y(b,z,F){a[b]=a[z]=a[F]=1,h.fromBufferAttribute(i,b),f.fromBufferAttribute(i,z),d.fromBufferAttribute(i,F),p.fromBufferAttribute(o,b),m.fromBufferAttribute(o,z),u.fromBufferAttribute(o,F),f.sub(h),d.sub(h),m.sub(p),u.sub(p);let C=1/(m.x*u.y-u.x*m.y);isFinite(C)&&(x.copy(f).multiplyScalar(u.y).addScaledVector(d,-m.y).multiplyScalar(C),g.copy(d).multiplyScalar(m.x).addScaledVector(f,-u.x).multiplyScalar(C),c[b].add(x),c[z].add(x),c[F].add(x),n[b].add(g),n[z].add(g),n[F].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let b=0,z=v.length;b<z;++b){let F=v[b],C=F.start,I=F.count;for(let A=C,_=C+I;A<_;A+=3)y(t.getX(A+0),t.getX(A+1),t.getX(A+2))}let w=new G,M=new G,T=new G,k=new G;function S(b){T.fromBufferAttribute(s,b),k.copy(T);let z=c[b];w.copy(z),w.sub(T.multiplyScalar(T.dot(z))).normalize(),M.crossVectors(k,z);let C=M.dot(n[b])<0?-1:1;r.setXYZW(b,w.x,w.y,w.z,C)}for(let b=0,z=i.count;b<z;++b)a[b]&&S(b);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new St(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let s=new G,o=new G,r=new G,c=new G,n=new G,a=new G,h=new G,f=new G;if(t)for(let d=0,p=t.count;d<p;d+=3){let m=t.getX(d+0),u=t.getX(d+1),x=t.getX(d+2);s.fromBufferAttribute(e,m),o.fromBufferAttribute(e,u),r.fromBufferAttribute(e,x),h.subVectors(r,o),f.subVectors(s,o),h.cross(f),c.fromBufferAttribute(i,m),n.fromBufferAttribute(i,u),a.fromBufferAttribute(i,x),c.add(h),n.add(h),a.add(h),i.setXYZ(m,c.x,c.y,c.z),i.setXYZ(u,n.x,n.y,n.z),i.setXYZ(x,a.x,a.y,a.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),o.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),h.subVectors(r,o),f.subVectors(s,o),h.cross(f),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ut.fromBufferAttribute(t,e),Ut.normalize(),t.setXYZ(e,Ut.x,Ut.y,Ut.z)}toNonIndexed(){function t(c,n){let a=c.array,h=c.itemSize,f=c.normalized,d=new a.constructor(n.length*h),p=0,m=0;for(let u=0,x=n.length;u<x;u++){c.isInterleavedBufferAttribute?p=n[u]*c.data.stride+c.offset:p=n[u]*h;for(let g=0;g<h;g++)d[m++]=a[p++]}return new St(d,h,f)}if(this.index===null)return At("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new l,i=this.index.array,s=this.attributes;for(let c in s){let n=s[c],a=t(n,i);e.setAttribute(c,a)}let o=this.morphAttributes;for(let c in o){let n=[],a=o[c];for(let h=0,f=a.length;h<f;h++){let d=a[h],p=t(d,i);n.push(p)}e.morphAttributes[c]=n}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let c=0,n=r.length;c<n;c++){let a=r[c];e.addGroup(a.start,a.count,a.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let n=this.parameters;for(let a in n)n[a]!==void 0&&(t[a]=n[a]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let n in i){let a=i[n];t.data.attributes[n]=a.toJSON(t.data)}let s={},o=!1;for(let n in this.morphAttributes){let a=this.morphAttributes[n],h=[];for(let f=0,d=a.length;f<d;f++){let p=a[f];h.push(p.toJSON(t.data))}h.length>0&&(s[n]=h,o=!0)}o&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let c=this.boundingSphere;return c!==null&&(t.data.boundingSphere=c.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let a in s){let h=s[a];this.setAttribute(a,h.clone(e))}let o=t.morphAttributes;for(let a in o){let h=[],f=o[a];for(let d=0,p=f.length;d<p;d++)h.push(f[d].clone(e));this.morphAttributes[a]=h}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let a=0,h=r.length;a<h;a++){let f=r[a];this.addGroup(f.start,f.count,f.materialIndex)}let c=t.boundingBox;c!==null&&(this.boundingBox=c.clone());let n=t.boundingSphere;return n!==null&&(this.boundingSphere=n.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Zo=new G,Da=new G,Ra=new Xt,_s=class{constructor(t=new G(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Zo.subVectors(i,e).cross(Da.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let s=t.delta(Zo),o=this.normal.dot(s);if(o===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/o;return i===!0&&(r<0||r>1)?null:e.copy(t.start).addScaledVector(s,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Ra.getNormalMatrix(t),s=this.coplanarPoint(Zo).applyMatrix4(t),o=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(o),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}};var Ea=0,Vi=class extends he{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ea++}),this.uuid=_e(),this.name="",this.type="Material",this.blending=kn,this.side=cs,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ho,this.blendDst=fo,this.blendEquation=Sn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Qt(0,0,0),this.blendAlpha=0,this.depthFunc=Gi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fn,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ds,this.stencilZFail=ds,this.stencilZPass=ds,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){At(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){At(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(o=>o.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(o){let r=[];for(let c in o){let n=o[c];delete n.metadata,r.push(n)}return r}if(e){let o=s(t.textures),r=s(t.images);o.length>0&&(i.textures=o),r.length>0&&(i.images=r)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Qt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new _s().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Vt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Vt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let o=0;o!==s;++o)i[o]=e[o].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Ge=new G,Jo=new G,Cs=new G,Vs=new G,ei=class{constructor(t=new G,e=new G(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ge)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ge.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ge.copy(this.origin).addScaledVector(this.direction,e),Ge.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Jo.copy(t).add(e).multiplyScalar(.5),Cs.copy(e).sub(t).normalize(),Vs.copy(this.origin).sub(Jo);let o=t.distanceTo(e)*.5,r=-this.direction.dot(Cs),c=Vs.dot(this.direction),n=-Vs.dot(Cs),a=Vs.lengthSq(),h=Math.abs(1-r*r),f,d,p,m;if(h>0)if(f=r*n-c,d=r*c-n,m=o*h,f>=0)if(d>=-m)if(d<=m){let u=1/h;f*=u,d*=u,p=f*(f+r*d+2*c)+d*(r*f+d+2*n)+a}else d=o,f=Math.max(0,-(r*d+c)),p=-f*f+d*(d+2*n)+a;else d=-o,f=Math.max(0,-(r*d+c)),p=-f*f+d*(d+2*n)+a;else d<=-m?(f=Math.max(0,-(-r*o+c)),d=f>0?-o:Math.min(Math.max(-o,-n),o),p=-f*f+d*(d+2*n)+a):d<=m?(f=0,d=Math.min(Math.max(-o,-n),o),p=d*(d+2*n)+a):(f=Math.max(0,-(r*o+c)),d=f>0?o:Math.min(Math.max(-o,-n),o),p=-f*f+d*(d+2*n)+a);else d=r>0?-o:o,f=Math.max(0,-(r*d+c)),p=-f*f+d*(d+2*n)+a;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Jo).addScaledVector(Cs,d),p}intersectSphere(t,e){if(t.radius<0)return null;Ge.subVectors(t.center,this.origin);let i=Ge.dot(this.direction),s=Ge.dot(Ge)-i*i,o=t.radius*t.radius;if(s>o)return null;let r=Math.sqrt(o-s),c=i-r,n=i+r;return n<0?null:c<0?this.at(n,e):this.at(c,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,o,r,c,n,a=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,d=this.origin;return a>=0?(i=(t.min.x-d.x)*a,s=(t.max.x-d.x)*a):(i=(t.max.x-d.x)*a,s=(t.min.x-d.x)*a),h>=0?(o=(t.min.y-d.y)*h,r=(t.max.y-d.y)*h):(o=(t.max.y-d.y)*h,r=(t.min.y-d.y)*h),i>r||o>s||((o>i||isNaN(i))&&(i=o),(r<s||isNaN(s))&&(s=r),f>=0?(c=(t.min.z-d.z)*f,n=(t.max.z-d.z)*f):(c=(t.max.z-d.z)*f,n=(t.min.z-d.z)*f),i>n||c>s)||((c>i||i!==i)&&(i=c),(n<s||s!==s)&&(s=n),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Ge)!==null}intersectTriangle(t,e,i,s,o){let r=this.origin,c=this.direction,n=c.x,a=c.y,h=c.z,f=t.x-r.x,d=t.y-r.y,p=t.z-r.z,m=e.x-r.x,u=e.y-r.y,x=e.z-r.z,g=i.x-r.x,y=i.y-r.y,v=i.z-r.z,w=Math.abs(n),M=Math.abs(a),T=Math.abs(h),k,S,b,z,F,C,I,A,_,q,R,V;if(w>=M&&w>=T?(b=n,C=f,_=m,V=g,n>=0?(k=a,S=h,z=d,F=p,I=u,A=x,q=y,R=v):(k=h,S=a,z=p,F=d,I=x,A=u,q=v,R=y)):M>=T?(b=a,C=d,_=u,V=y,a>=0?(k=h,S=n,z=p,F=f,I=x,A=m,q=v,R=g):(k=n,S=h,z=f,F=p,I=m,A=x,q=g,R=v)):(b=h,C=p,_=x,V=v,h>=0?(k=n,S=a,z=f,F=d,I=m,A=u,q=g,R=y):(k=a,S=n,z=d,F=f,I=u,A=m,q=y,R=g)),b===0)return null;let B=k/b,D=S/b,N=1/b,X=z-B*C,tt=F-D*C,$=I-B*_,H=A-D*_,Q=q-B*V,ot=R-D*V,E=Q*H-ot*$,L=X*ot-tt*Q,W=$*tt-H*X;if(s){if(E<0||L<0||W<0)return null}else if((E<0||L<0||W<0)&&(E>0||L>0||W>0))return null;let Z=E+L+W;if(Z===0)return null;let Y=N*(E*C+L*_+W*V);return(Z>0?Y<0:Y>0)?null:this.at(Y/Z,o)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}};var Ps=class extends Vi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ce,this.combine=An,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Yn=new Bt,di=new ei,Bs=new pe,Xn=new G,Is=new G,qs=new G,Ds=new G,Qo=new G,Rs=new G,Zn=new G,Es=new G,Me=class extends Zt{constructor(t=new qt,e=new Ps){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=s.length;o<r;o++){let c=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[c]=o}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,o=i.morphAttributes.position,r=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let c=this.morphTargetInfluences;if(o&&c){Rs.set(0,0,0);for(let n=0,a=o.length;n<a;n++){let h=c[n],f=o[n];h!==0&&(Qo.fromBufferAttribute(f,t),r?Rs.addScaledVector(Qo,h):Rs.addScaledVector(Qo.sub(e),h))}e.add(Rs)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Bs.copy(i.boundingSphere),Bs.applyMatrix4(o),di.copy(t.ray).recast(t.near),!(Bs.containsPoint(di.origin)===!1&&(di.intersectSphere(Bs,Xn)===null||di.origin.distanceToSquared(Xn)>(t.far-t.near)**2))&&(Yn.copy(o).invert(),di.copy(t.ray).applyMatrix4(Yn),!(i.boundingBox!==null&&di.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,di)))}_computeIntersections(t,e,i){let s,o=this.geometry,r=this.material,c=o.index,n=o.attributes.position,a=o.attributes.uv,h=o.attributes.uv1,f=o.attributes.normal,d=o.groups,p=o.drawRange;if(c!==null)if(Array.isArray(r))for(let m=0,u=d.length;m<u;m++){let x=d[m],g=r[x.materialIndex],y=Math.max(x.start,p.start),v=Math.min(c.count,Math.min(x.start+x.count,p.start+p.count));for(let w=y,M=v;w<M;w+=3){let T=c.getX(w),k=c.getX(w+1),S=c.getX(w+2);s=Ns(this,g,t,i,a,h,f,T,k,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=x.materialIndex,e.push(s))}}else{let m=Math.max(0,p.start),u=Math.min(c.count,p.start+p.count);for(let x=m,g=u;x<g;x+=3){let y=c.getX(x),v=c.getX(x+1),w=c.getX(x+2);s=Ns(this,r,t,i,a,h,f,y,v,w),s&&(s.faceIndex=Math.floor(x/3),e.push(s))}}else if(n!==void 0)if(Array.isArray(r))for(let m=0,u=d.length;m<u;m++){let x=d[m],g=r[x.materialIndex],y=Math.max(x.start,p.start),v=Math.min(n.count,Math.min(x.start+x.count,p.start+p.count));for(let w=y,M=v;w<M;w+=3){let T=w,k=w+1,S=w+2;s=Ns(this,g,t,i,a,h,f,T,k,S),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=x.materialIndex,e.push(s))}}else{let m=Math.max(0,p.start),u=Math.min(n.count,p.start+p.count);for(let x=m,g=u;x<g;x+=3){let y=x,v=x+1,w=x+2;s=Ns(this,r,t,i,a,h,f,y,v,w),s&&(s.faceIndex=Math.floor(x/3),e.push(s))}}}};function Na(l,t,e,i,s,o,r,c){let n;if(t.side===zn?n=i.intersectTriangle(r,o,s,!0,c):n=i.intersectTriangle(s,o,r,t.side===cs,c),n===null)return null;Es.copy(c),Es.applyMatrix4(l.matrixWorld);let a=e.ray.origin.distanceTo(Es);return a<e.near||a>e.far?null:{distance:a,point:Es.clone(),object:l}}function Ns(l,t,e,i,s,o,r,c,n,a){l.getVertexPosition(c,Is),l.getVertexPosition(n,qs),l.getVertexPosition(a,Ds);let h=Na(l,t,e,i,Is,qs,Ds,Zn);if(h){let f=new G;de.getBarycoord(Zn,Is,qs,Ds,f),s&&(h.uv=de.getInterpolatedAttribute(s,c,n,a,f,new Vt)),o&&(h.uv1=de.getInterpolatedAttribute(o,c,n,a,f,new Vt)),r&&(h.normal=de.getInterpolatedAttribute(r,c,n,a,f,new G),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:c,b:n,c:a,normal:new G,materialIndex:0};de.getNormal(Is,qs,Ds,d.normal),h.face=d,h.barycoord=f}return h}var Rt=class extends ci{constructor(t=null,e=1,i=1,s,o,r,c,n,a=Mo,h=Mo,f,d){super(null,r,c,n,a,h,s,o,f,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var He=class extends St{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var Pi=new Bt,Jn=new Bt,Ls=[],Qn=new oe,La=new Bt,Ki=new Me,ji=new pe,Bi=class extends Me{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new He(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,La)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new oe),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Pi),Qn.copy(t.boundingBox).applyMatrix4(Pi),this.boundingBox.union(Qn)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new pe),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Pi),ji.copy(t.boundingSphere).applyMatrix4(Pi),this.boundingSphere.union(ji)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,s=this.morphTexture.source.data.data,o=i.length+1,r=t*o+1;for(let c=0;c<i.length;c++)i[c]=s[r+c]}raycast(t,e){let i=this.matrixWorld,s=this.count;if(Ki.geometry=this.geometry,Ki.material=this.material,Ki.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ji.copy(this.boundingSphere),ji.applyMatrix4(i),t.ray.intersectsSphere(ji)!==!1))for(let o=0;o<s;o++){this.getMatrixAt(o,Pi),Jn.multiplyMatrices(i,Pi),Ki.matrixWorld=Jn,Ki.raycast(t,Ls);for(let r=0,c=Ls.length;r<c;r++){let n=Ls[r];n.instanceId=o,n.object=this,e.push(n)}Ls.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new He(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Rt(new Float32Array(s*this.count),s,this.count,ls,ri));let o=this.morphTexture.source.data.data,r=0;for(let a=0;a<i.length;a++)r+=i[a];let c=this.geometry.morphTargetsRelative?1:1-r,n=s*t;return o[n]=c,o.set(i,n+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}};function Kn(l){let t={};for(let e in l){t[e]={};for(let i in l[e]){let s=l[e][i];if($n(s))s.isRenderTargetTexture?(At("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone();else if(Array.isArray(s))if($n(s[0])){let o=[];for(let r=0,c=s.length;r<c;r++)o[r]=s[r].clone();t[e][i]=o}else t[e][i]=s.slice();else t[e][i]=s}}return t}function $n(l){return l&&(l.isColor||l.isMatrix3||l.isMatrix4||l.isVector2||l.isVector3||l.isVector4||l.isTexture||l.isQuaternion)}function jn(l){let t=[];for(let e=0;e<l.length;e++)t.push(l[e].clone());return t}var tr=`
void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}
`;var er=`
void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}
`;var We=class extends Vi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=tr,this.fragmentShader=er,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Kn(t.uniforms),this.uniformsGroups=jn(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let r=this.uniforms[s].value;r&&r.isTexture?e.uniforms[s]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[s]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[s]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[s]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[s]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[s]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[s]={type:"m4",value:r.toArray()}:e.uniforms[s]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let s=t.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=e[s.value]||null;break;case"c":this.uniforms[i].value=new Qt().setHex(s.value);break;case"v2":this.uniforms[i].value=new Vt().fromArray(s.value);break;case"v3":this.uniforms[i].value=new G().fromArray(s.value);break;case"v4":this.uniforms[i].value=new ge().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Xt().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Bt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}};var ts=class extends qt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?At("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");var ir=new URLSearchParams(globalThis.location?.search||"").get("cut"),$o=ir!=="short"&&ir!=="10",nr=$o?1800:600,sr=[[0,"The weight of water"],[70,"The other side"],[140,"The cleaning station"],[225,"A forest the size of a hand"],[300,"The turn"],[380,"The night shift"],[460,"The ocean remembers"],[540,"A second ocean"]],Ua=[[300,"The morning rounds"],[420,"The living wall"],[540,"A shared meal"],[630,"Between the bluebells"],[735,"Borrowed ground"],[845,"An eye in the rock"],[970,"A shadow overhead"]],Ga=[[1240,"Small lights"],[1360,"After closing"],[1480,"The release"]],Ha=l=>$o?l>=460?l+1200:l>=300?l+780:l:l;var P0=$o?[...sr.map(([l,t])=>[Ha(l),t]),...Ua,...Ga].sort((l,t)=>l[0]-t[0]):sr,or=[[300,"dayChannel"],[320,"rostrum"],[332,"yellow"],[345,"graze"],[362,"shoulder"],[377,"probe"],[396,"anthias"],[408,"wash"],[420,"wall"],[442,"torch"],[458,"shelves"],[475,"fan"],[490,"lace"],[510,"colours"],[524,"apron"],[540,"anemone"],[556.06,"offering"],[569,"pair"],[587,"bulbs"],[603,"clam"],[615,"siphon"],[630,"mantle"],[652,"rhinophores"],[669,"garden"],[684,"spirals"],[706,"tentacles"],[720,"terrace"],[735,"sand"],[751,"carrier"],[773,"goby"],[786,"sieve"],[801,"burrow"],[815,"crown"],[845,"cleft"],[862,"eye"],[882,"mantleChange"],[901,"suckers"],[917,"outside"],[940,"pupil"],[957,"vanish"],[970,"canopy"],[990,"silver"],[1007,"school"],[1022,"manta"],[1053,"rear"],[1068,"turnIn"],[1080,null],[1240,"lamps"],[1258,"lanterns"],[1277,"vault"],[1301,"urchin"],[1316,"spines"],[1338,"blackwater"],[1360,"moonRise"],[1385,"moonFloor"],[1405,"drop"],[1421,"steps"],[1438,"waterSky"],[1459,"cardinals"],[1480,"brood"],[1498,"spawn"],[1522,"stream"],[1547,"pink"],[1572,"lift"],[1593,"cloud"],[1619,"shoal"],[1642,"nightBack"],[1660,null]],B0=or.map(([l,t],e)=>({at:l,id:t,until:or[e+1]?.[0]??nr}));var O=Math.PI*2,pt=Math.PI,rr=6;var P=(l=0,t=0,e=0)=>new G(l,t,e),Mt=P(0,1,0),Za=P(1,0,0),jt=l=>Math.max(0,Math.min(1,l)),bt=(l,t,e)=>Math.max(t,Math.min(e,l));function U(l,t,e){return e=jt((e-l)/(t-l)),e*e*(3-2*e)}var K=(l,t,e)=>l+(t-l)*e;function yt(l=237,t=!1){let e=(i=0,s=1)=>{let o=l=l+1831565813|0;return o=Math.imul(o^o>>>15,o|1),o^=o+Math.imul(o^o>>>7,o|61),i+(s-i)*((o^o>>>14)>>>0)/4294967296};return t&&(e.state=()=>l),e}var te=l=>({value:l}),ht=l=>new Qt(l);function Ye(l,t,e,i=""){let s=new Me(t,e);return s.name=i,l.add(s),s}function Ii(l,t,e,i,s={}){let o=new qt;o.setAttribute("position",new ne(l,3)),t&&o.setIndex(t),e?o.setAttribute("normal",new ne(e,3)):o.computeVertexNormals(),i&&o.setAttribute("aCol",new ne(i,3));for(let[r,[c,n]]of Object.entries(s))o.setAttribute(r,new ne(c,n));return o}var q0=new URLSearchParams(location.search);function Ko(){let i=yt(6113),s=(u,x)=>(u&511)+512*(x&511),o=new Float32Array(262144).fill(1e6),r=o.slice(),c=new Uint16Array(262144),n=[],a=14,h=16;for(let u=0;u<h;u++)for(let x=0;x<a;x++){let g=512*(x+u%2*.5+i(-.227,.227))/a,y=512*(u+i(-.22,.22))/h,v=i(.8,1.19),w=i(-.28,.28),M=n.length;n.push({x:g,y,phase:i(0,O),teeth:Math.floor(i(7,12)),worn:i(.431,1),twist:i(-.23,.23)});for(let T=Math.floor(y)-57;T<=y+57;T++)for(let k=Math.floor(g)-61;k<=g+61;k++){let S=s(k,T),b=k-g,z=T-y,F=b*b*v+z*z/v+w*b*z;F<o[S]?(r[S]=o[S],o[S]=F,c[S]=M):F<r[S]&&(r[S]=F)}}let f=new Float32Array(262144),d=new Float32Array(262144);for(let u=0;u<512;u++)for(let x=0;x<512;x++){let g=s(x,u),{x:y,y:v,phase:w,teeth:M,worn:T,twist:k}=n[c[g]],S=x-y-512*Math.round((x-y)/512),b=u-v-512*Math.round((u-v)/512),z=Math.sqrt(o[g]),F=(Math.sqrt(r[g])-z)*.5,C=(Math.atan2(b,S)+k*z*.058)*M+w,I=z/(z+F+1e-4),A=U(3.38,.76,F+i(-.52,.52)),_=U(.23,.91,I),q=Math.sin(C+Math.sin(.49*z+w)*.16),R=U(.16,.92,Math.abs(q))*U(q>0?.16:.41,q>0?.34:.69,I),V=Math.sin(2.34*z+Math.sin(C)*1.35+w),B=U(4.63,1.21,z)*(.34+.19*Math.cos(2*z+C*.13)+.124*Math.sin(C)),D=A*(.411+.23*q)+R*(.63+.26*V)+B,N=i(-1,1)+i(-.56,.56),X=Math.max(0,Math.sin(.11*x+.27*u)+.72*Math.cos(.37*x-.056*u)-.25),tt=T*(1-.39*X);f[g]=jt(.432+.183*(_-.5)+tt*(.39*D+.132*A-.115+.031*V)+N*.046),d[g]=N*.086+.206*tt*D+.131*tt*_}for(let u=0;u<4096;u++){let x=i(0,512),g=i(0,512),y=i(.83,3.29),v=i(.47,1.79),w=i(0,O),M=Math.sin(w),T=Math.cos(w),k=i()<.624;for(let S=(g|0)-4;S<=g+4;S++)for(let b=(x|0)-4;b<=x+4;b++){let z=s(b,S),F=((b-x)*T+(S-g)*M)/y,C=((S-g)*T-(b-x)*M)/v,I=Math.sqrt(F*F+C*C);if(I>1.23)continue;let A=U(1.06,.45,I),_=U(.29,0,Math.abs(I-.89));f[z]=jt(f[z]+(k?-.333:.217)*A+.108*_),d[z]+=A*(k?-.185:.236)+.074*_}}let p=new Uint8Array(4*262144);for(let u=0;u<512;u++)for(let x=0;x<512;x++){let g=s(x,u),y=4*g,v=f[s(x-1,u)]-f[s(x+1,u)],w=f[s(x,u-1)]-f[s(x,u+1)],M=.25*(f[s(x+3,u)]+f[s(x-3,u)]+f[s(x,u+3)]+f[s(x,u-3)]);p[y]=255*f[g],p[y+1]=255*jt(.5+1.28*v),p[y+2]=255*jt(.5+1.28*w),p[y+3]=255*jt(.424+d[g]+.683*(f[g]-M))}let m=new Rt(p,512,512,Fe);return m.wrapS=m.wrapT=Te,m.generateMipmaps=!0,m.minFilter=ni,m.magFilter=ee,m.anisotropy=2,m.needsUpdate=!0,m}function Os(l=!1){let i=yt(l?127:731),s=512*512,o=new Float32Array(s),r=new Float32Array(s),c=(f,d)=>(f&511)+512*(d&511),n=new Uint8Array(s*4);for(let f=0;f<s;f++)o[f]=i(-.069,.069)+i(-.069,.069);function a(f,d,p,m,u,x,g,y,v=.17){let w=Math.sin(u),M=Math.cos(u),T=Math.ceil(1.38*Math.max(p,m)),k=Math.floor(f),S=Math.floor(d),b=i(0,O);for(let z=S-T;z<=S+T;z++)for(let F=k-T;F<=k+T;F++){let C=F-f,I=z-d,A=(C*M+I*w)/p,_=(I*M-C*w)/m,q=A*A+_*_;if(q>1.88)continue;let R=Math.sqrt(q)+v*(.74*Math.sin(_*4+b)*Math.cos(A*5-b)+.31*Math.sin(A*6+7*_+b));if(R>=1.21)continue;let V=jt((1-R*R)*1.67),B=jt(1-4.78*Math.abs(R-.9)),D=V*V*(3-2*V),N=c(F,z);o[N]+=x*D+g*B*B,r[N]+=y*D-.15*g*B}}if(l){for(let f=0;f<26700;f++){let d=i(.41,1.87);a(i(0,512),i(0,512),d,d*i(.51,.98),i(0,O),i(.12,.38),0,i(-.36,.38),.09)}for(let f=0;f<260;f++){let d=i(1.56,4.81);a(i(0,512),i(0,512),d,d*i(.23,.66),i(0,O),i(.13,.27),-.13,i(-.47,.43),.069)}}else{for(let f=0;f<2960;f++){let d=i(1,6.97);a(i(0,512),i(0,512),d,d*i(.41,1),i(0,O),i(-.25,.26),.03,i(-.079,.087))}for(let f=0;f<48;f++){let d=i(0,512),p=i(0,512),m=i(5.3,15.8),u=i(0,O);a(d,p,m,m*i(.43,.96),u,i(-.43,-.24),.108,-.118,.21);for(let x=0;x<6;x++){let g=u+i(-1.19,1.19)+Math.PI*(x%2),y=m*i(.5,1.47);a(d+Math.cos(g)*y,p+Math.sin(g)*y,m*i(.19,.57),m*i(.18,.51),g,i(-.32,-.132),.099,-.074)}}for(let f=0;f<18;f++){let d=i(0,O),p=i(0,512),m=i(0,512),u=i(3,9),x=i(2.6,4.2);for(let g=0;g<u;g++){let y=d+.051*g;a(p+Math.cos(y)*g*x,m+Math.sin(y)*g*x,i(3.6,7.2),i(.61,1.98),y+1.57,-.117,.067,i(.23,.46),.09)}}for(let f=0;f<377;f++){let d=i(0,512),p=i(0,512),m=i(1.13,5.38),u=i(0,O),x=i(5,18);for(let g=0;g<x;g++){let y=2.4*g+u,v=Math.sqrt(g)*m*2.36,w=m*i(.44,1.12);a(d+v*Math.sin(y),p+v*Math.cos(y),w,w*i(.59,1),i(0,O),i(-.56,-.216),i(.085,.224),i(-.223,-.1))}}for(let f=0;f<17;f++){let d=i(0,512),p=i(0,512),m=i(0,O),u=Math.sin(m),x=Math.cos(m),g=i(.51,1.32);for(let y=0;y<2;y++)for(let v=0;v<12;v++){let w=v/11-.5,M=(y-.5)*7.3-5.6*w*w,T=w*13;a(d+g*(M*x-T*u),p+g*(M*u+T*x),g*i(2.71,3.93),g*i(.51,.92),m-.18*w,-.032,.014,i(.133,.239),.037)}}for(let f=0;f<11200;f++){let d=i(.42,1.46);a(i(0,512),i(0,512),d,d*i(.68,1),i(0,O),i(-.31,.106),.05,i(-.154,.14),.07)}}for(let f=0;f<512;f++)for(let d=0;d<512;d++){let p=c(d,f),m=4*p,u=l?.76:.92;n[m]=255*jt(o[p]+.5),n[m+1]=255*jt(.5+u*(o[c(d-1,f)]-o[c(d+1,f)])),n[m+2]=255*jt(.5+u*(o[c(d,f-1)]-o[c(d,f+1)])),n[m+3]=255*jt(r[p]+.5)}let h=new Rt(n,512,512,Fe);return h.wrapS=h.wrapT=Te,h.minFilter=ni,h.magFilter=ee,h.generateMipmaps=!0,h.anisotropy=2,h.needsUpdate=!0,h}var Ve=P(1.0733397,-.353374273,-.187011823),ar=.034,G0=P(),Us=`
uniform mat3 frill;
const vec3 leader=vec3(1.0733397,-.353374273,-.187011823);
float fringeHold(vec3 q){
  vec2 st=clamp((q.xy-leader.xy)/.034,vec2(-1.),vec2(1.));
  vec3 x=max(vec3(.0),1.-abs(st.x-vec3(-1.,.0,1.)));
  vec3 y=max(vec3(.0),1.-abs(st.y-vec3(-1.,.0,1.)));
  return dot(y,frill*x);
}
float softened(vec3 q){
  vec3 r=q-leader;
  return 1.-smoothstep(.0049,.0196,dot(r,r));
}
vec3 bendFan(vec3 q,float flex,float phase){
  vec3 stream=current(q,time*.71,surge);
  vec3 edge=vec3(sin(time*1.81+q.x*7.3+phase),sin(time+q.z*6.),cos(q.y*8.1-time*1.31));
  vec3 diff=q-activeTouch.xyz;
  vec3 tap=activeTouch.w*diff/(.19+dot(diff,diff));
  float n=softened(q);
  if(n>.0)tap=mix(tap,vec3(-.194,.112,-.437)*fringeHold(q),n);
  return flex*(stream+.2*edge+tap+vec3(0.,(1.-day)*.39+fract(phase)*.11,0.));
}
`;function Gs(l,t,e,i,s,o,r){let c=r.time.value,n=c*.71,a=r.surge.value,h=i*1.63+e*.73+n*.64,f=t*1.77-i*1.19+n*.91,d=t+2,p=i-.4,m=t-2.1,u=i+.9,x=.7*Math.sin(n*.45+.6)/(.75+d*d+p*p),g=.57*Math.cos(n*.37)/(.42+m*m+u*u),y=r.activeTouch.value,v=t-y.x,w=e-y.y,M=i-y.z,T=(t-Ve.x)**2+(e-Ve.y)**2+(i-Ve.z)**2,k=1-U(.0049,.0196,T),S=y.w*(1-k)/(.19+v*v+w*w+M*M),b=k?Ja(t,e,r)*k:0;return l.set(t+s*(.52-.96*a+.16*Math.sin(h)-p*x+u*g+.2*Math.sin(c*1.81+t*7.3+o)+S*v-.194*b),e+s*(.095*Math.cos(h+f*.26)+.2*Math.sin(c+i*6)+S*w+.112*b+(1-r.day.value)*.39+o%1*.11),i+s*(.16*Math.sin(f)+.14*Math.cos(h*.72)+d*x-m*g+.2*Math.cos(e*8.1-c*1.31)+S*M-.437*b))}function Ja(l,t,e){let i=Math.max(-1,Math.min(1,(l-Ve.x)/ar)),s=Math.max(-1,Math.min(1,(t-Ve.y)/ar)),o=i<0?0:1,r=s<0?0:1,c=1+i-o,n=1+s-r,a=3*o+r,h=e.frill.value.elements;return(1-c)*((1-n)*h[a]+n*h[a+1])+c*((1-n)*h[a+3]+n*h[a+4])}var jo=P(),Qa=P(),$a=P();function cr(l,t){let e=Qa.subVectors(Ve,l).dot(jo.subVectors(t,l))/Math.max(1e-14,jo.lengthSq());return $a.copy(l).addScaledVector(jo,Math.min(1,Math.max(0,e))).distanceToSquared(Ve)}var hr=(l,t,e)=>Math.min(cr(l,t),cr(t,e))<.099**2,Pe=8,Hs=36,fr=l=>Hs*((l+3)*Pe+1);function lr(l,t,e,i){let s=l[t].p,o=l[t-1]?.p,r=l[t+1]?.p;if(!o)return i.subVectors(r,s);if(!r)return i.subVectors(s,o);let c=s.distanceTo(e>0?r:o),n=s.distanceTo(e<0?r:o);return i.subVectors(r,o).multiplyScalar(Math.min(c,n)*.94/(c+n+1e-12))}function dr(l,t,e,i,s){let o=l.count,r=P(),c=P(),n=P(),a=P(),h=P(),f=P(),d=P(),p=ht(0),m=(t.length-1)*Pe,u=0;for(let y=0;y<=m;y++){let v=Math.min(t.length-2,Math.floor(y/Pe)),w=y/Pe-v,M=w*w*(3-2*w),T=t[v],k=t[v+1];lr(t,v,1,h),lr(t,v+1,-1,f),r.copy(T.p).lerp(k.p,M).addScaledVector(h,w*(1-w)**2).addScaledVector(f,-w*w*(1-w)),c.copy(T.u).lerp(k.u,w).normalize(),n.copy(T.z).lerp(k.z,w),n.addScaledVector(c,-c.dot(n)).normalize();let S=K(T.h,k.h,w),b=K(T.s,k.s,w),z=K(T.r,k.r,.69*w+.31*M),F=Math.min(1,y/(2*Pe),(m-y)/(2*Pe));y&&(u+=r.distanceTo(d)),d.copy(r);let C=u*1286+i;for(let I=0;I<Hs;I++){let A=O*I/Hs,_=.097*Math.sin(3*A+4*b+i)+.049*Math.cos(5*A-4*b),q=Math.sin(11*A-.847*Math.cos(1.824*C)+.34*C),R=Math.max(0,Math.cos(6*A+3.741*C))*Math.max(0,Math.sin(9*A-1.852*C)),V=.033*q+.083*R+.013*Math.sin(14*A-4.707*C),B=z*(1+_+F*V);a.copy(r).addScaledVector(c,Math.cos(A)*B*1.08).addScaledVector(n,.813*Math.sin(A)*B),p.copy(T.dye).lerp(k.dye,w).multiplyScalar(.91+.081*q+.42*R),l.sample(a,p,2,S,s*S*S,e)}}let x=Array.from({length:t.length},(y,v)=>v*Pe),g=Array.from({length:t.length*2-1},(y,v)=>v*Pe/2);l.close(o,Hs,[11,g],[6,x])}function Ws(){let e=yt(84312),i=new Float32Array(512*512),s=new Float32Array(512*512);for(let c=0;c<8251;c++){let n=e(0,512),a=e(0,512),h=c>1327,f=e(),p=.441+.397*Math.sin(n*O*3/512)+.294*Math.cos(a*O*4/512)+(h?e(-2.7,2.7):e(-.49,.49)),m=Math.cos(p),u=Math.sin(p),x=h?e(.996,2.72):e(2.143,5.331),g=x*(h?e(1.08,2.77):e(1.97,4.638)),y=(h?.272:.68)*e(.35,1.19),v=(h?.921:.631)*f*f,w=e(-.413,.491),M=e(-.361,.367),T=Math.ceil(Math.abs(g*m)+x*1.53*Math.abs(u)),k=Math.ceil(Math.abs(g*u)+x*1.53*Math.abs(m));for(let S=-k;S<=k;S++)for(let b=-T;b<=T;b++){let z=(b*m+S*u)/g;if(Math.abs(z)>1)continue;let F=(S*m-b*u)/x+w*z*z+M*z,C=1-z*z-F*F;if(C<=0)continue;let I=Math.sqrt(C)*(.884+.153*Math.cos(13.414*z+2.17*F)),A=(Math.floor(a)+S&511)*512+(Math.floor(n)+b&511),_=I*y;i[A]=Math.max(i[A],_)+Math.min(i[A],_)*.216,s[A]=Math.max(s[A],I*v)}}let o=new Uint8Array(4*512*512);for(let c=0;c<512;c++)for(let n=0;n<512;n++){let a=c*512+n,h=i[c*512+(n+1&511)]-i[c*512+(n-1&511)],f=i[(c+1&511)*512+n]-i[(c-1&511)*512+n];o[4*a]=Math.round(127.5+127*Math.tanh(h*2.98)),o[4*a+1]=Math.round(127.5+127*Math.tanh(f*2.98)),o[4*a+2]=Math.round(255*Math.min(1,i[a]*1.173)),o[4*a+3]=Math.round(255*Math.min(1,s[a]*1.116))}let r=new Rt(o,512,512);return r.wrapS=r.wrapT=Te,r.magFilter=ee,r.minFilter=yi,r.generateMipmaps=!0,r.needsUpdate=!0,r}var pr=[];function Ka(){let l=yt(671289);for(let t=0;t<168;t++){let e=l(0,O),i=l(-.19,.19),s=l(.892,.957),o=t%2?l(.482,.636):t%4?l(.245,.374):l(.06,.159),r=l(-.241,.492);for(let c=o;c<s;c+=l(.0212,.0337)){r=.63*r+l(-.167,.142);let n=(t+.422+i+r)*O/168+.093*c+.024*Math.sin(c*6+t*O/12)+.006*Math.sin(17*c+e);if(l()<.147)continue;let a=l(.0041,.0076)*(1-.213*U(.763,.963,c));pr.push({x:c*Math.cos(n),y:c*Math.sin(n),size:a,t:n,r:c,value:l()})}}}Ka();function Ys(){let e=new Uint8Array(4194304);for(let{x:s,y:o,size:r,value:c}of pr){let n=s*512+512-.5,a=o*512+512-.5,h=r*512,f=h*1.827;for(let d=Math.ceil(a-f);d<=a+f;d++){let p=(d-a)/h;for(let m=Math.ceil(n-f);m<=n+f;m++){let u=(m-n)/h,x=Math.sqrt(u*u+p*p),g=4*(d*1024+m);if(x>1.823)continue;let y=(x-.941)*2.976,v=Math.exp(-y*y)*(.743+.254*c),w=1-U(.339,.947,x),M=1-U(.676,1.822,x);e[g]=Math.max(e[g],w*255),e[g+1]=Math.max(e[g+1],v*255),e[g+2]=Math.max(e[g+2],c*M*255),e[g+3]=Math.max(e[g+3],M*255)}}}let i=new Rt(e,1024,1024);return i.magFilter=ee,i.minFilter=yi,i.generateMipmaps=!0,i.needsUpdate=!0,i}var ur=`
uniform sampler2DShadow skyOcclusion;
uniform mat4 skyView[4];
uniform vec3 skyDir[4];
float openWater(vec4 projected,vec2 tile,float stepSize){
   vec3 q=projected.xyz*.5+.5;
   float edge=max(abs(q.x-.5),abs(q.y-.5));
   if(edge>.493)return 1.;
   vec2 uv=.5*(q.xy+tile);
   float d=q.z-.81*stepSize;
   vec2 e=vec2(.79,.394)*stepSize;
   float access=.5*(texture(skyOcclusion,vec3(uv-e,d))+texture(skyOcclusion,vec3(uv+e,d)));
   return mix(access,1.,smoothstep(.452,.493,edge));
}
vec3 siftedLight(vec3 p,vec3 n,float softness,vec3 sky){
   if(shOn<.5)return sky;
   float width=1./float(textureSize(skyOcclusion,0).x);
   vec4 at=vec4(p+n*19.*width,1.);
   vec4 openSea=vec4(openWater(skyView[0]*at,vec2(0.,0.),width),
                     openWater(skyView[1]*at,vec2(1.,0.),width),
                     openWater(skyView[2]*at,vec2(0.,1.),width),
                     openWater(skyView[3]*at,vec2(1.,1.),width));
   vec4 face=vec4(dot(n,skyDir[0]),dot(n,skyDir[1]),dot(n,skyDir[2]),dot(n,skyDir[3]));
   vec4 through=max(face,.0)+softness*(.102+.491*max(-face,.0));
   vec4 gather=vec4(.217)+through;
   float access=dot(gather,openSea)/dot(gather,vec4(1.));
   vec3 ambient=sky*(.481+.624*access);
   // Project the changing caustic field onto the illuminated side
   // of the reef. Grazing daylight wraps around translucent tips.
   vec2 r=(p.xz-skyDir[0].xz*(p.y+3.8)/skyDir[0].y)/17.+.5;
   float pulse=min(3.,texture2D(pool,r).r);
   float dapple=dot(openSea*through,vec4(.534,.192,.063,.141));
   vec3 shimmer=vec3(1.051,.918,.743)*skylightTint()*dapple;
   shimmer*=(.294+.946*pulse)*(.739+.261*day);
   // Scales show a narrow sky reflection of their own. Only a little
   // of this broad diffuse fill makes it through to the pigment.
   #ifdef SWIMMER
     shimmer*=.467;
   #endif
   return ambient+shimmer;
}
`;var Nt=`
uniform float time,film,day,surge,flash,stars,event,glow,reveal,pearl,rippleClock,uMono,waterIndex,capture,accent,panic,immersed;
uniform vec3 sun;
uniform float amber,moon;
uniform vec4 diveLight;
float coneLight(vec3 p){
 if(diveLight.w<.001)return 0.;
 vec3 d=p-cameraPosition;
 float r=length(d);
 float c=dot(d,diveLight.xyz)/max(.0001,r);
 return diveLight.w*(smoothstep(.873,.985,c)*.7+.3*smoothstep(.96,.999,c))/(1.+.218*r*r);
}
vec3 skylightTint(){
 return mix(mix(vec3(1.),vec3(1.94,.757,.309),amber),vec3(.43,.74,1.65),moon);
}
uniform vec4 pulses[8],activeTouch;
uniform float impulses[8],pulseTime;
uniform int pulseCount;
uniform sampler2D stone,pool;
const float R=6., PI=3.14159265359;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float peak(float x){return exp(-x*x);}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 noise3(vec2 p){return texture2D(stone,p).rgb;}
vec2 ball(vec3 o,vec3 d){
 float b=dot(o,d),h=b*b+R*R-dot(o,o);return vec2(-b,sqrt(max(0.,h)));
}
vec2 sunPlane(vec3 p){return p.xz-sun.xz*(p.y+3.8)/sun.y;}
// Position on the roof for a coordinate in the caustic map. Refracted
// and diffuse light make the opening less sharply defined underwater.
float portLight(vec2 plane){
 vec2 roof=plane+sun.xz*(27.8/sun.y);
 vec2 span=abs(roof-vec2(-12.05,-6.35));
 float gate=1.-smoothstep(3.89,6.41,max(span.x,.83*span.y));
 float brace=smoothstep(.013,.164,abs(fract((roof.y+.4)*.44)-.5));
 return (.124+.876*gate)*(.591+.409*brace);
}
float caustic(vec3 p){
 vec2 q=(sunPlane(p)+.065*p.y)/17.+.5;
 float g=texture2D(pool,q).r;
 return g*(1.-smoothstep(.40,.50,max(abs(q.x-.5),abs(q.y-.5))));
}
// Eddies advect particles and soft tissue with slightly different inertias.
vec3 current(vec3 p, float t, float turn){
 float a=p.z*1.63+p.y*.73+t*.64, b=p.x*1.77-p.z*1.19+t*.91;
 vec2 dl=p.xz-vec2(-2.,.4),dr=p.xz-vec2(2.1,-.9);
 vec2 c=vec2(.52-.96*turn+.16*sin(a),.16*sin(b)+.14*cos(a*.72));
 c+=vec2(-dl.y,dl.x)*(.7/(.75+dot(dl,dl)))*sin(t*.45+.6);
 c+=vec2(dr.y,-dr.x)*(.57/(.42+dot(dr,dr)))*cos(t*.37);
 return vec3(c.x,.095*cos(a+b*.26),c.y);
}
vec3 ripple(vec3 n){
 vec3 g=vec3(0.);
 for(int i=0;i<8;++i){
  if(i>=pulseCount)break;
  vec3 k=pulses[i].xyz;
  float t=pulseTime-pulses[i].w;
  float h=clamp(dot(k,n),-.999999,.999999);
  float a=acos(h)*R;
  float d=a-3.66*t;
  float e=2.*PI*R-a-3.66*t;
  float s=sin(11.*d)*peak(d*.98)-sin(11.*e)*peak(e*.98);
  s+=.32*sin(d*17.+.6)*peak((d-1.05)*.8);
  g+=(k-n*h)*(s*impulses[i]*exp(-t*.27)*inversesqrt(max(.009,1.-h*h)));
 }
 return g;
}
vec3 swell(vec3 p){
 float t=time*.23;
 vec2 x=texture2D(stone,(p.xz+.4*p.yy)*.153+vec2(.081*t,.033*t)).rg-.5;
 vec2 y=texture2D(stone,(p.zy-.51*p.xx)*.241+vec2(-.059*t,.04*t)).gr-.5;
 vec2 z=texture2D(stone,(p.xy-.27*p.zz)*.36+vec2(.01*t,-.104*t)).rg-.5;
 return vec3(x.x+y.y,y.x+z.y,z.x+x.y)*.027+vec3(sin(3.*p.y+t*4.+p.z),sin(p.x*2.+t*3.-p.y),sin(p.z*3.-t*2.))*.006;
}
`,Be=`
// Invert the paraxial solution for a sphere centred on the origin.
// A correction near the limb bounds the singular fold of the far surface.
// It is applied to vertices so the reef can project OUTSIDE its air image.
// Keep the branch independent of the continuously changing camera
// coordinates. The renderer makes this decision once per projection.
uniform float airLens;
vec3 apparent(vec3 p,vec3 eye){
 if(airLens<.5||capture>.5)return p;
 float dist=length(eye);
 vec3 axis=eye/dist;
 float z=dot(axis,p),x=length(p-z*axis);
 if(x<.00001)return p;
 float invN=1./mix(1.,waterIndex,smoothstep(0.,.64,dist-R));
 float k=R/dist;
 float h=x/max(.001,R*invN+z*(1.-invN-k));
 float sinA=x/length(p-eye)/k;
 float fade=smoothstep(0.,1.2,dist-R);
 float r=max(.0,h-.77);
 h=min(.999,h-r+(r/(1.+4.32*r)));
 h=mix(sinA,h,.94*fade*(1.-.88*smoothstep(5.06,5.87,length(p))));
 float s=h*k;
 return eye+length(p-eye)*((p-axis*z)*(s/x)-axis*sqrt(max(0.,1.-s*s)));
}
vec4 projectWet(vec3 p){return projectionMatrix*viewMatrix*vec4(apparent(p,cameraPosition),1.);}
`,ze=`
uniform sampler2DShadow shadow,swimmerShadow;
uniform sampler2D bounceMap;
uniform mat4 sunMat;
uniform float shOn;
${ur}
uniform vec4 visitor;
// Hardware depth comparison filters four occlusion decisions at a time.
// Match the kernel to the texels. Soft shadows are particularly important
// on translucent fins and anemone tips seen a few centimetres away.
float sunDisc(sampler2DShadow map,vec2 uv,float z,vec2 stepXY){
 vec2 other=vec2(-stepXY.y,stepXY.x);
 return .25*(texture(map,vec3(uv+stepXY,z))+texture(map,vec3(uv-stepXY,z))+
             texture(map,vec3(uv+other,z))+texture(map,vec3(uv-other,z)));
}
float shadeAt(vec3 pos,vec3 n){
 if(shOn<.5)return 1.;
 vec3 q=(sunMat*vec4(pos+.006*n+.003*sun,1.)).xyz*.5+.5;
 vec2 uv=q.xy;float d=q.z-.00058;
 float stepSize=1./float(textureSize(shadow,0).x);
 float a=sunDisc(shadow,uv,d,stepSize*vec2(.72,.427));
 #ifdef SWIMMER
   float f=texture(swimmerShadow,vec3(uv,d-.0071));
   a=mix(a,sunDisc(shadow,uv,d-.00171,vec2(.00103,.00178)),.56);
   return a*mix(.89,1.,f);
 #else
   vec2 footprint=vec2(.53248,.69632)/vec2(textureSize(swimmerShadow,0));
   float f=sunDisc(swimmerShadow,uv,d-.0017,footprint);
   float factor=mix(.35,1.,f);
   // Keep a single lighting path when the ray enters the channel.
   // Gate on local shadow coverage instead of a scene-wide branch.
   {
     vec3 r=visitor.xyz-pos;
     vec3 side=r-sun*dot(sun,r);
     float body=step(.00001,visitor.w)*(1.-smoothstep(1.57,2.1,dot(side,side)));
     if(body>.0&&dot(sun,r)>.17){
       vec2 h=vec2(.0012,.00063)*clamp(dot(r,sun)*.52,1.,3.);
       f=.5*(f+sunDisc(swimmerShadow,uv,d-.0017,h));
       factor=mix(factor,mix(1.,mix(.066,1.,f),visitor.w),body);
     }
   }
   return a*factor;
 #endif
}
// Look down the normal towards the patch of sand this point sees.
vec3 sandReturn(vec3 p,vec3 n,float ao){
 float facing=sat(.512-.61*n.y);
 float area=facing*(1.-smoothstep(-.11,1.961,p.y))*smoothstep(-4.51,-3.909,p.y);
 if(area<=.001)return vec3(.0);
 float up=max(.064,4.+p.y);
 float spread=float(textureSize(bounceMap,0).x)/12.;
 vec2 cell=(p.xz+n.xz*min(1.38,.617*up+.067))/12.+.5;
 float mip=log2(1.+.641*spread*up);
 vec4 radiance=.61*textureLod(bounceMap,cell,mip)+.39*textureLod(bounceMap,cell,mip+1.276);
 float range=max(.0,p.y+6.-radiance.w*4.);
 return radiance.rgb*area*(.21+.79*ao)*exp(-vec3(.298,.202,.164)*range);
}
vec3 illumination(vec3 p,vec3 n,float ao,float translucency,float visibility){
 float above=sat(.56+.095*p.y), direct=shadeAt(p,n)*visibility;
 float ndl=dot(n,sun);
 float ca=caustic(p);
 vec3 sky=vec3(.302,.47,.692)*(.622+.401*n.y)+vec3(.107,.181,.229)*(.5-.5*n.y);
 vec2 path=ball(p,sun);
 float depth=max(.0,path.x+path.y);
 float window=portLight(sunPlane(p));
 vec3 beam=vec3(1.383,1.219,1.162)*exp(-depth*vec3(.051,.019,.005));
 beam*=skylightTint()*(.273+.727*window);
 sky=siftedLight(p,n,translucency,sky);
 sky*=mix(vec3(1.),vec3(1.26,.86,.75),amber);
 float flick=.346+min(3.48,ca)*.784;
 float light=max(ndl,0.)+translucency*(.17+max(-ndl,0.)*.7);
 float h=light*flick*direct;
 float rush=film-324.619;
 // The sun hits the sand first through the leading, sparse edge of
 // the shoal. Darker groups cross together at the end of the cue.
 vec2 crossing=vec2(p.x-.39*p.z-.48+rush*2.109,p.z+2.918);
 float flock=sin(crossing.x*18.7+crossing.y*4.28)+.6*sin(crossing.x*8.72-crossing.y*18.17);
 float passer=peak(1.744*(crossing.x+.136*crossing.y*crossing.y+.076*flock))*peak(crossing.y*.646);
 passer*=1.-smoothstep(-3.4,-2.05,p.y);
 passer*=.942+.097*flock;
 h*=max(.016,1.-1.04*passer);
 vec3 energy=sky*ao*(.386+.254*above)+1.68*beam*h*mix(.55,1.,ao)+sandReturn(p,n,ao);
 energy*=1.-.68*passer;
 // A sweep of sun reflected from the school onto the arch and its floor.
 vec3 impact=vec3(-2.23,-2.33,.76)-p;
 float sweep=peak((p.x+2.26+.56*p.z-.84*(film-351.37))*2.24);
 float backscatter=.354+.18*min(2.74,ca)+sweep*1.71;
 float bounce=.31+.77*max(.0,dot(n,normalize(impact+.001)));
 energy+=vec3(.786,1.036,1.218)*flash*(.014+backscatter*bounce*1.74/(.91+.389*dot(impact,impact)));
 energy+=moon*vec3(.13,.169,.102)*ao*(.23+above+.37*h);
 energy*=mix(vec3(.018,.067,.16)+vec3(.02,.1,.19)*stars,vec3(1.),day);
 if(diveLight.w>.001){
   float beamGain=coneLight(p)*(.25+.94*abs(dot(n,normalize(cameraPosition-p))));
   energy+=vec3(.842,1.041,1.153)*beamGain*ao;
 }
 return energy;
}
vec3 illumination(vec3 p,vec3 n,float ao,float translucency){
 return illumination(p,n,ao,translucency,1.);
}
vec3 wet(vec3 color,vec3 p){
 vec3 eye=cameraPosition;float d=length(p-eye);
 vec3 dir=(p-eye)/max(.0001,d);
 vec2 sol=ball(eye,dir);
 float l=min(d,max(.0,d-sol.x+sol.y));
 float y=sat(.53+.087*p.y);
 vec3 ext=vec3(.146,.081,.055);
 // Keep the full path for the film's opening reveal. Underwater, the
 // colour of distant tissue should read almost as clearly as a close-up.
 float optical=l*mix(1.,.115,immersed);
 vec3 absorb=exp(-optical*ext);
 vec3 water=mix(vec3(.001,.0079,.0271),vec3(.01,.166,.291),y*y);
 water+=vec3(.018,.062,.078)*sq(max(.0,dot(dir,sun)));
 water*=mix(vec3(1.),vec3(2.73,.89,.62),amber);
 water*=mix(vec3(.019,.033,.082)+stars*vec3(.06,.13,.18),vec3(1.),day);
 // The suspended shaft pass supplies the directional part of the
 // scattered light. Keep only a thin blue veil in the first metres.
 float scatter=mix(.054,.236,smoothstep(1.94,6.73,l));
 vec3 res=color*absorb+water*(1.-exp(-optical*scatter));
 res*=1.-reveal*.925*smoothstep(2.2,3.,l+.33);
 return mix(res,vec3(lum(color)),uMono);
}
vec4 oceanColor(vec3 c,vec3 p){return vec4(wet(c,p),distance(cameraPosition,p));}
`;function es(l,t){let e=new l.constructor(t);return e.set(l),e}var Xs=class{constructor(){this.data=new Uint32Array(1024),this.used=0}push(t,e,i,s,o,r){let c=this.used;c+6>this.data.length&&(this.data=es(this.data,2*this.data.length));let n=this.data;n[c++]=t,n[c++]=e,n[c++]=i,s!==void 0&&(n[c++]=s,n[c++]=o,n[c++]=r),this.used=c}finish(t){let e=this.data.subarray(0,this.used);return new St(t>65535?e.slice():new Uint16Array(e),1)}},qi=class{constructor(t=!1){this.capacity=256,this.count=0,this.p=new Float64Array(this.capacity*3),this.n=new Float32Array(this.capacity*3),this.paint=new Float32Array(this.capacity*3),this.form=new Float32Array(this.capacity*4),this.i=new Xs,t&&(this.lower=new Xs)}make(){let t=new qt,e=this.count;return t.setAttribute("position",new St(new Float32Array(this.p.subarray(0,3*e)),3)),t.setAttribute("normal",new St(this.n.slice(0,e*3),3)),t.setAttribute("aCol",new St(this.paint.slice(0,e*3),3)),t.setAttribute("life",new St(this.form.slice(0,e*4),4)),t.setIndex(this.i.finish(e)),this.lower&&(t.nearIndex=t.index,t.farIndex=this.lower.finish(e)),t.computeBoundingSphere(),t.boundingSphere.radius+=.2,t}vertex(t,e,i,s,o,r,c){if(this.count>=this.capacity){let f=this.capacity*=2;this.p=es(this.p,3*f),this.n=es(this.n,3*f),this.paint=es(this.paint,3*f),this.form=es(this.form,4*f)}let n=this.count++,a=3*n,h=4*n;this.p[a]=t.x,this.p[a+1]=t.y,this.p[a+2]=t.z,this.n[a]=e.x,this.n[a+1]=e.y,this.n[a+2]=e.z,this.paint[a]=i.r,this.paint[a+1]=i.g,this.paint[a+2]=i.b,this.form[h]=s,this.form[h+1]=o,this.form[h+2]=r,this.form[h+3]=c}join(t,e,i=!1){for(let s=0;s<e-(i?1:0);s++){let o=t+s,r=t+(s+1)%e;this.i.push(o,r,r+e,o,r+e,o+e)}if(this.lower){let s=e-(i?1:0),o=Math.min(s,Math.max(3,Math.floor(s*.525)));for(let r=0;r<o;r++){let c=t+Math.round(r*s/o),n=t+Math.round((r+1)*s/o)%e;this.lower.push(c,n,n+e,c,n+e,c+e)}}}tube(t,e,i,s=i,o=0,r=0,c=6,n=.28,a=0,h=1){let f=t.length-1,d=P(),p=P(),m=P(),u=P(),x=P(),g=P(),y=new Qt;for(let w=0;w<=f;w++){let M=w/f,T=e[w],k=t[w];m.subVectors(t[Math.min(f,w+1)],t[Math.max(w-1,0)]).normalize(),w||g.copy(Math.abs(m.y)<.88?Mt:P(1,0,0)),d.crossVectors(m,g).normalize(),p.crossVectors(m,d).normalize(),g.copy(p).negate();let S=K(a,h,o===3?Math.min(1,w/(f-1)):M),b=w===f?.69:w?0:-.18;y.copy(i).lerp(s,o===3?Math.pow(M,2.43):M*(.29+.71*M));let z=this.count;for(let F=0;F<c;F++){let C=O*F/c;u.copy(d).multiplyScalar(Math.cos(C)).addScaledVector(p,Math.sin(C)),x.copy(k).addScaledVector(u,T),b&&u.addScaledVector(m,b).normalize(),this.vertex(x,u,y,o,S,r*S*S,n)}w&&this.join(z-c,c)}let v=this.count-c;for(let w=1;w<c-1;w++)this.i.push(v,v+w,v+w+1);if(this.lower){let w=Math.min(c,Math.max(3,Math.floor(c*.525)));for(let M=1;M<w-1;M++)this.lower.push(v,v+Math.round(M*c/w),v+Math.round((M+1)*c/w))}}oval(t,e,i,s=4,o=0,r=8,c=6,n=null,a=0){let h=P(),f=P(),d=P();for(let p=0;p<=c;p++){let m=p/c,u=m*Math.PI,x=this.count;for(let g=0;g<r;g++){let y=O*g/r;d.set(Math.sin(u)*Math.cos(y),-Math.cos(u),Math.sin(u)*Math.sin(y)),f.copy(d).divide(e).normalize(),h.copy(d).multiply(e),n&&(h.applyQuaternion(n),f.applyQuaternion(n)),h.add(t),this.vertex(h,f,i,s,m,a*m,o)}p&&this.join(x-r,r)}}},ja=Nt+Be+Us+`
attribute vec3 aCol;
attribute vec4 life;
attribute vec3 relief;
varying vec3 P,N,pigment,local;
varying vec4 meta;
void main(){
  pigment=aCol;meta=life;local=relief;
  vec3 q=position;
  if(life.x==2.){
    local=q;
    q+=bendFan(q,life.z,life.w);
  }else if(life.x==15.){
    #ifdef USE_INSTANCING_COLOR
      vec3 origin=instanceMatrix[3].xyz;
      float shift=sin(dot(origin,vec3(183.81,151.1,412.2)));
      float t=life.y;
      float extension=.803+.33*shift+.119*cos(time*1.173+5.91*shift+life.w)+.211*(1.-day);
      q.y=.863+(q.y-.863)*extension;
      q.xz*=.43+.586*extension;
      q.xz+=t*t*.071*vec2(sin(time*1.532+shift*6.+life.w),cos(time*.796+shift*11.));
    #endif
  }else if(life.x==12.){
    float tide=sin(.737*time+12.53*life.w)+.63*sin(.419*time+position.x*3.92-position.y);
    q+=normal*life.z*(.0161*tide+.079*(1.-day));
  }else if(life.x==3.){
    // A delayed bend runs up the tentacle. Nearby crowns share flow,
    // but the small surface flutter travels at each shaft's own frequency.
    float s=life.y,t=time-.54*s;
    vec3 flow=current(q,t,surge);
    float phase=life.w*2.12;
    float rate=1.441+.318*fract(life.w);
    vec3 flex=vec3(sin(t*rate+phase),.83*sin(t*.72+phase*2.31),cos(t*1.218+phase));
    vec3 dif=q-activeTouch.xyz;
    vec3 stirred=activeTouch.w*dif/(.093+dot(dif,dif));
    q+=life.z*(flow+.142*flex+.537*stirred+vec3(.0,.184*(1.-day),.0));
  }else if(life.z>.00001){
    vec3 stream=current(q,time,surge);
    vec3 s=vec3(sin(time*1.81+q.x*7.3+life.w),sin(time+q.z*6.),cos(q.y*8.1-time*1.31));
    float soft=step(2.5,life.x);
    q+=life.z*(stream+s*(.2+.17*soft));
    q.y+=life.z*((1.-day)*.39+fract(life.w)*.11);
    vec3 diff=q-activeTouch.xyz;
    q+=life.z*activeTouch.w*diff/(.19+dot(diff,diff));
  }
  #ifdef USE_INSTANCING
    #ifdef USE_INSTANCING_COLOR
      pigment*=instanceColor;
      vec3 scale=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
      N=normalize(mat3(modelMatrix*instanceMatrix)*(normal/scale));
    #else
      N=normalize(mat3(modelMatrix*instanceMatrix)*normal);
    #endif
    P=(modelMatrix*instanceMatrix*vec4(q,1.)).xyz;
  #else
    N=normalize(mat3(modelMatrix)*normal);
    P=(modelMatrix*vec4(q,1.)).xyz;
  #endif
  gl_Position=projectWet(P);
}`,tc=Nt+ze+`
uniform sampler2D calyx,discs,foliosa,relic,rows,rods;
varying vec3 P,N,pigment,local;
varying vec4 meta;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 // On the rounded sides of a tiny mineral fragment a grazing ray can
 // cross the smooth shading normal before it crosses the actual face.
 // At the silhouette pull that normal toward the visible face.
 if(meta.x==9.&&meta.z<-.01){
   vec3 face=cross(dFdx(P),dFdy(P));
   float slope=dot(n,v);
   vec3 micro=face*inversesqrt(max(1.e-26,dot(face,face)));
   if(dot(n,micro)<-.234)n=-n;
   n=normalize(mix(n,micro,.764*(1.-smoothstep(-.125,.296,slope))));
 }else if(dot(n,v)<0.)n=-n;
 float h=meta.y,kind=floor(meta.x+.5);
 float rim=sq(1.-sat(abs(dot(v,n))));
 vec2 plane=vec2(P.x+.742*P.y,P.z-.715*P.y);
 vec4 fine=texture2D(stone,plane*3.12);
 vec4 mid=texture2D(stone,plane*.614);
 float grains=fine.b-.5;
 vec3 c=pigment;
 float tissue=.25,ao=.68+.32*sat(h*1.34);
 vec3 emissive=vec3(0.);
 float blue=1.-day;
 if(kind<.5||kind==14.){
   bool side=kind==14.;
   vec3 weight=n*n;
   weight*=weight;
   weight/=max(.01,weight.x+weight.y+weight.z);
   vec3 place=P*vec3(9.61,10.32,8.93)+.017*mid.r;
   vec4 pore=texture2D(calyx,place.zy)*weight.x+texture2D(calyx,place.xz)*weight.y+texture2D(calyx,place.xy)*weight.z;
   float cup=side?smoothstep(.296,.713,h):smoothstep(.0,.531,local.z);
   float wall=peak((h-.478)*9.);
   float rimLight=side?wall:peak((local.z-.473)*7.);
   float radial=cos(11.*atan(local.x,local.y)+fine.g*2.72);
   float stipple=side?.328:.713;
   float ridge=radial*(side?.162:.069)*(.22+.781*cup);
   vec2 uv0=vec2(P.x+.147*P.z+.91*P.y,.993*P.z-.284*P.y);
   vec3 calc=texture2D(foliosa,uv0*8.08+vec2(fine.g,mid.r)*.129).rgb;
   float colony=calc.r*.46+calc.g*.78+calc.b*.32-.817;
   float colour=1.+(pore.a-.5)*stipple+(pore.r-.5)*.617+(.827-.29*cup)*colony;
   float age=side?1.:smoothstep(.042,.46,h);
   c*=colour*(.678+.48*mid.r+.27*fine.g+.45*grains+ridge)*(.461+.539*age);
   c+=rimLight*vec3(.103,.076,.052)+.086*rim*sqrt(pigment);
   vec3 grit=vec3(pore.g-.5,pore.b-.5,pore.r-.5);
   // Eroded corallite pits, down to a fraction of a millimetre.
   vec3 fleck=texture2D(stone,vec2(P.x+.69*P.y,P.z-.452*P.y)*27.41).rgb-.5;
   float micro=1.-smoothstep(.078,.29,length(P-cameraPosition));
   float filmGrowth=smoothstep(.566,.731,mid.g*.72+fine.r*.28)*smoothstep(.42,.67,pore.a);
   c*=mix(vec3(1.),vec3(.68,1.024,.76),filmGrowth*micro);
   c*=1.+micro*(.29*fleck.g+.19*fleck.r-.26*peak((pore.r-.171)*12.));
   n=normalize(n+grit*stipple+.15*vec3(fine.gr-.5,grains)+.22*micro*fleck);
   ao=side?.613+.366*smoothstep(.07,.41,h):.433+.53*age;
   tissue=.348+.189*cup;
   emissive=pigment*(.071+.22*h+.031*rimLight)*(.716+.426*meta.w);
 }else if(kind==15.){
   float cool=smoothstep(.04,.37,c.r-c.g)*.513;
   vec3 tissueTint=mix(vec3(1.,.827,.541),vec3(.489,.95,.677),cool);
   c=mix(c,tissueTint,.26*h)+.137*rim;
   c*=.919+.183*fine.g;
   ao=.571+.367*h;
   tissue=.627;
   emissive=(pigment+.113*tissueTint)*(.113+.271*h);
 }else if(kind==1.){
   // Each row on the living face grows out from the centre. Blend the
   // polar chart with a smaller one near the hub to avoid a pinched pole.
   float under=step(1.,h);
   float radius=1.-abs(1.-h);
   float angle=atan(local.y,local.x);
   float key=.281+meta.w*3.66;
   float scale=max(.061,local.z);
   float turn=2.*max(1.,floor(.5+14.61*scale));
   float u=angle/6.283185;
   float distanceOut=radius*scale;
   vec2 plate=vec2(u*turn+key,distanceOut*5.572+.67*key);
   plate+=vec2(.061*mid.g+.014*fine.g+.023*radius,.073*fine.r+.129*mid.r);
   vec3 skin=texture2D(foliosa,plate,-.27).rgb;
   vec3 hub=texture2D(foliosa,local.xy*scale*5.92+mid.rr*.07+key).rgb;
   skin=mix(hub,skin,smoothstep(.161,.472,radius));
   float bleached=smoothstep(.877,.997,radius+.018*(fine.r-.5));
   float grain=skin.r*.461+skin.g*.934+skin.b*.174-.846;
   float rib=sin(16.*plate.x+2.3*mid.r);
   float shelf=peak(62.*(radius-.897)+.51*fine.r+.62*sin(angle*27.));
   float pale=.47*smoothstep(.171,.614,skin.g-.53*skin.b);
   float dots=smoothstep(.025,.249,.57*skin.r-skin.g);
   float vein=(1.-under)*(1.-.823*bleached);
   vec4 side=texture2D(calyx,local.xy*scale*5.372);
   c*=.749+.37*mid.r+.214*fine.r+.317*grains+.076*bleached;
   c*=mix(.87+.079*rib+.53*(side.a-.45),max(.092,.861+1.729*grain),vein);
   c+=vec3(.237,.134,.073)*pale*vein+.093*pigment*shelf;
   c*=1.-.17*dots*vein;
   vec4 cup=texture2D(rows,.5+.5/.997*local.xy);
   float close=1.-smoothstep(.007,.028,length(fwidth(local.xy)));
   float grown=vein*close;
   // Between the mouths, small granules catch light on the crests
   // of the skeleton. Fade the finest tissue before it undersamples.
   vec2 poreST=local.xy*(scale*71.);
   vec4 crystal=texture2D(stone,poreST+mid.gr*.182);
   float beads=smoothstep(.432,.765,crystal.g+.276*(crystal.b-.5));
   float salt=smoothstep(.359,.854,crystal.b);
   c*=1.+(.532*cup.g-.736*cup.r-.237*cup.a)*grown;
   c+=vec3(.274,.128,.076)*cup.g*grown;
   c*=1.-.147*grown*cup.a;
   c*=1.+(.229*(beads-.52)+.278*(salt-.376))*grown;
   c+=vec3(.113,.056,.028)*beads*salt*grown;
   vec4 tissueGrain=texture2D(stone,poreST*2.98+crystal.rg*.033);
   float small=smoothstep(.34,.868,tissueGrain.r+.147*(tissueGrain.b-.477));
   c*=1.+.297*grown*(small-.48);
   c+=vec3(.083,.072,.046)*grown*pow(small,5.)*salt;
   n=normalize(n+grown*(tissueGrain.rgb-.5)*.58);
   c=mix(c,c*vec3(1.019,.921,.791)+vec3(.13,.108,.076),bleached*.457);
   c+=.077*rim*vec3(.92,.671,.456)*bleached;
   vec3 dx=dFdx(P),dy=dFdy(P),e1=cross(dy,n),e2=cross(n,dx);
   float det=dot(dx,e1);
   float relief=mix(side.r*.37+.079*rib,grain,vein);
   relief*=1.-.51*grown;
   relief+=(.246*cup.g-.326*cup.r+.071*beads+.019*salt)*grown;
   vec3 slope=.00149*sign(det)*(dFdx(relief)*e1+dFdy(relief)*e2)/max(.0000000001,abs(det));
   n=normalize(n-slope*inversesqrt(1.+2.741*dot(slope,slope)));
   ao=mix(.612+.34*radius,.391+.486*radius,under);
   tissue=.284+.312*bleached;
   emissive=c*(.067+.161*radius+.044*shelf)*(1.-.62*under);
 }else if(kind==2.){
   vec2 chart=vec2(local.x+.51*local.z+.19*local.y,local.y-.641*local.z);
   vec4 peel=texture2D(stone,chart*7.11);
   vec4 grain=texture2D(stone,chart*25.72);
   float spots=smoothstep(.564,.817,grain.g*.63+peel.r*.37);
   float veins=sin(247.*chart.y+57.*chart.x+6.*peel.r);
   float tips=smoothstep(.07,.57,h);
   float through=sat(dot(sun,-n));
   vec3 micro=texture2D(stone,vec2(local.y+.326*local.x,local.z+.487*local.x)*55.41).rgb;
   float pale=smoothstep(.573,.811,.626*peel.g+.541*micro.r-.106);
   c*=.397+.472*peel.g+.267*grain.r+.348*(peel.b-.5)+.073*veins+.241*(micro.g-.5);
   c*=.331+.543*tips;
   c*=vec3(1.,.739,.697);
   c+=vec3(.104,.047,.022)*spots+.051*pigment*rim;
   c+=vec3(.087,.051,.033)*pale+.043*pigment*through;
   n=normalize(n+.361*vec3(grain.gb-.5,peel.b-.5)+.411*(micro-.5));
   vec3 weight=n*n;
   weight=weight*weight;
   weight/=max(.001,weight.x+weight.y+weight.z);
   vec3 plane=local*46.27;
   vec4 yz=texture2D(rods,plane.yz);
   vec4 xz=texture2D(rods,plane.xz+.461);
   vec4 xy=texture2D(rods,plane.xy+.139);
   vec4 calcium=weight.x*yz+weight.y*xz+weight.z*xy;
   vec3 etched=vec3(.0,yz.rg-.5)*weight.x+
     vec3(xz.r-.5,.0,xz.g-.5)*weight.y+vec3(xy.rg-.5,.0)*weight.z;
   float near=1.-smoothstep(.0071,.061,length(fwidth(plane)));
   n=normalize(n-etched*(.491+.616*near));
   c*=.862+.472*calcium.b;
   c+=vec3(.214,.087,.051)*calcium.a*(.28+near);
   c+=vec3(.183,.137,.081)*near*smoothstep(.389,.838,calcium.a+.293*calcium.b);
   ao=.629+.162*peel.g+.091*grain.r+.123*calcium.b;
   tissue=.316+.23*tips;
   emissive=pigment*(.013+.086*spots+.02*tips);
 }else if(kind==3.){
   // Cylindrical coordinates keep pigment still on a bending shaft. A
   // broken white girdle lies across the widest part of the raised tip.
   vec3 st=vec3(local.xy,7.79*h)+vec3(meta.w,.0,local.z)*.946;
   vec2 uv=vec2(st.x+.383*st.z,st.y-.713*st.z);
   vec4 cells=texture2D(stone,uv*.412);
   vec4 grain=texture2D(stone,uv*2.81);
   float resolution=1.-smoothstep(.089,.54,length(fwidth(st)));
   float tip=smoothstep(.908,.967,h),bud=smoothstep(.673,.786,h)*(1.-tip);
   float white=peak((h-.833-.016*local.y-.021*(cells.g-.5))*117.);
   float traces=sin(23.*local.x+26.51*local.y+h*6.41+3.2*cells.r);
   float silk=pow(abs(traces),7.);
   vec2 spot=fract(uv*vec2(5.19,5.61))-.5;
   vec2 pin=floor(uv*vec2(5.19,5.61));
   vec3 speckle=texture2D(stone,(pin+.5)/512.,-8.).arg;
   float radius=.046+.177*fract(speckle.x*17.);
   float seed=length(spot+.518*(fract(speckle.zy*91.)-.5))/radius;
   float freckle=(1.-smoothstep(.42,1.39,seed))*smoothstep(.649,.946,speckle.x)*resolution;
   freckle+=.189*smoothstep(.59,.76,grain.g*.85+cells.b*.55-.212);
   float sheen=peak((dot(local.xy,vec2(.917,.396))-.84+.038*cells.r)*17.);
   float stripe=.436*white*(.136+.874*local.z)*(.43+cells.r)+.081*silk*(1.-tip)+.163*sheen;
   float frost=freckle*(.76+.124*h)+stripe*resolution;
   c*=.763+.29*cells.r+.182*grain.g+.341*(grain.b-.5)+.071*traces*resolution;
   c=mix(c,vec3(.964,.826,.644),frost*(.35+.59*h));
   float through=sat(dot(sun,-n));
   c+=pigment*(.49*rim+.27*through*through)+vec3(.038,.054,.031)*rim;
   c+=vec3(.061,.073,.037)*through*bud;
   c+=pow(sat(dot(n,normalize(v+vec3(-.29,.98,.37)))),23.)*vec3(.116,.131,.146)*(.31+.49*h);
   c+=rim*vec3(.071,.059,.037)*(.27+bud);
   ao=.44+.521*smoothstep(.18,.86,h);
   n=normalize(n+.126*vec3(grain.gb-.5,cells.b-.5));
   emissive=pigment*(.031+.114*h+.193*bud+.176*tip);
   emissive+=vec3(.022,.056,.046)*white*local.z;
   tissue=.543+.241*bud;
 }else if(kind==13.){
   float whorl=atan(local.x,local.y);
   vec3 fleck=texture2D(stone,local.xy*4.21).rgb;
   float line=sin(38.*whorl+18.*h+7.42*fleck.g);
   float splinter=smoothstep(.569,.893,fleck.g+.182*line);
   c*=.62+fleck.g*.417+.327*grains+.162*line;
   c+=vec3(.27,.164,.104)*splinter*peak((h-.612)*6.61);
   tissue=.491;
   emissive=pigment*(.33*smoothstep(.481,.664,h));
 }else if(kind<5.5){
   c*=.7+mid.g*.44+.33*grains;
   // Fleshy lobes, bright valleys in the meandering septa.
   float t=sin(plane.x*96.+sin(plane.y*57.+mid.r*7.)*2.1+mid.g*15.+meta.w*3.71);
   float striae=pow(abs(t),4.);
   c*=.72+.43*striae;
   c+=pigment*rim*.31;
   emissive=c*(.2+.45*striae);
   tissue=.47;
 }else if(kind==6.){
   c*=.61+.54*fine.g+.29*mid.r;
   c*=.71+.32*smoothstep(.24,.38,fine.a*.41+fine.g*.59);
   tissue=.44;
   emissive=.14*pigment;
 }else if(kind==12.){
   vec3 dye=texture2D(discs,pigment.xy,-.36).rgb;
   float centre=smoothstep(.53,.833,h)*(1.-smoothstep(.84,.968,h));
   float bone=1.-smoothstep(.041,.253,h);
   float gleam=smoothstep(.27,.72,dye.g);
   float lee=peak((h-.372)*6.);
   vec3 body=dye*dye*vec3(.947,.974,1.01);
   float family=floor(meta.w);
   float variant=fract(meta.w);
   vec3 vivo=family==1.?vec3(1.081,1.273,.994):family==3.?vec3(1.683,.886,1.27):
          family==2.?vec3(1.297,1.083,.91):vec3(1.423,1.049,1.128);
   vec3 fleck=texture2D(stone,pigment.xy*13.21).rgb;
   body*=vivo*vec3(.866+.324*variant,1.24-.429*variant,.822+.318*variant);
   body=mix(body,vec3(.91,.791,.613)*lum(body),.191);
   body=mix(body,vec3(.221,.119,.065)*(.37+.54*fine.g),bone);
   ao=clamp(pigment.b,.05,1.);
   c=body*(.371+.59*ao)*(.761+.327*mid.r+.283*fine.r+.287*(fleck.g-.5));
   c+=body*.277*rim+.026*dye*lee+.037*gleam*vec3(.97,.85,.612);
   float alpha=.72*dye.g+.33*dye.r+.147*dye.b;
   vec3 dx=dFdx(P),dy=dFdy(P),e1=cross(dy,n),e2=cross(n,dx);
   float det=dot(dx,e1);
   vec3 d=sign(det)*(dFdx(alpha)*e1+dFdy(alpha)*e2)/max(1.e-10,abs(det));
   d*=.021*meta.z;
   n=normalize(n-d*inversesqrt(1.+4.3*dot(d,d)));
   tissue=.371+.27*lee;
   emissive=body*(.097+.286*centre+.129*gleam);
   emissive+=vec3(.052,.376,.119)*smoothstep(.21,.63,dye.g+.51*dye.b-.41*dye.r)*centre;
 }else if(kind==11.){
   vec4 fibres=texture2D(stone,vec2(dot(P,vec3(6.286,4.31,2.18)),h*2.271+.03*fine.g));
   vec4 fleck=texture2D(stone,vec2(P.x-.64*P.z,P.y+.19*P.z)*16.86);
   float stria=sin(h*343.73+3.6*fibres.r+2.31*fine.r);
   float grit=smoothstep(.486,.834,fleck.r+.31*fibres.g-.17);
   c*=.669+.43*fibres.r+.36*fleck.g+.149*stria+.461*(fleck.b-.5);
   c*=.72+.42*grit;
   n=normalize(n+vec3(fleck.gb-.5,fibres.b-.5)*.58);
   tissue=.281;
 }else if(kind==10.){
   // Filter-feeding colonies have a fibrous wall, small inhalant pores
   // and a rolled rim that catches the light from behind.
   vec3 axis=n*n;axis*=axis;
   axis/=max(.00001,dot(axis,vec3(1.)));
   vec3 st=P*vec3(13.7,17.1,15.28)+meta.w*.198;
   vec4 pore=texture2D(calyx,st.xy)*axis.z+texture2D(calyx,st.zy)*axis.x+texture2D(calyx,st.xz)*axis.y;
   float fold=sin((.127*mid.r+.38*fine.g+13.*h)*6.283);
   float opening=smoothstep(.86,.992,h);
   float eye=1.-smoothstep(.13,.342,pore.r);
   c*=.823+.311*fine.r+.172*grains+.053*fold;
   c*=max(.264,1.+.817*(pore.a-.5)-.483*eye);
   c+=vec3(.084,.073,.046)*rim*opening;
   c*=.48+.52*smoothstep(-.027,.38,h);
   n=normalize(n+vec3(pore.g-.5,pore.b-.5,pore.r-.5)*.43);
   ao=.55+.4*sat(h);
   tissue=.441+.226*opening;
   emissive=pigment*(.065+.169*opening);
 }else if(kind==9.){
   vec4 grit=texture2D(stone,plane*16.31);
   float scour=smoothstep(.62,.791,grit.g*.76+fine.b*.24);
   float dots=peak((grit.a-.078)*12.)*(1.-smoothstep(.011,.048,length(fwidth(P))));
   float bleach=smoothstep(.633,.92,fine.r*.63+grit.b*.37);
   c*=.427+.22*mid.r+.35*fine.g+.43*grit.b;
   c*=1.-.43*dots-.31*scour;
   c=mix(c,vec3(.901,.756,.541),bleach*.47);
   c*=.57+.43*smoothstep(.017,.49,h);
   if(meta.z<-.01){
     vec3 u=n*n;
     u=u*u*u;u/=max(1.e-7,u.x+u.y+u.z);
     float shape=-meta.z;
     float span=max(length(dFdx(P)),length(dFdy(P)));
     vec3 q=P*19.723+meta.w*6.12;
     float lod=clamp(log2(max(span,.000009)*19863.),.0,10.);
     vec3 speck=textureLod(relic,q.zy,lod).rgb*u.x+
                textureLod(relic,q.xz,lod).rgb*u.y+
                textureLod(relic,q.xy,lod).rgb*u.z;
     bool nacre=shape<1.5||shape>3.;
     float accretion=(fract(shape)-.02)*37.8;
     float layer=cos(6.28*accretion+.536*speck.g+.214*fine.b);
     float line=nacre?(.5+.5*layer)*(1.-smoothstep(.041,.258,fwidth(accretion))):0.;
     c*=mix(vec3(1.),speck*speck*vec3(1.943,2.358,2.81),nacre?.311:.758);
     c*=mix(.914,1.09,line);
     c*=mix(.769,1.,smoothstep(-.38,.573,n.y));
     float pit=1.-smoothstep(.166,.492,speck.g);
     float height=.000137*(speck.g-.622)-.000121*pit+.000057*line;
     vec3 x=dFdx(P),y=dFdy(P),ex=cross(y,n),ey=cross(n,x);
     float det=dot(x,ex);
     vec3 gradient=sign(det)*(dFdx(height)*ex+dFdy(height)*ey)/max(1.e-12,abs(det));
     n=normalize(n-gradient*inversesqrt(1.+3.16*dot(gradient,gradient)));
     ao*=.841+.151*smoothstep(-.35,.716,n.y);
     tissue=nacre?.186:.109;
   }else{
     n=normalize(n+vec3(grit.gb-.5,grit.a-.5)*.246);
     tissue=.054;
   }
 }else{
   c*=.65+.31*mid.r+.34*fine.g;
   tissue=.05;
 }
 vec3 outLight=c*illumination(P,n,ao,tissue);
 float fluor=blue*(.27+.73*sat(.61+.37*n.y))*smoothstep(.0,.8,blue);
 // Fluorescence is excited by cool overhead light and fades under the overhang.
 fluor*=.25+.75*shadeAt(P,n);
 outLight+=emissive*fluor*vec3(.48,.92,.76);
 outLight+=pow(sat(dot(normalize(v+sun),n)),18.)*vec3(.07,.095,.127)*day*(kind==3.?1.:.23);
 if(P.y< -4.2)outLight*=1.-.93*reveal;
 gl_FragColor=oceanColor(outLight,P);
}`,ec,ic;var tn=l=>new We({uniforms:{...l,rods:{value:ec??=Ws()},rows:{value:ic??=Ys()},foliosa:{value:l.coats?.value.foliosa},discs:{value:l.coats?.value.micromussa}},vertexShader:ja,fragmentShader:tc,side:gi});var mr=`
 uniform mat4 sandSun;
 uniform sampler2D sandImage;
 uniform float sandStrength;
 uniform vec4 watchman[5];
 vec2 shelterBelow(vec3 p){
   vec3 d=p-watchman[2].xyz;
   if(dot(d,d)>.064)return vec2(1.);
   float cover=0.;
   for(int j=0;j<4;j++){
     vec4 a=watchman[j],b=watchman[j+1];
     vec3 axis=b.xyz-a.xyz;
     float t=sat(dot(axis,p-a.xyz)/max(.000001,dot(axis,axis)));
     vec4 point=mix(a,b,t);
     vec3 delta=p-point.xyz;
     float height=max(0.,-delta.y),radius=max(.00001,point.w);
     float penumbra=1.23*radius+.876*height;
     float loss=radius/(radius+.686*height);
     float dim=exp(-dot(delta.xz,delta.xz)/(penumbra*penumbra));
     cover=max(cover,dim*loss);
   }
   float bounce=1.-.914*cover;
   if(sandStrength<=.0)return vec2(1.,bounce);
   vec3 tc=(sandSun*vec4(p,1.)).xyz*.5+.5;
   vec2 edge=abs(tc.xy-.5);
   if(max(edge.x,edge.y)>.496||tc.z<.17||tc.z>1.)return vec2(1.,bounce);
   vec4 average=textureLod(sandImage,tc.xy,3.61);
   float height=.48*(tc.z-average.g/max(average.r,.00001));
   float finGap=.48*(tc.z-average.a/max(average.b,.00001));
   float res=float(textureSize(sandImage,0).x)/.314;
   float spread=clamp(.159*height,.00068,.016);
   float level=clamp(log2(spread*res),.0,4.81);
   float radius=clamp(.131*finGap,.0011,.016);
   vec4 core=textureLod(sandImage,tc.xy,level);
   vec4 fan=textureLod(sandImage,tc.xy,clamp(log2(radius*res),.0,4.81));
   float solid=core.r*smoothstep(-.187,-.009,height);
   float web=fan.b*smoothstep(-.064,-.003,finGap);
   solid*=1.-smoothstep(.09,.19,height);
   web*=1.-smoothstep(.09,.19,finGap);
   float block=1.-(1.-.985*solid)*(1.-web);
   return vec2(1.-sandStrength*block,bounce);
 }
`;var Ie={x:-.083,z:1.613},en=l=>Ie.z-.218*(l-Ie.x);var sc=.56,oc=.421,nc=Ie.x-.031,rc=Ie.z+.019,Zs=`
 ${mr}
 uniform vec4 scoop;
 vec2 grainUV(vec3 p){
   return (p.xz-vec2(${nc},${rc}))/vec2(${sc},${oc})+.5;
 }
 float detailAt(vec3 p){
   return 1.-smoothstep(.591,1.041,distance(cameraPosition,p));
 }
 // The lower jaw draws in a mouthful. Nearby fragments sink into the
 // pocket, the larger ones coming to rest as the jaw lifts.
 float scooping(vec3 p){
   vec3 d=p-watchman[4].xyz;
   float phase=scoop.x+.19*scoop.y;
   vec2 s=d.xz*vec2(75.,88.);
   return exp(-dot(s,s))*(.08+.92*min(1.,phase))*(1.-smoothstep(.011,.026,-d.y));
 }
`,Vf=Nt+Be+Zs+`
 attribute vec4 chip;
 attribute float light;
 varying vec3 P,N,C;
 varying float edge,opening;
 void main(){
   vec3 base=instanceMatrix[3].xyz;
   mat3 m=mat3(instanceMatrix);
   float k=chip.w;
   vec3 q=position;
   float r=length(m[0]);
   float notch=fract(q.x*13.57+q.y*4.2+q.z*8.241+k*9.42);
   q*=.817+.333*notch;
   q.y+=.121*k*q.x*q.x;
   vec3 shift=m*q;
   float dip=scooping(base);
   vec3 pull=watchman[4].xyz-base;
   P=base+shift;
   P.y-=r*(.91*dip+1.41*(1.-detailAt(base)));
   P.xz+=pull.xz*dip*.084;
   vec2 bedOffset=base.xz-watchman[1].xz;
   float seat=exp(-dot(bedOffset,bedOffset)*611.);
   P.y-=seat*r*(.88+.19*scoop.x);
   P.xz+=seat*bedOffset*.039;
   // Slightly larger grains shiver into a new seat beside the gill.
   vec2 offsetFromMouth=base.xz-watchman[3].xz;
   float gain=exp(-dot(offsetFromMouth,offsetFromMouth)*438.)*smoothstep(.24,.92,k);
   float tick=sin(22.*time+39.*k);
   float kick=gain*scoop.z*(.63+.37*tick);
   P.y+=kick*r*(.49+1.1*k);
   P.xz+=kick*offsetFromMouth*.024;
   P.xz+=r*.74*gain*vec2(sin(time*2.03+13.*k),cos(time*1.48+k))*(.23+.77*scoop.w);
   vec3 length2=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   N=normalize(m*(position/length2));
   C=chip.rgb;opening=light;
   edge=q.y;
   gl_Position=projectWet(P);
 }
`,Pf=Nt+ze+Zs+`
 uniform sampler2D contacts;
 varying vec3 P,N,C;
 varying float edge,opening;
 void main(){
   vec3 face=cross(dFdx(P),dFdy(P));
   vec3 n=normalize(normalize(N)+.401*face*inversesqrt(max(1.e-26,dot(face,face))));
   vec3 v=normalize(cameraPosition-P);
   float coat=.36+.53*smoothstep(-.198,.637,edge)+.097*sat(n.y);
   float sky=.38+.62*texture2D(contacts,P.xz*.1+.5).r;
   vec2 filterLight=shelterBelow(P);
   float shade=filterLight.y*sky;
   vec3 clear=illumination(P,n,opening,.183,filterLight.x);
   float glint=pow(sat(dot(normalize(sun+v),n)),37.);
   vec3 silica=texture2D(stone,P.xz*22.83).rgb;
   float tint=.868+.143*n.y+.092*sat(dot(n,sun))+.296*(silica.g-.5);
   vec3 fleck=mix(C,vec3(.76,.642,.51),.241)*tint;
   fleck*=.963-.244*smoothstep(.724,.968,silica.g);
   vec3 c=(clear*(fleck+.087*glint)+C*vec3(.008,.009,.01)*day)*shade*coat;
   c*=mix(.227,1.,opening)*mix(.127,1.,smoothstep(.09,.43,opening));
   if(P.y< -4.2)c*=1.-.93*reveal;
   gl_FragColor=oceanColor(c,P);
 }
`;var xr=`
 uniform sampler2D carbonate,calyx,relic;
 uniform float low;
 #ifdef IS_SAND
 uniform sampler2D contacts;
 varying float lower;
 #endif
 vec3 grainNormal(vec3 n,vec3 slope){
   return normalize(n+(slope-n*dot(n,slope)));
 }
 vec4 rockTex(vec3 p,vec3 wn){
   // Keep the low-frequency mineral bands separate from the scale of
   // individual particles. In particular, never use their grain to
   // distort the coordinates of the much smaller corallites.
   float span=max(length(dFdx(p)),length(dFdy(p)));
   float level=clamp(log2(max(.00001,span)*478.),1.61,9.);
   #ifdef IS_SAND
    return textureLod(stone,p.zy,level)*wn.x+textureLod(stone,p.xz,level)*wn.y+textureLod(stone,p.xy,level)*wn.z;
   #else
    // Two neighbouring faces cut through the same coloured seam even
    // when their normals are almost perpendicular.
    vec3 q=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.60)*p;
    vec4 a=textureLod(stone,q.zy,level),b=textureLod(stone,q.xz+.361,level),c=textureLod(stone,q.xy-.091,level);
    return .5+.523*(a+b+c-1.5);
   #endif
 }
 // Perturb the incoming normal in the surface tangent frame.
 vec3 relief(vec3 p,vec3 n,float h){
   vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);
   float det=dot(dx,r1);
   vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
   vec3 bump=grad/max(1.e-11,abs(det));
   return normalize(n-bump*inversesqrt(1.+2.67*dot(bump,bump)));
 }
 vec2 veins(sampler2D tile,vec3 p,vec3 w,float level,out vec3 slope){
   vec4 a=textureLod(tile,p.zy,level),b=textureLod(tile,p.xz,level),c=textureLod(tile,p.xy,level);
   slope=vec3(.0);
   slope.zy+=w.x*(a.gb-.5);
   slope.xz+=w.y*(b.gb-.5);
   slope.xy+=w.z*(c.gb-.5);
   return a.ra*w.x+b.ra*w.y+c.ra*w.z;
 }
 float mineralLevel(vec3 p,vec3 w,float level){
   return dot(w,vec3(textureLod(carbonate,p.zy,level).r,textureLod(carbonate,p.xz,level).r,textureLod(carbonate,p.xy,level).r));
 }
 // Intersect a short camera ray with a height field a few millimetres
 // deep. Interpolate the crossing to avoid terracing on a moving shot.
 vec3 pocket(vec3 q,vec3 w,vec3 n,vec3 eye,float level,float k){
   vec3 ray=eye-dot(n,eye)*n;
   ray*=.00967*k/max(.37,abs(dot(eye,n)));
   vec3 start=q+ray*.469;
   float prior=.0,delta=.0;
   float f=.0;
   for(int j=0;j<10;j++){
      float u=float(j)/9.;
      delta=1.-u-mineralLevel(start-ray*u,w,level);
      if(delta<=.0){
         float t=prior/max(.000001,prior-delta);
         f=max(.0,(float(j)-1.+t)/9.);
         break;
      }
      prior=delta;
   }
   return start-f*ray;
 }
 // Infuse the weathered skeleton with finer mineral structure. The
 // same world-space coordinates continue from the shelf into the arch.
 // Rotate the specimen relative to the broad bands. Blend in a second
 // patch where a reflected tile would otherwise duplicate a whole cup.
 vec3 weathering(vec3 p,vec3 n,float lod,vec3 drift){
   mat3 turn=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.60);
   vec3 s=turn*p*3.252+vec3(.453,.837,.214)+.038*drift;
   s+=.025*sin(11.51*p.zxy-9.13*p.yxz+.61);
   vec3 m=turn*n;
   vec3 w=m*m;
   w=w*w*w;w/=max(.00001,w.x+w.y+w.z);
   vec3 a=textureLod(relic,s.zy,lod).rgb;
   vec3 b=textureLod(relic,s.xz,lod).rgb;
   vec3 c=textureLod(relic,s.xy,lod).rgb;
   vec3 dye=a*w.x+b*w.y+c*w.z;
   vec3 edge=abs(fract(s)-.5);
   vec3 rim=smoothstep(vec3(.374),vec3(.499),edge);
   float seam=dot(w,vec3(max(rim.z,rim.y),max(rim.x,rim.z),max(rim.x,rim.y)));
   if(seam>.002){
     mat2 twist=mat2(.864,.597,-.597,.864);
     vec3 ink=textureLod(relic,twist*s.zy+.467,lod).rgb*w.x+
              textureLod(relic,twist*s.xz+.355,lod).rgb*w.y+
              textureLod(relic,twist*s.xy-.313,lod).rgb*w.z;
     dye=mix(dye,ink,.913*seam);
   }
   return dye;
 }
 vec3 limestone(vec3 P,inout vec3 n,vec3 nw,float ao,vec4 fat,vec4 detail,vec4 sand){
   vec3 eye=normalize(cameraPosition-P);
   float footprint=max(length(dFdx(P)),length(dFdy(P)));
   float lod=log2(max(footprint,.000012)*1248.);
   float closeView=1.-smoothstep(-.19,1.04,lod);
   float chalk=smoothstep(.287,.687,fat.r+.23*detail.r-.103);
   float strata=smoothstep(.12,.73,fat.g+.25*detail.r-.197);
   float plate=detail.g+.26*fat.g+.19*detail.b-.19*fat.r;
   float holes=1.-smoothstep(.286,.421,.44*detail.b+.31*detail.r+.25*sand.r);
   float ledge=smoothstep(.18,.93,n.y);
   // Avoid smearing small pits across thin, almost vertical edges.
   // Derive a projection normal at high magnification only.
   vec3 face=abs(normalize(cross(dFdx(P),dFdy(P))));
   float edge=1.-smoothstep(.57,.979,dot(abs(n),face));
   vec3 axis=mix(abs(n),face,(.093+.719*edge)*closeView);
   vec3 w=axis*axis;w*=w;w*=w;
   #ifdef SWIMMER
    w=nw*nw;
   #endif
   w/=max(.0001,w.x+w.y+w.z);
   vec3 q=P*vec3(2.42,2.26,2.53)+vec3(.78,.31,.53);
   float fossil=smoothstep(.576,.804,.826*sand.r+.411*detail.r-.18*fat.g);
   fossil*=.52+.48*smoothstep(.24,.62,detail.g+.19*fat.b-.084);
   float density=mix(.46,1.083,smoothstep(.22,.735,.54*fat.g+.46*detail.g+.19*sand.g-.087));
   density*=1.-.327*fossil;
   float bias=clamp(lod,.0,9.);
   vec3 path=q;
   if(closeView>.001&&low<.5)path=pocket(q,w,n,eye,bias,closeView*density);
   vec3 mac;
   vec2 crust=veins(carbonate,path,w,bias,mac);
   crust.x=mix(.488,crust.x,density);mac*=density;
   vec3 micro=vec3(0.);
   vec2 calc=vec2(.5);
   float fine=1.-smoothstep(.17,1.78,lod);
   if(fine>.001){
     vec3 st=P*vec3(10.33,11.52,10.87)+(path-q)*4.21;
     st+=.116*sin(22.96*P.zxy+17.33*P.xyz+.44)+.074*sin(13.96*P.yzx-24.6*P.xyz);
     calc=veins(calyx,st,w,clamp(lod+2.17,.0,9.),micro);
   }
   const vec3 mean=vec3(.683,.616,.55);
   float visible=1.-smoothstep(.81,3.493,lod);
   vec3 bone=mean;
   if(visible>.001)bone=weathering(P+(path-q)*.232,n,max(.0,lod+1.52),fat.gbr-.5);
   float mass=dot(bone,vec3(.286,.496,.218));
   float marbling=mass-.62;
   float cup=1.-smoothstep(.173,.459,mass);
   float rose=smoothstep(.052,.137,bone.b-bone.g)*smoothstep(.029,.122,bone.r-bone.g);
   // The fretted edge of a coralline mat grows over the exposed cups.
   float border=plate+.128*(sand.g-.5)+.168*(crust.x-.5)+.087*(calc.y-.5)+visible*(.127*marbling+.094*rose-.037*cup);
   float coating=smoothstep(.603,.706,border);
   float paleLip=1.-smoothstep(.004,.027,abs(border-.627));
   float lobes=1.-smoothstep(.004,.016,abs(border-.766));
   float chalky=1.-smoothstep(.121,.592,crust.x);
   float scrape=smoothstep(.661,.88,crust.y);
   float skeleton=fossil*.867;
   skeleton*=1.-.792*coating;
   float seam=1.-smoothstep(.0,.055,abs(.358-fat.b*.32-detail.r*.28-.174*detail.g+.052*sand.g));
   float filmGrain=.25*detail.g+.22*sand.b+.43*fat.g+.21*detail.b;
   float turf=smoothstep(.57,.788,filmGrain)*(.28+.72*ledge);
   vec3 lime=mix(vec3(.079,.047,.034),vec3(.474,.368,.253),chalk);
   lime=mix(lime,vec3(.071,.086,.046),.55*ledge*strata);
   lime=mix(lime,vec3(.63,.501,.36),.285*skeleton);
   vec3 algae=mix(vec3(.153,.028,.062),vec3(.497,.141,.179),strata);
   algae=mix(algae,vec3(.298,.071,.244),.78*smoothstep(.385,.662,sand.g));
   algae*=.92+.26*detail.b;
   algae+=vec3(.11,.046,.065)*smoothstep(.59,.76,marbling+.69*crust.y);
   vec3 c=mix(lime,algae,.814*coating);
   c=mix(c,c*vec3(.43,.652,.501),turf);
   c+=vec3(.161,.111,.095)*paleLip*(.44+.39*chalk);
   c+=vec3(.087,.042,.061)*lobes*fat.r;
   c*=.686+.263*detail.b+.34*sand.b;
   c*=1.-.726*holes;
   c*=1.-.369*pow(seam,3.)*smoothstep(.35,.57,detail.r);
   // Reduce skylight inside a pit, retain the chalk on the exposed rim.
   float pits=1.-smoothstep(.111,.38,crust.x);
   float strut=(calc.y-.5)*(.386+1.73*skeleton)+(.297+1.37*skeleton)*(calc.x-.461);
   c*=max(.021,1.+.725*(crust.x-.506)+.63*(crust.y-.5));
   c*=1.-.668*pits;
   c*=1.-.109*chalky;
   c=mix(c,vec3(.783,.636,.486),scrape*.734);
   float record=visible*(.471+.364*strata+.19*skeleton)*(1.-.534*coating);
   c*=max(.19,1.+fine*strut*(1.-.64*record));
   c*=mix(vec3(1.),clamp(bone*bone/vec3(.49,.406,.334),vec3(.064),vec3(2.09)),record);
   c*=1.-.451*cup*visible;
   c*=.38+.62*ao;
   float h=.0026*detail.b+.00132*sand.r+.00043*sand.b+.00173*coating-.004*holes+.00042*paleLip-.0011*seam;
   h+=record*(.000778*marbling-.00083*cup);
   n=relief(P,n,h);
   n=grainNormal(n,mac*(1.61-.48*coating)+micro*(.633+1.91*skeleton)*fine);
   return c;
 }
`;var id=Nt+Be+`
 varying vec3 P,N;
 varying float A;
 attribute float occ;
 #ifndef IS_SAND
 attribute vec4 colony;
 varying vec4 runners;
 #endif
 #ifdef REFINE
 attribute vec3 rounded,refined;
 uniform float polish;
 #endif
 #ifdef IS_SAND
 attribute float underside;
 varying float lower;
 #endif
 void main(){
   P=position;N=normal;A=occ;
   #ifndef IS_SAND
   runners=colony;
   #endif
   #ifdef IS_SAND
   lower=underside;
   #endif
   #ifdef REFINE
   float weight=polish*(1.-smoothstep(.36,.936,distance(position,cameraPosition)));
   P+=weight*rounded;N=mix(N,refined,weight);
   #endif
   gl_Position=projectWet(P);
 }`,sd=Nt+ze+xr+`
 #ifdef IS_SAND
 uniform sampler2D grains;
 uniform vec3 porter[10];
 uniform sampler2D gritShadow;
 ${Zs}
 float sandContact(vec3 p){
   vec3 local=p-porter[0];
   if(dot(local,local)>.047)return 1.;
   float cover=.831*exp(-dot(local,local)*549.);
   vec3 cap=p-porter[1];
   cover+=.674*exp(-dot(cap,cap)*136.);
   for(int j=2;j<10;j+=2){
     vec3 pt=porter[j],end=porter[j+1];
     vec3 delta=p-pt,axis=end-pt;
     float u=sat(dot(delta,axis)/max(.000001,dot(axis,axis)));
     vec3 ray=delta-u*axis;
     cover+=1.56*exp(-dot(ray,ray)*63641.);
     cover+=.689*exp(-dot(p-end,p-end)*4227.);
   }
   return mix(.109,1.,exp(-cover*1.12));
 }
 #else
 uniform vec4 cleft,grips[58],vault;
 varying vec4 runners;
 uniform sampler2D mantle,carpet;
 // Keep growth continuous across curved faces. A second, rotated
 // window avoids mirrored colonies on either side of each tile seam.
 vec3 patchwork(vec3 P,vec3 n,vec3 variation){
   mat3 rot=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.60);
   vec3 u=rot*P*2.713+vec3(.37,.633,-.47);
   vec3 g=rot*n;
   u+=.063*variation+.089*sin(u.zxy*2.117+u.yzx*.973);
   vec3 w=g*g;w*=w;w*=w;
   w/=max(.0001,w.x+w.y+w.z);
   vec3 edge=smoothstep(.304,.493,abs(fract(u)-.5));
   float seam=dot(w,vec3(max(edge.y,edge.z),max(edge.x,edge.z),max(edge.x,edge.y)));
   vec3 col=texture2D(mantle,u.yz).rgb*w.x+
            texture2D(mantle,u.zx-.3).rgb*w.y+texture2D(mantle,u.xy+.61).rgb*w.z;
   float footprint=max(length(dFdx(u)),length(dFdy(u)));
   float bias=clamp(log2(max(.0001,footprint)*1248.),.0,10.);
   if(seam>.001){
      mat2 turn=mat2(.876,.482,-.482,.876);
      vec3 b=textureLod(mantle,turn*u.zy+.31,bias).rgb*w.x+
          textureLod(mantle,turn*u.xz+.539,bias).rgb*w.y+
          textureLod(mantle,turn*u.yx-.197,bias).rgb*w.z;
      col=mix(col,b,.932*seam);
   }
   return col;
 }
 uniform vec4 nursery,grazer,tufts[7],pedal[10];
 // Coloured mats on the ledge. Their centres coincide with the
 // little siphons, polyps and sponge vents in the close lens.
 vec3 undergrowth(vec3 base,vec3 p,float salt){
    if(p.x<-.312||p.x>-.144||p.z<-.566||p.z>-.334||abs(p.y+1.14)>.058)return base;
    float gain=1.-smoothstep(.71,1.23,distance(p,cameraPosition));
    if(gain<.004)return base;
    vec2 st=(p.xz+vec2(.312,.566))*2000.+.5;
    vec4 matte=texture2D(carpet,st/vec2(336.,464.));
    vec3 ridge=texture2D(stone,st*.082).rgb;
    float spot=.144*(ridge.g-.5)+.316*(salt-.5);
    vec3 patina=mix(base,vec3(.096,.029,.09),.729*smoothstep(.168,.574,matte.r+spot));
    patina=mix(patina,vec3(.068,.143,.054),.78*smoothstep(.186,.716,matte.g+spot));
    vec3 oxide=mix(vec3(.236,.012,.008),vec3(.736,.109,.037),sat(salt+.391*ridge.b));
    patina=mix(patina,oxide,.913*smoothstep(.117,.611,matte.b+spot));
    patina*=.976+.348*(ridge.g-.5);
    return mix(base,patina*(1.-.838*matte.a),gain);
 }
 // Diffuse contact and a softer second impression beneath the raised
 // edge of the mantle. Follow the curve of the moving foot.
 float footfall(vec3 p){
   vec3 d=p-pedal[5].xyz;
   if(pedal[5].w<.01||dot(d,d)>.0049)return 1.;
   float depth=0.;
   for(int j=0;j<10;j++){
      vec3 q=(p-pedal[j].xyz)*1000.;
      vec3 slant=q+sun*5.;
      depth+=pedal[j].w*(1.187*exp(-dot(q,q)*.0112)+.731*exp(-.0048*dot(slant,slant))+.328*exp(-.00332*dot(q,q)));
   }
   return .137+.863*exp(-depth);
 }
 // Short soft-edged shadows anchor the stems. The descending
 // muzzle screens more light as it approaches the feeding patch.
 vec3 foragingLight(vec3 P){
   vec3 delta=P-nursery.xyz;
   float r2=dot(delta,delta);
   if(nursery.w<=.0||r2>.036)return vec3(1.);
   float algae=step(.008,nursery.w);
   float depth=.0;
   for(int i=0;i<7;i++){
     vec3 d=P-tufts[i].xyz;
     vec3 reach=d+sun*clamp(-dot(d,sun),.0,.023);
     float size=tufts[i].w;
     depth+=.93*exp(-dot(d,d)*size)+.731*exp(-dot(reach,reach)*size*.672);
   }
   vec3 m=P-grazer.xyz;
   vec3 gap=m+sun*clamp(-dot(m,sun),.0,.061);
   depth+=grazer.w*(.417*exp(-dot(m,m)*425.)+.962*exp(-dot(gap,gap)*2471.-dot(m,m)*313.));
   float mat=exp(-r2*127.)*(.691+.181*noise3(P.xz*9.43+P.y).r);
   vec3 stain=mix(vec3(.78,.528,.467),vec3(.419,.681,.167),algae);
   float fade=1.-smoothstep(1.219,1.867,distance(cameraPosition,nursery.xyz));
   return mix(vec3(1.),mix(vec3(1.),stain,mat)*(.114+.886*exp(-depth)),fade);
 }
 // A narrow overhang already blocks direct sun. Approximate the lost
 // skylight under each arm with a moving chain of tapered capsules.
 float shelter(vec3 P){
   vec3 offset=P-cleft.xyz;
   if(cleft.w<.001||dot(offset,offset)>.671)return 1.;
   float darkness=0.;
   for(int i=0;i<8;i++){
     vec4 a=grips[i*7];
     for(int j=1;j<7;j++){
       vec4 b=grips[i*7+j];
       vec3 axis=b.xyz-a.xyz;
       float k=clamp(dot(P-a.xyz,axis)/max(.00001,dot(axis,axis)),0.,1.);
       vec3 q=P-mix(a.xyz,b.xyz,k);
       float r=mix(a.w,b.w,k)+.004;
       float v=r*r/(r*r*.43+dot(q,q));
       darkness=max(darkness,v);
       a=b;
     }
   }
   for(int j=56;j<58;j++){
     vec4 head=grips[j];vec3 q=P-head.xyz;
     darkness=max(darkness,head.w*head.w/(.008+dot(q,q)));
   }
   return 1.-.887*min(.972,darkness)*cleft.w;
 }
 #endif
 varying vec3 P,N;
 varying float A;
 void main(){
   vec3 n=normalize(N);
   vec3 nw=n*n;nw*=nw;nw/=max(.0001,nw.x+nw.y+nw.z);
   vec3 q=P;
   vec4 fat=rockTex(q*vec3(.43,.61,.43),nw);
   vec4 detail=rockTex(q*vec3(1.58,2.49,1.55)+.28,nw);
   vec4 sand=rockTex(q*4.77+.17,nw);
   float ao=A;
   vec3 c;
 #ifdef IS_SAND
   vec2 xz=P.xz;
   vec4 grain=texture2D(carbonate,xz*1.97);
   float w=sin((xz.y+.3*xz.x+.25*fat.g)*42.+sin(xz.x*3.46)*.93+2.5*fat.r);
   float mound=texture2D(stone,xz*.64).r;
   float seam=smoothstep(-.4,.93,w);
   float contact=smoothstep(.32,.79,.6*fat.g+.4*mound);
   c=mix(vec3(.44,.29,.157),vec3(.96,.833,.617),.39+.61*sat(fat.g*1.35));
   c*=.68+seam*.18+.16*detail.g+.16*detail.b+.14*(sand.a-.5);
   c*=1.+.56*(grain.r-.5)+.81*(grain.a-.5);
   c=mix(c,c*vec3(.64,.74,.59),contact*.33);
   c+=vec3(.17,.16,.145)*smoothstep(.66,.84,grain.a);
   c*=.74+.26*smoothstep(.104,.423,grain.a);
   c*=.49+.51*ao;
   c*=.14+.86*texture2D(contacts,P.xz*.1+.5).r;
   vec2 filterLight=shelterBelow(P);
   c*=sandContact(P)*filterLight.y;
   vec2 where=grainUV(P);
   float islands=texture2D(gritShadow,where).r;
   float scooped=scooping(P);
   c*=mix(1.,islands,detailAt(P)*(1.-.691*scooped));
   c*=1.-.231*scooped;
   // Two independently rotated beds of minute hollow shards, distributed
   // by the low frequency currents that also cut the furrows. The
   // sampling footprint follows the actual surface, even at grazing angles.
   vec2 a=xz+.018*(fat.gb-.5);
   vec2 chartA=mat2(5.27,2.71,-2.71,5.27)*a;
   vec2 chartB=mat2(-2.03,7.141,-7.141,-2.03)*a+vec2(.131,.382);
   vec2 dx=dFdx(xz),dy=dFdy(xz);
   vec3 gritA=textureGrad(grains,chartA,mat2(5.27,2.71,-2.71,5.27)*dx,mat2(5.27,2.71,-2.71,5.27)*dy).rgb;
   vec3 gritB=textureGrad(grains,chartB,mat2(-2.03,7.141,-7.141,-2.03)*dx,mat2(-2.03,7.141,-7.141,-2.03)*dy).rgb;
   float fieldMix=smoothstep(.35,.531,detail.r-.13*fat.g+.137*(sand.b-.5));
   vec3 grit=mix(gritA,gritB,fieldMix);
   float close=1.-smoothstep(.731,2.76,distance(P,cameraPosition));
   c*=mix(vec3(1.),grit*grit*vec3(2.177,2.471,2.93),close*.664);
   n=relief(P,n,.0035*seam+.0018*detail.b+.004*sand.r+.00036*sand.a);
   n=grainNormal(n,vec3(grain.g-.5,0.,grain.b-.5)*(.92-.59*close));
   n=relief(P,n,.000321*grit.g*close);
   c*=.89+.11*smoothstep(-5.18,-4.31,P.y);
   c=mix(vec3(.036,.024,.018)*(.62+.86*fat.r+.23*sand.b),c,smoothstep(.09,.43,ao));
   // At the lip the aragonite gives way to cemented, perforated hardpan.
   // The top catches the sun. Light scattered from below is much cooler.
   if(lower>.001){
     float weight=lower*(1.-.934*reveal);
     vec3 crustN=normalize(N);
     float shelter=.25+.24*smoothstep(.22,.76,detail.r+.22*sand.b);
     float seam=smoothstep(.34,.69,detail.g+.168*grain.r-.098);
     vec3 crust=limestone(P,crustN,nw,shelter,fat,detail,sand);
     crust*=mix(vec3(.52,.774,.727),vec3(.903,.711,.564),seam);
     c=mix(c,crust,weight);ao=mix(ao,shelter,weight);
     n=normalize(mix(n,crustN,weight));
   }
 #else
   c=limestone(P,n,nw,ao,fat,detail,sand);
   // Purple coenenchyme around the buttons, spreading oxide sponges
   // and the dark grazing fringe below each raised head.
   vec3 roots=runners.yzw;
   float coating=.493*sand.g+.264*detail.b+.321*fat.r;
   float spot=.451*(sand.b-.5)+.139*(detail.r-.5);
   float purple=smoothstep(.149,.511,roots.x+spot);
   float oxide=smoothstep(.108,.574,roots.y+spot);
   float lawn=smoothstep(.081,.562,roots.z+spot);
   vec3 ground=mix(vec3(.019,.044,.024),vec3(.161,.193,.068),coating);
   vec3 sponge=mix(vec3(.231,.017,.009),vec3(.682,.238,.046),smoothstep(.271,.762,coating));
   vec3 maroon=mix(vec3(.075,.014,.062),vec3(.417,.079,.238),smoothstep(.224,.737,coating));
   c=mix(c,ground,.617*lawn);
   c=mix(c,maroon,.773*purple);
   c=mix(c,sponge,.842*oxide);
   vec3 growth=patchwork(P,normalize(N),fat.rgb-.5);
   float powder=smoothstep(.36,.735,.58*fat.g+.24*detail.b+.211*fat.r+.082*runners.x);
   float filmCover=.293+.446*powder;
   float deposit=lum(growth);
   float pink=smoothstep(.121,.279,growth.r-growth.g);
   float shell=smoothstep(.492,.721,deposit);
   vec3 living=pow(max(growth,vec3(.001)),vec3(2.12));
   living*=vec3(.839,.798,.779);
   vec3 merged=c*(.329+1.733*deposit);
   c=mix(merged,living,filmCover*(.81+.186*pink));
   c+=vec3(.076,.054,.053)*shell;
   n=relief(P,n,.00189*deposit+.00063*pink+.00044*shell);
   c=undergrowth(c,P,detail.b);
   c*=footfall(P)*shelter(P)*foragingLight(P)*(1.-.573*runners.x);
   ao*=1.-.291*runners.x;
 #endif
   #ifdef IS_SAND
     vec3 color=c*illumination(P,n,ao,.0,filterLight.x);
   #else
     vec3 color=c*illumination(P,n,ao,.0);
   #endif
   color*=.72+.28*ao;
   #ifndef IS_SAND
     vec3 mouth=P-vault.xyz;
     float gully=dot(mouth,mouth);
     if(gully<.287){
       float slant=sat(dot(n,normalize(vec3(.32,-.679,.766))));
       float source=.24+.76*slant;
       float falloff=(1.-smoothstep(.011,.273,gully))/(1.+19.*gully);
       color+=c*vec3(.137,.176,.226)*source*ao*falloff*(1.-day);
       color*=.227+.773*smoothstep(.001,.0069,gully);
     }
   #endif
   gl_FragColor=oceanColor(color,P);
 }
`;function Js({bank:l,field:t,sx:e,sy:i,sz:s}){function o(n){return 3*l[Math.floor(n(0,l.length))]}function r(n,a,h){if(n=(n+5)/.12,a=(a+5)/.12,h=(h+4.5)/.12,n<0||a<0||h<0||n>=e-1||a>=i-1||h>=s-1)return 1.27;let f=n|0,d=a|0,p=h|0,m=i*s,u=(f*i+d)*s+p;n-=f,a-=d,h-=p;let x=K(t[u],t[u+1],h),g=K(t[u+s],t[u+s+1],h);u+=m;let y=K(t[u],t[u+1],h),v=K(t[u+s],t[u+s+1],h);return K(K(x,g,a),K(y,v,a),n)*.01}function c(n,a,h){return P(r(n+.047,a,h)-r(n-.047,a,h),r(n,a+.047,h)-r(n,a-.047,h),r(n,a,h+.047)-r(n,a,h-.047)).normalize()}return{distance:r,normal:c,siteIndex:o}}function Di(l,t){let e=Math.hypot(l,t),i=Math.exp(-Math.pow((l-.27*Math.cos(1.51*t)+.21*Math.sin(2.1*t))/.65,2)),s=U(1.12,2.54,t)*U(1.99,.34,Math.abs(l)),o=-4.062+.027*e*e-.25*i-.46*s;return o+=.058*Math.sin(l*4.1+t*1.96)+.032*Math.sin(t*7.4+l*3.14)+.017*Math.sin(t*19.4+1.68*l),Math.max(o,-Math.sqrt(Math.max(0,5.941**2-e*e)))}function gr(l,t=null,e=null){let i=Ii,s=612,o=96,r=120,c=b=>4.21-.34*Math.cos(2*b)-.51*Math.cos(b)-.29*Math.cos(4*b-.18)+.11*Math.sin(b*11)+.08*Math.cos(b*17),n=s*(o+r+1),a=new Float32Array(s),h=new Float64Array(s),f=new Float64Array(s),d=new Float64Array(s),p=new Float64Array(s);for(let b=0;b<s;b++){let z=O*b/s;a[b]=p[b]=c(z),h[b]=Math.sin(z),f[b]=Math.cos(z);let F=.31+.13*Math.sin(z*31)+.06*Math.sin(z*81),C=.269+.042*Math.sin(z*9)+.036*Math.sin(5.67*Math.sin(z*3)+.86)+.012*Math.sin(z*36+.63*Math.cos(7*z))+.019*Math.cos(18*z+1.61*Math.sin(11*z))+.0051*Math.sin(71*z+1.1);d[b]=K(F,C,U(.46,.83,f[b]))}let m;if(t){m=new qt;for(let[b,z]of Object.entries(t))m.setAttribute(b,new St(z,b==="underside"?1:3))}else{let b=new Float64Array(n*3),z=new Uint32Array(s*(o+r)*6),F=new Float32Array(n),C=new Float32Array(n),I=e?.length===n*8;if(I){let A=new Uint32Array(n*2);for(let q=0;q<2;q++){let R=0,V=q*n*4;for(let B=0;B<n;B++,V++)R=R+(e[V]|e[V+n]<<8|e[V+n*2]<<16|e[V+n*3]<<24)|0,A[q*n+B]=R}let _=new Float32Array(A.buffer);for(let q=0;q<n;q++)b[3*q+1]=_[q],F[q]=_[n+q]}for(let A=0;A<o+r;A++)for(let _=0;_<s;_++){let q=A*s+_,R=A*s+(_+1)%s,V=q*6;z[V]=q,z[V+1]=q+s,z[V+2]=R,z[V+3]=q+s,z[V+4]=R+s,z[V+5]=R}for(let A=0;A<=o;A++)for(let _=0;_<s;_++){let q=A*s+_,R=Math.pow(A/o,.94)*p[_],V=R*h[_],B=R*f[_];if(b[q*3]=V,b[q*3+2]=B,C[q]=.388*U(.932,1,A/o),I)continue;let D=Di(V,B),N=l.distance(V,D+.06,B),X=U(.02,.49,N),tt=-Math.sqrt(5.9**2-R*R),$=U(.79,1,A/o),H=U(5.71,5.94,Math.hypot(V,D,B));b[q*3+1]=Math.max(D+.127*(1-X)*(1-H)-d[_]*$,tt),F[q]=(.27+.73*X)*(.97-.86*$)}for(let A=1;A<=r;A++)for(let _=0;_<s;_++){let q=O*_/s,R=A/r,V=p[_]*(1-R),B=V*h[_],D=V*f[_],N=(A+o)*s+_;if(b[3*N]=B,b[3*N+2]=D,C[N]=.388+.612*U(0,.033,R),I)continue;let X=.071*Math.sin(4.1*B+D*2.78)+.044*Math.sin(D*7.62-B*3.1)+.018*Math.cos(B*11.46+D*12.31)+.008*Math.sin(D*18.9+B*6.7)+.0047*Math.sin(B*36-D*27),tt=o*Math.pow(1-R,1/.94),$=Math.floor(tt),H=K(b[3*($*s+_)+1],b[3*(($+1)*s+_)+1],tt-$),Q=-Math.sqrt(5.937**2-V*V),ot=(.096+.017*Math.cos(q*21))*Math.sqrt(U(0,.096,R)),E=b[3*(o*s+_)+1]-.039*Math.sqrt(U(0,.027,R)),L=K(E,-5.081+.049*V*V+X,U(0,.217,R)),W=(.0041*Math.sin(81*B+16*D)+.0021*Math.cos(29.4*B-73.1*D)+.006*Math.cos(37*B+8*D))*U(0,.045,R),Z=Math.max(Q,Math.min(H-ot,L+W));b[3*N+1]=Z,F[N]=.106+.09*Math.abs(Math.sin(D*3.2+B))}m=i(b,new St(z,1),null,null,{occ:[F,1],underside:[C,1]})}let u=m.attributes.position.array,x=new Float32Array(n);for(let b=0;b<x.length;b++)x[b]=u[3*b+1];function g(b,z,F,C){let I=Math.floor(b)*s,A=b-Math.floor(b);return K(K(x[I+z],x[I+F],C),K(x[I+s+z],x[I+s+F],C),A)}function y(b,z){let F=(Math.atan2(b,z)/O+1)%1*s,C=Math.floor(F),I=(C+1)%s,A=F-C,_=K(a[C],a[I],A),q=Math.min(1,Math.hypot(b,z)/_);return g(o*Math.pow(q,1/.94),C,I,A)}let v=O/s,w=Math.sin(v),M=Float64Array.from({length:o+1},(b,z)=>Math.pow(z/o,.94));function T(b,z){let F=(Math.atan2(b,z)/O+1)%1*s,C=Math.floor(F),I=(C+1)%s,A=F-C,_=Math.hypot(b,z)/w,q=_*Math.sin(v*(1-A))/a[C],R=_*Math.sin(v*A)/a[I],V=q+R;if(V>=1)return y(b,z);let B=Math.min(o-1,Math.floor(o*Math.pow(V,1/.94))),D=M[B],N=M[B+1],X=(V-D)/(N-D),tt=B*s+C,$=B*s+I;return D>0&&R<=D*(1-X)?K(x[tt],x[tt+s],X)+(x[$]-x[tt])*R/D:K(x[$],x[$+s],X)+(x[tt+s]-x[$+s])*q/N}function k(b,z,F){if(z>-2.41)return 2;let C=(Math.atan2(b,F)/O+1)%1*s,I=Math.floor(C),A=(I+1)%s,_=C-I,q=Math.hypot(b,F),R=K(a[I],a[A],_);if(q>R+.15)return q-R;let V=Math.min(1,q/R),B=g(o*Math.pow(V,1/.94),I,A,_),D=g(o+Math.min(r-1e-5,(1-V)*r),I,A,_);return Math.max(q-R,z-B,D-z)}function S(b,z){let F=l.distance(b,Di(b,z)+.06,z);return .97*(.27+.73*U(.02,.49,F))}return{geometry:m,sandGap:k,sandTop:y,sandSkin:T,sandLight:S}}var Ri=ht(15391154),on=ht(7358770),yr=ht(12017475),Qs=ht(15655375),ke=P(),ae=P(),Lt=P(),zt=P(),Gt=Ri.clone(),vr=Math.PI,sn=l=>l*l;function br(l){let{B:t,send:e,rich:i,hue:s,shade:o,seed:r,lean:c}=l,n=yt(r),a=i?74:28,h=i?15:6,f=n(1.14,2.362),d=n(.83,1.123),p=n(-.89,.7),m=n(3,7),u=Math.round(n(4,i?11.3:6.73)),x=n(.126,.37),g=n(.091,.186),y=n(-.073,.073),v=n(0,O),w=n(11,23),M=yr.clone().lerp(on,n()).lerp(s,.386);function T(S,b,z){let F=2*S/(a-1)-1,C=Math.cos(b*1.09+v+F*2.23),I=F*f*.5+Math.pow(Math.abs(F),5)*(.031*C+.092*Math.sin(.57*b+F*4.79+v)),A=.982+.083*Math.sin(I*m+v)+.028*Math.cos(9.71*I+v*.31)+.017*Math.cos(28.1*I)-x*Math.exp(-sn(F-p)*47),_=bt(b/h,0,1),q=_*A,R=1-F*F,V=(F+1)*vr*u+.39*_*_+.093*Math.sin(4*F+v),B=.5+.5*Math.sin(V),D=Math.cos(w*q+2.36*F*F+v),N=.128+q*(.797+.045*sn(B)+.026*D),tt=-.073+(.098+g*_+.118*R-.081*_*_)*_+.217*_*(1-_)+_*y*F+.093*B*_*(.42+.58*_)+.009*_*D;return z.set(Math.sin(I)*d*N,tt*c,Math.cos(I)*1.31*N-.52),{h:_,f:q,rib:B,ring:D,u:F}}let k=(S,b,z)=>{S.y-=.042+.021*(1-b)+.019*b*z,S.x*=.981,S.z=S.z*.982-.003};for(let S=0;S<=h*2+1;S++){let b=S>h,z=b?h*2+1-S:S,F=t.count;for(let C=0;C<a;C++){let{h:I,rib:A,ring:_,u:q,f:R}=T(C,z,Lt);if(T(Math.min(C+1,a-1),z,ke),T(Math.max(0,C-1),z,ae),ke.sub(ae),T(C,Math.min(h,z+1),ae),T(C,Math.max(0,z-1),zt),ae.sub(zt),zt.crossVectors(ae,ke).normalize(),zt.lengthSq()<.04&&zt.set(0,1,0),zt.y<0&&zt.negate(),b)k(Lt,I,A),zt.negate(),Gt.copy(Qs).lerp(Ri,.64+.31*_).multiplyScalar(.578+.161*A);else{let V=.5+.5*Math.sin(21.41*R+v+.5*Math.sin(q*7.1)),B=V*V*(1-.369*A)*(.48+.52*Math.sin(q*3.21+v));Gt.copy(s).lerp(M,.307+.64*B).lerp(Qs,.086+.285*A),Gt.multiplyScalar(.512+.376*A+.071*_+.073*I)}z===h&&(zt.lerp(ke.set(Lt.x,.086,Lt.z+.52).normalize(),.72).normalize(),Gt.lerp(Ri,.42)),e(Lt,zt,Gt,b?.493:.22+.78*I,-1.02-R*.269-.013*_)}S&&t.join(F-a,a,!0)}for(let S of[0,a-1])for(let b=0;b<=h;b++){let z=t.count,{h:F,rib:C}=T(S,b,Lt);zt.set(S?.81:-.81,.204,-.513).normalize(),e(Lt,zt,Ri,.66,-1.026),k(Lt,F,C),e(Lt,zt,o,.313,-1.012),b&&t.join(z-2,2,!0)}}function wr(l){let{B:t,send:e,rich:i,hue:s,shade:o,seed:r,lean:c}=l,n=yt(r),a=i?29:13,h=n(1.17,2.03),f=n(.212,.326),d=n(.063,.231),p=n(-.22,.244),m=n(0,O),u=[[-.36,.01,0],[-.317,.574,0],[-.19,.83,0],[.04,.937,0],[.253,1.06,0],[.524,1,0],[.838,.9,0],[.945,.871,.39],[1,.796,.92],[1.021,.653,1],[1,.487,.729],[.96,.411,.203],[.838,.362,.04],[.777,0,.01]],x=Array.from({length:a},(k,S)=>{let b=O*S/a;return[.067*Math.sin(2.47+b*4)+.063*Math.sin(5.8+3*b)+n(-.058,.042),-.068+.054*Math.sin(3*b+m)+.043*Math.cos(b*2)-.126*sn(Math.max(0,Math.cos(b+m)))+n(-.022,.022)]}),g=(k,S)=>S.set(p*(k*k-.127),-.08+d*(k+.23)+.044*Math.sin(k*2.817),h*(k-.466)),y=P();for(let k=0;k<u.length;k++){let S=t.count,[b,z,F]=u[k],C=k>=11;g(b,y);for(let I=0;I<a;I++){let A=O*I/a,_=Math.cos(A),q=Math.sin(A),[R,V]=x[I],B=Math.sin(A*12+.16),D=z*f*(1+R+.071*Math.sin(5*A+2.81*b+m)+(C?.116:.032)*B);Lt.copy(y),Lt.x+=D*_,Lt.y=(Lt.y+D*q)*c,Lt.z+=V*bt((b-.5)*2,0,1);let N=C?-1:1;zt.set(_*N,q*N/c,(k<2?-.83:.03)+.097*Math.cos(A*7)-q*d-.155*_*p),zt.lerp(ae.set(0,0,1),F*.917).normalize(),Gt.copy(s).lerp(o,C?.74:.271-.14*b).lerp(Qs,F*.81),Gt.multiplyScalar((C?.57+.15*B:.848+.11*B+.14*q)*(k===13?.21:1)),e(Lt,zt,Gt,C?.17:.35+.53*bt(b,0,1),-2)}k&&t.join(S-a,a)}let v=i?12:4,w=P(),M=P(),T=P();for(let k=0;k<v;k++){let S=.09+.693*k/v,b=k*2.384+m,z=Math.cos(b),F=Math.sin(b);if(F<-.497)continue;let C=n(.067,.116),I=C*n(1.286,1.861),A=i?12:7;g(S,y),w.set(z,F,.538).normalize(),ke.set(-F,z,0),ae.crossVectors(w,ke).normalize(),y.x+=z*f*.804,y.y+=F*f*.804,y.z-=.024;let _=[[-.426,.643,0],[0,1.298,0],[.816,1,.16],[1,.89,1],[.973,.637,.78],[.319,.54,0],[.18,0,0]];for(let q=0;q<_.length;q++){let R=t.count,[V,B,D]=_[q];for(let N=0;N<A;N++){let X=O*N/A;T.copy(ke).multiplyScalar(Math.cos(X)).addScaledVector(ae,Math.sin(X)),M.copy(y).addScaledVector(w,I*V).addScaledVector(T,C*B*(1+.089*Math.sin(3*X+b))),M.y*=c,zt.copy(T).multiplyScalar(q>4?-1:1).lerp(w,.379+.54*D),zt.y/=c,zt.normalize(),Gt.copy(q>=5?on:s).lerp(Ri,.774*D),Gt.multiplyScalar(q>=5?.21:q<2?.754:.769+.198*D),e(M,zt,Gt,q>=5?.16:.846,-2)}q&&t.join(R-A,A)}}}function Mr(l){let{B:t,send:e,rich:i,hue:s,shade:o,seed:r,lean:c}=l,n=yt(r),a=i?23:12,h=i?104:54,f=n(-1.3,.1),d=n(2.61,3.46),p=n(.54,.811),m=n(.319,.389),u=n(1.97,2.87),x=n(9,15),g=yr.clone().lerp(on,n(.12,.93)),y=n(.094,.39);for(let v=0;v<h+6;v++){let w=t.count,M=v>h+1,T=v<=h?v/h:1-[0,.003,.011,.027,.036,.039][v-h],k=T*O*d+f,S=Math.cos(k),b=Math.sin(k),z=Math.exp(u*(T-1)),F=v===h||v===h+1,C=Math.sin(k*7+1.43),I=p*(1-z)-.082+.083*Math.exp(-T*24),A=(.523+.016*C)*z*bt(28*T,0,1);for(let _=0;_<a;_++){let q=O*_/a,R=Math.cos(q),V=Math.sin(q),B=x*q+.4*Math.cos(1.5*k),D=.023*Math.cos(B)+.049*Math.sin(k*9.16+.749*V),N=m*z*[1,.936,.852,.816,.723,0][Math.max(0,v-h)]*(1+D+(F?.06:0))*bt(33*T,0,1),X=A+N*R;Lt.set(X*S-y*.42,(I+N*V*.87)*c,X*b),zt.set(S*R,V,b*R).multiplyScalar(M?-1:1),F&&zt.lerp(ke.set(-b,0,S),.82),v===0&&zt.set(0,1,0),zt.normalize();let tt=.5+.5*Math.cos(q*4.21+k*.34+Math.sin(k*2+q)*.246),$=Math.pow(tt,5)*bt(.83+.33*C,0,1);Gt.copy(s).lerp(Qs,.385).lerp(g,.127+.69*$),M?Gt.lerp(o,.77).multiplyScalar(v>h+3?.146:.52):F&&Gt.lerp(Ri,.81),Gt.multiplyScalar(.82+.092*Math.cos(B)+.126*C),e(Lt,zt,Gt,M?.23:.73,-3.1-.268*T)}v&&t.join(w-a,a)}}function zr(l){let{B:t,send:e,rich:i,hue:s,shade:o,seed:r,lean:c}=l,n=yt(r),a=i?32:13,h=i?15:7,f=n(.707,1.143),d=n(.566,1),p=n(.217,.537)*c,m=n(0,O),u=n(-.153,.217),x=n(0,O),g=(y,v,w)=>{let M=Math.cos(v),T=Math.sin(v),k=.122*Math.sin(3*y+m)+.073*Math.cos(5*y+v*.92)+.034*Math.sin(9*y-2.43*v),S=M*(.919+M*k),b=Math.cos(y),z=Math.sin(y),F=S*b,C=S*z,I=T-.196+.071*Math.sin(4*F+5*C+x)+.056*Math.cos(11*F-2*C+v)*M;w.set(d*F,p*I+u*C*.315,f*C+.184*p*T)};for(let y=0;y<=h;y++){let v=t.count,w=y/h,M=-.801+(vr*.5+.801)*w;for(let T=0;T<a;T++){let k=T*O/a;g(k,M,Lt),g(k+.07,M,ke),g(k-.07,M,ae),ke.sub(ae),g(k,M+.093,ae),g(k,M-.093,zt),ae.sub(zt),zt.crossVectors(ke,ae),zt.lengthSq()<1e-12?zt.set(0,1,0):zt.normalize().negate(),Gt.copy(s).lerp(o,.23+.109*Math.cos(4.3*M+k+x)),e(Lt,zt,Gt,w,-2.09)}y&&t.join(v-a,a)}}function kr(l,t,e){let i=t?768:1536,s=i/10,o=e||new Uint8Array(i*i).fill(255),r=new Rt(o,i,i,ls);if(r.magFilter=ee,r.minFilter=ni,r.generateMipmaps=!0,r.needsUpdate=!0,l.sand.material.uniforms.contacts={value:r},e)return;let c=ht(15587511),n=ht(6699315);function a(y,v,w,M,T,k){let S=(y+5)*s-.5,b=(v+5)*s-.5,z=s*w,F=s*M,C=Math.cos(T),I=Math.sin(T),A=Math.ceil(Math.max(z,F)*2.15);for(let _=Math.floor(b)-A;_<=b+A;_++)if(!(_<0||_>=i))for(let q=Math.floor(S)-A;q<=S+A;q++){if(q<0||q>=i)continue;let R=q-S,V=_-b,B=(C*R-I*V)/z,D=(I*R+C*V)/F,N=k*Math.exp(-1.07*(B*B+D*D));o[_*i+q]*=1-N}}let h=new _t,f=new _t,d=P(),p=P(),m=P(),u=Array.from({length:97},(y,v)=>[-.017+.172*Math.sin(O*v/96),-1.17+.725*Math.cos(O*v/96)]);function x(y,v){if(Math.abs(y+.017)>.515||Math.abs(v+1.17)>1.071)return 1;let w=1;for(let M=1;M<u.length;M++){let[T,k]=u[M-1],S=u[M][0]-T,b=u[M][1]-k,z=bt(((y-T)*S+(v-k)*b)/(S*S+b*b),0,1);w=Math.min(w,Math.hypot(y-T-S*z,v-k-b*z))}return w}function g(y,v,w,M,T){let k=en(w.x);w.x>Ie.x-.187&&w.x<Ie.x+.134&&Math.abs(w.z-k)<.113+1.218*M&&(w.z=k+(w.z<k?-1:1)*(.113+1.218*M));let{x:S,z:b}=w,z=x(S,b),F=Math.hypot(S-Ie.x,b-Ie.z),C=F<1.05||z<.253,I=C?l.sandSkin:l.sandTop;w.y=I(S,b),M=Math.min(M,.0021+.51*Math.max(0,z-.122));let A=yt(40159+v*7919),_=bt(.41+F*1.31,.44,1);M*=_*(C?.855:1);let q=T.clone().lerp(c,A(.17,.65)),R=q.clone().lerp(n,.45),V=A(0,O),B=A(0,1),D=I(S-M,b)-I(S+M,b),N=I(S,b-M)-I(S,b+M);d.set(D,M*2,N).normalize(),h.setFromUnitVectors(Mt,d).multiply(f.setFromAxisAngle(Mt,V));let tt=.48+.52*l.sandLight(S,b),$=c.clone(),H=(W,Z,Y,J,lt)=>{p.copy(W).multiplyScalar(M).applyQuaternion(h).add(w),m.copy(Z).applyQuaternion(h),y.vertex(p,m,$.copy(Y).multiplyScalar(tt),9,J,lt,B)},Q=Math.hypot((S+.048)*.69,(b-1.726)*1.12),ot=.849+.151*U(.09,.194,Q),E=C&&!t&&(F<.607||z<.196),L={B:y,send:H,rich:E,hue:q,shade:R,seed:54127+31831*v,lean:ot};if(v%5===0||C&&v%4===1?(br(L),a(S,b,M*.803,M*.827,V,.76)):v%6===0||C&&v%3===1?(wr(L),a(S,b,M*.566,M*.965,V,.791)):Q>.129&&B<.321?(Mr(L),a(S,b,M*.852,M*.804,V,.812)):(zr(L),a(S,b,M*.842,M*1.011,V,.818)),C&&M>.01&&z>.122+3.18*M)for(let W=0;W<9;W++){let Z=A(0,O),Y=A(1.3,2.88)*M,J=S+Y*Math.sin(Z),lt=b+Y*Math.cos(Z),rt=A(81e-5,.00322)*(.658+.342*U(.062,.138,Q)),it=(W%4===0?R:q).clone().lerp(c,A(.146,.737)),st=y.count,ut=P(J,I(J,lt),lt);ut.y-=rt*A(.063,.246),y.oval(ut,P(rt*A(.65,1.27),A(.377,.715)*rt,A(.511,.862)*rt),it.multiplyScalar(tt*tt),9,B,E?11:7,E?7:5,h);for(let et=st;et<y.count;et++){let nt=3*et,at=1+.082*Math.cos(982*y.p[nt]+1986*y.p[nt+2]);y.p[nt]=J+(y.p[nt]-J)*at,y.p[nt+2]=lt+(y.p[nt+2]-lt)*at,y.form[4*et+2]=-2.16}a(J,lt,rt*1.46,rt*1.18,Z,.424)}}return g}function Sr(l){let{pos:t,normals:e}=l,i=l.geo.index.array,s=new Map,o=.188,r=.041,c=(z,F,C)=>z*16384+F*128+C,n=z=>Math.floor(z/o),a=P(),h=P(),f=P(),d=P(),p=P();for(let z=0;z<i.length;z+=3){a.fromArray(t,i[z]*3),h.fromArray(t,i[z+1]*3),f.fromArray(t,i[z+2]*3),d.copy(a).min(h).min(f).addScalar(-r).multiplyScalar(1/o).floor(),p.copy(a).max(h).max(f).addScalar(r).multiplyScalar(1/o).floor();for(let F=d.x;F<=p.x;F++)for(let C=d.y;C<=p.y;C++)for(let I=d.z;I<=p.z;I++){let A=c(F,C,I),_=s.get(A);_||s.set(A,_=[]),_.push(z)}}let m=new ei,u=P(),x=P(),g=P(),y=P(),v=P(),w=P(),M=l.display,T=M?.nearIndex?.array,k=new ei;function S(z,F,C){return z.fromBufferAttribute(M.attributes.position,F).addScaledVector(w.fromBufferAttribute(M.attributes.rounded,F),C)}function b(z,F){k.origin.copy(x).addScaledVector(g,.013),k.direction.copy(g).negate();for(let C=0;C<z.length;C++){let I=4*z[C];for(let A=I;A<I+12;A+=3)if(S(a,T[A],F),S(h,T[A+1],F),S(f,T[A+2],F),k.intersectTriangle(a,h,f,!0,u)&&x.distanceToSquared(u)<.0076**2)return!0}return!1}return function(F,C,I=r,A=!1){let _=s.get(c(n(F.x),n(F.y),n(F.z)));if(!_)return null;m.origin.copy(F).addScaledVector(C,r+1e-5),m.direction.copy(C).negate();let q=I*I,R=!1;for(let V=0;V<_.length;V++){let B=_[V],D=i[B]*3,N=i[B+1]*3,X=i[B+2]*3;if(a.fromArray(t,D),h.fromArray(t,N),f.fromArray(t,X),!m.intersectTriangle(a,h,f,!0,u))continue;let tt=u.distanceToSquared(F);if(!(tt>=q)&&(de.getNormal(a,h,f,y),!(y.dot(C)<.216))){if(A){let $=w.subVectors(a,f).cross(v.subVectors(h,f)).length(),H=Math.sqrt(Math.max(a.distanceToSquared(h),a.distanceToSquared(f),h.distanceToSquared(f)));if($<H*.0098)continue}x.copy(u),q=tt,R=!0,de.getBarycoord(u,a,h,f,v),A&&Math.min(v.x,v.y,v.z)<.027&&x.lerp(w.addVectors(a,h).add(f).multiplyScalar(1/3),.192),g.fromArray(e,D).multiplyScalar(v.x),g.addScaledVector(w.fromArray(e,N),v.y),g.addScaledVector(w.fromArray(e,X),v.z),g.lerp(y,.382).normalize().lerp(C,.228).normalize(),g.dot(y)<.892&&g.lerp(y,.64).normalize()}}return R&&A&&T&&(!b(_,1)||!b(_,.5))?null:R?{p:x,n:g}:null}}function Ar(l,t,e){let i=t.map(([s,o])=>({name:s,attributes:Object.fromEntries(Object.entries(o.attributes).map(([r,c])=>[r,c.array])),near:o.nearIndex.array,far:o.farIndex.array,bounds:o.boundingSphere}));return{revision:e,contacts:l.sand.material.uniforms.contacts.value.image.data,rows:i}}function Tr(l,t,e=l.plants?.items){let i,s=P(-2.84,-2.57,2.17),o=yt(28142),{pos:r,normals:c,ao:n}=t,a=new Map;function h(V,B,D){let N=[Math.floor((V+4.5)/3),B<0?0:1,D].join("_");a.has(N)||a.set(N,new qi(!0)),i=a.get(N)}let f=[16178603,16771273,9463116,12424574,8610899,15845269,13545887].map(ht),d=[14507573,8491600,15508318,14836852,9061750,12146477,13318456,2645083].map(ht),p=kr(t,l.mobile),m=l.hits,u=m?null:Sr(t),x=0;function g(){let V=x;if(x+=6,x>m.length)throw Error("Incomplete surface samples");return Number.isNaN(m[V])?null:{p:P().fromArray(m,V),n:P().fromArray(m,V+3)}}let y=[[-.24,.53,0],[.17,.924,0],[.58,1.02,0],[.828,.957,0],[.962,.887,.69],[1,.817,1],[.996,.74,.83],[.934,.641,.37],[.71,.564,.06],[.49,.36,0],[.421,0,0]],v=[[-.29,.61,0],[.371,.963,0],[.792,.971,0],[.961,.896,.63],[1,.738,1],[.961,.589,.53],[.741,.474,.04],[.52,0,0]],w=[[-.28,.49,0],[.297,.894,0],[.598,1,0],[.848,.79,.07],[.934,.338,.36],[1,.271,.82],[.97,.167,.38],[.88,0,0]];function M(V,B,D,N,X,tt,$,H=!1){let Q=P().crossVectors(B,Math.abs(B.x)<.79?P(1,0,0):P(0,0,1)).normalize(),ot=P().crossVectors(B,Q).normalize(),E=ht(H?16109213:16238733),L=X.clone(),W=tt?23:l.mobile?9:H?12:15,Z=H?w:tt?y:v,Y=P(),J=P(),lt=P(),rt=Math.cos($*6.28+V.y*8.34),j=3+Math.floor(3.47*Math.abs(rt));for(let it=0;it<Z.length;it++){let[st,ut,et]=Z[it],nt=i.count,at=it>=(H?6:tt?7:5),mt=st<0?-(N>.019?.0102:.0086):N*st;for(let ft=0;ft<W;ft++){let xt=ft*O/W,ct=Math.cos(j*xt+$*4.73+.18*st),dt=.116*Math.sin(3*xt+$*16.4+.316*st)+.064*ct+.061*Math.cos(2*xt+7.41*st+$*3.081);Y.copy(Q).multiplyScalar(Math.cos(xt)).addScaledVector(ot,Math.sin(xt)),J.copy(V).addScaledVector(Y,ut*D*(1+dt)),J.addScaledVector(B,mt+D*(.086*ct+.109*Math.sin(xt+$*2.3))*st),it>1&&J.addScaledVector(ot,D*.388*st*st*rt).addScaledVector(Q,D*.142*st);let gt=at?.084+et*1.22:et*1.51-.267+.209*st;lt.copy(Y).multiplyScalar(at?-1:1),it===Z.length-1&&(gt=2.16),H&&it===3&&(gt=1.12),lt.addScaledVector(B,gt).normalize();let Tt=at?.05+.46*et:.49+.51*st+.053*ct;L.copy(X).lerp(E,.019+.461*et),L.multiplyScalar(Tt*(1+.12*dt+.081*Math.sin(2.32*xt+st*.917))),i.vertex(J,lt,L,10,st,0,$)}it&&i.join(nt-W,W)}}for(let V=0;V<1220;V++){let B=o(-4.21,4.21),D=o(-3.19,2.69);if(B*B+D*D>13||D>2.4&&Math.abs(B)<1.2)continue;let N=t.sandTop(B,D),X=t.distance(B,N,D);if(X<0||X>.5&&o()<.69)continue;h(B,D,0);let tt=P(B,N,D),$=o(.012,.057)*bt(1.15-X,.35,1),H=f[Math.floor(o(0,f.length))];p(i,V,tt,$,H),o(),o(),o(),V%5&&V%6&&o()}let T=yt(312035);for(let V=0;V<114;V++){let B=T(0,1),D=-3.25+B*1.56+T(-.18,.18),N=(V%3===0?.275:-.964)+.17*Math.cos(B*10)+T(-.21,.22),X=t.sandTop(N,D);if(t.distance(N,X,D)<.02||Math.hypot(N,X,D)>5.628)continue;h(N,D,0);let tt=.008+T()**2*.043;p(i,V+3171,P(N,X,D),tt,f[V%f.length])}let k=new Map,S=e?.filter(V=>V.type==="lobe"||V.type==="flower"||V.type==="cap")||[],b=P();function z(V,B){for(let D of S){let N=D.size;if(b.subVectors(V,D.p),b.lengthSq()>(N+B)**2)continue;let X=b.dot(D.dir),tt=D.type==="flower"?.39:D.type==="cap"?.676:.771;if(!(X+B<-.067*N||X-B>.516*N)&&b.lengthSq()-X*X<(tt*N+B)**2)return!0}return!1}let F=(V,B,D)=>V*16384+B*128+D,C=V=>V.clone().multiplyScalar(8).floor();for(let V=0;V<1190;V++){let B=t.siteIndex(o);if(n[B/3]<96||c[B+1]<-.65)continue;let D=P().fromArray(r,B),N=P().fromArray(c,B);if(D.y<Di(D.x,D.z)-.02)continue;h(D.x,D.z,D.y<-1.6?0:1);let X=d[Math.floor(o(0,d.length))],tt=o(.026,.148),$=P().crossVectors(N,P(.16,.98,-.17)).normalize(),H=P().crossVectors(N,$),Q=Math.min(1,Math.max(.087,n[B/3]/255)),ot=o(4,13),E=V%4;for(let L=0;L<ot;L++){let W=tt*o(.093,.302),Z=L*2.41,Y=D.clone().addScaledVector($,Math.sin(Z)*.64*tt*Math.sqrt(L/ot)).addScaledVector(H,Math.cos(Z)*.66*tt*Math.sqrt(L/ot)),J=X.clone().multiplyScalar(o(.55,1.46)*Q),lt=Y.distanceToSquared(s)<.76,rt=lt||Math.abs(Y.x-1.361)<.616&&Math.abs(Y.y+1.841)<.58&&Math.abs(Y.z-1.37)<.565||Math.abs(Y.z+3.277)<.37&&Math.abs(Y.y+1.426)<.34&&Math.abs(Y.x-1.4)<.48,j=Math.hypot(Y.x-1.34,Y.y+1.857,Y.z-1.34),st=lt&&Y.distanceToSquared(s)<.169||Y.x<-.96&&Y.x>-1.72&&Math.hypot(Y.y+3.34,Y.z-2.762)<.204,ut=E===0||E===3,et=W*(ut?o(.9,2.71):o(1.04,2.9));if(j<.192||st)continue;let nt=m?g():u(Y,N,Math.min(.04,.013+et*.61),!0);if(l.trace){nt?l.trace.push(nt.p.x,nt.p.y,nt.p.z,nt.n.x,nt.n.y,nt.n.z):l.trace.push(NaN,0,0,0,0,0);continue}if(!nt)continue;let at=W*(ut?rt?.81:.964:.734),mt=nt.p.clone().addScaledVector(nt.n,et),ft=nt.p.clone().addScaledVector(nt.n,et*.688);if(z(mt,at)||z(ft,at))continue;let xt=at,{x:ct,y:dt,z:gt}=C(mt);for(let Ct=ct-1;Ct<=ct+1;Ct++)for(let Dt=dt-1;Dt<=dt+1;Dt++)for(let Pt=gt-1;Pt<=gt+1;Pt++){let Ot=k.get(F(Ct,Dt,Pt));if(Ot)for(let wt of Ot){let Wt=Math.min(wt.end.distanceTo(mt),wt.mid.distanceTo(mt),wt.end.distanceTo(ft),wt.mid.distanceTo(ft));at=Math.min(at,.784*Wt-wt.r)}}if(at<xt*.6)continue;let Tt=F(ct,dt,gt);k.has(Tt)||k.set(Tt,[]),k.get(Tt).push({end:mt,mid:ft,r:at}),M(nt.p,nt.n,at,et,J,rt,L*.163+V*.51,ut&&!rt)}}if(l.trace)return;if(m&&x!==m.length)throw Error("Mismatched surface samples");let I=t.sand.geometry.attributes,A=yt(8821),_=[];for(let V=0;V<I.underside.count;V++)I.underside.getX(V)<.36||I.position.getY(V)>-4.2||I.position.getZ(V)<1.44||I.normal.getY(V)>.23||Math.abs(I.position.getX(V))>2.48||_.push(V);let q=[8082246,9790026,9461090,12748145,10585189,7489343,8680804].map(ht),R=[13591085,14385985,12206937,15168845,9664143,15706487,12822917].map(ht);for(let V=0;V<(l.mobile?279:552);V++){let B=_[Math.floor(A()*_.length)],D=P().fromBufferAttribute(I.position,B),N=P().fromBufferAttribute(I.normal,B).normalize(),X=Math.cos(D.x*5.2+D.z*8.47)+Math.sin(D.x*13.2-D.z*2.14);if(D.length()>5.864||X<-.831&&A()>.04||D.z<2.54&&A()<.67)continue;let tt=P().crossVectors(N,P(.178,.11,1)).normalize(),$=P().crossVectors(N,tt),H=new _t().setFromUnitVectors(Mt,N),Q=A(.009,.034),ot=A(),E=ot<.19;h(D.x,D.z,-1);let L=q[Math.floor(A()*q.length)],W=R[Math.floor(A()*R.length)],Z=Math.floor(A(2,E?9:6));for(let Y=0;Y<Z;Y++){let J=Q*A(.223,.77),lt=Y*2.42,rt=Y===0?0:A(.46,1.36)*Q,j=D.clone().addScaledVector(tt,rt*Math.sin(lt)).addScaledVector($,rt*Math.cos(lt));j.addScaledVector(N,-.28*J);let it=(E?W:L).clone().multiplyScalar(A(.38,.81));if(E){let st=J*A(1.1,2.34);if(M(j,N,J*.61,st,it,!0,A()),Y===0&&A()<.21)for(let ut=0;ut<13;ut++){let et=ut*O/13,nt=P().copy(tt).multiplyScalar(Math.cos(et)).addScaledVector($,Math.sin(et)),at=j.clone().addScaledVector(N,st*.87).addScaledVector(nt,J*.46),mt=at.clone().addScaledVector(nt,A(.008,.016)).addScaledVector(N,A(.01,.026)),ft=at.clone().lerp(mt,.674).addScaledVector(N,.00341);i.tube([at,ft,mt],[.00107,61e-5,16e-5],W,ht(16772552),2,.0043,5,A())}}else i.oval(j,P(J*1.41,J*A(.33,.91),J*A(.67,1.34)),it,9,A(),8,5,H)}}return[...a].map(([V,B])=>[V,B.make()])}var $s=class{constructor(t){this.detail=t,this.p=[],this.tissue=[],this.dye=[],this.idx=[]}get count(){return this.p.length/3}at(t,e,i,s,o,r,c,n,a,h){this.p.push(t,e,i),this.tissue.push(s,o,r,c),this.dye.push(n,a,h)}ring(t,e){let i=this.idx;for(let s=0;s<e;s++){let o=t+s,r=t+(s+1)%e;i.push(o,r,o+e,o+e,r,r+e)}}lathe(t,e,i,s=null,o=0,r=.27){let c=P();for(let n=0;n<t.length;n++){let[a,h,f,d,p,m=n/(t.length-1)]=t[n],u=this.count;for(let x=0;x<e;x++){let g=x*O/e;c.set(h*Math.cos(g),a,-h*Math.sin(g)),s&&s(c,g,h,a,m),this.at(c.x,c.y,c.z,i,m,o*Math.max(0,a),r,f,d,p)}n&&this.ring(u-e,e)}}stem(t,e,i,s,o,r,c=1,n=0,a=1,h=null){let f=t.length-1,d=P(),p=P(),m=P(),u=P();for(let g=0;g<=f;g++){let y=g/f,v=h?h[g]:K(n,a,y),w=t[g],M=this.count;d.subVectors(t[Math.min(g+1,f)],t[Math.max(g-1,0)]).normalize(),g||m.copy(Math.abs(d.y)<.861?Mt:P(0,0,1)),p.crossVectors(m,d).normalize(),m.crossVectors(d,p);let[T,k,S]=o(y,v,g);for(let b=0;b<i;b++){let z=O*b/i;u.copy(w).addScaledVector(p,e[g]*Math.cos(z)).addScaledVector(m,e[g]*Math.sin(z)),this.at(u.x,u.y,u.z,s,v,c,r,T,k,S),this.cord&&(this.cord.push(w.x,w.y,w.z),this.rest.push(d.x,d.y,d.z)),this.gauze&&this.gauze.push(Math.cos(z),Math.sin(z),e[g],this.finger)}g&&this.ring(M-i,i)}let x=this.count-i;for(let g=1;g<i-1;g++)this.idx.push(x,x+g,x+g+1)}finish(){let t=new qt,e=(i,s,o)=>t.setAttribute(i,new ne(s,o));return e("position",this.p,3),e("tissue",this.tissue,4),e("dye",this.dye,3),this.gauze&&e("gauze",this.gauze,4),this.cord&&(e("cord",this.cord,3),e("rest",this.rest,3)),t.setIndex(this.idx),t.computeVertexNormals(),t.computeBoundingSphere(),t}},ac=(l,t,e)=>P(t*Math.cos(l),e,-t*Math.sin(l));function Fr(l){let t=[],e=[],i=l?53:103,s=yt(l?41821:8643);for(let r=0;r<i;r++){let c=r*2.3999632+s(-.029,.029),n=Math.sqrt(.033+.967*(r+.441)/i)*s(.984,1.021);t.push({a:c,radius:n,p:ac(c,n,0),d:1e7})}let o=Math.floor(i*.57);for(;t.length;){let[r]=t.splice(o,1);e.push(r);let c=-1;for(let n=0;n<t.length;n++){let a=t[n];a.d=Math.min(a.d,r.p.distanceToSquared(a.p)),a.d>c&&(c=a.d,o=n)}}return e}var zd=[Fr(!1),Fr(!0)];function cc(l){let t=new $s(l),e=[[-.302,.467,.031,0,.173],[-.136,.758,.132,.019,.377],[-.076,.793,.246,.038,.473],[.159,.764,.371,.072,.652],[.277,.714,.512,.083,.811],[.407,.631,.708,.134,.973],[.463,.586,.867,.193,1],[.441,.544,.798,.082,.841],[.38,.526,.447,.011,.427],[.286,.422,.237,.007,.154],[.263,.248,.176,.015,.106],[.261,0,.014,0,.068]],i=[[.071,.431,.109,.128,.142],[.389,.493,.36,.213,.44],[.544,.436,.514,.339,.57],[.792,.351,.721,.452,.763],[.927,.384,.843,.646,.918],[.991,.474,.966,.712,.992],[1.003,.408,.839,.648,.856],[.961,.267,.653,.247,.517],[1.031,.218,.758,.343,.69],[1.064,.127,.912,.593,.917],[1.061,.098,.708,.429,.762],[1.029,.071,.26,.13,.32],[.938,.058,.142,.013,.102],[.927,.006,.036,0,.021]],s=[4,6,9,16,40][l],o=[[0,5,11],[0,4,6,11],[0,2,4,6,8,11],[0,2,3,5,6,8,9,11]][l],r=[[0,5,13],[0,3,5,13],[0,2,4,5,7,13],[0,2,3,4,5,6,7,9,11,13]][l];if(t.lathe(o?o.map(n=>e[n]):e,s,1,(n,a,h,f,d)=>{let p=.14*Math.sin(4*a)+.32*Math.sin(a*3+f)+.526*Math.sin(a*8+.316)+.127*Math.cos(a*19-f),m=1+.153*p;n.x*=m,n.z*=m,n.y+=.139*h*p}),t.lathe(r?r.map(n=>i[n]):i,s,2,(n,a,h,f,d)=>{let p=1+.109*Math.sin(8*a+.134*f);n.x*=p,n.z*=p*(.96-.58*Math.max(0,2.4*d-1.465)),n.y+=.054*h*Math.sin(a*8+.176*f)}),l===0)return t.finish();let c=yt(738369);for(let n=0;n<8;n++){let a=O*n/8+c(-.052,.052),h=Math.cos(a),f=Math.sin(a),d=c(),p=c(-.169,.137),m=c(-.067,.193),u=c(.873,1.061),x=c(.251,.747),g=[0,1,3,8,20][l],y=[0,3,4,6,12][l],v=[],w=[],M=(z,F=0,C=0)=>{let I=.308+u*z*(.617+.558*z-.179*z*z)+C,A=F+p*z*z+m*Math.sin(z*pt),_=.927+x*z+(.186+.167*d)*Math.sin(z*pt);return P(h*I+f*A,_,-f*I+h*A)},T=z=>.153-.098*z-.023*z*z+.016*Math.sin(z*pt);for(let z=0;z<=g;z++){let F=z/g;v.push(M(F));let C=F>.947?Math.sqrt(Math.max(.113,1-((F-.947)/.054)**2)):1;w.push((z===g&&g<=3?.032:T(F)*C)*(g<=3?1.36:1))}if(t.stem(v,w,y,3,z=>[.692+.231*z,.736+.221*z,.634+.371*z],d,0),l<3)continue;let k=l===4?9:2,S=l===4?8:3,b=l===4?10:8;for(let z=1;z<b;z++)for(let F of[-1,1]){if(l===3&&z%2===0)continue;let C=z/b,I=Math.sin(z*8.13+2.297*n+1.836*F),A=(.117+.142*Math.sin(pt*C))*(1+.138*I),_=[],q=[];for(let R=0;R<=k;R++){let V=l===4?.5-.5*Math.cos(pt*R/k):R/k,B=F*(T(C)*.671+V*A*(1-.062*V)),D=M(C,B,(.064+.101*C)*V*(.694+.306*V)+.056*I*V*V*V);D.y+=V*(.136+.038*Math.sin(13*C+F*d))+.036*Math.sin(pt*V)+.019*I*V*V,_.push(D);let N=V<.883?1:Math.sqrt(Math.max(.009,1-((V-.883)/.117)**2));q.push((.038-.021*V+.0049*Math.sin(V*pt)+.007*Math.exp(-((V-.84)**2)*48))*(l===4?N:R===k?.592:1.41))}t.stem(_,q,S,4,R=>[.801+.19*R,.847+.14*R,.716+.309*R],d,C)}}return t.finish()}var lc=Nt+Be+Us+`
uniform highp sampler2D sockets,coarse;
uniform int grade;
attribute float slot;
attribute vec4 tissue;
attribute vec3 dye;
varying vec3 P,N,ink,uvw;
varying vec4 tissueMap,shade;
vec3 orient(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
void main(){
 int i=int(slot+.5);
 ivec2 st=ivec2((i&127)*4,i>>7);
 vec4 seat=texelFetch(sockets,st,0);
 vec4 rotation=texelFetch(sockets,st+ivec2(1,0),0);
 vec4 color=texelFetch(sockets,st+ivec2(2,0),0);
 vec4 flow=texelFetch(sockets,st+ivec2(3,0),0);
 if(grade>0){
   vec4 second=texelFetch(coarse,ivec2((i&127)*2+grade-1,i>>7),0);
   seat.xyz=second.xyz;flow.x=second.w;
 }
 float f=flow.z;
 vec3 root=seat.xyz;
 vec3 here=root+bendFan(root,flow.x,flow.y);
 float part=tissue.x;
 vec3 p=position;
 float arm=part==3.?tissue.y:part==4.?tissue.z:.0;
 float barb=part==4.?tissue.y:.0;
 float beat=tissue.w*6.28318531;
 float age=time*(1.13+.934*f)+f*12.18;
 vec3 dir=here-activeTouch.xyz;
 float fear=activeTouch.w/(1.+147.*dot(dir,dir));
 fear=mix(fear,fringeHold(root),softened(root));
 float alarm=smoothstep(.039+.136*flow.w,.339+.135*f,fear);
 float held=pow(sat(.526+.52*cos(age*.413+4.1*root.x+f)),7.);
 float eat=pow(.5+.5*cos(age+beat+4.713*root.z),5.);
 float tension=.28*held+.359*eat;
 float rest=smoothstep(.736,.979,flow.w)*(.263+.622*day);
 float closing=max(alarm,max(rest,tension*.63));
 float wrap=max(closing,sat(tension+.35*closing));
 float tip=arm*arm;
 float pulse=sin(age-2.87*arm+beat)+.46*cos(age*.83+5.17*arm);
 if(part>2.5){
   float contract=tip*(.159*pulse-.924*wrap);
   p.xz*=1.+contract-.207*arm*wrap;
   p.xz=mat2(1.,-.26*wrap*arm,.26*wrap*arm,1.)*p.xz;
   p.y+=.407*arm*wrap+.131*tip*cos(age*.857+beat)+barb*.036*sin(beat*2.37+time);
 }
 // Roll the feathered tips back over the mouth before it sinks.
 float lip=smoothstep(.13,.766,p.y);
 if(part>1.5){
   p.xz*=1.-.493*lip*closing;
   p.y-=lip*closing*(.467+.373*closing)+.227*p.y*closing;
   p.y-=arm*closing*closing*.821;
 }else{
   float hood=smoothstep(.352,.817,tissue.y);
   p.xz*=1.-.677*hood*closing;
   p.y+=.057*hood*closing;
 }
 float k=seat.w;
 vec3 scale=vec3(k,color.w,k);
 vec3 fixedPoint=root+orient(rotation,p*scale);
 vec3 bend=fixedPoint+bendFan(fixedPoint,flow.x,flow.y);
 vec3 advect=current(here,time*.823,surge)*(.177+.124*sin(age-1.73*arm+beat));
 P=bend+k*tip*advect*(1.-closing);
 N=normalize(orient(rotation,normal*vec3(1.,k/scale.y,1.)));
 ink=color.rgb;
 uvw=position;
 tissueMap=vec4(dye,part);
 shade=vec4(f,closing,tissue.y,arm);
 gl_Position=projectWet(P);
}
`,hc=Nt+ze+`
varying vec3 P,N,ink,uvw;
varying vec4 tissueMap,shade;
void main(){
 vec3 eye=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 if(dot(eye,n)<0.)n=-n;
 float veil=1.-sat(dot(eye,n));
 float f=shade.x;
 float t=shade.z;
 float arm=shade.w;
 float socket=1.-step(1.5,tissueMap.w);
 float branches=step(2.5,tissueMap.w);
 float fringe=step(3.5,tissueMap.w);
 float tint=.534+.281*sin(13.*f)+.184*cos(9.*f);
 vec2 sampleAt=vec2(uvw.x+.337*uvw.y+.16*uvw.z,uvw.z+.641*uvw.y-.387*uvw.x)*.117;
 vec4 fiber=texture2D(stone,sampleAt+f);
 vec4 grit=texture2D(stone,sampleAt*3.15+f);
 float fleck=smoothstep(.577,.778,.643*fiber.g+.473*grit.r-.061);
 float grain=smoothstep(.683,.865,grit.b+.264*(fiber.g-.321));
 vec3 milk=mix(vec3(.821,.433,.286),vec3(.862,.922,.897),tint*.817+.089);
 vec3 coral=ink*(.572+.34*fiber.r+.273*grit.g);
 vec3 stem=mix(ink*.711,vec3(.673,.286,.171),.576*tissueMap.y);
 stem+=vec3(.201,.092,.053)*fleck+.11*grain;
 vec3 c=mix(stem,milk,.283*tissueMap.x+.614*tissueMap.y);
 c=mix(c,coral*(.49+.63*tissueMap.x)+vec3(.131,.074,.062)*fleck+vec3(.143,.084,.067)*grain,socket);
 c*=.673+.324*fiber.g+.22*grit.b;
 c+=vec3(.186,.231,.227)*grain*branches+.13*milk*fleck;
 float stripe=.5+.5*cos(t*29.+fiber.g*3.+5.*f);
 c*=1.-.123*branches*stripe;
 float fold=shade.y*(1.-socket);
 float ao=tissueMap.z*(.682+.319*max(fringe,t))*(1.-.683*fold);
 float glint=pow(sat(dot(n,normalize(eye+skyDir[0]))),95.);
 float edge=1.-smoothstep(.072,.266,distance(cameraPosition,P));
 float hem=.5+.5*cos(arm*37.+8.*f+fiber.r*4.71);
 float bone=smoothstep(.317,.681,fiber.g-.295*grit.r+.187*arm);
 float tubule=smoothstep(.053,.923,t);
 vec3 cold=vec3(.187,.591,.632);
 c=mix(c,cold,.324*branches*(1.-tubule)*(.63+.639*bone));
 c+=vec3(.152,.114,.057)*branches*bone*(.392+.683*arm);
 c+=vec3(.151,.074,.081)*fringe*tubule;
 c+=vec3(.117,.174,.221)*veil*branches;
 c*=.492+.148*fleck+.126*hem*branches;
 c=mix(c,c*(.651+.561*grit.g),edge);
 n=normalize(n+.327*edge*(grit.gbr-.5));
 vec3 diffuse=illumination(P,n,ao,.197+.366*(1.-socket));
 vec3 body=c*diffuse*(.379+.467*ao);
 body+=c*ao*(.014+.078*socket+.099*branches+.043*fringe)*(.361+.729*day);
 body+=milk*branches*(.036+.146*veil)*(.387+.613*tubule)*day*ao;
 body+=vec3(.062,.123,.137)*veil*veil*ao*(.067+.82*day);
 body+=vec3(.158,.152,.132)*glint*day*ao*(.253+.733*fleck);
 body+=milk*vec3(.198,.462,.548)*(.127+.193*branches+.462*fringe)*(1.-day)*ao;
 gl_FragColor=oceanColor(body,P);
}
`;function fc(l,t,e,i){let s=new ts;for(let[d,p]of Object.entries(l.attributes))s.setAttribute(d,p);s.setIndex(l.index);let o=new He(new Float32Array(e).fill(-1),1).setUsage(So);s.setAttribute("slot",o);let r=new Me(s,t);s.instanceCount=0,s.boundingSphere=l.boundingSphere,r.name="Sea fan \xB7 polyps "+i,r.frustumCulled=!1,r.visible=!1;let c=e,n=0,a=0;function h(d){let p=a++;o.array[p]!==d&&(c=Math.min(p,c),n=p+1,o.array[p]=d)}function f(){c<n&&(o.clearUpdateRanges(),o.addUpdateRange(c,n-c),o.needsUpdate=!0),s.instanceCount=a,r.visible=a>0,c=e,n=a=0}return{add:h,finish:f,m:r}}function _r(l,t,e){let i=t.length,s=Math.ceil(i/128),o=new Map,r=P(),c=.121;for(let m of t){let{point:u}=m,x=Math.floor(u.x/c),g=Math.floor(u.y/c),y=Math.floor(u.z/c),v=x+128*g+16384*y;o.has(v)||o.set(v,[]),o.get(v).push(m)}let n=[],a=new Float32Array(512*s*4),h=new Float32Array(256*s*4),f=new Zt,d=0;for(let m of o.values()){let u=d,x=P(),g=1,y=0,v=0;for(let w of m)x.add(w.point),g=Math.min(g,w.flex),y=Math.max(y,w.flex);x.multiplyScalar(1/m.length);for(let w of m){let{point:M,out:T,color:k,spin:S,flex:b,radius:z,height:F}=w;v=Math.max(v,M.distanceTo(x)+2.84*Math.max(F,z));let C=d++*16;h.set(w.coarse,C/2);for(let A=0;A<8;A+=4)v=Math.max(v,r.fromArray(w.coarse,A).distanceTo(x)+2.84*Math.max(F,z)),g=Math.min(g,w.coarse[A+3]),y=Math.max(y,w.coarse[A+3]);M.toArray(a,C),a[C+3]=z,f.quaternion.setFromUnitVectors(Mt,T),f.rotateY(S),f.quaternion.toArray(a,C+4),k.toArray(a,C+8),a[C+11]=F,a[C+12]=b,a[C+13]=e;let I=M.distanceToSquared(Ve)<1e-10;a[C+14]=I?.086777:(.244352*d+S*1.67+50)%1,a[C+15]=I?.108703:(.442136*d+S*.519+50)%1}n.push({center:x,r:v,start:u,end:d,flex:.5*(g+y),spread:.5*(y-g)})}let p={model:a,coarse:h,ranges:n,n:i,phase:e};if(l.packing){let m=new ve;return m.userData.packed=p,l.root.add(m),m}return dc(l,p)}function dc(l,{model:t,coarse:e,ranges:i,n:s,phase:o}){let r=new ve,c=l.shader.uniforms,n=P(),a=P(),h=Math.ceil(s/128);r.count=s,r.name="Gorgonian polyps";let f=new Rt(t,512,h,Fe,ri),d=new Rt(e,256,h,Fe,ri);f.needsUpdate=d.needsUpdate=!0;let p=te(0),m=new We({uniforms:{...c,sockets:te(f),coarse:te(d),grade:p},vertexShader:lc,fragmentShader:hc,side:gi}),x=(l.feathers||(l.feathers=[0,1,2,3,4].map(cc))).map((A,_)=>fc(A,m,s,_));for(let A of x)r.add(A.m);let g=new Int8Array(s).fill(-1),y=[.483,1.67,4.39,11.23,29.31],v=new Float32Array(3*s),w=new Float64Array(s).fill(-10),M=new Int8Array(s),T=new Float32Array(s),k=0,S=new Int8Array(s).fill(-1),b=i.map(()=>({eye:P(),q:new _t,time:-10,far:!1,level:-1,half:0,x:0,y:0,sx:0,sy:0,surge:0,light:0}));function z(A,_){if(p.value>0){let q=_/2+4*(p.value-1);return Gs(A,e[q],e[q+1],e[q+2],e[q+3],o,c)}return Gs(A,t[_],t[_+1],t[_+2],t[_+12],o,c)}function F(A,_){let q=A.center;Gs(_,q.x,q.y,q.z,A.flex,o,c);let R=c.activeTouch.value,V=(q.x-R.x)**2+(q.y-R.y)**2+(q.z-R.z)**2,B=R.w/(.19+.66*V);return A.r*(1+A.flex*(4.67+B))+A.spread*(2.08+R.w*1.16)}function C(A,_,q){let R=!A.userData?.prime;p.value=q.index===q.nearIndex?0:q.index===q.midIndex?1:2;let V=A.matrixWorldInverse.elements,B=A.position,D=A.projectionMatrix.elements,N=D[0],X=D[5],tt=D[8],$=D[9],H=Math.hypot(N,1+Math.abs(tt)),Q=Math.hypot(X,1+Math.abs($)),ot=.5*_*(l.mobile?.754:1),E=c.time.value,L=c.surge.value,W=R&&!c.photo?.value&&c.activeTouch.value.w<1e-4;k=(k+1)%3;for(let Z=0;Z<i.length;Z++){let Y=i[Z],J=b[Z];if(W&&Z%3!==k&&J.far&&J.level===p.value&&E>=J.time&&E-J.time<.039&&Math.abs(L-J.surge)<.005&&Math.abs(J.light-c.day.value)<.006&&J.half===ot&&N===J.sx&&X===J.sy&&tt===J.x&&$===J.y&&B.distanceToSquared(J.eye)<9e-6&&Math.abs(A.quaternion.dot(J.q))>.999996){for(let ft=Y.start;ft<Y.end;ft++)S[ft]>=0&&x[S[ft]].add(ft);continue}let lt=F(Y,n),rt=n.x-B.x,j=n.y-B.y,it=n.z-B.z,st=-rt*V[2]-j*V[6]-it*V[10];J.far=W&&st-lt>.41,J.far&&(J.eye.copy(B),J.q.copy(A.quaternion),J.level=p.value,J.time=E,J.surge=L,J.light=c.day.value,J.half=ot,J.x=tt,J.y=$,J.sx=N,J.sy=X,S.fill(-1,Y.start,Y.end));let ut=J.far?.004+.007*(st+lt)+.19*(Y.flex+Y.spread):0,et=lt+ut;if(st<-et||st>ot*.0103+et)continue;let nt=N*(rt*V[0]+j*V[4]+it*V[8])-tt*st,at=X*(rt*V[1]+j*V[5]+it*V[9])-$*st;if(Math.abs(nt)>st+H*et||Math.abs(at)>st+Q*et)continue;let mt=st<et+.034||Math.abs(nt)>st-H*et||Math.abs(at)>st-Q*et;for(let ft=Y.start;ft<Y.end;ft++){let xt=16*ft,ct;if(mt||st<.92){let Ct=E-w[ft],Dt=!J.far&&W&&st-et>.13&&ft%3!==k&&Ct>=0&&Ct<.044&&M[ft]===p.value&&Math.abs(T[ft]-L)<.005;Dt?a.fromArray(v,ft*3):(z(a,xt),W?(a.toArray(v,ft*3),w[ft]=E,M[ft]=p.value,T[ft]=L):w[ft]=-10);let Pt=a.x-B.x,Ot=a.y-B.y,wt=a.z-B.z;ct=-Pt*V[2]-Ot*V[6]-wt*V[10];let Wt=t[xt+11]*3.72+ut+(Dt?.001+.19*(Y.flex+Y.spread):0);if(ct<-Wt||Math.abs(N*(Pt*V[0]+Ot*V[4]+wt*V[8])-tt*ct)>ct+H*Wt||Math.abs(X*(Pt*V[1]+Ot*V[5]+wt*V[9])-$*ct)>ct+Q*Wt)continue}else ct=st-(t[xt]-Y.center.x)*V[2]-(t[xt+1]-Y.center.y)*V[6]-(t[xt+2]-Y.center.z)*V[10];let dt=t[xt+3]*ot/Math.max(.001,ct),gt=dt>y[4]?4:dt>y[3]?3:dt>y[2]?2:dt>y[1]?1:dt>y[0]?0:-1,Tt=g[ft];(Tt===gt+1&&dt>.871*y[Tt]||Tt===gt-1&&dt<1.034*y[gt])&&(gt=Tt),R&&(g[ft]=gt),J.far&&(S[ft]=gt),gt>=0&&x[gt].add(ft)}}for(let Z of x)Z.finish()}function I(A,_){for(let q of i){let R=F(q,n);if(!(A.distanceSqToPoint(n)>R*R))for(let V=q.start;V<q.end;V++){let B=16*V;z(a,B);let D=A.distanceSqToPoint(a),N=t[B+3]*2.64;if(D>N*N)continue;let X=a.sub(A.origin).dot(A.direction);X>.003&&X<_&&(_=X)}}return _}return r.userData={detail:C,model:t,coarse:e,grade:p,levels:x,contact:I,displace:z,ranges:i},r.visible=!1,l.root.add(r),r}function qe(l){let t=P().crossVectors(l,Math.abs(l.z)<.87?P(0,0,1):Mt).normalize();return[t,P().crossVectors(l,t).normalize()]}function pc(l,t){let e=new Float32Array(l.length),i=new Int8Array(l.length);for(let s=0;s<t.length;s+=3){let o=3*t[s],r=3*t[s+1],c=3*t[s+2],n=l[r],a=l[r+1],h=l[r+2],f=l[o]-n,d=l[o+1]-a,p=l[o+2]-h,m=l[c]-n,u=l[c+1]-a,x=l[c+2]-h,g=u*p-x*d,y=x*f-m*p,v=m*d-u*f;e[o]+=g,e[o+1]+=y,e[o+2]+=v,e[r]+=g,e[r+1]+=y,e[r+2]+=v,e[c]+=g,e[c+1]+=y,e[c+2]+=v}for(let s=0;s<i.length;s+=3){let o=e[s],r=e[s+1],c=e[s+2],n=1/(Math.sqrt(o*o+r*r+c*c)||1);i[s]=Math.round(Math.fround(o*n)*127),i[s+1]=Math.round(Math.fround(r*n)*127),i[s+2]=Math.round(Math.fround(c*n)*127)}return new St(i,3,!0)}var ce=class{constructor(t,e=!1,i=!1){this.p=new Float32Array(3*t),this.life=new Uint16Array(4*t),this.tint=new Uint16Array(3*t),this.count=0,this.table=Array.from({length:3},()=>[]),this.uv=e,i&&(this.local=new Int16Array(t*3))}sample(t,e,i,s,o,r,c=0,n=0,a=0){let h=fi.toHalfFloat,f=this.count++,d=f*3,p=f*4,m=this.p,u=this.tint,x=this.life;if(m[d]=t.x,m[d+1]=t.y,m[d+2]=t.z,this.local){let g=this.local;g[d]=Math.round(32767*c),g[d+1]=Math.round(32767*n),g[d+2]=Math.round(32767*a)}this.uv?(u[d]=65535*e.r,u[d+1]=65535*e.g,u[d+2]=65535*Math.min(1,e.b)):(u[d]=h(e.r),u[d+1]=h(e.g),u[d+2]=h(e.b)),x[p]=h(i),x[p+1]=h(s),x[p+2]=h(o),x[p+3]=h(r)}close(t,e,i,s){let o=(this.count-t)/e;this.table[0].push([t,e,o,e]),this.table[1].push([t,e,o,...i]),this.table[2].push([t,e,o,...s])}index(t,e){let i=this.table[t],s=e&&i.length<96?this.count+" "+JSON.stringify(i):null;if(s&&e.has(s))return e.get(s);let o=i.reduce((a,[,,h,f,d])=>a+6*f*((d?d.length:h)-1),0),r=this.count<65535?new Uint16Array(o):new Uint32Array(o),c=0;for(let[a,h,f,d,p]of i){let m=p?p.length:f;for(let u=1;u<m;u++){let x=a+(p?p[u-1]:u-1)*h,g=a+(p?p[u]:u)*h;for(let y=0;y<d;y++){let v=Math.round(y*h/d),w=Math.round((y+1)*h/d)%h;r[c++]=x+v,r[c++]=x+w,r[c++]=g+w,r[c++]=x+v,r[c++]=g+w,r[c++]=g+v}}}let n=new St(r,1);return s&&e.set(s,n),n}finish(t,e,i,s,o,r=.04,c){if(this.count*3!==this.p.length)throw Error("Incorrect ring count in "+i);let n=new qt;n.nearIndex=this.index(0,c),n.midIndex=this.index(1,c),n.farIndex=this.index(2,c),n.setIndex(n.nearIndex),n.setAttribute("position",new St(this.p,3)),n.setAttribute("life",new Ji(this.life,4)),n.setAttribute("aCol",this.uv?new St(this.tint,3,!0):new Ji(this.tint,3)),this.local&&n.setAttribute("relief",new St(this.local,3,!0)),n.ranges=[s,o],n.setAttribute("normal",pc(this.p,n.nearIndex.array)),n.computeBoundingSphere(),n.boundingSphere.radius+=r;let a=Ye(t,n,e,i);return a.userData.colony=!0,n.setIndex(n.farIndex),a}};var uc=[13317155,11344728,15816731,8271011,14256418,11215123,13509182],mc=[16742465,16738732,16755530,14852351,16562531,16733486,16737906],Cr=ht(5387042),xc=ht(16773069),Vr=l=>P(Math.cos(l),0,Math.sin(l));function gc(l,t,e,i){let[s,o,r,c,n]=t,a=n||null,h=e.layer,f=Math.floor(h),d=f+1;if(a){let q=1;for(;q<a.length-1&&h>a[q];)q++;f=a[q-1],d=a[q]}let p=Math.max(0,Math.min(1,(h-f)/(d-f))),m=e.turn*o,u=0,x=1;for(let q=0;q<c&&(x=Math.round((q+1)*o/c),!(m<=x));q++)u=x;let g=(m-u)/(x-u),y=s+f*o,v=s+d*o,w=y+u,M=v+x%o,T=g>p?y+x%o:v+u,k=1-Math.max(g,p),S=Math.min(g,p),b=1-k-S,z=l.p,F=l.life,C=fi.fromHalfFloat,I=C(F[4*w+2])*k+C(F[4*T+2])*b+C(F[4*M+2])*S,A=e.point,_=e.height*.212;if(A.set(z[3*w]*k+z[3*T]*b+z[3*M]*S,z[3*w+1]*k+z[3*T+1]*b+z[3*M+1]*S,z[3*w+2]*k+z[3*T+2]*b+z[3*M+2]*S).addScaledVector(e.out,-_),i===0)e.flex=I;else{let q=4*(i-1);A.toArray(e.coarse,q),e.coarse[q+3]=I}}function Pr(l,t,e,i,s,o,r,c){let n=ht(uc[o%7]),a=ht(mc[o%7]),h=t(),f=Vr(c),d=Vr(c+pt*.5),p=Mt.clone().lerp(i,.28).normalize(),m=t(-.24,.24),u=yt(h*20713746|0),x=yt(h*318413|0),g=a.clone().lerp(xc,u(.25,.69)),y=.112*s,v=s>1.69,w=(B,D)=>e.clone().addScaledVector(p,D*s).addScaledVector(f,(B+D*D*m)*s).addScaledVector(d,s*(.062*Math.sin(B*8+2.25*D)+.021*Math.sin(D*16+B*9))*D),M=[],T=[],k=[],S=[],b=0;function z(B,D,N,X,tt,$,H,Q,ot,E){let L=Q>=5?11:Q>=2?9:Q>=0||v?8:5,W=Q>=3||Q<0&&v?9:5,Z=v&&hr(B,D,N);b+=Z?fr(W):L*(W+(Q>=0?4:2)),T.push({a:B,m:D,b:N,y:X,z:tt,wide:$,narrow:H,order:Q,c0:ot,c1:E,K:L,rows:W,fine:Z})}function F(B,D,N,X,tt,$,H,Q){let ot=N*.91+t(-.11,.11),E=B+X*Math.sin(ot),L=D+X*Math.cos(ot),W=w(E,L),Z=w(K(B,E,.54)+X*t(-.11,.11),K(D,L,.55)),Y=n.clone().lerp(a,.296*(1-$/6)*u(.21,1.36)).multiplyScalar(H*u(.862,1.17)),J=Y.clone().lerp(a,$<=0?.429:.122),lt=tt*s*u(.561,.734);if(z(Q,Z,W,D,L,lt*1.049,lt*($<=0?.455:.852),$,Y,J),$<=4){let rt=f.clone().multiplyScalar(Math.cos(ot)).addScaledVector(p,-Math.sin(ot)).normalize(),j=u()<.5?-1:1;for(let it=0;it<($===0?2:$>=2?3:1);it++){let st=it===0?.5:it===1?.75:.25,ut=Q.clone().multiplyScalar((1-st)*(1-2*st)).addScaledVector(Z,4*st*(1-st)).addScaledVector(W,st*(2*st-1)),et=K(D,L,st),nt=u(.013,.034)*($>=2?1.274:.961)*s,at=it===0?j:-j,mt=ut.clone().addScaledVector(W.clone().sub(Q),u(.116,.392)).addScaledVector(rt,at*nt).addScaledVector(d,s*u(-.003,.004)),ft=et+mt.clone().sub(ut).dot(p)/s,xt=u(.00125,.00261)*s,ct=ut.clone().lerp(mt,.514).addScaledVector(rt,u(-.004,.004)*s).addScaledVector(p,u(-.005,.005)*s);z(ut,ct,mt,et,ft,xt,xt*u(.45,.839),-1,Y,J),k.push({pos:mt,h:ft,c:J})}}if($>0){let rt=t(.27,.67);F(E,L,ot-rt,X*t(.68,.87),tt*.82,$-1,Math.min(1,H*1.25),W),F(E,L,ot+rt,X*t(.68,.85),tt*.81,$-1,Math.min(1,H*1.26),W),$>1&&t()<.18&&F(K(B,E,.54),K(D,L,.55),ot+(t()<.5?1:-1)*.89,X*.73,tt*.48,$-2,H*1.42,Z)}else M.push({pos:W,h:L,c:J})}let C=w(0,.216),I=w(0,.108);z(e,I,C,0,.216,.034*s,.012*s,7,Cr,n);for(let B=-2;B<=2;B++){let D=.11+.04*(2-Math.abs(B));F(0,D,B*.675,t(.162,.245),.014,s>.85?6:4,.643,w(0,D))}for(let B=1;B<M.length;B++){let D=M[B-1],N=M[B];D.pos.distanceTo(N.pos)<.085*s&&t()<.59&&z(D.pos,D.pos.clone().lerp(N.pos,.5).addScaledVector(p,u(-.01,.01)*s),N.pos,D.h,N.h,.00164*s,.00143*s,-2,D.c,N.c)}let A=s*.082,_=new Map,q=(B,D)=>B+113*D,R=k.concat(M);for(let B of R){let D=B.pos.clone().sub(e),N=Math.floor(D.dot(f)/A),X=Math.floor(B.h*s/A),tt=null,$=null,H=A**2,Q=H;for(let E=-1;E<=1;E++)for(let L=-1;L<=1;L++){let W=_.get(q(N+L,X+E));if(W)for(let Z of W){let Y=B.pos.distanceToSquared(Z.pos);Y<s*s*192e-6||Y>A**2||(B.h>Z.h?Y<H&&(H=Y,tt=Z):Y<Q&&(Q=Y,$=Z))}}for(let E of[tt,$])if(E&&u()<.862-.26*U(.72,.93,B.h)){let L=u(.00103,.00192)*s,W=B.pos.clone().lerp(E.pos,.516).addScaledVector(p,u(-.007,.007)*s).addScaledVector(d,u(-.005,.005)*s);z(B.pos,W,E.pos,B.h,E.h,L,L*u(.73,1.27),-2,B.c,E.c)}let ot=q(N,X);_.has(ot)||_.set(ot,[]),_.get(ot).push(B)}V();function V(){let B=new ce(b),D=P(),N=P(),X=P(),tt=P(),$=P(),H=ht(0),Q=ht(0),ot=P(),E=P(),L=P();for(let{a:Z,m:Y,b:J,y:lt,z:rt,wide:j,narrow:it,order:st,c0:ut,c1:et,K:nt,rows:at,fine:mt}of T){let ft=S.length,xt=B.count,ct=st>=0,dt=st>2,gt=x(0,O),Tt=Z.distanceTo(J);ot.subVectors(J,Z).cross(d).normalize();let Ct=j*(ct?.361:1.35)+Tt*(ct?.016:.038);E.copy(ot).multiplyScalar(Math.sin(gt)*Ct).addScaledVector(d,.526*Math.cos(gt)*Ct),L.copy(d).multiplyScalar(.67*j*Math.sin(1.764*gt)).addScaledVector(ot,Ct*.217*Math.cos(1.4*gt));let Dt=ct||mt?2:1,Pt=-Dt,Ot=at+Dt,wt=mt?[]:null,Wt=P(),si=0;for(let Ft=Pt;Ft<Ot;Ft++){let Ze=Math.min(at-1,Math.max(0,Ft)),kt=Ze/(at-1),Ae=K(lt,rt,kt);N.copy(Z).multiplyScalar((1-kt)*(1-2*kt)).addScaledVector(Y,4*kt*(1-kt)).addScaledVector(J,kt*(2*kt-1)),X.copy(Z).multiplyScalar(4*kt-3).addScaledVector(Y,4-8*kt).addScaledVector(J,4*kt-1),ct||(N.addScaledVector(E,Math.sin(O*kt)).addScaledVector(L,Math.sin(pt*kt)),X.addScaledVector(E,O*Math.cos(O*kt)).addScaledVector(L,pt*Math.cos(pt*kt))),X.normalize(),Ft===Pt?tt.crossVectors(X,d).normalize():tt.addScaledVector(X,-tt.dot(X)).normalize(),$.crossVectors(X,tt);let rs=.421+.38*Math.cos(3*pt*kt+gt)+.163*Math.cos(8*pt*kt-gt),xa=Math.pow(Math.abs(2*kt-1),3),as=K(j,it,kt)*(ct?.934+.129*rs:.583+.207*rs+.358*xa),Li=Ft-Ze,mi=as*(Math.abs(Li)===Dt?.009:Li?.78:x(.909,1.074));Li&&N.addScaledVector(X,as*Li*(Dt===2?.527:.756)),!ct&&Ft<=0&&N.addScaledVector(X,-as*.847),!ct&&Ft>=at-1&&N.addScaledVector(X,as*.816),Ft>0&&Ft<at-1&&st>2&&Ft%2===1&&N.addScaledVector($,mi*x(-.28,.28)).addScaledVector(tt,mi*x(-.18,.18));let gn=!ct&&Li!==0;H.copy(ut).lerp(et,kt).lerp(Cr,.049+.133*rs).multiplyScalar((gn?.978:x(.833,1.034))*(.783+.296*rs)),mt&&wt.push({p:N.clone(),u:tt.clone(),z:$.clone(),s:kt,h:Ae,r:mi,dye:H.clone()});for(let Oi=0;Oi<nt;Oi++){let Je=O*Oi/nt,Qe=mi*(1+.097*Math.sin(3*Je+4*kt+gt)+.049*Math.cos(5*Je-4*kt));D.copy(N).addScaledVector(tt,Math.cos(Je)*Qe*1.08).addScaledVector($,.813*Math.sin(Je)*Qe),Q.copy(H).multiplyScalar(gn?1:x(.924,1.132)),mt||B.sample(D,Q,2,Ae,y*Ae*Ae,h)}if(Ft>0&&Ft<at&&Ae>.133&&(ct||x()<(st===-1?.73:v?.51:.273))){let Oi=Wt.distanceTo(N),Je=Math.floor(Oi/(dt?.0067:ct?.0091:st===-1?.017:.0235)+x());for(let Qe=0;Qe<Je;Qe++){let yn=(Qe+x(.18,.82))/Je,ga=K(si,mi,yn),Ui=(dt?O*.381966*(Ft*Je+Qe):(Ft+Qe)%2*pt)+x(-.64,.64)+(dt?gt:0),ya=tt.clone().multiplyScalar(Math.cos(Ui)).addScaledVector($,Math.sin(Ui)).addScaledVector(X,x(.06,.561)).normalize(),vn=Math.min(ga*(ct?1.2:1.178),x(.00162,.00334)*(ct?1.23:.883)),va=(Ft-1+yn-Pt)*(mt?Pe:1),ba=Ui/O-Math.floor(Ui/O),wa=H.clone().lerp(g,x(.064,.348)).multiplyScalar(x(.726,1.119));S.push({point:P(),out:ya,radius:vn,height:vn*x(1.298,1.971),flex:0,color:wa,spin:gt+Ui,layer:va,turn:ba,coarse:new Array(8)})}}si=mi,Wt.copy(N)}if(mt)dr(B,wt,h,gt,y);else{let Ft=ct?at===9?[0,2,4,6,8,10,12]:[0,2,4,6,8]:at===9?[0,1,3,5,7,9,10]:[0,1,3,5,6];B.close(xt,nt,[dt?6:ct?5:v?4:3,Ft],[dt?5:ct?4:3,ct?Ft:[1,at]])}for(let Ft=2;Ft>=0;Ft--){let Ze=B.table[Ft].at(-1);for(let kt=ft;kt<S.length;kt++)gc(B,Ze,S[kt],Ft)}}let W=B.finish(r.root,r.shader,"Sea fan",317,1004,.237);W.userData.buds=_r(r,S,h),r.stone.push(W)}}function Br(l,t,e,i,s,o,r,c=24){let a=[ht(16758893),ht(16768689),ht(16759166)][Math.abs(Math.floor(r*43))%3],h=P(),f=P(),d=P(),p=P(),m=P(),u=P(),x=P(),g=o.clone(),y=r*38.71,v=3+Math.floor(r*7),w=[[0,.836,0],[.089,.921,0],[.18,1.083,0],[.289,1.132,0],[.37,1.063,0],[.51,1.039,0],[.631,.978,0],[.739,.947,0],[.842,1,0],[.924,1.021,0],[.97,1.037,.32],[.99,1.016,.623],[1,.977,1.18],[.999,.926,1.797],[.987,.856,2.646],[.973,.817,2.961],[.918,.787,3.09],[.851,.771,3.14],[.769,.711,3.14],[.579,.673,3.14],[.46,.012,3.14]],M=(k,S)=>S.copy(t).multiplyScalar((1-k)**2).addScaledVector(e,2*k*(1-k)).addScaledVector(i,k*k),T=t.distanceTo(i);for(let k=0;k<w.length;k++){let S=l.count,[b,z,F]=w[k];M(b,p),M(b+1e-4,h),h.sub(p).normalize(),k===0?f.crossVectors(h,Math.abs(h.y)>.77?P(1,0,0):Mt).normalize():f.addScaledVector(h,-h.dot(f)).normalize(),d.crossVectors(h,f);for(let C=0;C<c;C++){let I=C*O/c,A=Math.cos(3*I+y-b*1.36),_=Math.sin(v*I+y+2.3*b),q=Math.cos(I*2+y)+.62*_+.34*Math.sin(I*9+b*12.71),R=1+.049*_+.12*A+.061*Math.cos(2*I+4.5*b+r)+.029*Math.sin(8*I-17*b+y),V=z*s*R;x.copy(f).multiplyScalar(Math.cos(I)).addScaledVector(d,Math.sin(I));let B=q*.127*s*U(.37,.97,b);m.copy(p).addScaledVector(x,V).addScaledVector(h,B),u.copy(x).multiplyScalar(Math.cos(F)).addScaledVector(h,Math.sin(F)-.11*Math.cos(b*18+y)),u.addScaledVector(f,.073*Math.sin(I*4-b*2)).addScaledVector(d,.101*_).normalize();let D=k>=15?.036:k>=11?.327+.108*A:.061+.049*q,N=(k<14?.823+.144*_+.084*A:1.13*Math.exp(-(1-b)*Math.min(25,3.07*T/s)))*(.729+.271*b);g.copy(o).lerp(a,D).multiplyScalar(N),l.vertex(m,u,g,10,b,0,r)}k&&l.join(S-c,c)}}var Ir=[14565918,15299635,15487528,12201803,2725502,7507519,9979010,10438223,13650203,15235378],yc=ht(16767125),qr=ht(16750452),vc=ht(11370837),is=[[.001,0,0],[.073,0,0],[.15,0,0],[.219,0,0],[.291,0,0],[.36,0,0],[.428,0,0],[.493,0,0],[.555,0,0],[.612,0,0],[.673,0,0],[.737,0,0],[.792,0,0],[.838,0,.017],[.873,0,.038],[.902,0,.064],[.928,0,.117],[.947,0,.176],[.963,0,.258],[.976,0,.383],[.988,.016,.549],[.996,.104,.66],[1,.321,.77],[1.001,.664,.811],[.998,.883,.684],[.982,1,.419],[.957,1,.262],[.919,1,.141],[.873,1,.084],[.814,1,.027],[.73,1,0],[.643,1,0],[.539,1,0],[.422,1,0],[.304,1,0],[.189,1,0],[.071,1,0],[.001,1,0]],bc=[0,2,4,6,8,10,12,14,16,18,20,22,23,25,26,28,30,32,34,36,37],wc=[0,4,7,10,13,16,19,22,24,27,30,33,35,37];function Mc(l,t,e,i,s,o,r,c){let h=34.666666666666664,f=104/2,d=.642/h,p=new Float32Array(10816).fill(10),m=new Float32Array(10816),u=new Float32Array(10816),x=l.p,g=t*is.length,y=P(),v=new Float32Array(g*3);for(let w=e-1;w>=0;w--){let M=w*g;m.fill(0);let T=!0;for(let k=0;k<g;k++){y.fromArray(x,3*(M+k)).sub(i).divideScalar(c);let S=f+y.dot(s)*h,b=f+y.dot(o)*h,z=y.dot(r);if(v[3*k]=S,v[3*k+1]=b,v[3*k+2]=z,k>23*t||w===e-1)continue;let F=Math.round(S)+Math.round(b)*104,C=z+.027-p[F];C>0&&(m[F]=Math.max(m[F],C),T=!1)}if(!T){let k=1.4142*d;for(let S=105;S<10711;S++)m[S]=Math.max(m[S],m[S-1]-d,m[S-104]-d,m[S-104-1]-k,m[S-104+1]-k);for(let S=10710;S>=105;S--)m[S]=Math.max(m[S],m[S+1]-d,m[S+104]-d,m[S+104-1]-k,m[S+104+1]-k);for(let S=105;S<10711;S++)u[S]=.44*m[S]+.14*(m[S+1]+m[S-1]+m[S-104]+m[S+104])}for(let k=0;k<g;k++){let S=v[3*k],b=v[3*k+1],z=v[3*k+2],F=S|0,C=b|0,I=C*104+F,A=z;if(!T){let _=K(u[I],u[I+1],S-F),q=K(u[I+104],u[I+104+1],S-F),R=Math.min(.341,K(_,q,b-C));A-=R,y.fromArray(x,3*(M+k)).addScaledVector(r,-R*c).toArray(x,3*(M+k))}if(!(k<22*t))for(let _ of[I,I+1,I+104,I+104+1])p[_]=Math.min(p[_],A)}}}function Dr(l,t,e,i,s,o,r){let c=i.clone().lerp(Mt,.741).normalize(),[n,a]=qe(c),h=ht(Ir[o%Ir.length]),f=t(),d=s>.54?5:3,p=yt(f*837184|0),m=yc.clone().lerp(qr,p(.01,.42)),u=s>.53?216:s>.35?151:s>.215?98:66,x=[101,140].includes(r.neighbors.length),g=r.mobile?Math.ceil(u*.619):u,y=x?392:g,v=new ce(y*is.length*d,!1,!0),w=P(),M=ht(0),T=P(),k=P(),S=[],b=p(-.284,.282),z=p(-.09,.136),F=p(.619,1.08);for(let I=0;I<d;I++){let A=t(0,O),_=t(.53,.82)*(1-I*.059)*s,q=t(.62,.99),R=e.clone().addScaledVector(n,Math.cos(A)*s*.247).addScaledVector(a,Math.sin(A)*s*.247).addScaledVector(i,s*(I*.153-.023)),V=p(0,O),B=p(.023,.317),D=p(13,31),N=p(-.043,.054),X=p(.024,.096),tt=p(.213,.373),$=p(-.02,.044),H=p(.0139,.0281),Q=p(.692,1.037),ot=p(.04,.176),E=p(.051,.964),L=h.clone().lerp(qr,.18*ot).multiplyScalar(p(.713,1.04)),W=h.clone().lerp(vc,.536).multiplyScalar(p(.351,.482)),Z=p(-.097,.124),Y=Math.round(p(41,62)),J=Array.from({length:y},(rt,j)=>{let it=O*j/y,st=Math.exp(-D*(1-Math.cos(it-V))),ut=Math.sin(4*it+A),et=Math.cos(8*it-A),nt=Math.sin(Y*it+A),at=Math.sin(21*it+A),mt=.083*ut+.058*et+.018*at+N*Math.sin(6*it-1.34*A)+.0091*Math.sin(31*it+A)+.0058*nt,ft=.076*Math.sin(3*it+A)+.089*Math.sin(it+A)+z*Math.sin(2*it+.49*A)+.017*at,xt=X*Math.sin(2*it+A)+.036*Math.sin(6*it+1.713*A)+st*.093,ct=Q+.063*Math.sin(7*it+A)+.112*nt-.18*st,dt=.89+.18*Math.cos(4*it-A)+.24*nt;return{a:it,tilt:ft,twist:xt,delta:mt,gouge:st,cos:Math.cos(it),sin:Math.sin(it),front:ct,strength:dt}}),lt=v.count;for(let rt=0;rt<is.length;rt++){let[j,it,st]=is[rt],ut=U(.81,1,j),et=it>.75,nt=1-U(0,.839,j),at=et?.76+.139*j:.563+.426*U(0,.829,j),mt=it>.43?2-j:j;for(let ft of J){let{a:xt,tilt:ct,twist:dt,delta:gt,gouge:Tt,cos:Ct,sin:Dt,front:Pt,strength:Ot}=ft,wt=b*(1-j)**2+Z*j*.39+.023*Math.sin(4*xt-3.51*j),Wt=Math.cos(xt+wt),si=Math.sin(xt+wt),Ft=_*j*(1+gt*(.59+.41*j)-B*Tt*j*j),Ze=.38*gt*j*j,kt=Math.cos(Y*xt+A+.71*Math.sin(9*j+4.91*xt)+j*.57),Ae=tt*j*j*.91+F*(ct*j+dt*j*j+Ze)+.076*Tt*j+.0124*Math.cos(13*xt+A)*j*j;Ae+=$*ut+.0079*Math.sin(15.4*j+ct*6.51+A)*j,Ae+=(.00383+.00311*it)*kt*j+.0016*Math.cos(j*62.64+5.1*gt)*j,Ae-=it*(H*(.864+.176*Ot)+.088*nt+.019*(1-j)+.008*dt),k.copy(n).multiplyScalar(Wt).addScaledVector(a,q*si),w.copy(R).addScaledVector(k,Ft).addScaledVector(c,Ae*_),M.copy(L).lerp(W,it).lerp(m,Math.min(.93,st*Pt)),M.multiplyScalar(at*(.962+.041*kt+.229*gt)*(1-.29*it*nt)),v.sample(w,M,1,mt,0,E,Ct*j*.997,Dt*j*.997,_)}}v.close(lt,y,[Math.round(g*(x?.843:.572)),bc],[Math.max(19,Math.ceil(g*.246)),wc]),S.push([lt,_,W])}Mc(v,y,d,e,n,a,c,s);for(let[I,A,_]of S){let q=P().fromArray(v.p,I*3).addScaledVector(c,-A*.042),R=q.clone().addScaledVector(c,-A*.097);T.copy(e).lerp(R,.437).addScaledVector(i,s*.012),l.tube([e.clone().addScaledVector(i,-.116*s),T,R,q],[s*.083,s*.067,A*.112,A*.026],_,_,9,0,11,f)}let C=v.finish(r.root,r.shader,"Montipora \xB7 folded shelves",153,533,.016,r.ringIndices);C.userData.sheet={K:y,N:d,layers:is,axis:c,strain:h,site:r.neighbors.length},r.stone.push(C)}var zc=(l,t,e)=>l.clone().multiplyScalar(1-t).addScaledVector(e,t),nn=ht(16773082),kc=ht(6766376),Sc=ht(6183234),Ks=[0,.183,.352,.52,.687,.836,1],Ac=[[.191,.883,.061,.989],[.394,.738,.116,.961],[.579,.616,.271,.991],[.617,.477,.319,.953],[.531,.356,.241,.767],[.386,.259,.041,.438],[.13,.031,.013,.174]],Tc=[[.32,.61,.081,.87],[.49,.018,.17,.84]],Fc=[0,2,4,6,8,10,11,13],_c=[0,3,6,8,10,13],Cc=[0,2,4,6,8],Vc=[0,3,6,8],js=[[-.26,1.401,.54],[.127,1.326,.714],[.441,1.127,.881],[.729,.917,.954],[.887,.864,1.09],[.952,.763,1.24],[.951,.543,.963],[.88,.397,.514],[.761,.287,.241],[.664,.008,.149]];function Pc(){let t=new ce(js.length*9+192,!1,!0),e=P(),i=ht(0);for(let r=0;r<js.length;r++){let[c,n,a]=js[r];for(let h=0;h<9;h++){let f=O*h/9,d=Math.cos(f),p=-Math.sin(f),m=Math.sin(4*f+2*c),u=n*(1+.071*m);e.set(u*d,c+(.107*p+.038*m)*U(.04,.676,c),u*p),i.setRGB(a,a,a),t.sample(e,i,14,r/(js.length-1),0,.44,d,p,c)}}t.close(0,9,[6,[0,2,4,6,9]],[4,[0,4,8]]);let s=yt(143831);for(let r=0;r<12;r++){let c=t.count,n=O*(r+s(-.17,.17))/12,a=Math.cos(n),h=Math.sin(n),f=s(.319,.682),d=s(.216,.446),p=s(-.116,.107),m=s(.132,.957);for(let u=0;u<4;u++){let x=[0,.417,.812,1][u],g=.202+f*(x*x*.71+.29*x),y=.838+d*x,v=[.076,.101,.093,.017][u]*s(.841,1.09);for(let w=0;w<4;w++){let M=w*O/4,T=v*Math.cos(M),k=v*Math.sin(M),S=g+T*.67,b=p*x*x+k;e.set(a*S+h*b,y-.473*T,-h*S+a*b),i.setRGB(.64+.73*x,.6+.713*x,.53+.87*x),t.sample(e,i,15,x,0,m,a,h,y*.667)}}t.close(c,4,[0],[0])}return t.finish(new ve,null,"Radial corallite",0,0,0).geometry}function Bc(l,t){if(!t.length)return;let e=l.calice||(l.calice=Pc()),i=new qt;for(let[r,c]of Object.entries(e.attributes))i.setAttribute(r,c);for(let r of["nearIndex","midIndex","farIndex","boundingSphere"])i[r]=e[r];i.setIndex(i.farIndex);let s=new Bi(i,l.shader,t.length);s.name="Radial corallites";let o=new Zt;for(let r=0;r<t.length;r++){let{point:c,direction:n,rise:a,radius:h,shade:f,angle:d}=t[r];o.quaternion.setFromUnitVectors(Mt,n),o.rotateY(d),o.position.copy(c),o.scale.set(h,a,h),o.updateMatrix(),s.setMatrixAt(r,o.matrix),s.setColorAt(r,f)}return s.computeBoundingSphere(),s.visible=!1,l.root.add(s),s}function Rr(l,t,e,i){let s=yt(280761455*t|0),o=[],r=[],c=[],n=i===1,a=i===2,h=0;function f(p,m,u,x,g,y,v){let w=x[0]<.0059?7:x[0]<.009?9:x[0]<.019?12:16,M=l.mobile?Math.max(6,Math.round(.72*w)):w,T=v<=0?Ac:Tc,k=m.clone().sub(zc(p,.5,u)),S=s(0,O),b=p.distanceTo(u),z=s(.047,.154),F=s(0,.27);o.push({a:p,m,b:u,bend:k,r:x,start:g,tip:y,order:v,K:M,cap:T,length:b,angle:S,roughness:z,winter:F}),h+=M*(Ks.length+T.length)}function d(){let p=new ce(h,!1,!0),m=P(),u=P(),x=P(),g=P(),y=P(),v=ht(0),w=ht(0),M=ht(0);for(let k of o){let rt=function(et){u.copy(S).addScaledVector(H,et).addScaledVector(z,4*et*(1-et)),m.copy(H).addScaledVector(z,4-8*et).normalize(),Q.addScaledVector(m,-Q.dot(m)).normalize(),ot.crossVectors(m,Q)},j=function(et){return(et<.5?K(F[0],F[1],et*2):K(F[1],F[2],et*2-1))*(1+.049*Math.sin(11.4*et+V)+B*Math.sin(21.7*et+V)*.36)},it=function(et){let nt=U(.147,1.042,et);v.copy(E).lerp(L,X?nt*nt:nt*.721),v.lerp(Sc,D*(tt?.47:.141)*(1-et)),v.multiplyScalar(W*(.891+.272*et)*(tt?.87:1))},{a:S,b,bend:z,r:F,start:C,tip:I,order:A,K:_,cap:q,length:R,angle:V,roughness:B,winter:D}=k,N=p.count,X=A<=0,tt=A>=2,$=X?s(.031,.148):0,H=b.clone().sub(S),[Q,ot]=qe(H.clone().normalize()),E=C.clone().lerp(kc,tt?s(.12,.34):s(.052,.19)),L=I.clone().lerp(nn,$).multiplyScalar(X?s(.777,1.196):1),W=s(.827,1.173),Z=Math.round(s(3,6)),Y=s(-.27,.31),J=A===4?.013:A===3?.116:A===2?.192:A===1?.31:A===0?.432:.519,lt=s(.792,1.13);for(let et=0;et<Ks.length+q.length;et++){let nt=Ks[et]??1,at=et-Ks.length;if(at<0)rt(nt),it(nt),M.copy(v);else{let[ct,dt,gt,Tt]=q[at];u.copy(b).addScaledVector(m,ct*F[2]),v.copy(M).lerp(nn,gt).multiplyScalar(Tt)}let mt=at<0?j(nt):q[at][1]*F[2],ft=K(J,X?.941:J+.237,nt),xt=at<0?0:X?(at+1)/7:0;for(let ct=0;ct<_;ct++){let dt=O*ct/_,gt=Math.cos(dt),Tt=Math.sin(dt),Ct=Math.sin(dt*Z+V+nt*2.61),Dt=1+.087*Math.cos(dt*2+V)+B*(.57*Ct+.32*Math.sin(7*dt-1.7*nt+V));y.copy(Q).multiplyScalar(gt).addScaledVector(ot,Tt);let Pt=at<0?.059*mt*Math.sin(nt*11.27+dt*3):mt*(.053*Ct+Y*gt);x.copy(u).addScaledVector(y,mt*Dt).addScaledVector(m,Pt),w.copy(v).multiplyScalar((.919+.135*Ct+.067*gt)*lt),p.sample(x,w,0,ft,0,t,gt,Tt,xt)}}if(X){p.close(N,_,[Math.min(_,8),Fc],[4,_c]);let et=b.clone().addScaledVector(m,F[2]*.556);if(Math.cos(V*11.13)>.051){let nt=b.clone().addScaledVector(m,-.021*F[2]);r.push({point:nt,direction:m.clone(),radius:.521*F[2],rise:.728*F[2],shade:L.clone(),angle:V})}c.push(et.x,et.y,et.z,m.x,m.y,m.z)}else p.close(N,_,[Math.min(_,8),Cc],[4,Vc]);let st=A===4?0:Math.round(bt(R/(n?.0036:.0043)*(X?1.04:A===1?.87:.645),2,56)),ut=n?5:a?4:3;for(let et=0;et<st;et++){let nt=.092+.823*(et+s(0,.941))/st,at=V+(O/ut+.269)*et+s(-.303,.292),mt=Math.cos(at),ft=Math.sin(at);if(rt(nt),y.copy(Q).multiplyScalar(mt).addScaledVector(ot,ft),g.copy(y).addScaledVector(m,s(.56,1.141)).addScaledVector(Mt,.216).normalize(),g.y<-.15&&s()<.76)continue;let xt=j(nt),ct=bt(xt*s(.193,.408),.0014,.0053),dt=ct*s(.957,1.76)*(n?.861:1)+.211*xt,gt=u.clone().addScaledVector(y,.738*xt);it(nt);let Tt=v.clone().lerp(nn,s(.021,.143)).multiplyScalar(s(.781,1.163));r.push({point:gt,direction:g.clone(),radius:ct,rise:dt,shade:Tt,angle:at}),A<=1&&g.y>.07&&et%4!==0&&(x.copy(gt).addScaledVector(g,.951*dt),c.push(x.x,x.y,x.z,g.x,g.y,g.z))}}let T=p.finish(l.root,l.shader,"Acropora \xB7 axial cups",217,636,.018);T.userData.buds=Bc(l,r),T.userData.mouths=new Float32Array(c),T.userData.seed=t,l.stone.push(T)}return{axis:f,finish:d}}var rn=[[3752250,11825750,3572087,6939838,16754314],[4928563,10770239,12080448,16483434,16768952],[4535086,10444352,9737301,12512115,16352619],[5648940,10766386,12411460,16360026,16274270],[3157051,10049885,7102104,12560108,15269802],[5517364,12470594,9522259,15293261,16762260],[4669740,12289351,12619832,15978858,15164305],[2769991,9521989,5019788,7917042,16102318]],an=[[.122,-.141,.193],[.178,-.009,.38],[.22,.025,.45],[.313,.067,.55],[.377,.111,.62],[.389,.13,.47],[.386,.151,.6],[.369,.166,.69],[.331,.163,.66],[.26,.148,.59],[.19,.145,.55],[.152,.141,.59],[.114,.14,.76],[.082,.146,.81],[.062,.154,.976],[.049,.171,.78],[.041,.165,.71],[.038,.151,.451],[.036,.107,.19],[0,.062,.037]];function Ic(l,t,e,i){let s=P(),o=P(),r=l.normal(t.x,t.y,t.z),c=e.clone().lerp(r,.76).normalize();for(let f=0;f<4;f++){let[d,p]=qe(c);o.set(0,0,0);for(let m=0;m<26;m++){let u=m*O/26,x=d.clone().multiplyScalar(Math.cos(u)).addScaledVector(p,Math.sin(u));s.copy(t).addScaledVector(c,i*.268).addScaledVector(x,i*.577);let g=l.distance(s.x,s.y,s.z);g<.207*i&&o.addScaledVector(x,g/i-.207)}c.addScaledVector(o,.183).normalize()}let n=0,[a,h]=qe(c);for(let f=0;f<3;f++){let d=0;for(let p=0;p<32;p++){let m=p*O/32,u=a.clone().multiplyScalar(Math.cos(m)).addScaledVector(h,Math.sin(m));for(let[x,g]of[[.342,.107],[.55,.246],[.66,.279]]){s.copy(t).addScaledVector(c,i*(g+n)).addScaledVector(u,i*x);let y=l.distance(s.x,s.y,s.z)/i;d=Math.max(d,(x<.4?.038:.086)-y)}}n=Math.min(.243,n+d)}return[c,t.clone().addScaledVector(c,i*n),n]}function qc(l,t,e,i,s,o,r,c,n,a,h){let[f,d,p,m]=n,u=ht(16766634),x=P(),g=ht(0);for(let y=0;y<an.length;y++){let[v,w,M]=an[y],T=U(1,6,y)*(1-U(8,12,y)),k=U(12,16,y);for(let S=0;S<r;S++){let b=S*O/r,z=b+a,F=Math.cos(z),C=Math.sin(z),I=.052*Math.sin(3*z)+.026*Math.sin(5*b)+.014*Math.cos(7*z),A=Math.cos(b*34+5*v)+.27*Math.sin(b*19-14*v),_=v*(1+.53*T*I+.033*A+.67*k),q=w-h*(1-U(0,4,y))+I*T+.0032*A*v/.24+.012*C*C*k;x.copy(e).addScaledVector(s,t*_*F).addScaledVector(o,t*_*C*(1-.82*k)).addScaledVector(i,t*q),g.copy(d).lerp(f,U(1,6,y)).lerp(p,.34*U(7,12,y)).lerp(m,.21*U(11,14,y)).lerp(u,y===15?.42:.024).multiplyScalar(M*(.85+.211*A)),l.sample(x,g,13,y/19,0,c,v*F,v*C,w)}}l.close(0,r,[Math.round(.64*r),[0,1,3,5,6,8,10,12,14,15,18,19]],[21,[0,3,5,7,11,15,19]])}var pi=[[0,1.11,1.22],[.076,1.09,1.11],[.154,1.024,1],[.229,.964,.943],[.31,.942,.887],[.39,.91,.841],[.47,.86,.812],[.55,.815,.782],[.618,.793,.789],[.666,.814,.794],[.706,1.01,.808],[.741,1.349,.816],[.771,1.624,.836],[.81,1.806,.871],[.844,1.841,.876],[.877,1.697,.822],[.903,1.392,.742],[.924,1.054,.669],[.941,.754,.609],[.956,.539,.566],[.976,.348,.47],[.989,.288,.359],[.997,.177,.204],[1,.012,.013]],Dc=[0,2,4,6,8,10,12,14,16,18,20,22,23],Rc=[0,3,6,9,11,14,16,19,23],to=[3,4,5,6,7,8,9,10,12,14,16,18,20,22],Ec=pi.map(([l])=>pi.map(([t])=>U(0,Math.max(l,.38),t)));function Nc(l,t,e){let i=[],s=P();for(let r=0;r<l.length;r++){let c=l[r];for(let n=r+1;n<l.length;n++){let a=l[n];c.centre[7].distanceToSquared(a.centre[7])<.12*e*e&&i.push(c,a)}}function o(r,c,n){let a=Ec[c];for(let h=1;h<r.centre.length;h++)r.centre[h].addScaledVector(s,n*a[h])}for(let r=0;r<6;r++){for(let c=0;c<i.length;c+=2){let n=i[c],a=i[c+1],h=-1,f=-1,d=0;for(let p=0;p<to.length;p++){let m=to[p],u=n.centre[m];for(let x=0;x<to.length;x++){let g=to[x],y=(n.radii[m]+a.radii[g])*1.068+e*.0031,v=u.distanceToSquared(a.centre[g]);if(v>=y*y)continue;let w=y-Math.sqrt(v);w>d&&(d=w,h=m,f=g)}}h<0||(s.subVectors(n.centre[h],a.centre[f]).normalize(),r===0&&s.dot(n.centre[0].clone().sub(a.centre[0]))<0&&s.subVectors(n.centre[0],a.centre[0]).normalize(),o(n,h,.474*d),o(a,f,-.474*d))}for(let c of l)for(let n of[6,10,14,19]){let a=c.centre[n],h=c.radii[n]+.53*c.bend*pi[n][0]**2+.004-t.distance(a.x,a.y,a.z);h>0&&(s.copy(t.normal(a.x,a.y,a.z)),o(c,n,.91*h))}}}function Er(l,t,e,i,s,o,r){let c=t(),n=Array.from({length:s>.33?96:48},()=>[t(.314,.789),t(.014,.037),t(.65,1.21)]),[a,h,f]=Ic(r.stoneField,e,i,s);e=h,i=a;let[d,p]=qe(i),m=rn[o%rn.length].map(ht),u=yt(c*42918654|0),x=u(0,O),[,g,y,v,w]=m,M=o%rn.length,T=M===4?.24:M===7?.46:u(.631,.873),k=Math.round(n.length*u(1.21,1.37)),S=r.mobile?s>.33?12:8:s>.33?22:14,b=r.mobile?76:128,z=new ce(b*an.length+k*S*pi.length,!1,!0);qc(z,s,e,i,d,p,b,c,m,x,f);let F=P(),C=P(),I=P(),A=P(),_=P(),q=ht(0),R=ht(0),V=ht(0),B=ht(0),D=ht(15971206),N=[],X=u(-.92,.92),tt=u(.084,.194);for(let $=0;$<k;$++){let[H,Q,ot]=n[$%n.length],E=Math.sqrt(($+.89)/k),L=x+2.39996*$+u(-.043,.043),W=.285+.715*E,Z=.052*Math.sin(3*L)+.026*Math.sin(5*(L-x))+.014*Math.cos(7*L),Y=d.clone().multiplyScalar(Math.cos(L)).addScaledVector(p,Math.sin(L)),J=P().crossVectors(i,Y),lt=e.clone().addScaledVector(Y,(.094+.268*E)*s).addScaledVector(i,(.104+.029*E+.889*Z*W)*s),rt=(.39+.371*(H-.54)-.168*E+.471*Z)*s,j=(.029+.25*E+u(-.036,.03)+.039*Math.cos(L*4))*s,it=(.018+.462*(Q-.019)+u(-.0014,.002))*s,st=u(-.024,.033)+X*.046,ut=u(0,O),et=u(-.049,.044),nt=u(.016,.061),at=u(0,.092)*E,mt=u()<T?u(.572,1.29):u(0,.264),ft=u(.039,.965),xt=u(0,.21),ct=u(.84,1.173),dt=u(.848,1.147)*(rt+j)*.189,gt=c*4+$*.3857,Tt=u(.913,1.029),Ct=u(-.088,.125),Dt=pi.map(([Ot])=>{let wt=Ot*Tt+Ct*.261*Math.sin(Ot*3.14159),Wt=wt*wt*(3-2*wt),si=Math.sin(4.3*wt+ut),Ft=j*wt*(.62+.38*wt)+s*(et*wt*si+tt*.43*Wt*W),Ze=s*(st*wt*wt+nt*wt*Math.cos(4.6*wt+ut)),kt=rt*wt+s*(nt*.52*wt*si-at*wt*wt*wt);return lt.clone().addScaledVector(Y,Ft).addScaledVector(i,kt).addScaledVector(J,Ze)});B.copy(y).lerp(g,u(.145,.548)).multiplyScalar(ot),V.copy(v).lerp(D,xt).multiplyScalar(ct),R.copy(w).lerp(V,u(.016,.368)).multiplyScalar(ot);let Pt=pi.map(([Ot,wt,Wt])=>it*K(Wt,wt,mt)*(1+Ct*3.5*U(.87,.963,Ot)));N.push({centre:Dt,side:J,radii:Pt,basal:B.clone(),tint:V.clone(),cap:R.clone(),phase:ut,bend:dt,phaseSeed:gt,stripe:ft})}Nc(N,r.stoneField,s);for(let{centre:$,side:H,radii:Q,basal:ot,tint:E,cap:L,phase:W,bend:Z,phaseSeed:Y,stripe:J}of N){C.copy(H);let lt=z.count;for(let rt=0;rt<$.length;rt++){let j=pi[rt][0],it=$[rt];A.subVectors($[Math.min(rt+1,$.length-1)],$[Math.max(rt-1,0)]).normalize(),C.addScaledVector(A,-A.dot(C)).normalize(),I.crossVectors(A,C);let st=Q[rt],ut=.34+.57*U(.037,.747,j)+.14*j,et=U(.56,.886,j),nt=U(.899,.972,j);for(let at=0;at<S;at++){let mt=O*at/S,ft=Math.cos(mt),xt=Math.sin(mt),ct=Math.sin(3*mt+2*j+W),dt=Math.cos(mt+W),gt=1+.031*ct+.029*Math.cos(2*mt-W)+.013*Math.cos(5*mt+6.19*j);F.copy(C).multiplyScalar(ft).addScaledVector(I,xt),_.copy(it).addScaledVector(F,st*gt),q.copy(ot).lerp(y,.573*U(.05,.45,j)).lerp(E,et*.83+.137*U(.076,.46,j)).lerp(L,nt).multiplyScalar(ut*(.9+.061*ct+.083*dt)),z.sample(_,q,3,j,Z*j*j*(1-.286*j),Y,ft,xt,J)}}z.close(lt,S,[S>15?11:8,Dc],[5,Rc])}r.stone.push(z.finish(r.root,r.shader,"Anemone \xB7 oral disc and crown",115,495,.159))}var Nr=[[313,329,[298,300,300,296,297,299,299,297,297,294,287,288,291,289,292,289,285,282,284,282,286,285,289,290,289,288,283,286,285,283,283,284,282,279,280,279,284,288,289,290,285,293,294,291,293,286,287,285,294,295,294,292,296,294,296,296,292,295,298,296,299,300,297,298,299,300,297,300,300,296,305,311,312,309,302,309,308,314,314,312,302,301,307,306,309,309,311,313,315,310,311,314,316,306,304,307,309,313,318,313,315,316,310,316,313,309,313,313,317,320,318,314,311,309,312,309,305,302,306,303,303,307,305,303,300,301,301,296],[32,27,-23,-46,-63,-62,-63,-30,13,12,29,26,34,-4,-23,-52,-72,15,21,93,91,17,-89,-92,-79,-1,65,33,-42,-33,59,71,84,54,-8,-13,-43,-45,-80,-64,35,54,50,-50,-13,39,69,41,-52,-79,-73,-15,35,45,87,83,27,-33,-62,-84,-60,-2,10,-21,-20,30,18,47,87,-81,10,73,30,48,-31,-87,-77,-45,-23,47,-7,24,78,66,-75,75,-21,-7,-14,-33,-57,-8,-53,-29,10,35,-1,3,-23,95,93,65,-36,-70,-68,-61,-57,-67,-37,-22,80,-88,-31,76,99,85,-2,-79,-94,-70,-38,-88,-52,59,85,84,93,17]],[938,327,[300,295,300,303,302,297,297,301,302,299,298,302,302,299,285,290,290,289,288,290,289,283,279,275,282,287,287,285,280,286,287,282,282,281,287,288,284,283,286,288,289,294,292,291,299,300,295,295,294,295,296,294,298,302,301,305,302,299,302,302,296,295,300,303,301,299,305,305,307,308,311,310,312,309,311,310,307,301,306,305,308,311,310,309,303,301,306,309,314,309,298,308,313,310,308,300,305,313,316,317,315,319,318,317,315,310,308,314,318,317,316,316,315,310,312,314,313,309,315,315,313,312,304,298,304,306,302,302],[74,59,-41,-85,-46,-8,19,10,62,81,54,-6,-52,-79,-74,-38,-80,85,77,40,16,-49,-63,-23,48,-1,13,-26,-19,13,27,59,73,37,4,-23,-56,-44,-87,0,43,69,65,-46,-61,-67,27,89,91,-30,-47,-92,-98,-4,60,56,75,84,89,-82,-87,-61,78,27,3,-80,-73,-60,2,67,96,95,-59,-97,-92,62,61,54,72,-42,-89,-66,-43,38,77,48,61,38,-34,-30,92,-74,-51,-62,-45,-27,-14,50,82,63,21,-67,-88,29,33,61,-73,-40,-68,-8,0,78,53,66,11,-52,-36,-34,36,-74,0,56,22,-27,31,-78,-12,67]],[313,942,[294,293,291,292,296,294,298,299,300,294,298,298,295,286,291,294,295,291,290,290,289,291,288,291,286,288,292,293,296,292,297,294,292,294,291,298,300,298,298,292,292,294,300,298,295,295,290,298,301,301,297,300,301,300,299,296,300,299,297,301,300,301,299,294,297,296,303,304,303,297,302,301,300,303,302,296,301,301,304,301,301,295,298,302,306,305,304,302,298,295,295,299,297,292,301,304,301,302,303,300,295,299,307,310,306,301,300,305,303,304,294,292,291,296,295,299,301,301,300,294,295,299,298,300,298,301,300,301],[62,-27,-66,-66,48,55,47,66,21,-8,-22,-52,-92,-70,-37,92,93,62,-23,3,-4,-1,-28,-68,-54,-1,60,54,28,-27,-50,-46,-22,24,40,37,30,30,-83,-61,74,34,69,47,-71,-80,-79,-42,49,62,82,-9,-71,-57,79,94,79,-60,-65,-70,-84,-84,-22,17,74,82,64,23,-35,-66,-32,-41,19,72,76,-69,-44,-2,17,27,14,6,-43,-9,12,12,14,-80,-34,49,7,71,67,-42,-23,-61,-56,-20,42,58,23,-3,-33,16,2,30,-65,-79,26,55,-2,90,-36,-77,-48,20,78,64,-2,-65,-76,43,74,48,-28,-74,-73,39]],[937,938,[300,303,302,300,303,300,302,296,298,304,305,302,295,295,295,298,298,301,299,300,302,296,295,298,300,301,295,294,296,297,294,295,296,295,301,302,303,299,300,305,300,303,299,300,303,306,309,303,304,301,304,304,300,305,306,302,305,309,308,310,307,302,300,294,300,301,300,305,305,305,302,298,301,298,300,299,296,298,300,299,300,298,294,287,293,296,298,300,302,294,288,296,299,300,295,296,295,294,299,304,302,299,300,305,303,304,300,302,299,304,308,309,308,303,303,299,296,301,305,304,301,305,305,305,300,298,300,302],[50,88,96,85,15,-46,-92,-93,-75,-52,8,79,50,-7,-48,-63,2,54,85,36,51,2,-56,-42,5,4,2,-12,-66,-59,66,44,-4,-65,-49,-28,30,90,82,77,-19,-62,-53,-32,-51,-82,-54,36,40,29,93,73,4,-64,-86,-38,-58,-14,84,41,17,87,54,14,-62,-92,-94,-35,-23,-9,61,-15,6,45,90,83,62,-59,-73,29,18,-74,-84,11,55,70,58,-20,-75,-67,37,-11,-65,74,3,7,27,13,-32,-37,16,-74,-86,59,39,67,92,90,8,-58,-18,-76,-47,-43,-18,21,-53,-77,0,43,82,73,25,-20,-10,-36,-92,-50]]];var eo=[[.616,-1.311,.796,0,.25],[.91,-.55,.846,.051,.31],[.954,-.196,.961,.166,.529],[1,.047,.979,.446,.613],[1.049,.219,.944,.643,.76],[.969,.376,.893,.861,.927],[.887,.466,.825,1,1],[.786,.473,.744,1,.984],[.674,.399,.646,.853,.964],[.59,.301,.562,.711,.941],[.473,.192,.441,.647,.881],[.358,.153,.346,.514,.897],[.263,.169,.25,.423,.91],[.179,.191,.177,.162,.962],[.132,.212,.131,.031,.914],[.106,.209,.095,.021,.962],[.076,.158,.066,0,.626],[.069,.054,.042,0,.304],[.004,-.061,.006,0,.067]],Oc=[0,1,3,5,7,8,10,12,14,16,18],Uc=[0,3,6,9,12,16,18];function Lr(l,t){let e=(t-Math.floor(t))*l.length,i=Math.floor(e),s=(i+1)%l.length;return K(l[i%l.length],l[s],e-i)}function Gc(l,t,e,i){let s=l.r*1.27;for(let[o,r,c]of t){let n=o*e+r*i;n>1e-5&&(s=Math.min(s,c/n))}return Math.max(l.r*.54,s)}function Or(l,t,e,i,s,o,r){let c=t(),n=yt(c*571017|0),a=[1,2,0,1,1,3,3][o%7],h=Array.from({length:18},()=>[t(.16,.37),t(.64,1.1),t(.69,1.11)]),[f,d]=qe(i),p=r.mobile,m=Math.round((s<.17?12:s<.25?17:27)+s*18),u=s>.335?p?52:88:s>.215?p?39:58:p?28:43,x=Math.round(u*.69),g=n(.79,1.042),y=n(.184,.313),v=.674/Math.sqrt(m),w=n(0,O),M=Array.from({length:m},(A,_)=>{let q=Math.sqrt((_+.27)/m),R=2.39996*_+w+n(-.053,.053),V=.673*q*Math.cos(R),B=g*.675*q*Math.sin(R),D=v*(.94+.537*(h[_%18][0]-.23)+n(-.062,.119)),N=.097+y*(1-q*q)+D*n(-.109,.14);return{x:V,z:B,y:N,r:D,q}}),T=ht([4860445,2699808,4662295,3216678][a]),k=Math.round(.93*O*.681/(2*v));for(let A=0;A<k;A++){let _=(A+n(-.103,.103)+.42)*O/k+w,q=n(.708,.748);M.push({x:q*Math.cos(_),z:g*q*Math.sin(_),y:-.015+v*n(-.15,.218),r:v*n(.721,.944),q:1.19})}let S=e.clone().addScaledVector(i,-.034*s),b=new _t().setFromUnitVectors(Mt,i);l.oval(S,P(.622*s,(y+.004)*s,.612*g*s),T,5,c,27,11,b);let z=new ce(eo.length*(m*u+k*x),!0),F=P(),C=ht(16777215);for(let[A,_]of M.entries()){let q=[],R=A<m?u:x;for(let it of M){if(it===_)continue;let st=it.x-_.x,ut=it.z-_.z,et=st*st+ut*ut;et<v*v*20&&q.push([st,ut,.5*(et+.527*(_.r*_.r-it.r*it.r))])}let V=n(0,O),B=z.count,D=Math.cos(V),N=Math.sin(V),X=n()<.5?-1:1,tt=e.clone().addScaledVector(f,s*_.x).addScaledVector(d,s*_.z).addScaledVector(i,s*_.y),$=.651+.493*_.q*_.q+2.117*U(.964,1.19,_.q),H=i.clone().addScaledVector(f,$*_.x).addScaledVector(d,$*_.z).normalize(),Q=f.clone().addScaledVector(H,-f.dot(H)).normalize(),ot=P().crossVectors(H,Q),E=(a===2||a===0)&&n()<.19?2-a:a,[L,W,Z,Y]=Nr[E],J=n(.124,.956),lt=n(.814,1.13),rt=n(0,O),j=Array.from({length:R},(it,st)=>{let ut=O*st/R,et=X*(ut-V+.037*Math.sin(3*ut-rt)+.024*Math.sin(5*ut+V)),nt=Math.cos(ut),at=Math.sin(ut),mt=et/O,ft=Lr(Z,mt),xt=.01*Lr(Y,mt),ct=Gc(_,q,nt,at);return{dx:nt,dz:at,x:Math.cos(et),y:Math.sin(et),rim:ft,limit:ct,ridge:xt,height:.076*xt+.018*Math.cos(11*et+rt)+.069*Math.sin(3*et+rt)+.021*Math.cos(7*et-rt)}});for(let it=0;it<eo.length;it++){let[st,ut,et,nt,at]=eo[it],mt=U(10,16,it),ft=U(.2,.868,st),xt=U(1,5,it)*(1-.85*U(13,18,it));for(let ct=0;ct<R;ct++){let dt=j[ct],gt=j[(ct+R-1)%R],Tt=j[(ct+1)%R],Ct=dt.limit*.53+(gt.limit+Tt.limit)*.235,Dt=K(_.r,Ct,ft),Pt=st*Dt*(1.017+.026*dt.ridge*nt+.481*(dt.rim/294-1)*nt),Ot=(dt.dx*D+dt.dz*N)*.581*mt,wt=_.r*(ut*lt*.919+dt.height*nt+.031*mt*dt.y*dt.y);F.copy(tt).addScaledVector(Q,s*(dt.dx-Ot*D)*Pt).addScaledVector(ot,s*(dt.dz-Ot*N)*Pt).addScaledVector(H,s*wt);let Wt=dt.rim*et*.954;C.setRGB((L+Wt*dt.x)/1254,(W+Wt*dt.y)/1254,at*(.98+.124*dt.ridge)),z.sample(F,C,12,it/(eo.length-1),s*_.r*xt,E+J)}}z.close(B,R,[Math.round(R*.509),Oc],[15,Uc])}let I=z.finish(r.root,r.shader,"Lobed coral \xB7 shared skeleton",136,464,.008,r.ringIndices);r.stone.push(I)}var Hc=[[8861081,15111679],[7357880,8572927],[12476755,16757145],[5479291,13303741],[15167822,16765608],[12730742,16755922],[609930,3379180],[12287543,16768411],[4610869,12639306],[4287939,10090239],[15244099,16773037],[2395257,11206541]],io=(l,t,e=0)=>P(l*Math.cos(t),e,l*Math.sin(t));function Wc(l,t){return l[t%l.length].map(e=>ht(e))}function Yc(l){let t=P().crossVectors(l,Math.abs(l.z)<.87?P(0,0,1):Mt).normalize();return[t,P().crossVectors(l,t).normalize()]}function Xc(l,t,e,i,s,o,r,c=0){let[n,a]=Wc(Hc,o),h=t(),f=Rr(r,h,s,c),d=c===1,p=c===2,m=d?.39:p?.69:1,u=s*(d?.052:p?.058:.045),x=e.clone().addScaledVector(i,.14*s),g=t(.76,1.24),y=Math.round((d?14:p?9:7)*bt(s*2,.57,1.23)),v=a.clone().lerp(n,.6);f.axis(e.clone().addScaledVector(i,-s*.056),e,x,[u*1.4,u*1.9,u*1.21],n,n,4);function w(M,T,k,S,b,z){let F=M.clone().addScaledVector(T,S),C=M.clone().lerp(F,t(.35,.64)).add(io(.1*S,t(0,O),t(-.063,.063)*S)),I=Math.max(.0035,k),A=z.clone().lerp(v,t(.1,.28)),_=b<=0;if(_?f.axis(M,C,F,[I,I*t(.72,1.06),I*t(.57,.86)],z,a,0):f.axis(M,C,F,[I,I*.93,I*.76],z,A,b),_){if(s>.37&&t()<.62){let q=io(.74,t(0,O),t(.34,.85)).normalize(),R=C.clone().addScaledVector(q,.42*S);f.axis(C,C.clone().lerp(R,.45),R,[I*.53,I*.56,I*.54],A,a,-1)}}else{let q=t(.82,1.04),R=S*(d?.7:.68)*q,V=Math.atan2(T.z,T.x);for(let B=0;B<(t()<.33?3:2);B++){let D=B===1?C:F,N=B===0?V+t(-.49,.49):V+(B===1?1:-1)*t(.7,2.5),X=io(t(.41,1),N,t(.31,1.2)).addScaledVector(T,.68);X.y+=d&&b>1?-.46:.26,b===1&&(X.y+=.78),w(D,X.normalize(),I*t(.53,.81),R*t(.72,1.23),b-1,A)}}}for(let M=0;M<y;M++){let T=M*2.39996+t(-.37,.36),k=(M+1)/y,S=d?.46+.6*k:g*(.23+.77*k),b=io(S,T,m*(1.2-.86*k)+(p?.09:0)).addScaledVector(i,.13),z=s*(d?.39:.37)*t(.74,1.12)*(d?.7+.44*k:p?.81:1);w(x,b.normalize(),u*t(.65,1.12),z,s>.4?3:2,n.clone().multiplyScalar(t(.73,1.36)))}f.finish()}function Zc(l,t,e,i,s,o,r){let c=ht([10957604,13269292,6762097,8209462,14063910][o%5]),n=t(),[a,h]=Yc(i),f=yt(n*21306909|0),d=[];for(let p=0;p<6;p++){let m=s*t(.52,1.17),u=2.4*p,x=a.clone().multiplyScalar(Math.sin(u)).addScaledVector(h,Math.cos(u)),g=e.clone().addScaledVector(x,s*.157).addScaledVector(i,-.073*s),y=i.clone().addScaledVector(a,t(-.39,.38)).addScaledVector(h,t(-.55,.44)).addScaledVector(x,.21).normalize(),v=t(.065,.15)*m,w=g.clone().addScaledVector(y,.39*m).addScaledVector(x,.061*m),M=g.clone().addScaledVector(y,.841*m);for(let k of d){let S=k.p.distanceTo(M),b=1.278*(k.w+v);S<b&&M.addScaledVector(M.clone().sub(k.p).normalize(),b-S)}d.push({p:M,w:v});let T=c.clone().lerp(ht(7545625),f(.057,.27)).multiplyScalar(f(.69,1.18));Br(l,g,w,M,v,T,f(),r.mobile?16:s>.32?34:24)}}function Ur(l,t){let e=yt(6725,!!l.record),i=l.packing?{}:tn(l.U),s=[],o=new Map,{pos:r,normals:c,ao:n}=t,a=[],h={packing:l.packing,ringIndices:new Map,stoneField:t,neighbors:s,root:l.land,shader:i,stone:[],mobile:l.mobile},f={cap:Dr,twig:Xc,fan:Pr,flower:Er,lobe:Or,tube:Zc},d=(y,v)=>{let w=Math.floor((y.x+6)/3),M=Math.floor((y.z+6)/2.4),T=w+"_"+M+(v<.115?"small":"");return o.has(T)||o.set(T,new qi(!0)),o.get(T)};function p(y,v,w,M){let T=1.36,k=-1;for(let S=0;S<r.length;S+=3){let b=(r[S]-y)**2+(r[S+1]-v)**2+(r[S+2]-w)**2;if(b>T)continue;let z=c[S]*M.x+c[S+1]*M.y+c[S+2]*M.z,F=b+.18*(1-z)+41e-5*(255-n[S/3]);z>.08&&F<T&&(T=F,k=S)}return k}function m(y,v,w,M,T,k,S){if(v<0)return;let b=P().fromArray(r,v),z=P().fromArray(c,v);if(!l.layout&&!k&&(b.y<Di(b.x,b.z)-.03||n[v/3]<92||b.length()>.987*6-w)||!l.layout&&!k&&s.some(V=>V.p.distanceToSquared(b)<(w*.58+V.r)**2))return;let F=z.clone().lerp(Mt,y==="fan"?.57:y==="twig"?.59:.32).normalize(),C=b.clone().addScaledVector(z,-.058*w),I=y==="twig"||y==="fan",A=l.section,_=!A||A==="base"||A==="bed"?d(b,w):null,q=y==="flower"?"hosts":I?y:"bed";if(l.record?.push([y,v,w,M,T,+k,e.state()]),!A||A===q||A==="base"&&!I||A==="branches"&&I){let V=l.land.children.length;if(f[y](_,S==null?e:yt(S),C,F,w,M,h,T),l.plots)for(let B=V;B<l.land.children.length;B++)l.plots[B]=s.length}let R=y==="twig"?.56:y==="cap"?.68:y==="fan"?.23:.44;s.push({p:b,r:R*w,center:b.clone().addScaledVector(F,w*(y==="cap"?.18:.37)),type:y,size:w,dir:F}),k&&a.push([y,b.toArray().map(V=>+V.toFixed(2)),w])}function u(y,v,w,M,T,k=0,S=0,b=[0,1,0]){m(y,p(v,w,M,P(...b).normalize()),T,k,S,!0)}if(l.layout)for(let y=0;y<l.layout.length;y++){let[v,,w,M,T,k,S]=l.layout[y];m(v,y*3,w,M,T,k,S)}else x();function x(){u("twig",-2.94,1.31,-.77,.99,5,0),u("cap",-2.47,.87,-.48,.84,2,0,[.57,.6,.41]),u("twig",-3.46,.88,-.72,.78,11,1),u("fan",-3.39,.14,-.28,1.24,0,-.4,[-.62,.48,.22]),u("twig",-1.85,.02,-.68,.81,0,2),u("twig",-1.09,-.32,-.1,.95,4,1),u("cap",-1.19,-.77,.43,.55,6,0,[.2,.12,.86]),u("flower",-2.64,-.18,.59,.42,2,0,[0,.58,1]),u("twig",-3.61,-1.19,1.4,.81,9,0),u("cap",-3.21,-1.46,1.52,.63,4,0,[0,.24,.89]),u("fan",-3.12,-2.17,1.97,1.21,2,.31),u("lobe",-3.35,-2.29,2.43,.48,4),u("twig",-2.69,-2.37,2.53,.57,4,2),u("cap",-2.42,-2.94,2.86,.47,3,0,[.22,.33,1]),u("flower",-1.66,-3.11,2.6,.47,0),u("twig",-.86,-2.84,1.74,.51,8),u("fan",-.87,-2.17,.31,.76,1,.71,[.35,.49,.92]),u("flower",-.87,-2.62,.78,.44,4),u("tube",-1.31,-1.98,.3,.43,1,0,[-1,.37,.4]),u("fan",2.34,-.74,-.42,1.78,6,-.23),u("twig",2.97,-.72,-.29,.91,0,2),u("cap",3.19,-.94,-.82,1.03,9,0,[.86,.6,0]),u("twig",2.17,-1.38,.42,.61,11,1),u("cap",2.37,-1.77,1.09,.66,2),u("tube",3.21,-1.55,.46,.58,2),u("twig",3.41,-2.37,1.64,.74,5,1),u("fan",3.46,-2.76,2.03,1.12,4,.6),u("flower",2.81,-2.52,2.31,.6,3),u("cap",2.36,-2.98,2.49,.54,4),u("lobe",1.79,-3.11,2.26,.38,2),u("fan",1.69,-.29,-2.2,1.43,4,-.55),u("twig",1.94,-.212,-1.94,.82,9,0),u("cap",1.65,-.53,-2.75,.88,3,0,[0,.29,-1]),u("twig",.77,-1.29,-2.9,.75,1,2),u("cap",1.09,-2.04,-3.19,.55,5),u("flower",1.07,-2.13,-3.43,.57,2,0,[0,.62,-.59]),u("twig",-2.92,-.18,-2.01,.78,3,2),u("fan",-2.89,-.85,-2.72,1.22,1,.57),u("cap",-2.39,-1.33,-2.96,.78,0,0,[0,.29,-1]),u("flower",-1.13,-2.78,-2.24,.41,3),u("tube",-2.59,-1.9,-2.83,.51,4,0,[.22,.1,-.89]);for(let y=0;y<690&&s.length<147;y++){let v=t.siteIndex(e),w=r[v],M=r[v+1],T=r[v+2],k=c[v+1],S=e(.102,.33);if(k<-.44||w>.42&&w<2.18&&T>.59&&T<1.97&&M<-.94)continue;let b=e(),z=k<.21?b<.35?"tube":b<.66?"cap":"lobe":b<.31?"twig":b<.6?"cap":b<.76?"flower":b<.82?"tube":"lobe";m(z,v,S,Math.floor(e(0,14)),z==="twig"?2:0,!1)}}let g=[];for(let[y,v]of o){let w=Ye(l.land,v.make(),i,"Colony "+y);w.userData.colony=!0,g.push(w)}return Jc(s,a,g.concat(h.stone))}function Jc(l,t,e){let i=e.filter(r=>r.name==="Sea fan").map(r=>r.userData.buds);function s(r,c){for(let n of i)n.visible&&(c=n.userData.contact(r,c));return c}let o=Array.from({length:256},()=>[]);return l.forEach(({center:r,r:c},n)=>{let a=.87*(c+.32)+1e-5;for(let h=Math.floor(r.x-a);h<=r.x+a;h++)for(let f=Math.floor(r.z-a);f<=r.z+a;f++)o[h&15|(f&15)<<4].push(n)}),{items:l,sites:t,list:e,fans:i,fronds:s,footprints:o}}function Gr(l,t){for(let e=1;e<l.length;e++){let[i,s]=l[e-1],[o,r]=l[e];if(t<=o||e===l.length-1)return K(s,r,(t-i)/(o-i))}}function Se(l,t,e,i,s,o,r,c,n){let a=M=>(e-M)*i,h=M=>Gr(s,M),f=s.map(([M,T])=>[T,M]),d=r.map(([M,T,k,S])=>[h(M),a(T),a(k),S*.001,M]),[p,m,u]=o,x=[h(p),a(m),u],g=[h(c[0]),a(c[1]),a(c[2]),c[3]],y=(M,T)=>[Gr(f,M)/l,(e-T/i)/t],v=(M,T)=>[h(M),a(T)];function w(M){let T=Array.from({length:1025},(b,z)=>M(d,z/1024));function k(b){let z=0,F=1024;for(;F>z+1;){let _=z+F>>1;T[_][0]<b?z=_:F=_}let C=T[z],I=T[F],A=bt((b-C[0])/(I[0]-C[0]),0,1);return[K(C[4],I[4],A),K(C[1],I[1],A),K(C[2],I[2],A)]}function S(b,z){let{x:F,y:C,z:I}=b;if(z>=5&&z<=9)return y(F,C);let[A,_,q]=k(F),R=bt((C-q)/(_-q),0,1),V=2*R-1,B=U(x[0]-.13,x[0]-.017,F),D=U(.707,1,Math.abs(V))*(1-B*.71),N=2.8*i,X=bt(C,q+N,_-N),tt=Math.asin(V)*.63661977,$=K(X,K(q+N,_-N,.5+.5*tt),D*.296),H=U(x[0]+x[2],.49,F);return A-=H*Math.min(6,Math.abs(I)*248),[(A+.5)/l,(e-$/i+.5)/t]}return S.clearance=(b,z)=>{let[,F,C]=k(b);return Math.max(z-F,C-z)},S}return{eye:x,rows:d,at:v,bank:y,unwrap:w,muzzle:g,tissue:n,width:l,height:t,up:i}}var me=[];me[0]=Se(2172,724,366,588e-6,[[18,-.502],[313,-.346],[855,-.124],[1675,.216],[1790,.257],[1988,.387],[2144,.497]],[1988,361,.0349],[[313,303,411,19],[369,302,416,20],[447,304,415,21],[563,294,422,24],[705,281,434,28],[870,265,458,34],[1039,255,477,40],[1262,242,492,49],[1430,237,488,52],[1575,245,486,52.5],[1704,253,482,52],[1784,260,480,51],[1865,267,479,48],[1932,277,468,45],[1990,287,453,42],[2048,301,434,36],[2094,316,413,28],[2120,325,391,20],[2136,331,376,14],[2144,340,366,10]],[2036,351,374,.009],{pectX:.217,pectY:.007,mid:-.004,span:.096});me[1]=Se(1536,1024,532,699e-6,[[21,-.502],[264,-.339],[578,-.132],[980,.141],[1141,.27],[1502,.497]],[1141,500,.0278],[[264,455,601,13],[300,461,597,17],[345,454,603,22],[387,413,643,30],[432,365,713,37],[491,308,774,48],[550,214,812,58],[603,163,854,62],[691,139,843,66],[768,141,823,68],[854,157,806,69],[938,180,793,69],[995,203,784,64],[1034,222,761,58],[1067,262,740,54],[1096,308,721,49],[1122,371,708,44],[1152,441,689,37],[1179,479,671,31],[1209,509,654,25],[1244,535,639,20],[1291,555,629,17],[1358,572,625,14],[1426,581,621,12.5],[1466,581,621,12],[1489,580,623,12],[1502,584,619,9]],[1412,604,600,.0053],{pectX:.14,pectY:-.051,mid:-.024,span:.178});me[2]=Se(1672,941,473,675e-6,[[43,-.501],[278,-.348],[725,-.102],[1154,.139],[1308,.217],[1450,.352],[1623,.494]],[1450,368,.0297],[[278,388,564,16],[329,410,547,20],[379,414,536,21],[432,402,549,24],[532,343,589,33],[657,289,646,43],[788,239,697,51],[914,209,743,60],[1050,188,757,67],[1187,187,752,71],[1288,208,731,75],[1353,220,708,74],[1411,238,679,69],[1450,270,657,63],[1496,306,637,56],[1536,342,614,49],[1567,395,597,40],[1598,458,574,28],[1613,494,566,24],[1623,518,560,17]],[1558,542,555,.0078],{pectX:.194,pectY:-.018,mid:.005,span:.211});me[3]=Se(2172,724,366,464e-6,[[6,-.501],[385,-.327],[889,-.102],[1391,.108],[1693,.237],[1977,.391],[2158,.496]],[1977,222,.0247],[[385,240,465,15],[418,252,457,17],[458,259,455,18],[523,260,463,20],[645,249,482,26],[778,237,509,31],[918,236,525,37],[1091,222,546,43],[1252,218,557,48],[1392,211,556,52],[1511,205,556,56],[1644,193,553,63],[1752,186,546,69],[1841,183,535,71],[1908,188,522,71],[1946,184,509,67],[1976,180,498,64],[2006,192,486,61],[2041,223,478,56],[2072,251,470,51],[2103,279,456,44],[2126,307,444,36],[2143,320,438,28],[2153,333,429,21],[2158,346,416,16]],[2001,374,435,.0058],{pectX:.223,pectY:-.019,mid:-.007,span:.125});me[10]=Se(1448,1086,576,705e-6,[[13,-.505],[236,-.345],[574,-.109],[982,.168],[1141,.281],[1296,.393],[1432,.496]],[1141,444,.0218],[[232,514,648,15],[258,524,640,16],[289,528,637,18],[316,521,638,20],[353,485,657,24],[404,439,691,31],[491,384,749,41],[595,341,805,51],[710,319,839,61],[837,302,819,70],[934,295,800,74],[1008,291,772,73],[1058,294,750,68],[1102,337,725,62],[1130,372,715,55],[1159,408,706,48],[1181,453,701,41],[1204,512,698,33],[1233,557,698,27],[1271,594,699,22],[1319,630,701,18],[1366,656,708,15],[1392,670,718,14],[1406,676,718,13],[1418,680,711,10],[1427,684,703,8],[1432,689,700,6.5]],[1389,699,695,.0043],{pectX:.178,pectY:-.034,mid:-.012,span:.166});me[7]=Se(1448,1086,568,789e-6,[[29,-.502],[222,-.349],[717,-.003],[1070,.229],[1172,.321],[1394,.495]],[1172,481,.0313],[[222,481,658,16],[268,509,633,18],[307,523,621,22],[346,518,626,24],[399,471,660,32],[494,397,753,43],[584,335,808,52],[709,297,838,60],[859,275,855,67],[952,273,841,69],[1038,281,828,65],[1087,299,803,61],[1135,340,771,56],[1176,404,742,51],[1210,445,728,45],[1233,492,724,36],[1255,552,719,29],[1299,590,714,22],[1338,617,710,19],[1373,641,708,17],[1386,650,705,14],[1394,658,700,10]],[1344,681,670,.006],{pectX:.209,pectY:-.022,mid:-.014,span:.159});me[4]=Se(1672,941,447,678e-6,[[23,-.502],[421,-.266],[853,.008],[1262,.258],[1519,.422],[1631,.495]],[1520,423,.033],[[419,349,541,18],[475,370,518,19],[531,378,515,21],[614,367,527,26],[699,342,566,35],[813,296,612,47],[925,260,642,58],[1063,235,647,67],[1158,229,645,69],[1263,237,636,65],[1332,250,623,64],[1409,276,606,59],[1467,304,584,55],[1516,338,560,46],[1569,383,537,36],[1607,414,515,22],[1620,428,502,15],[1631,444,490,11]],[1552,474,506,.0069],{pectX:.27,pectY:-.057,mid:-.027,span:.173});me[5]=Se(1672,941,469,614e-6,[[29,-.506],[387,-.276],[941,.067],[1268,.269],[1494,.407],[1627,.494]],[1494,438,.0389],[[382,358,574,17],[433,381,556,19],[484,386,548,21],[548,374,561,26],[626,342,594,34],[739,274,668,52],[875,229,713,65],[1012,193,729,79],[1137,180,733,85],[1231,189,725,81],[1328,220,695,75],[1398,253,664,69],[1454,293,634,62],[1502,327,601,53],[1557,373,558,40],[1599,411,528,27],[1618,438,510,17],[1627,452,496,10]],[1556,477,504,.0073],{pectX:.264,pectY:-.019,mid:-.028,span:.198});me[6]=Se(1536,1024,521,719e-6,[[14,-.516],[370,-.318],[771,.005],[1120,.23],[1340,.381],[1494,.494]],[1339,487,.048],[[372,444,587,19],[431,452,577,22],[495,452,579,23],[566,442,594,29],[634,408,629,38],[701,374,679,51],[772,337,686,54],[859,337,701,59],[974,326,708,63],[1094,332,713,73],[1163,347,715,76],[1239,364,701,73],[1301,384,689,68],[1351,405,676,64],[1399,441,657,55],[1446,489,624,41],[1469,507,600,29],[1486,534,583,18],[1494,549,573,14]],[1389,535,602,.0094],{pectX:.241,pectY:-.04,mid:-.022,span:.172});me[8]=Se(1672,941,472,738e-6,[[21,-.506],[279,-.33],[825,-.006],[1236,.223],[1489,.38],[1644,.495]],[1489,416,.049],[[273,382,585,18],[327,398,561,19],[371,401,554,21],[432,399,559,26],[516,381,588,32],[620,345,635,47],[727,323,667,58],[858,297,697,68],[978,283,703,76],[1106,274,704,81],[1219,280,691,87],[1314,297,676,89],[1390,311,659,87],[1453,328,645,78],[1502,342,627,72],[1550,371,593,59],[1592,406,543,48],[1621,438,518,37],[1637,460,506,27],[1644,478,498,22]],[1552,467,519,.0074],{pectX:.221,pectY:-.033,mid:-.016,span:.183});me[9]=Se(1536,1024,492,657e-6,[[15,-.506],[291,-.322],[746,-.023],[1088,.198],[1262,.326],[1407,.423],[1518,.496]],[1407,416,.0288],[[285,383,612,19],[314,398,597,22],[353,402,590,24],[401,396,596,28],[468,351,613,39],[565,290,677,52],[680,246,721,66],[788,214,748,78],[897,194,746,86],[1005,175,741,92],[1096,163,740,97],[1172,174,730,96],[1241,209,707,92],[1307,244,675,83],[1362,292,644,73],[1409,337,607,61],[1451,379,579,49],[1481,418,555,36],[1497,448,541,27],[1508,463,529,21],[1515,474,514,15]],[1452,494,538,.0061],{pectX:.244,pectY:-.012,mid:.009,span:.236});var Xe=l=>me[l];function ss(l,t,e,i,s,o){let r=bt(2*(e-s)/(i-s)-1,-1,1),c=Math.abs(r),n=o*Math.sqrt(Math.max(0,1-r*r))*(1+.115*r);if(l!==0&&l!==3){let a=U(-.325,-.201,t)*U(r>0?.294:.194,r>0?.112:-.089,t);n*=1-.494*a*U(.627,.995,c)}if(n*=1+.022*Math.sin((e-.028)*34)*U(.33,-.01,t),l===3){let a=U(.067,.31,t)*(1-U(.439,.51,t));n*=1-.154*r+.119*U(.34,.92,-r)*a,n*=1+.093*Math.exp(-(((t-.298)/.138)**2+((e+.029)/.049)**2))}return l===0&&(n*=1+.041*Math.exp(-(((t-.163)/.105)**2+((e+.032)/.033)**2))),n}function cn(l,t){t=bt(t,0,1);let e=1-t;return l===0?.237+.0245*(2*t-1)**2+.007*e:l===1?.167+.021*e**3+.012*t**5:l===2?.215+.114*e**3.44+.0063*t**4-.002*Math.sin(t*4.7):l===4?.281+.077*e**2.6+.021*t**4:l===5?.288+.056*e**2.23+.01*t**4:l===6?.259+.069*e**2.1+.041*t**4:l===9?.242+.066*e**2.4+.032*t**4:l===8?.251+.088*e**2.2+.049*t**4:l===3?.246+.042*e**2.9+.016*t**3:l===10?.183+.069*e**2.42+.018*t**3-.004*Math.sin(t*4.91):.235+.061*e**2.65+.0048*t**3-.0034*Math.sin(t*5)}var Qc={9:[.049,16,[[45,-54],[101,-77],[148,-74],[179,-56],[193,-22],[182,11],[158,42],[118,57],[81,56]]],4:[.034,15,[[24,-31],[73,-48],[149,-38],[181,-16],[175,11],[138,29],[97,41]]],5:[.043,16,[[45,-52],[121,-63],[153,-44],[178,-19],[169,17],[134,42],[88,52]]],6:[.036,14,[[49,-38],[123,-53],[155,-32],[193,-2],[182,25],[151,41],[94,53]]],8:[.035,15,[[48,-49],[95,-75],[159,-61],[183,-36],[177,-7],[135,17],[81,33]]],0:[.024,16,[[43,-36],[94,-47],[141,-51],[162,-38],[174,-23],[179,-5],[163,8],[124,17]]],1:[.047,15,[[31,-68],[65,-91],[102,-91],[133,-67],[149,-32],[156,4],[144,38],[122,61],[87,76]]],2:[.049,15,[[34,-48],[72,-61],[111,-57],[142,-38],[162,-15],[173,16],[181,42],[183,67],[174,77],[161,79]]],3:[.045,17,[[36,-56],[68,-77],[102,-82],[131,-76],[152,-56],[155,-34],[151,-5],[135,19],[108,32],[69,33]]],10:[.04,16,[[29,-41],[57,-51],[84,-47],[103,-33],[114,-7],[120,24],[117,55],[103,68],[82,67],[62,57]]],7:[.049,16,[[48,-71],[97,-84],[133,-75],[172,-49],[191,-18],[196,19],[187,46],[165,68],[130,79]]]};function Hr(l,t,e,i,s,o,r,c=!1){let{pectX:n,pectY:a}=t.tissue,[h,f,d]=Qc[l];for(let p of[-1,1]){let m=l===3?.268:l===1?-.316:-.39,u=(x,g)=>{let y=x*O,v=a+g*Math.sin(y)*h*.694,w=n-.0019+.0194*g*Math.cos(y)+m*(v-a),M=i(w,v)+.0082*(1-g*g)-.0021*g*g;return P(w,v,M*p)};c||s(r,42,13,15,(x,g)=>{let y=u(x+.001,g).sub(u(x-.001,g)),w=u(x,g+.001).sub(u(x,g-.001)).cross(y).normalize().multiplyScalar(p);return g<.01&&w.set(.073,-.081,p).normalize(),[u(x,g),w,x,g,p]}),s(o,c?10:f*8,c?4:28,8,(x,g)=>{let[y,v]=e(d,x),w=O*f*x,M=.5+.5*Math.cos(w),T=U(0,.08,x)*U(1,.893,x),k=Math.sin(pt*g),S=a+h*(x-.5),b=n-.00436+m*(S-a)-.0036*Math.sin(pt*x),z=i(b,S)+.00126-9e-4*(2*x-1)**2,F=.0024*M+.0019*Math.cos(19.89*x+.384*l)+.0011*Math.sin(29.7*x+1.969),C=T*g*g*g*(F-.0027-.0022*(1-M)**.37),I=y*.001*g+C,A=Math.sin(pt*x),_=k*(.0083+.0098*A),q=b-I*.942+.0063*A*k,R=K(S,a+.001*v,g)+.0121*k*(x-.534)-89e-5*M*g*g,V=.00141*(M**2.87-.227)*U(0,.236,g)*(1-.641*g),B=z+I*(.294+.043*A)+_+V+.006*.7*k*Math.sin(5.01*x+2*g);return[P(q,R,B*p),P(.389+.128*Math.cos(g*pt),-.127+.29*x,p).normalize(),x,g,p,null,P(b,S,p*z)]})}}var Wr=`
uniform float finBeat,care,fanReach;
uniform vec2 scull;
attribute vec3 mount;
vec3 feather(vec3 arm,float u,float w,float side,float brake,float speed,float turn,float kind){
 float stroke=finBeat+side*(.118+.291*brake+.946*turn);
 #ifndef SCHOOL
 float adjust=side>0.?scull.x:scull.y;
 stroke+=adjust;
 #endif
 float lever=1.-u,softness=.712+.677*lever;
 float cue=stroke-w*(.747+.449*w)*softness-.143*lever;
 float load=sin(cue);
 float twist=cos(cue-.341);
 float grip=.5+.5*twist;
 float hold=kind==3.?.82:kind==0.?.411:1.;
 float spread=hold*(.043+.341*brake+.073*speed+.026*side+
   (.297+.254*brake+.175*speed)*load+.174*side*turn);
 float cup=(.194+.346*grip)*(u-.537)*twist+.217*sin(cue+u*2.97)*w*w;
 float theta=spread+cup;
 float pitch=.217*twist+.131*sin(cue+1.69*u)+.134*turn*side;
 if(kind==3.){
   // The lower rays are props. A small wave passes along the margin
   // while the upper half fans the gill opening.
   float loose=smoothstep(.07,.88,u);
   theta=.567+.108*loose+(.042+.208*loose)*load+.081*cup+.178*turn*side;
   pitch=-.034+.061*loose+(.014+.107*loose)*twist;
 }
 // Present the gill to the cleaner while holding the other side open.
 if(kind==2.&&side>0.){
   theta=mix(theta,-.129+.117*load+.417*cup,care);
   pitch=mix(pitch,-.601+.109*twist,care);
 }
 #ifndef SCHOOL
 float reverseStroke=brake*brake*smoothstep(-.46,.91,sin(stroke-.63));
 theta+=.24*adjust*(.53+brake)+.12*reverseStroke;
 pitch-=.103*reverseStroke*(.53+.47*w);
 // Cup the fin forward to counter the pull of a strand. Blend
 // angles of the blade directly so the beat can keep its phase.
 theta=mix(theta,1.223+.113*side+.24*cup,fanReach);
 pitch=mix(pitch,-.166+.17*twist,fanReach);
 #endif
 theta=max(-.251,theta);
 float ca=cos(theta),sa=sin(theta),cp=cos(pitch),sp=sin(pitch);
 float dy=arm.y*(1.-w*(1.-grip)*(kind==3.?.092:.32+.33*speed));
 float down=arm.x*sp+dy*cp;
 float run=arm.x*cp-dy*sp;
 return vec3(arm.z*sa-run*ca,down,side*(run*sa+arm.z*ca));
}
void row(inout vec3 p,inout vec3 n,vec4 feature,float side,float brake,float speed,float turn,float kind){
 float w=feature.z,u=feature.y;
 vec3 arm=(p-mount)*vec3(-1.,1.,side);
 vec3 a=feather(arm,u,w*.211324865,side,brake,speed,turn,kind);
 vec3 b=feather(arm,u,w*.788675135,side,brake,speed,turn,kind);
 vec3 blade=.5*(a+b);
 p=mount+blade;
 float scale=max(.009,length(blade.xz));
 vec3 normal=normalize(vec3(side*blade.z/scale,.06+.27*(u-.5),-side*blade.x/scale));
 n=mix(n,normal,smoothstep(.0,.23,w));
}
`;var $c=l=>l*l,Kc={9:[[1,26,10,[[1177,191,1173,162],[1166,189,1156,125],[1152,184,1128,84],[1131,179,1083,63],[1102,175,1028,48],[1072,176,973,43],[1034,184,925,50],[991,192,877,60],[942,201,831,74],[882,215,788,88],[818,220,744,99],[761,235,704,109],[705,247,662,125],[677,260,651,165],[658,268,602,152],[624,281,515,144],[581,303,417,176],[544,329,345,224],[511,348,311,289],[471,369,325,354],[430,388,363,381],[405,406,406,392]]],[-1,15,2,[[815,730,779,770],[772,716,697,824],[708,697,623,842],[646,672,522,827],[581,647,415,787],[512,604,340,731],[454,592,318,659],[390,580,343,613],[338,577,338,600]]]],4:[[1,26,10,[[1325,252,1320,238],[1296,246,1287,199],[1266,244,1238,156],[1221,241,1153,118],[1174,238,1071,111],[1100,240,974,124],[1021,243,861,145],[919,274,741,171],[818,312,631,210],[753,338,545,261],[692,354,514,304],[653,362,544,352],[614,374,604,364]]],[-1,10,3,[[915,627,908,641],[883,624,808,692],[818,603,705,695],[753,579,589,699],[696,548,484,703],[636,525,516,642],[609,511,508,584],[576,506,542,542]]]],5:[[1,23,10,[[1261,201,1253,180],[1221,196,1213,130],[1186,193,1167,91],[1128,193,1085,64],[1079,195,993,61],[1002,211,913,71],[928,227,839,95],[831,261,742,134],[751,289,645,164],[696,332,552,182],[655,353,501,224],[617,367,480,296],[581,379,494,345],[561,381,541,353]]],[-1,13,2,[[933,711,925,731],[884,703,877,787],[825,682,783,804],[766,660,681,781],[714,640,571,742],[675,618,519,708],[624,579,499,647],[599,567,522,587],[562,550,562,575]]]],6:[[1,7,7,[[1148,347,1140,320],[1102,338,1064,159],[1067,333,1002,91],[1035,333,922,29],[1008,335,968,93],[976,336,966,146],[944,341,928,219],[916,349,920,321]]],[1,10,1,[[787,350,758,311],[770,351,706,243],[749,359,666,223],[738,365,602,181],[727,373,525,166],[715,378,472,156],[698,383,532,229],[673,398,542,271],[650,413,541,321],[621,429,535,391],[596,439,564,422]]],[-1,11,2,[[719,661,681,680],[681,655,641,743],[655,625,558,826],[625,616,444,869],[589,585,464,798],[565,572,469,721],[544,568,474,654],[526,566,496,602]]]],8:[[1,5,5,[[1206,285,1191,259],[1151,284,1148,196],[1106,283,1088,111],[1072,289,1066,174],[1033,291,1016,247],[998,289,1008,274]]],[1,18,1,[[954,297,939,278],[909,301,855,239],[851,313,768,229],[762,333,660,256],[680,352,547,293],[608,368,439,356],[547,387,405,381],[499,396,458,389]]],[-1,13,2,[[875,679,859,709],[829,680,825,764],[764,665,787,799],[701,645,681,754],[618,620,556,712],[561,592,467,641],[503,574,411,586],[472,554,419,574]]]],0:[[1,6,1,[[1173,263,1164,248],[1148,271,1046,133],[1107,268,1007,162],[1047,268,975,202],[992,265,969,233],[965,270,943,253]]],[1,11,1,[[827,284,820,261],[806,284,675,185],[749,294,619,216],[669,301,570,261],[596,310,547,289]]],[-1,15,1,[[962,488,951,525],[909,475,775,598],[822,459,721,564],[706,431,640,502],[591,416,551,447],[519,410,485,424]]]],1:[[1,37,9,[[1088,312,1089,308],[1055,297,1025,212],[994,242,931,113],[921,202,812,61],[841,196,663,34],[721,191,497,40],[646,193,372,76],[536,264,284,129],[473,333,252,228],[401,425,246,340],[358,460,275,418],[318,484,315,452]]],[-1,22,3,[[745,789,727,829],[681,808,611,889],[625,803,437,948],[519,740,330,920],[446,686,268,861],[381,584,264,710],[338,573,281,636],[316,576,323,607]]]],2:[[1,38,9,[[1385,257,1382,223],[1316,248,1251,126],[1237,232,1111,93],[1122,217,956,88],[982,226,763,122],[824,253,561,206],[691,303,414,287],[554,364,358,371],[422,434,371,415],[374,448,379,452]]],[-1,28,3,[[1130,689,1065,757],[988,709,889,814],[847,692,669,795],[675,634,474,694],[516,569,364,599],[433,529,354,559],[367,505,383,536]]]],3:[[1,6,6,[[1642,205,1636,183],[1625,207,1583,84],[1605,210,1496,19],[1562,211,1447,14],[1486,217,1403,49],[1414,222,1365,88],[1349,224,1325,124],[1293,228,1267,203]]],[1,18,1,[[1238,232,1230,215],[1201,233,1133,147],[1134,235,1029,116],[1014,242,914,116],[874,245,783,121],[734,248,669,130],[638,262,542,164],[559,271,465,199],[489,272,454,231],[466,272,469,251]]],[-1,15,1,[[1157,529,1100,568],[1073,531,1013,594],[965,519,877,604],[848,509,738,602],[722,485,612,574],[634,468,521,548],[544,458,471,505],[484,443,488,477]]]],10:[[1,32,5,[[1050,315,1057,288],[1031,311,1047,232],[1002,309,1014,177],[964,310,963,113],[925,313,908,73],[877,318,854,43],[821,326,790,24],[762,331,726,15],[702,342,656,23],[643,352,576,34],[583,371,488,67],[533,390,398,122],[487,417,324,198],[442,439,269,270],[406,465,234,339],[376,487,219,408],[345,517,228,475],[321,534,252,516],[300,542,298,525]]],[-1,27,3,[[872,794,838,882],[837,803,779,985],[797,808,718,1027],[747,817,641,1059],[691,820,553,1072],[633,806,467,1055],[569,778,394,1014],[504,738,322,945],[455,707,273,878],[409,678,241,801],[366,652,233,742],[334,630,243,682],[309,620,272,651],[285,621,288,642]]]],7:[[1,32,5,[[1127,376,1103,347],[1071,331,1047,236],[976,320,922,148],[881,300,806,87],[776,329,670,57],[664,364,527,94],[585,374,429,188],[478,435,346,296],[389,495,301,402],[350,548,291,473],[309,556,320,510]]],[-1,27,3,[[963,815,815,885],[849,811,716,989],[708,794,533,1015],[592,785,410,976],[490,702,335,873],[398,636,294,763],[357,597,284,671],[316,582,319,625]]]]},jc={9:[17,[[117,685],[73,653],[35,596],[24,534],[24,477],[21,410],[33,355],[71,313],[125,292]]],4:[19,[[26,629],[108,632],[195,565],[249,521],[283,463],[288,442],[261,376],[219,318],[154,273],[87,265],[26,284]]],5:[17,[[36,679],[111,674],[166,638],[224,569],[273,502],[286,476],[256,425],[223,366],[153,309],[96,278],[35,281]]],6:[17,[[34,722],[91,670],[150,619],[197,569],[213,536],[199,494],[162,442],[102,387],[59,351],[25,339]]],8:[18,[[33,687],[62,646],[94,592],[121,544],[153,497],[161,477],[126,428],[88,363],[64,322],[26,269]]],0:[19,[[18,565],[96,537],[166,481],[194,415],[202,363],[194,319],[162,265],[91,217],[18,170]]],1:[17,[[93,747],[55,711],[35,655],[30,584],[27,525],[34,433],[50,374],[82,331],[124,340]]],2:[17,[[54,654],[101,644],[77,609],[78,545],[78,470],[79,388],[76,331],[103,293],[49,283]]],3:[17,[[169,598],[94,583],[47,530],[24,453],[10,365],[10,282],[26,207],[65,147],[114,107],[170,100]]],10:[17,[[40,803],[59,774],[68,719],[72,654],[75,586],[70,511],[58,450],[37,383],[15,355]]],7:[17,[[78,774],[61,747],[49,682],[47,620],[42,557],[46,480],[55,411],[69,363],[91,357]]]},tl={9:[[968,722,882,796],[1008,722,864,874],[1057,721,854,961],[1091,724,943,936],[1122,726,1049,862],[1140,718,1114,771]],4:[[1112,626,1041,672],[1154,631,1007,753],[1193,636,987,785],[1224,629,1122,726],[1257,623,1219,674]],5:[[1065,716,1027,754],[1116,718,984,846],[1169,718,958,895],[1204,716,1079,848],[1229,713,1183,764]],6:[[978,694,966,733],[1012,696,898,803],[1035,696,808,898],[1051,696,692,967],[1064,695,619,989],[1071,693,771,951],[1082,694,963,855],[1093,691,1060,747]],8:[[1061,676,974,727],[1109,676,913,799],[1144,675,909,821],[1193,675,1079,766]],0:[[1315,462,1191,556],[1392,459,1175,603],[1476,434,1184,639]],1:[[774,778,714,854],[819,759,651,912],[868,753,599,959],[924,761,685,935],[960,758,788,907]],2:[[1080,728,966,801],[1141,712,936,839],[1205,723,1066,812]],3:[[1444,514,1376,564],[1508,519,1308,592],[1564,523,1338,597],[1623,521,1522,573],[1677,514,1617,554]],10:[[847,787,786,957],[883,787,823,940],[918,779,884,895],[945,767,919,872],[970,764,956,806]],7:[[888,808,778,907],[965,807,697,995],[1002,793,807,953]]};function Yr(l,t,e,i,s){let o=Xe(l),r=o.at,c=l===1||l===7||l===10||l===2||l===9;for(let[h,f,d,p]of Kc[l]){let m=h>0,u=t?l===0?8:Math.max(p.length+3,12):f*5;e(i,u,t?l===0?2:4:16,m?6:7,(x,g)=>{let y=x*(1-d/f),v=d/f;if(c&&m){let $=l===1?.488:l===7?.361:l===10?.367:l===9?.591:.417;y=x<v?x*$/v:$+(x-v)*(1-$)/(1-v)}else y=x;let[w,M,T,k]=s(p,y),[S,b]=r(w,M),[z,F]=r(T,k);l===0&&!m&&(b+=.0145);let C=4*g*(1-g),I=x*f,A=.5-.5*Math.cos(O*I),_=1-U(d-.34,d+1,I),q=(_*(l===1?.016:l===3?.008:.005)+.0031)*Math.pow(A,.46);q*=U(.002,.063,x)*U(.98,.87,x)*(.81+.19*Math.cos(I*2.31));let R=(.0037+.0098*_+.0026*Math.sin(x*13))*C,V=l===1&&m?.031*Math.exp(-$c((y-.457)*32))*(.61+.39*A):0,B=Math.max(.002,Math.hypot(z-S,F-b)),D=g*Math.max(.09,1-(q+V)/B),N=o.bank(K(S,z,g*.984)+R,K(b,F,g*.984)),X=7e-4*Math.cos(I*O)*g+.0039*Math.sin(4.2*x+4.7*g)*g;return[P(K(S,z,D)+R,K(b,F,D),X),P(.03,.046*h,1).normalize(),x,g,f,N]})}l===6&&e(i,t?2:5,t?8:19,6,(h,f)=>{let d=613-551*f,p=(1-f)*.86+.14,m=110+69*(1-f)**2+8*Math.sin(3.76*f)+p*(h-.64)*29,[u,x]=r(d,m),g=o.bank(u,x);return[P(u,x,.009*Math.sin(4*f+.45)),P(.06,.039,1).normalize(),h,f,1,g]});let[n,a]=jc[l];if(e(i,t?6:25,t?l===0?12:18:n*5,5,(h,f)=>{let[d,p]=s(a,f),[m,u]=r(d,p),[x,g,y]=o.rows[0],v=2*f-1,w=x+.011-.0061*v*v,M=K(y,g,l===4||l===5?.068+.865*f:.029+.942*f),T=(l===4?.144:l===5?.108:l===6?.074:l===10?.053:-.031)*h*(1-h)*v*(.17+.83*Math.abs(v)**1.66),k=h*h*(.0017*Math.cos(O*n*f)+.0011*Math.sin(f*29.7)),S=P(K(w,m,h)+k,K(M,u,h)+T,.0072*Math.sin(3.1*h)*(1-.42*v*v)+.0024*Math.sin(8.13*f)*h*h+.0011*Math.cos(O*n*f)*h),b=o.bank(K(w,m,h*.987),K(M,u,h*.977)+T*(l===4||l===5?.872:.454));return[S,P(.045,-.069*v,1).normalize(),f,h,n,b]}),!t||l!==0)for(let h of[-1,1])e(i,t?8:35,t?3:15,9,(f,d)=>{let[p,m,u,x]=s(tl[l],f),[g,y]=r(p,m),[v,w]=r(u,x),M=K(g,v,d)+d*d*.0021*Math.cos(O*f*7),T=d*d*Math.cos(O*f*7),k=l===1?.011*Math.sin(pt*f+.2)*d*d+.005*Math.sin(pt*6.27*f)*d*d*d:0,S=K(y,w,d)-(l===6?.014:.035)*d*(1-d)-k-.002*T;return[P(M,S,h*((l===3?.019:l===0?.012:l===4?.011:.017)+d*(l===3?.04:.022)+d*.00126*Math.sin(O*f*7))),P(.17,-.16,h).normalize(),f,d,h,o.bank(M,S)]})}function Xr(l,t,e,i,s,o,r,c){let n=Xe(l);Yr(l,e,o,r,i),Hr(l,n,i,s,o,r,c,e)}var Zr=`
 if(feature.x==8.){
   #ifndef SCHOOL
   row(p,n,feature,side,brake,speed,bend,kind);
   #else
   float reach=feature.z,u=feature.y;
   float pivot=mount.x;
   float phase=time*(kind==0.?9.36:kind==6.?11.27:14.81)+variant*87.+.427*sin(time*2.666+variant*35.)+side*(.17+.337*brake+.31*bend)-reach*(.86+.51*u);
   float spread=.019+(.293+.031*side)*brake+(.146+.232*brake)*sin(phase)+.136*side*bend;
   float cup=.14*(u-.52)*cos(phase-.31)+.092*sin(phase+u*2.31)*reach;
   float angle=max(-.251,spread+cup);
   float ca=cos(angle),sa=sin(angle);
   float arm=max(0.,pivot-p.x);
   float rise=(p.z-mount.z)*side;
   p.x+=arm*(1.-ca)+rise*sa;
   p.z+=side*(arm*sa+rise*(ca-1.));
   float flex=cos(phase-.27);
   p.y+=arm*(.217*flex+.097*sin(phase+2.6*u));
   p.y+=reach*(u-.56)*(.018*brake-.026*speed+.017*flex);
   float nx=ca*n.x+sa*side*n.z;
   n.z=ca*n.z-sa*side*n.x;
   n.x=nx;n.y+=.19*flex+.13*sin(phase+u*3.12);
   #endif
 }else if(feature.x==5.){
   float edge=feature.z*feature.z;
   float k=t+p.x*7.9-.238*edge-.155*edge*abs(feature.y-.5);
   #ifdef SCHOOL
   float kick=.314+.872*speed;
   #else
   float kick=.174+.964*effort;
   #endif
   p.z+=kick*edge*(.0194*cos(k)+.0058*sin(k+2.71*feature.y));
   p.y*=1.+feature.z*(.047*sin(t-.57)+.108*brake-.052*speed);
   n.x+=.169*kick*cos(k);n.y-=.095*kick*sin(k+2.71*feature.y)*edge;
 }else if(feature.x>=6.&&feature.x<10.){
   float k=9.68*p.x+t-.46*feature.z;
   float trailing=feature.z*(.59+.41*feature.z);
   float signFin=feature.x==7.?-1.:1.;
   p.z+=(.0114*sin(k)+.0025*sin(22.*p.x+2.*t+.19*time))*trailing;
   p.y+=signFin*.0055*(brake-.52)*trailing;
   if(feature.x==9.)p.z+=trailing*side*(.017*brake+.0081*cos(k-.6));
   n.x+=.097*cos(k)*trailing;
 }
`,Jr=`
float ribMask(float d,float w,float aa){
 return 1.-smoothstep(max(0.,w-aa),w+aa,abs(d));
}
void filaments(float part,float u,float r,vec3 V,vec3 H,vec3 salt,inout vec3 n,
 inout vec3 c,inout float alpha,inout vec3 sheen){
 float count=part==8.?(kind==3.?17.:kind==6.?14.:kind==0.||kind==7.||kind==10.||kind==5.||kind==9.?16.:15.):part==9.?7.:tag.w;
 float coord=u*count+.5;
 float pixel=clamp(fwidth(coord),.002,2.);
 float family=floor(coord),seed=hash(vec2(family,part+kind));
 float spread=fract(coord)-.5;
 float s=sin(3.14159265*r);
 float bend=(.051*sin(8.7*u+5.2*r)+.025*sin(24.*u-.17+14.*r)+.027*sin(u*39.+5.43*r))*s;
 float track=spread+bend+.016*salt.z;
 float bone=part==8.?.47:part==5.?.538:part==9.?.633:.649;
 bone+=.15*(seed-.5);
 // A few rays at the front of each sail are uninterrupted spines.
 float fork=(part==6.||part==7.?smoothstep(.216,.366,u):1.)*smoothstep(bone,bone+.302,r);
 float split=(.23+.091*(seed-.5))*fork;
 float sliver=smoothstep(.812,.984,r)*fork*.092;
 float gap=abs(abs(track)-split)-sliver;
 // The two halves of a ray meet around a fine darker line. The
 // spacing in that line closes towards the forks and their tips.
 float paired=(1.-smoothstep(.216,.292,r))*.038;
 gap=abs(gap)-paired;
 float taper=mix(.088,.027,smoothstep(.029,.94,r))*(1.-.27*fork)*mix(.72,1.25,seed);
 float aa=.7*pixel+.008;
 float core=ribMask(gap,taper,aa);
 float path=(r+.152*r*r)*mix(15.,33.,seed)+.19*sin(u*11.)+2.1*seed;
 float joint=.639*ribMask(fract(path)-.5,.047,.068)*(1.-smoothstep(.14,.74,fwidth(path)))*smoothstep(.18,.47,r);
 float clear=1.-smoothstep(.19,.948,pixel);
 float vein=mix(mix(.169,.072,r),core*(1.-joint),clear);
 float flare=ribMask(gap,taper*.37,aa)*clear;
 float webbing=sin(6.2831853*(coord*3.+.183*s+sin(u*37.1)*.054));
 float filigree=(1.-smoothstep(.051,.392,pixel))*smoothstep(.0,.27,r);
 float ridges=(.47+.23*seed)*vein+.24*flare;
 // The study already supplies the bands formed by calcified sail rays.
 // Avoid crossing them with a second, differently phased set of rays.
 float cartilage=(kind==2.||kind==7.||kind==10.||kind==1.&&part!=5.)&&part!=8.&&part!=9.?.193:1.;
 vein*=cartilage;
 ridges*=cartilage;
 vec3 raw=cross(dFdx(P),dFdy(P));
 vec3 geo=raw*inversesqrt(max(dot(raw,raw),1.e-30));
 geo=dot(n,geo)<0.?-geo:geo;
 float fold=sin(6.2831853*track)*clear;
 vec3 direct=normalize(bodyY+.436*bodyX);
 n=normalize(mix(n,geo,.47)+direct*(.061*fold+.018*filigree*webbing));
 if(dot(n,V)<.0)n=-n;
 float rim=sq(1.-sat(dot(n,V)));
 float edge=band(r,.98,.012,.019);
 float fibre=.064*cos(6.2831853*(path*.87+spread*.1))*clear*(1.-smoothstep(.19,.69,fwidth(path)));
 float onEdge=smoothstep(.846,.99,r);
 vec2 uv=vec2(r*4.61,u*3.717)+vec2(variant+kind*.23,part*.943);
 vec3 fibers=texture2D(stone,uv*vec2(.783,1.94)).rgb-.5;
 float membrane=dot(fibers,vec3(.34,.16,.51));
 float color=.955+.146*salt.z+fibre+(.431-.217*onEdge)*ridges-.038*fold;
 color+=filigree*(.059*webbing+.138*membrane);
 float plane=1.-smoothstep(.023,.49,r);
 c*=1.-.192*plane;
 float pigment=mix(.802,.483,smoothstep(.48,1.,r));
 float thin=0.;
 if(kind==0.||kind==3.)thin=1.;
 if(part==8.||part==5.&&kind==1.)thin=1.;
 if(thin>.0){
   pigment=.103+.125*(1.-r)+.048*rim;
   if(kind==3.)pigment+=.167;
   if(kind==2.)pigment+=.035+.251*smoothstep(.626,.872,r);
   if(kind==0.)pigment+=.114;
   if(part==8.){
     pigment*=kind==3.?.59:.472;
     if(kind==0.||kind==1.)c=mix(c,vec3(.364,.528,.613),.724);
     c=mix(c,vec3(.214,.302,.27),.582*plane);
     pigment+=plane*.089;
   }
   if(kind==7.)c=mix(c,vec3(.924,.879,.306),.38+.264*r);
 }else{
   if(part==5.)pigment=mix(.914,.619,r);
   if(part==9.)pigment+=.118;
   if(kind==1.){
     pigment+=.184+.161*edge;
     if(part==6.||part==7.)pigment+=.135*(1.-smoothstep(.65,.917,r));
   }
   if(kind==7.)pigment=.878-.231*r;
 }
 c*=color;
 float threads=.092*sat(ridges)+.105*edge;
 c+=mix(vec3(.354,.546,.688),vec3(.88,.801,.572),sat(c.x-c.z))*threads;
 float wisp=.69+.31*sin(PI*u);
 float strength=mix(.266,.322,thin);
 if(part==8.||part==5.&&kind==1.)strength=mix(.121,.309,rim+.203);
 alpha=clamp(pigment+strength*(.64+.43*seed)*vein+.039*edge+.048*rim+.033*salt.z,.037,1.);
 alpha*=1.-smoothstep(.961,1.019,r)*(.41+.38*thin)*(1.-.74*vein);
 if(part==8.)alpha*=wisp;
 if(kind==0.){
   if(part==5.)alpha*=1.19;
   if(part==8.)alpha+=.035+.046*plane;
 }
 if(part==8.){
   // Pigment follows individual rays into the transparent membrane.
   // Faint capillaries run along the leading side of the larger rays.
   float root=smoothstep(.0,.166,r);
   float along=1.-smoothstep(.31,.931,r);
   float leader=smoothstep(.87,.993,u);
   float capillary=peak((gap-.119*along-.021*membrane)*35.)*clear*along;
   float rays=peak((r-.17-.871*(u-.46)*(u-.46))*9.)*(.48+.52*vein);
   float flesh=(1.-root)*(.638+.281*vein)+.22*rays;
   float depth=sat(.736+membrane*.783+.282*salt.r);
   c=mix(c,decodeStudy(texture2D(study,stPlate).rgb),sat(.596*flesh));
   c*=.924+.114*depth+.084*clear*fold;
   if(kind==2.){
     float trail=r+.052*(u-.74)-.147*sq(u-.72)+.054*(seed-.5)*clear+.023*salt.x+.024*membrane;
     float gold=smoothstep(.778,.847,trail)*smoothstep(.067,.679,u);
     gold=max(gold,.57*vein*smoothstep(.612,.937,trail)*smoothstep(.258,.722,u));
     float glint=(.16+.184*depth)*vein;
     float trim=peak((trail-.776)*17.)*smoothstep(.179,.72,u);
     vec3 cobalt=vec3(.016,.046,.212)*(.533+.768*depth);
     vec3 yellow=vec3(1.549,.871,.019)*(.726+.632*depth);
     vec3 shaft=mix(vec3(.081,.193,.627),vec3(.052,.084,.147),trim);
     c=mix(cobalt+shaft*glint,yellow,gold);
     c*=.81+.19*root+.097*webbing*filigree+.216*vein-.407*trim;
     c+=vec3(.015,.036,.112)*leader*depth;
     alpha=.183+.19*depth+.249*vein+.434*gold+.194*trim+.14*leader;
     alpha*=.64+.36*smoothstep(.0,.367,u);
     alpha+=.136*rays+.084*rim;
   }else{
     float warm=(kind==0.||kind==6.||kind==8.)?.093:kind==7.?.236:.427;
     float blood=warm*capillary*depth;
     c=mix(c,vec3(.641,.296,.073),blood);
     c+=vec3(.106,.144,.148)*(leader+(.76+.36*depth)*vein);
     alpha=alpha*(1.038+.48*membrane)+.117*vein+.191*flesh+.087*blood;
     if(kind==7.){
       vec3 lemon=vec3(1.393,.837,.015)*(.722+.316*depth);
       c=mix(c,lemon,.63-.337*r);
       c*=.949+.194*vein+.064*depth;
       alpha*=.721+.201*depth+.184*leader;
       alpha+=.076*flesh+.026*filigree;
     }
     if(kind==1.){
       float hinge=peak((u-.568)*2.69)*plane;
       c=mix(c,vec3(.485,.332,.174),.294*hinge);
       c*=vec3(.859,.863,.891);
       alpha*=.48+.23*hinge+.22*vein;
     }
   }
   alpha*=.311+.689*smoothstep(.004,.121,r);
   alpha*=1.-smoothstep(.933,1.02,r)*(.329+.474*(1.-vein));
   alpha*=.91+.09*root;
 }
 if(part>=5.&&part<=7.&&thin<.5){
   float width=kind==2.?.934:kind==1.?.831:kind==7.?.72:.46;
   float lip=smoothstep(width,.993,r);
   float pigment=min(1.,.97+.16*plane+.059*vein);
   alpha=mix(pigment,.496+.39*vein,lip);
   if(kind==2.)alpha=max(alpha,.884);
   if(kind==7.)alpha=mix(alpha,.764+.191*vein,.411);
   c*=1.+.15*plane;
   if(kind==1.)c*=vec3(1.121,.878,.675);
 }
 if(kind==4.&&part!=8.){
   alpha=mix(alpha,.979-.274*r+.128*vein,.79);
   c*=vec3(1.141,.997,.831);
 }
 if(kind==5.&&part!=8.)alpha=mix(alpha,.209+.561*vein+.394*(1.-r),.901);
 if(kind==6.){
   float pearl=smoothstep(.19,.76,lum(c));
   if(part==8.)alpha*=.573;
   else{
     alpha=clamp(.55+.42*vein+.461*pearl+.204*(1.-r),.0,1.);
     if(part==6.&&tag.w<1.5){
       alpha=.921;
       c=mix(vec3(.014,.016,.021),vec3(.626,.666,.756),smoothstep(.437,.869,u));
     }
     if(part==5.)alpha*=.513+.487*smoothstep(.08,.249,abs(u-.5));
   }
 }
 if(kind==9.){
   if(part==8.){
     // Soft orange pigment is concentrated at the shoulder and the
     // proximal portion of each ray. Gaps between the forks stay clear.
     float base=1.-smoothstep(.062,.53,r);
     float pec=smoothstep(.018,.226,r);
     float tinge=.623+.363*seed+.237*membrane+.136*salt.x;
     vec3 shade=mix(vec3(.403,.038,.007),vec3(1.513,.164,.012),pec)*tinge;
     c=mix(shade,vec3(1.381,.341,.028),.237*vein+.121*edge);
     c*=.717+.473*vein+.083*webbing;
     alpha=(.211+.37*base+.302*vein+.087*smoothstep(.846,.997,u)+.082*salt.z)
       *(.877+.33*membrane)*(.675+.325*smoothstep(.0,.183,r));
     alpha*=1.-smoothstep(.89,1.02,r)*(.922-.492*vein);
   }else if(part==5.||part==6.){
     alpha=mix(.947,.503+.368*vein,r*r);
     c*=vec3(1.208,1.107,.773);
   }else alpha=.926+.057*vein;
 }
 if(kind==3.){
   // Clusters of ochre pigment sit along the fin rays. The web between
   // them shows the reef behind it, particularly at the transparent tips.
   float dotted=smoothstep(.062,.199,c.r-c.b);
   float edgeFade=1.-smoothstep(.918,1.018,r)*(.71-.42*vein);
   alpha=(part==8.?.191:part==5.?.481:.424)+.267*vein+.294*dotted+.046*rim+.122*(1.-r);
   alpha*=edgeFade*(.94+.14*membrane);
   float fleck=peak((fract(4.76*r+.26*sin(3.73*family)+.13*seed)-.51)*5.8)*vein*filigree;
   c*=part==5.?vec3(.747,.697,.679):vec3(.901,.84,.781);
   c+=vec3(.122,.13,.111)*vein;
   c=mix(c,vec3(.411,.127,.019),.739*fleck);
   float bend=sin(1.217*family)+.49*cos(family*3.217);
   float spots=peak((fract(3.806*r+.171*bend+.24*u)-.5)*5.64);
   float line=smoothstep(.143,.43,r)*(1.-smoothstep(.859,.964,r));
   float ocelli=line*spots*sat(vein*1.27+.16*membrane)*(part==8.?.19:.696);
   c=mix(c,vec3(.61,.174,.028),ocelli);alpha+=.134*ocelli;
   c+=vec3(.041,.131,.169)*smoothstep(.81,.984,r)*vein;
 }
 if(kind==10.){
   float tip=smoothstep(.72,.998,r);
   c*=vec3(.731,.784,.852);
   c+=vec3(.002,.003,.005)*vein;
   if(part==8.){
     alpha=(.587+.208*vein+.118*(1.-r))*(1.-.492*tip);
     c=mix(vec3(.013,.018,.024),c,.524);
   }else alpha=.991-tip*(.215-.18*vein);
 }
 if(kind==8.&&part!=8.)alpha=mix(.79,.095+.53*vein,r)*(.91+.09*vein);
 if(part==9.){
   alpha*=.83;
   if(kind==1.){
     float wear=smoothstep(.44,.991,r)*(.677+.281*salt.x+.366*membrane);
     float silver=band(u+.102*membrane+.021*sin(5.2*r),.63,.111,.104);
     float along=peak((r-.45)*4.);
     float notch=band(u-.135*r,.033,.092,.246);
     float dusty=sat(.45+.827*salt.r+.834*membrane+.155*webbing*filigree);
     c*=vec3(.932,.644,.352)*(.729+.397*dusty+.18*vein);
     c+=vec3(.201,.199,.114)*(vein+.29*fold)*(.4+dusty)*r;
     c=mix(c,vec3(.642,.571,.409),silver*along*dusty*.487+.114*notch);
     alpha*=.94-.44*wear+.182*vein+.224*(dusty-.5);
   }
 }
 if(kind==1.&&part==5.)alpha+=.054+.067*vein;
 if(part==5.){
   float trunk=(1.-smoothstep(.119,.473,r+.177*sq(2.*u-1.)))*(.82+.177*membrane);
   float basal=trunk*(.694+.306*vein);
   alpha+=basal*(1.-alpha)*(.217+.237*vein);
   if(kind==1.){
     c=mix(c,vec3(.934,.817,.587),.44*trunk);
     c+=vec3(.073,.086,.059)*vein;
   }
   c*=1.-.116*basal;
 }
 float transmit=pow(sat(dot(-V,sun)),4.);
 float light=pow(sat(dot(n,H)),46.);
 sheen=vec3(.39,.64,.748)*(light*(.149+.422*ridges)+(.053+.214*transmit)*vein*(.44+rim));
 sheen+=vec3(.142,.217,.272)*edge*rim;
 // Small splits in the translucent web between supporting rays.
 float nick=smoothstep(.825+.056*fract(variant*8.7),.996,r)*smoothstep(.612,.87,membrane+.41*salt.r)*(1.-sat(vein));
 alpha*=1.-.73*nick;
 sheen*=1.-.68*nick;
 if(kind==10.)sheen*=.326;
 if(part==8.){
   float stitch=.031*filigree*sat(webbing);
   sheen*=kind==7.?.493+.216*(1.-r):.734+.342*(1.-r);
   sheen+=mix(vec3(.049,.086,.147),vec3(.236,.173,.087),smoothstep(.36,.79,c.r))*(.221*vein+stitch);
 }
}
`;var el=[[.67,.96,.21,1,.118,1.4,1],[-.93,.23,.38,2,.126,4.1,-1],[.16,-.77,.61,2,.096,2,1],[.71,.36,-.84,3,.081,1.6,1],[-.35,.85,-.31,4,.068,5.4,-1],[.79,.56,.33,5,.058,2.3,1],[.23,.74,-.83,6,.056,4.9,-1],[.86,-.43,-.39,8,.035,3.5,1],[-.41,.63,.18,11,.019,1.6,-1],[.34,.29,-.83,13,.011,4.7,-1],[-.52,-.78,-.36,16,.008,.96,1],[.62,.17,-.57,19,.007,2.3,-1],[.32,-.92,.35,23,.005,5.6,-1],[.87,-.21,.17,27,.004,4.8,1],[.11,.94,.51,12,.013,1.2,-1],[-.38,-.52,-.66,15,.009,2.8,1],[.37,.43,-.61,21,.007,5.2,-1],[-.69,.23,.09,24,.0061,3.2,-1],[.17,.27,-.61,32,.0049,1.7,1],[.86,.55,.19,36,.0035,2.8,-1]].map(([l,t,e,i,s,o,r])=>{let c=i*pt/rr,n=P(l,t,e).normalize().multiplyScalar(i*pt),a=Math.min(.206,.046+i*.023);return{axis:n,a:s*(i>=11?1.25:1),phase:o,steepness:a,rate:r*Math.sqrt(.694*c+.0023*c*c*c)}}),ln=23,Qr=.339,il=.495,ii=l=>l.toFixed(8),sl=el.map(({axis:l,a:t,phase:e,rate:i,steepness:s})=>`  accumulate(gradient,height,n,vec3(${l.toArray().map(ii)}),${ii(t)},${ii(s)},${ii(e)}+(${ii(i)})*time);`).join(`
`),$r=`
 uniform vec4 fountain[${ln}];
 uniform vec2 wake[${ln}];
 uniform int releasing;
 uniform float compensation;
 uniform vec4 pressureCap;
 void accumulate(inout vec3 g,inout float h,vec3 n,vec3 axis,float size,float steepness,float t){
   // Bound second harmonic. The trailing trough rounds out while
   // the crest grows steeper. Keep the derivative in phase with it.
   float phase=dot(axis,n)+t,s=sin(phase);
   h+=size*(s+steepness*(2.*s*s-1.));
   g+=axis*(size*cos(phase)*(1.+4.*steepness*s));
 }
 // xyz are derivatives on the unit sphere, w the displacement in metres.
 vec4 tideAt(vec3 n){
   vec3 gradient=vec3(0.);
   float height=-compensation;
   // A fish pushing water ahead of its head lifts a small cap with
   // a surrounding trough. Its integral over the sphere is near zero.
   if(pressureCap.w>.00001){
     float q=max(0.,1.-dot(pressureCap.xyz,n))*159.;
     float rise=pressureCap.w*exp(-q);
     height+=rise*(1.-q);
     gradient+=159.*rise*(2.-q)*pressureCap.xyz;
   }
${sl}
   for(int i=0;i<8;i++){
     if(i>=pulseCount)break;
     vec3 centre=pulses[i].xyz;
     float t=pulseTime-pulses[i].w;
     float h=clamp(dot(centre,n),-.999999,.999999);
     float a=acos(h)*R;
     vec2 dist=vec2(a,2.*PI*R-a)-3.66*t;
     vec2 crest=cos(9.71*dist)*exp(-.843*dist*dist);
     vec2 slope=-9.71*sin(9.71*dist)*exp(-.843*dist*dist)-1.686*dist*crest;
     float strength=.123*impulses[i]*exp(-t*.27);
     height+=strength*(crest.x+crest.y);
     gradient+=centre*(-R*strength*(slope.x-slope.y)*inversesqrt(max(.009,1.-h*h)));
   }
   // A crest pinches into a drop. Its returning capillary ring runs
   // out from the same drifting attachment point on the surface.
   for(int j=0;j<${ln};j++){
     #ifdef USE_INSTANCING
       // For drops and their focus pass, a changing integer loop limit
       // can trigger new driver programs during the pullback. Read the
       // same active prefix directly from the crest data.
       if(fountain[j].w<0.)break;
     #else
       if(j>=releasing)break;
     #endif
     vec4 site=fountain[j];
     vec3 wing=n-site.xyz;
     float chord=dot(wing,wing)*R*R;
     if(chord>2.89)continue;
     // Feed the rising neck from a wider annular hollow. These
     // three Gaussians have almost zero area on the tangent plane.
     float water=site.w*exp(-chord*22.87);
     float skirt=exp(-chord*2.743);
     float bulge=.707*site.w*skirt*skirt;
     float trough=.47345*site.w*skirt;
     float mound=water+bulge-trough;
     float r=sqrt(chord+.0013);
     float x=r-wake[j].x;
     float wave=wake[j].y*exp(-x*x*10.76);
     height+=mound+wave*cos(x*14.71);
     float slope=wave*(-14.71*sin(x*14.71)-21.52*x*cos(x*14.71));
     gradient+=wing*(R*R*(-45.74*water-10.972*bulge+5.486*trough+slope/r));
   }
   // Leave the resting drop clear of the stone floor at the south pole.
   float calm=sat((n.y+1.)/.112);
   float monitor=1.-.997*reveal;
   float strength=monitor*calm*calm*(3.-2.*calm);
   // Where the film of water over the shelf is thin, the bottom
   // limits the amplitude of a trough. Include its derivative too.
   float depth=sat((n.y+.508)/.262);
   float envelope=height>=.0?${ii(il)}:mix(.042,${ii(Qr)},depth*depth*(3.-2.*depth));
   float compressed=tanh(height/envelope);
   float delta=envelope*compressed;
   float gradientY=height>=.0?.0:(${ii(Qr)}-.042)*6.*depth*(1.-depth)/.262;
   gradient*=strength*(1.-compressed*compressed);
   gradient.y+=strength*gradientY*(compressed-height/envelope*(1.-compressed*compressed));
   gradient.y+=monitor*delta*6.*calm*(1.-calm)/.112;
   return vec4(gradient-n*dot(n,gradient),delta*strength);
 }
 vec3 waterNormal(vec3 n,vec4 sample0){
   return normalize(n-sample0.xyz/(R+sample0.w));
 }
`;var Ap=P();var ol=Nt+$r+`
 varying vec3 wp,wn;
 void main(){
   vec3 n=normalize(position);
   vec4 water=tideAt(n);
   wp=(R+water.w)*n;
   wn=waterNormal(n,water);
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }
`;var os={direction:[.94,.273,.167],start:15.34,cycle:20.27,duration:5.381},_p=[[-.841,.287,.464,-1.737,22.82,5.391,.109,.654],[...os.direction,os.start,os.cycle,os.duration,.104,.622],[-.402,.82,.451,17.68,24.48,4.87,.067,.441],[-.848,-.47,.333,20.026,19.711,4.96,.093,.528],[.589,.757,.285,22.497,18.361,5.404,.082,.473],[.911,-.323,.179,25.49,21.62,5.497,.083,.595],[-.711,.566,.395,28.132,23.813,5.74,.099,.572],[-.434,.124,.896,39.22,17.44,5.09,.082,.457],[.203,.73,-.67,4.27,17.73,5.391,.091,.474],[.704,-.23,-.63,8,20.71,4.62,.088,.465],[-.863,-.213,-.49,1.446,17.5,4.862,.101,.594],[.061,-.673,-.727,9.118,16.31,4.42,.073,.481],[.768,.453,-.461,12.63,18.76,5.173,.083,.531],[-.563,.308,-.769,4.16,16.7,4.616,.082,.492],[.951,.213,.194,25.24,os.cycle,3.65,.054,.363]].map(([l,t,e,i,s,o,r,c],n)=>{let a=P(l,t,e).normalize(),h=P().crossVectors(Mt,a).normalize(),f=P().crossVectors(a,h);return{n:a,a:h,b:f,start:i,cycle:s,length:o,r,h:c,i:n}});var Kr=`
uniform samplerCube room,garden;
vec3 fetchRoom(vec3 origin,vec3 d){
 // A local, box-corrected probe. Use the actual exit point, not just the
 // camera vector, for the rays that make a second trip through the surface.
 vec3 span=vec3(19.,15.095,23.);
 vec3 e=origin-vec3(0.,8.905,0.);
 vec3 at=(sign(d)*span-e)/(d+vec3(.000001));
 vec3 samplePoint=origin+d*min(at.x,min(at.z,at.y));
 vec3 c=textureCube(room,normalize(samplePoint)).rgb;
 return c*skylightTint()*mix(vec3(.013,.03,.087)+stars*vec3(.03,.055,.105),vec3(1.),day);
}
float fresnel(float ci,float ct,float eta){
 float a=(eta*ci-ct)/(eta*ci+ct+.00001);
 float b=(eta*ct-ci)/(eta*ct+ci+.00001);
 return 0.5*(a*a+b*b);
}
`;function so(l,t,e,i,s,o){let[r,c,n]=l,a=(e(r-.002,c)-e(r+.002,c))/.004,h=(e(r,c-.002)-e(r,c+.002))/.004,f=t===3,d=P(bt(a,.077,f?.289:.51),bt(h,.011,f?.612:.44),1).normalize(),p=P(d.z,0,-d.x).normalize(),m=P().crossVectors(d,p),u=t===2||t===7||t===10,x=P(r,c,e(r,c)+(f?.024:u?-.051:-.064)*n),g=f?.478:t===1?.452:t===0?.498:u?.403:.504,y=(M,T,k)=>x.clone().addScaledVector(p,Math.cos(M)*n*T).addScaledVector(m,Math.sin(M)*n*T).addScaledVector(d,k*n),v=M=>g*Math.sqrt(Math.max(0,1-.893*M*M))-.116;function w(M,T){let k=M*O,S=Math.sin(k),b=K(.903,(f?1.433:t===1?1.204:u?1.57:1.313)+.038*S,T)+.024*Math.cos(3*k)*T,z=.049+.044*Math.exp(-((T-.226)**2)*63)+.037*Math.max(0,S)+.011*Math.sin(6*k),F=y(k,b,u?z*.777:z),C=o(F.x,F.y,F);if(F.lerp(C,U(f?.024:u?.012:.14,f?1:u?.858:.93,T)),f){let I=U(-.04,.83,S);F.y+=.0013*I*Math.sin(Math.PI*T),F.z-=U(.25,.89,T)*.0128*I}return F}for(let M of[-1,1])i(s,64,21,1,(T,k)=>{let S=T*O,b=k*.999,z=v(b),F=y(S,b,z),C=Math.cos(S)*b,I=Math.sin(S)*b,A=d.clone().multiplyScalar((z+.116)/(g*g*.893)).addScaledVector(p,C).addScaledVector(m,I).normalize();return F.z*=M,A.z*=M,[F,A,C,I,M]}),i(s,64,12,11,(T,k)=>{let S=w(T,k),b=w(T+.001,k).sub(w(T-.001,k)),F=w(T,k+.001).sub(w(T,k-.001)).cross(b).normalize();return F.z*=M,S.z*=M,[S,F,k,T,M]});return d}var nl=Kr+`
vec3 tearFilm(vec3 p,vec3 V,vec3 n,float footprint){
 vec3 ray=reflect(-V,n);
 vec2 hit=ball(p,ray);
 vec3 exitP=p+(hit.x+hit.y)*ray;
 vec3 N2=normalize(exitP+.48*swell(exitP));
 float cosI=dot(ray,N2);
 float cosT2=1.-waterIndex*waterIndex*(1.-cosI*cosI);
 vec3 outDir=normalize(waterIndex*ray+(sqrt(max(.0,cosT2))-waterIndex*cosI)*N2);
 vec3 ceiling=fetchRoom(exitP,outDir);
 vec3 reef=textureCube(garden,normalize(p+3.38*ray+vec3(.01,-.43,.0)),1.38).rgb;
 float inWindow=smoothstep(-.02,.094,cosT2);
 vec2 panel=exitP.xz+outDir.xz*(24.-exitP.y)/max(.02,outDir.y);
 vec2 edge=abs(panel-vec2(-12.05,-6.35));
 float width=min(3.8,.61+footprint*44.);
 float aperture=1.-smoothstep(4.89-width,4.89+width,max(edge.x,edge.y*.83));
 float slats=abs(fract((panel.y+.4)*.44)-.5);
 float grate=mix(.29,.94,smoothstep(.024,.129,slats));
 grate=mix(grate,.787,smoothstep(.013,.093,footprint));
 float r=1.-sat(dot(V,n));
 vec3 sky=vec3(.056,.158,.206)*smoothstep(-.19,.76,ray.y);
 vec3 outside=.113*min(vec3(4.),ceiling)+aperture*grate*vec3(.67,.779,.869)*skylightTint();
 vec3 ink=vec3(.047,.132,.163)*pow(sat(dot(ray,sun)),9.);
 float point=pow(sat(dot(ray,sun)),mix(218.,51.,smoothstep(.01,.29,footprint)));
 float glint=point*(1.36-.64*smoothstep(.03,.27,footprint));
 vec3 reflection=sky+ink+outside*inWindow+reef*vec3(.052,.076,.105);
 float secondary=pow(sat(dot(ray,normalize(sun+vec3(.27,-.07,-.27)))),137.);
 float window=aperture*grate*inWindow;
 return reflection*(.063+.483*r*r)+(glint*1.98+window*.438+secondary*.132)*vec3(.83,.932,1.)*skylightTint();
}

`,hn=nl+`
varying vec3 eyeRay;
#ifndef SCHOOL
uniform vec3 fixation;
#endif
vec2 glance(float beat,float seed){
 // Hold the eye still between small, independent refixations.
 float tick=floor(beat);
 float start=.34+.16*hash(vec2(tick,seed+.14));
 float u=smoothstep(start,start+.097,fract(beat));
 // Brief overshoot followed by a smaller corrective movement.
 u+=.063*smoothstep(start+.052,start+.105,fract(beat))*(1.-smoothstep(start+.107,start+.194,fract(beat)));
 vec2 a=vec2(hash(vec2(seed,tick)),hash(vec2(tick,seed+123.)));
 vec2 b=vec2(hash(vec2(seed,tick+1.)),hash(vec2(tick+1.,seed+123.)));
 return mix(a,b,u)-.5;
}
// The front corneal surface reflects the real room. A refracted ray
// strikes the coloured stroma behind it, leaving an aperture through
// which the darker interior and its secondary reflections are seen.
void cornea(inout vec3 c,inout vec3 sheen,vec3 n,vec3 V){
 vec2 p=tag.yz;
 float area=clamp(length(fwidth(p)),.001,.54);
 float z=sqrt(max(0.,1.-.893*dot(p,p)));
 vec3 localV=normalize(eyeRay);
 vec2 travel=localV.xy/(max(.0,localV.z)*.734+.451);
 vec2 parallax=travel*(.233*z-.096);
 float seed=variant*91.+kind*64.+tag.w*3.;
 float watch=(kind==3.?.792:.64)*time+.063*tag.w*time+.143*sin(.613*time+variant*2.43)+seed;
 vec2 shift=glance(watch,seed)*vec2(.274,.196);
 shift+=vec2(.037,.014)+.016*vec2(sin(time*1.67+seed),sin(time*.916+variant));
 #ifndef SCHOOL
 float visibleSide=smoothstep(-.32,.28,tag.w*fixation.z);
 shift*=1.-.71*visibleSide*dot(fixation,fixation);
 shift+=visibleSide*vec2(.169,.133)*fixation.xy;
 if(kind==3.){
    shift*=vec2(.924,.797);
    float search=smoothstep(.56,.92,sin(2.03*time+tag.w*.62+seed));
    shift=mix(shift,vec2(.136,-.087),.64*search);
    shift+=vec2(.039,-.089)*scoop.x;
 }
 // Fix on the next feeding site before the start of a reach.
 shift=mix(shift,vec2(.153,kind==1.?-.068:-.103)+.164*shift,nibble.w);
 #endif
 vec2 irisAt=p-parallax-shift;
 float a=atan(irisAt.y,irisAt.x);
 float r=length(irisAt);
 vec2 pupilAt=(irisAt-.018*travel)*(kind==3.?vec2(.883,1.108):vec2(.99,1.019));
 float pupil=length(pupilAt);
 float cut=kind==2.?.541:kind==3.?.476:kind==1.?.522:kind==7.?.489:.54;
 if(kind==8.)cut=.773;
 if(kind==10.)cut=.562;
 if(kind==9.)cut=.498;
 if(kind==5.)cut=.446;
 float pupilR=cut+.033*(1.-day);
 float aa=min(.059,.005+.341*area);
 float angle=a/6.2831853;
 vec2 coord=vec2(angle,r+.018*sin(27.*a));
 vec3 streaks=texture2D(stone,coord*vec2(2.,.148)+vec2(0.,.01*seed)).rgb-.5;
 vec3 speck=texture2D(stone,irisAt*1.18+variant).rgb-.5;
 float fine=1.-smoothstep(.014,.152,area);
 float radial=(cos(a*224.+r*8.+4.*streaks.z)*.063+sin(a*48.+3.*r)*.057)*fine;
 float sheet=sat(.43+streaks.y*1.07+speck.x*.83+.18*cos(a-1.4));
 vec3 gold=mix(vec3(.151,.037,.005),vec3(1.187,.431,.046),sheet);
 vec3 tin=mix(vec3(.194,.201,.137),vec3(1.056,.946,.769),sheet);
 vec4 ref=kind==2.?vec4(1451.,368.,43.,43.):kind==3.?vec4(1977.,220.,55.,53.):
      kind==0.?vec4(1989.,362.,62.,61.):kind==7.?vec4(1172.,482.,43.,43.):vec4(1141.,501.,40.,39.);
 if(kind==10.)ref=vec4(1141.,444.,26.,26.);
 if(kind==4.)ref=vec4(1521.,424.,47.,45.);
 if(kind==5.)ref=vec4(1494.,438.,55.,54.);
 if(kind==6.)ref=vec4(1341.,487.,65.,64.);
 if(kind==9.)ref=vec4(1407.,416.,42.,43.);
 if(kind==8.)ref=vec4(1489.,416.,60.,61.);
 float radius=.514+.484*sat((r-cut)/(1.-cut));
 vec2 uv=(ref.xy+normalize(irisAt+vec2(.00003))*vec2(1.,-1.)*radius*ref.zw)/vec2(textureSize(study,0));
 vec3 surf=texture2D(study,uv).rgb;surf*=surf;
 float glints=sat(.054+1.136*streaks.z+.624*speck.z);
 float darkness=.31+.69*sat(.86-.436*irisAt.y+.26*speck.y);
 vec3 pigment;
 if(kind==2.)pigment=surf*.448+tin*vec3(.027,.024,.044);
 else if(kind==0.)pigment=mix(surf*vec3(1.193,1.039,.952),tin,.463);
 else if(kind==3.)pigment=surf*vec3(1.049,1.018,.844)+.074*tin;
 else if(kind==10.)pigment=surf*.483+vec3(.047,.016,.006)*(.663+.481*speck.r);
 else if(kind==7.)pigment=mix(surf,gold,.412)*vec3(.831,1.159,.855)
   +vec3(.327,.213,.036)*peak((r-.816)*8.18)*(.6+glints);
 else if(kind==4.)pigment=surf*vec3(1.37,.87,1.09)+.076*gold;
 else if(kind==5.)pigment=mix(surf,tin,.149);
 else if(kind==6.)pigment=mix(surf,tin,.296);
 else if(kind==9.)pigment=mix(surf,vec3(.811,.162,.031)+gold*.116,.612);
 else if(kind==8.)pigment=.63*surf+.029*tin;
 else pigment=mix(surf*vec3(1.056,.852,.747),gold,.179);
 float thread=r+.017*streaks.r+.009*speck.g;
 float edge=length(p);
 float fleck=glints*glints*fine*band(thread,.733,.154,.162);
 float warm=kind==10.?.113:kind==3.?.321:kind==2.?.18:kind==0.?.712:1.;
 vec3 stroma=pigment*(1.+.82*streaks.b+radial+.32*fine*speck.z);
 stroma*=darkness*(.42+.68*band(thread,.691,.093,.211));
 stroma+=tin*vec3(1.,.976,.953)*fleck*warm;
 vec3 halo=mix(tin,gold,kind==0.?.21:.77);
 float annulus=sat(.756+.632*speck.y-.223*p.y);
 stroma+=halo*band(thread,pupilR+.017,.012,.015+aa)*annulus*warm;
 stroma*=1.-.649*smoothstep(.816,.998,edge);
 if(kind==2.)stroma+=tin*vec3(.017,.029,.036);
 vec3 black=vec3(.0012,.002,.0029);
 black+=vec3(.009,.016,.018)*peak((pupilAt.y+.499+sq(pupilAt.x))/.109);
 c=mix(black,stroma,smoothstep(pupilR-aa,pupilR+aa,pupil+.008*speck.z));
 c*=1.-.61*smoothstep(.89,.994,edge);
 sheen=tearFilm(P,V,n,area);
 sheen+=vec3(.079,.133,.161)*peak((p.y-.734+.524*p.x*p.x+.121*p.x)/(.021+.45*area))*peak(p.x/.629);
 // Broad dim light from the gravel, and a narrow white band where
 // the rounded cornea finds the surface of the sphere.
 vec3 ray=reflect(-V,n);
 vec2 path=ball(P,ray);
 vec3 hit=normalize(P+(path.x+path.y)*ray);
 float window=dot(ray,hit);
 float lit=smoothstep(-.07,.491,ray.y);
 float delta=window-.691;
 float aura=peak(delta/(.032+.28*area))*lit;
 vec3 rolling=vec3(.038,.052,.061)*smoothstep(.014,.796,ray.y);
 float point=peak((p.x-.24-.14*localV.y)/(.071+area*.48))*peak((p.y-.363+.09*localV.x)/(.031+area*.481));
 float glisten=peak((p.y+.419-.237*sq(p.x))/.081)*peak((p.x+.162)/.269);
 sheen+=.32*rolling+vec3(.094,.122,.151)*aura*(.17+.27*lit)+vec3(.083,.078,.067)*glisten*.136;
 sheen+=vec3(.917,1.06,1.13)*point*(.437+.473*lit);
 sheen*=1.-.827*smoothstep(.826,.99,edge);
 if(kind==3.){
   // The high orbit shelters the cornea beneath a speckled fold.
   float lid=smoothstep(.26,.98,p.y+.13*p.x+.18*p.x*p.x);
   c*=1.-.534*lid;
   sheen*=.484-.311*lid;
   sheen+=vec3(.092,.124,.131)*point*(.773+.33*lit);
 }
 if(kind==10.)sheen*=.532;
}
`;var jr=`
#ifndef SCHOOL
 if(breed>0.){
   float u=feature.y,r=feature.z;
   if(feature.x==6.){
     if(breed==3.){
       // Fourth dorsal spine, tapering into a flexible pennant.
       float tip=exp(-sq((u-.42)*19.))*r*r;
       p.y+=tip*(.31+.041*sin(time*2.4-3.*r));
       p.x-=tip*(.49+.065*cos(time*1.92-4.*r));
       p.z+=tip*.107*sin(time*2.1-4.*r);
     }
     if(breed==1.)p.y+=.106*r*peak((u-.61)*4.);
     if(breed==6.)p.y+=.041*r;
   }
   if(feature.x==8.&&breed==1.)p.z+=side*.049*r*sin(finBeat+.971*side-1.4*r);
   if(feature.x==5.&&(breed==4.||breed==6.||breed==1.))
     p.x-=r*.067*peak((u-.5)*4.4);
   if(breed==1.||breed==6.){
     float head=smoothstep(.12,.33,p.x);
     p.z*=1.+.26*head;
     p.y*=.79+.26*head;
   }
 }
#endif
`,ta=`
uniform float breed;
float flecks(vec2 p){
 vec2 cell=floor(p);
 vec2 d=fract(p)-.5+.24*(vec2(hash(cell),hash(cell+3.19))-.5);
 return length(d)*(.88+.33*hash(cell-7.1));
}
vec3 markings(float part,vec3 grain,vec3 n,vec3 V){
 vec2 p=local.xy+.002*grain.xy;
 float x=p.x,y=p.y,r=tag.z,u=tag.y;
 bool web=part>=5.&&part<=9.;
 vec3 ink=vec3(.007,.008,.012),gold=vec3(1.15,.63,.016),chalk=vec3(.946,.899,.76);
 vec3 sea=vec3(.008,.337,.794);
 float edge=web?smoothstep(.864,.978,r):0.;
 vec3 c=ink;
 if(breed==1.){
   // Orange labyrinth edged with deep cobalt and electric turquoise.
   vec2 a=vec2(28.*x+3.7*sin(31.*y+2.16*x),47.*y+2.76*sin(17.*x+.2));
   float river=abs(.66*sin(a.x)+.43*cos(a.y)+.185*cos(2.1*a.y+a.x));
   c=mix(vec3(.001,.038,.061),vec3(.002,.57,.47),1.-smoothstep(.128,.425,river));
   c=mix(c,vec3(.872,.125,.008),smoothstep(.45,.52,river));
   c=mix(c,vec3(.018,.21,.9),edge);
   if(part==8.)c=mix(c,gold,.59);
 }else if(breed==2.){
   c=mix(ink,vec3(.018,.027,.044),.5+.5*n.y);
   float mark=length(vec2((x+.268)/.104,(y+.006-.082*(x+.29))/(.067+.26*clamp(.29+x,-.065,.092))));
   vec3 fire=vec3(1.19,.132,.009);
   c=mix(c,fire,1.-smoothstep(.927,1.03,mark));
   c=mix(c,chalk,.54*peak((y+.004)*245.)*peak((x+.33)*31.));
   if(part==5.)c=mix(c,fire,band(r,.59,.261,.046));
   if(part==6.||part==7.)c=mix(c,fire,band(r,.829,.047,.027));
   c=mix(c,vec3(.392,.679,.796),edge*.79);
   c=mix(c,chalk,.79*peak((x-.281+.32*y)*101.)*peak((y+.101)*19.));
 }else if(breed==3.){
   float face=x-.17*y+.39*y*y;
   c=mix(chalk,gold,.93*band(face,-.098,.104,.062));
   c=mix(c,ink,max(band(face,.161,.082,.011),band(x+.26*y-.46*y*y,-.284,.082,.012)));
   if(part==5.)c=mix(ink,chalk,edge);
   if(part==6.&&u>.27&&u<.554)c=mix(c,chalk,smoothstep(.42,.78,r));
   c=mix(c,ink,smoothstep(.396,.417,x));
   c=mix(c,gold,peak((x-.393)*26.)*peak((y+.038)*37.));
 }else if(breed==4.){
   float spots=flecks(54.*p);
   vec3 violet=mix(vec3(.075,.011,.337),vec3(.347,.019,.539),sat(.43+3.*y+.17*grain.r));
   c=mix(violet,gold,1.-smoothstep(-.151,-.023,x+.11*y+.093*spots+.017*grain.x));
   c=mix(c,ink,band(y-.169*(x-.24),.043,.009,.003)*smoothstep(.192,.312,x));
   if(part==6.)c=mix(c,ink,1.-smoothstep(.028,.036,length(p-vec2(.117,.173))));
 }else if(breed==5.){
   c=mix(vec3(.82,.014,.002),vec3(1.07,.144,.002),peak(x*5.)*peak(y*5.));
   float bars=abs(sin(x*28.5+.24*cos(27.*y)+.14*grain.x));
   float stripe=(1.-smoothstep(.225,.39,bars))*(1.-smoothstep(.089,.174,abs(y+.03*cos(37.*x))))*band(x,-.018,.222,.036);
   c=mix(c,ink,max(stripe,.911*peak((x-.158)*29.)*peak((y-.04)*10.)));
   if(part==6.||part==7.)c=mix(c,mix(ink,sea,smoothstep(.26,.73,sin(137.*u))),smoothstep(.54,.83,r)*smoothstep(.017,.242,-x));
   if(part==5.)c=mix(c,gold,.48);
 }else{
   c=mix(vec3(.066,.021,.016),vec3(.711,.376,.046),smoothstep(-.18,.36,x));
   float spot=flecks(p*vec2(18.,23.)+.084*sin(35.*p.yx));
   c=mix(c,ink,1.-smoothstep(.215,.296,spot));
   c=mix(c,vec3(.024,.496,1.23),1.-smoothstep(.132,.19,spot));
   c=mix(c,chalk,.39*edge);
 }
 if(web){
   float ray=.5+.5*cos(6.28318*u*max(abs(tag.w),12.));
   c*=.74+.36*ray;
   if(part==8.)c=mix(c,vec3(.298,.311,.199),.46);
 }
 if(part==12.)c=mix(c,ink,.91);
 return c*(.92+.13*grain.x+.12*grain.z+.08*sat(n.y));
}
`;var fn=`
varying vec3 bodyX,bodyY,skinN;
vec3 detail(vec3 p,float freq){
 vec3 a=abs(skinN);
 a=a*a;a=a*a;
 a/=max(.0001,a.x+a.y+a.z);
 vec2 phase=vec2(variant*.723,kind*.228);
 return a.x*texture2D(stone,p.zy*freq+phase).rgb+
        a.y*texture2D(stone,p.xz*freq-phase).rgb+
        a.z*texture2D(stone,p.xy*freq+phase.yx).rgb-.5;
}
// On the two tangs, use a staggered field of small, overlapping plates.
// Rows tighten at the stalk and curve up towards the lateral line. The
// relief is resolved only while there are several pixels to a scale.
void overlap(inout vec3 c,inout vec3 n,inout vec3 sheen,vec3 V,vec3 H,vec3 grain,vec3 wash){
 float face=smoothstep(.007,.049,abs(local.z));
 vec2 p=local.xy;
 float roll=sat(dot(n,V));
 float blue=kind==2.?1.:0.;
 float lift=sin(p.x*5.419+.255+variant*.813);
 float bend=.019*lift+.051*sin(p.x*3.56-.34);
 float back=smoothstep(-.368,-.083,p.x)*(1.-smoothstep(.141,.33,p.x));
 float fit=1.-smoothstep(.176,.249,p.x);
 float size=mix(92.,119.,blue);
 vec2 f=vec2(p.x+.106*p.y-.18*p.y*p.y,
     (p.y-bend)*(.836+.222*(1.-back))+.0068*sin(15.02*p.x+4.77*p.y));
 f+=.0014*wash.xz+.00053*grain.yz;
 f*=vec2(size,size*1.214);
 f.x+=.29*sin(f.y*.44+1.64)+.22*lift;
 f+=variant*17.06;
 vec2 footprint=fwidth(f);
 float pixel=max(footprint.x,footprint.y);
 float focus=1.-smoothstep(.184,.652,pixel);
 float resolve=face*fit*focus;
 // Find a scale in one of two staggered rows. Give each its own
 // tangent so glints follow the fish as it changes orientation.
 vec2 a=fract(f)-.5,b=fract(f-.5)-.5;
 vec2 q=dot(a,a)<dot(b,b)?a:b;
 vec2 cell=f-q;
 float seed=hash(cell);
 float slope=hash(cell+vec2(1.285,13.1));
 float cap=q.x-.131+1.94*q.y*q.y+.061*(seed-.55)+.031*grain.r;
 float ridge=peak((cap+.045)/(.094+.22*pixel));
 float split=peak((cap-.081)/(.053+.28*pixel));
 float roof=1.-smoothstep(.409,.537,abs(q.y)*1.75);
 float coat=resolve*roof;
 vec3 tilt=bodyX*(.091*(seed-.55)+.167*cap+.068*ridge)+bodyY*(.092*(slope-.5)+.263*q.y+.37*q.y*ridge);
 n=normalize(n+tilt*coat);
 float wire=pow(sat(dot(n,H)),111.);
 float glass=pow(sat(dot(n,H)),22.);
 float healed=smoothstep(.935,.997,seed)*smoothstep(.38,.91,slope);
 float intensity=.878+.208*seed+.037*slope+.039*grain.g-.121*healed;
 c+=vec3(.022,.011,.004)*coat*healed*ridge;
 // Fine growth rings resolve into the scale, then fade before aliasing.
 float rings=cos(43.*cap+2.7*grain.r+3.11*seed)*(1.-smoothstep(.025,.124,pixel));
 float edge=(.161*ridge-.222*split)+.044*rings;
 c*=1.+(intensity-1.+edge)*coat;
 if(kind==2.){
   float cobalt=smoothstep(.063,.496,c.b-c.r);
   float angle=.5+.5*cos(5.3*roll+1.91*wash.g+1.371*n.y+.274*grain.r+3.*p.y);
   float iridescence=.227+.641*back;
   vec3 depth=mix(vec3(.581,.768,1.022),vec3(1.23,1.261,1.026),angle);
   c*=mix(vec3(1.),depth,.61*cobalt*face);
   c+=vec3(.006,.014,.028)*sat(.56+.386*angle+.237*wash.x)*face*(1.-cobalt);
   sheen+=vec3(.096,.361,.76)*(.004+.015*glass)*face*iridescence;
 }else{
   float citron=.084*seed+.067*ridge+.33*glass;
   c*=mix(vec3(1.),vec3(1.071,.963,.89),coat*citron);
 }
 vec3 mirror=mix(vec3(.778,.874,.529),vec3(.343,.717,1.),blue);
 float band=.16+.41*ridge+.386*seed;
 float catchLight=coat*band;
 sheen+=mirror*catchLight*((.006+.071*glass+.171*wire)*slope+.015*ridge);

 // A shallow arc of sensory pores runs from the operculum to
 // the caudal peduncle. Give it a slight trough and a pale rim.
 float height=mix(.117,.127,blue);
 float distanceY=p.y-height*smoothstep(-.334,.139,p.x)+.003+.0046*sin(11.*p.x+1.86);
 float pad=fwidth(distanceY);
 float strip=fit*smoothstep(-.331,-.234,p.x)*face;
 float width=.0016+.636*pad;
 float trace=strip*peak(distanceY/width)*(.0016/width);
 float line=strip*peak(distanceY/.011);
 float holes=.5+.5*cos(486.*p.x+24.*p.y+.159*grain.r);
 float pores=trace*sq(sq(holes))*(1.-smoothstep(.001,.009,pad));
 c*=1.-.26*pores;
 n=normalize(n-.063*bodyY*trace*distanceY/width);
 c+=mirror*(.03*trace+.029*line*(1.-blue)*(.6+.4*wash.b));

 // Each scale carries lamellae tilted towards the head. The wider
 // reflection comes from the whole row, the narrow one from the
 // free edge. Use the direction of the overhead surface in addition
 // to the sun so the wet flank still turns in diffuse light.
 float side=sat(dot(n,bodyY));
 vec3 crown=normalize(vec3(-.147,1.,.208)+V*1.086);
 vec3 plate=normalize(n+bodyX*(.109+.106*wash.b)+bodyY*(.058+.051*grain.x));
 float light=sat(dot(plate,crown));
 float opening=pow(light,11.);
 float ceiling=pow(light,57.);
 float sideGlint=sat(dot(plate,normalize(H+.16*bodyX+.28*bodyY)));
 float flash=pow(sideGlint,96.);
 float turn=opening*(.083+.492*side)+.713*glass+.374*ceiling;
 float blotch=sat(.592+.77*wash.r+.31*grain.g);
 float sheet=sq(sat(dot(plate,V)));
 float wing=strip*peak((distanceY+.035+.012*lift)/.042);
 float flank=face*(.54+.459*fit);
 vec3 reflection=mix(vec3(.973,.832,.411),vec3(.209,.439,.91),blue);
 float field=(.051*turn+.009*sheet+.026*wing*sheet)*(.48+.746*blotch);
 // A shallow change of colour travels along the overlapping edges.
 float rolloff=clamp(dot(plate,V),.0,1.);
 vec3 edgeTint=mix(vec3(.69,1.14,1.21),vec3(1.12,1.04,.91),rolloff);
 sheen+=reflection*field*flank*edgeTint;
 sheen+=edgeTint*flank*catchLight*.052*(1.-rolloff);
 sheen+=vec3(.81,.967,1.03)*flank*(.099*ceiling+.142*flash)*(.25+.53*blotch);
 sheen+=reflection*catchLight*(.023+.117*turn+.247*flash)*(.182+.83*seed);

 // Light spreads through the thin edge and skin before reaching the
 // viewer. Keep the reflective navy saddle distinct from the blue.
 if(kind==2.){
   float enamel=smoothstep(.029,.379,c.b-c.r);
   float azure=sat(.497+.275*lift+.186*wash.b-.43*dot(n,bodyY));
   c*=mix(vec3(1.),mix(vec3(.939,.918,.928),vec3(.691,1.229,1.177),azure),enamel);
   c+=vec3(.009,.046,.067)*enamel*(.224+.657*blotch+.409*wing);
   sheen+=vec3(.018,.047,.153)*enamel*(.084+.621*turn+.156*sheet+.101*side+.132*blotch);
 }else{
   float pale=smoothstep(.086,.224,distanceY*-1.);
   float thin=1.-smoothstep(.008,.062,abs(local.z));
   float pigment=smoothstep(.084,.52,c.r-c.b);
   c*=mix(vec3(1.),vec3(1.184,1.071,.743),pigment);
   c+=vec3(.122,.063,.015)*pigment*pale;
   float spread=sat(.428+.276*blotch+.299*face+.109*dot(n,bodyY)-.286*thin);
   sheen+=vec3(1.103,.764,.006)*pigment*spread*(.089+.043*side+.027*thin);
   sheen+=vec3(.193,.166,.068)*pale*face*(.068+.091*blotch);
   // Cool the flank below the pale streak as daylight recedes.
   c+=vec3(.35,.267,.146)*line*sq(1.-day);
 }
}
`;var $p=new _t,Kp=new Ce;var ea=`
uniform vec4 vertebrae[25];
uniform float effort;
void vertebral(inout vec3 p,inout vec3 n){
 if(p.x>=.192)return;
 float i=clamp((.192-p.x)*32.,.0,23.999);
 int index=int(i);
 vec4 R=mix(vertebrae[index],vertebrae[index+1],fract(i));
 vec2 a=normalize(R.zw),b=vec2(-a.y,a.x);
 p.xz=R.xy+p.z*b;
 n.xz=a*n.x+b*n.z;
}
`;var i3=P(),s3=P();var dn=`
uniform vec4 bedPlane[13];
uniform float spineLift[13];
float seated(float x,out float slope){
 float a=clamp((.5-x)*12.,0.,11.99999);
 int i=int(a);
 vec4 y=vec4(spineLift[max(i-1,0)],spineLift[i],spineLift[i+1],spineLift[min(i+2,12)]);
 float u=fract(a);
 vec2 g=.5*(y.zw-y.xy);
 float b=3.*(y.z-y.y)-2.*g.x-g.y;
 float c=2.*(y.y-y.z)+g.x+g.y;
 slope=-12.*(g.x+u*(2.*b+3.*c*u));
 return y.y+u*(g.x+u*(b+u*c));
}
vec4 below(float x){
 float a=clamp((.5-x)*12.,0.,11.99999);
 int i=int(a);
 return mix(bedPlane[i],bedPlane[i+1],fract(a));
}`;var le=l=>Math.exp(-l*l),al=P(1,0,0);function ui(l,t,e,i=1){let s=l(t+18e-5,e).sub(l(t-18e-5,e)),o=l(t,e+18e-5).sub(l(t,e-18e-5));return s.cross(o).normalize().multiplyScalar(i)}function pn(l,t,e){let[i,s,o]=t[0],r=1-U(i,i+.062,l.x),c=bt(2*(l.y-o)/(s-o)-1,-1,1),n=.0018*Math.cos(c*17.3)+.0014*Math.sin(c*8.7),a=e===0?.0118:e===3?.016:e===2?.013:.015;return l.x-=r*(.002+a*(1-c*c)+n),l.z*=1-r*(e===1?.86:.814),r}function ia(l,t,e,i,s,o,r=!1){let c=l===1,n=l===0,a=l===3,[h,f,d]=e,p=Xe(l),[m,u,x,g]=p.muzzle,y=t.at(-1)[0],{span:v,mid:w}=p.tissue;function M(H){return cn(l,H)}function T(H){return Math.pow(Math.max(0,Math.sin(pt*H)),.62)}let k=t[0][0],S=Array.from({length:1025},(H,Q)=>i(t,Q/1024));function b(H){let Q=0,ot=1024;for(;ot>Q+1;){let Z=Q+ot>>1;S[Z][0]<H?Q=Z:ot=Z}let E=S[Q],L=S[ot],W=bt((H-E[0])/(L[0]-E[0]),0,1);return[bt(H,k,y),K(E[1],L[1],W),K(E[2],L[2],W),K(E[3],L[3],W)]}function z(H,Q,ot=!0){let[E,L,W,Z]=H,Y=ss(l,E,Q,L,W,Z);if(!ot)return Y;Y*=1-.097*le((Q-f)/(1.31*d))*le((E-h)/(1.38*d));let J=(Q-w)/v+.51;return J>0&&J<1&&(Y-=Math.min(.694*Y,.0034*le((E-M(J))/.018)*T(J))),Math.max(0,Y)}function F(H,Q){return z(b(H),Q)}function C(H,Q){return z(b(H),Q,!1)}function I(H,Q,ot){let E=.0092*le((H-h)/.047)*le(Q/.027),L=.0098*le((H-h)/.034)*le((Math.abs(Q)-.032)/.021);return(E-L)*U(.38,.893,ot)}function A(H,Q,ot){let E=b(H);Q=bt(Q,E[2]+.0031,E[1]-.0021);let L=Math.max(5e-4,z(E,Q)-.0016);if(a){let W=B(E),Z=U(f-.007,f+.019,ot.y);L=K(L,Math.max(.007,.88*ot.z),Z),Q-=I(H,L,(Q-W)/(E[1]-W))+.0033*U(f-.03,f,Q)}return P(H,Q,L)}let _=H=>U(m,y,H),q=r?39:128,R=r?16:48,V=1+.072*le(-.246/.191)-.041;function B(H){let[Q,ot,E]=H,L=(ot+E)*.5,W=_(Q),Z=K(x,u,W)+(a?-.003:.0027)*Math.sin(W*pt),Y=(ot-E)*.14;return bt(K(L,Z,U(m-.043,m,Q)),E+Y,ot-Y)}for(let H of[1,-1]){let Q=(E,L)=>{let W=i(t,E),[Z,Y,J]=W,lt=L*pt,rt=Math.sin(lt),j=_(Z),it=K(B(W),H>0?Y:J,rt),st=z(W,it)*Math.sign(Math.cos(lt));return st*=1+j*(.072*le((rt-.246)/.191)-.041*le(rt/.122)),a&&H>0&&(it-=I(Z,st,rt)),P(Z,it,st)};s(o,q,R,0,(E,L)=>{let W=Q(E,L),Z=ui(Q,E,L,H);return[W,Z,_(W.x),Math.sin(pt*L),H]});let ot=(E,L)=>{let W=Q(1,E),Z=Q(1,E>.5?1:0),Y=pt*E,J=Math.sin(Y),lt=W.lerp(Z,1-L);return lt.z=K(Z.z*Math.abs(Math.cos(Y)),Q(1,E).z,L),lt.x=y+J*((1-L*L)*g+.003*Math.sin(L*pt)),lt.x+=H*J*(1-L)*74e-5,a&&(lt.x+=.0049*J*J*(1-L)),lt.y+=H*(a?.003:.0016)*J*Math.sin(L*pt),lt};s(o,R,10,3,(E,L)=>{let W=ot(E,L),Z=ui(ot,E,L,H),Y=ui(Q,1,E,H);return Z.lerp(Y,Math.max(U(.48,.982,L),U(.18,0,Math.sin(E*pt)))).normalize(),[W,Z,L,L*Math.sin(E*pt),H]}),s(o,R,2,0,(E,L)=>{let W=Q(0,E),Z=t[0];return W.y=K(W.y,(Z[1]+Z[2])*.5,L),W.z*=1-L,[W,P(-1,0,0),0,1,H]})}let D=q;for(;D>0&&i(t,D/q)[0]>m;)D--;for(let H of[-1,1])s(o,q-D,8,12,(Q,ot)=>{let E=i(t,(D+Math.round(Q*(q-D)))/q),L=E[0],W=B(E);return[P(L,W,H*(z(E,W)*K(1,V,_(L))-.002*_(L)*Math.sin(pt*ot))),P(0,0,H),_(L),1-Math.abs(2*ot-1),2*ot-1]});let N=i(t,1),X=B(N),tt=z(N,X)*V;s(o,R,8,12,(H,Q)=>{let ot=H*pt,E=Math.sin(ot),L=Q*2-1,W=g+L*74e-5+(a?.0049*E:0)-(a?.0147:.004)*Math.sin(Q*pt);return[P(y+E*W,X,tt*Math.cos(ot)),al,1,1-Math.abs(L),L]});let $=so(e,l,C,s,o,A);for(let H of[-1,1]){let Q=function(E,L){let W=M(L),Z=K(W,h-(n?.044:.012)-.013*T(L),E),Y=b(Z),J=bt(w+v*(L-.51),Y[2]+.0056,Y[1]-.0056),lt=z(Y,J),rt=(l===2?1:n?.538:.687)*(.0036+.0048*le((E-.127)/.173))*(1-U(.107,.91,E)),j=lt+rt*T(L)-.0028*U(.55,.982,E)-.0014*(1-T(L));return P(Z,J,H*Math.max(1e-4,j))},ot=function(E,L){let W=Q(0,L);return W.x+=.0045*E+.0013*Math.sin(E*pt),W.z-=H*(.0089*E+.003*Math.sin(E*pt)),W};if(s(o,31,42,2,(E,L)=>[Q(E,L),ui(Q,E,L,H),E,L,H]),s(o,7,42,14,(E,L)=>[ot(E,L),ui(ot,E,L,H),E,L,H]),l===7||l===2||l===10){let E=l===7,L=l===10,W=(Z,Y)=>{let J=Math.max(.001,Math.sin(pt*bt(Z,0,1)))**.726,lt=2*Y-1,rt=L?248+77*Z:E?304+70*Z:336+101*Z,j=L?580.7-1.47*J+.44*Z:E?570.6-1.16*J+.45*Z:471.6+.91*J-1.67*Z,it=(L?11.47:E?9.61:8.79)*(.09+.91*J)*(1.18-.34*Z),[st,ut]=p.at(rt,j-lt*it),et=.5+.5*Math.cos(pt*lt),nt=le((lt+.091-.126*Z)/.224),at=(E?.0027:.00194)*(et+.411*nt)*J,mt=76e-5*U(.746,1,Math.max(Math.abs(lt),Math.abs(2*Z-1))),ft=F(st,ut),xt=P(st,ut,H*ft);return pn(xt,t,l),xt.z+=H*(at-63e-5-mt),xt};s(o,r?10:34,r?6:15,16,(Z,Y)=>[W(Z,Y),ui(W,Z,Y,H),Z,Y,H])}for(let E=0;E<2;E++){let L=c?h+.034+E*.0062:h+d*(l===2?1.402+E*.174:1.308+E*.207),W=c?f-.024-E*.004:f-(a?.028:l===10?.036:l===2?.019:n?-.005:.014)-.0032*E,Z=(c?.0017:n?.00184:.00225)*(E?.61:1),Y=(J,lt)=>{let rt=O*J,j=lt*1.9,it=L+Z*j*Math.cos(rt),st=W+Z*j*(.72*Math.sin(rt)-.16*Math.cos(rt)),ut=F(it,st)+Z*(.174+.33*le((j-.76)/.36)-.67*U(.97,1.68,j));return P(it,st,H*ut)};s(o,15,6,4,(J,lt)=>[Y(J,lt),ui(Y,J,Math.max(.002,lt),-H),J,lt,H])}}return $}var sa=`
 float cycle=time*(kind==3.?5.91:kind==0.?6.89:kind==1.?6.43:5.73)+
     7.36*variant+.526*sin(1.687*time+11.12*variant)+.24*sin(time*.713+kind);
 #ifndef SCHOOL
 cycle+=respiration.x;
 #endif
 float draw=.5+.5*sin(cycle);
 float vent=.5+.5*sin(cycle-1.93);
 vent=vent*vent*(2.2-1.2*vent);
 #ifndef SCHOOL
 // Keep the cleaner's physical contact patch in sync with flank().
 if(kind!=2.){
   vent*=1.+.156*respiration.y;
   draw*=1.+.12*respiration.y;
 }
 #endif
 if(kind!=2.)vent*=1.12+.088*sin(.84*time+variant*19.);
 float forage=0.,fill=0.,flow=0.;
 #ifndef SCHOOL
 if(kind==3.){
   forage=scoop.x;fill=scoop.y;flow=scoop.z;
 }
 #endif
 #ifdef SCHOOL
 vent*=.94+.21*speed;
 #endif
 float gape=(kind==1.?.0041:kind==3.?.0068:kind==0.?.0034:.0046)*(.196+draw)+.0397*forage;
 #ifndef SCHOOL
 gape=mix(gape,nibble.y,nibble.x);
 #endif
 if(feature.x==0.||feature.x==3.||feature.x==12.){
   float influence=feature.x==3.?1.:feature.y;
   float opens=influence*gape;
   #ifndef SCHOOL
   p.x+=influence*nibble.x*nibble.z;
   #endif
   // The jaw is most mobile at the centre. Skin, oral lining and both
   // lips all gather towards the corners of the same aperture.
   if(kind==3.)opens*=1.-.693*smoothstep(.402,.488,p.x)*smoothstep(.003,.043,abs(p.z));
   p.y+=opens*(.5*side-.26)*(1.-.47*feature.z*float(feature.x!=12.));
   p.x-=opens*(.177-.138*side);
   if(feature.x<=3.||feature.x==12.){
     float chin=smoothstep(.187,.35,p.x)*(1.-smoothstep(.404,.475,p.x));
     float cheek=chin*(1.-smoothstep(-.06,.061,p.y))*(1.-smoothstep(.422,.482,p.x));
     p.z+=sign(p.z)*.0021*cheek*(.18+draw)*(1.-smoothstep(.41,.47,p.x));
     p.y-=cheek*(.0021*draw+.0051*forage);
     p.z+=sign(p.z)*.0061*cheek*fill;
   }
 }else if(feature.x==2.||feature.x==14.){
   float lip=1.-feature.y;
   float sweep=pow(max(0.,sin(3.14159265*feature.z)),.73);
   float strength=kind==3.?.0128:kind==1.?.0106:kind==0.?.0081:.0139;
   float amount=(.0006+strength*vent+.0032*fill+.0136*flow)*sweep;
   p.z+=side*.0061*fill*lip*sweep;
   p.z+=side*amount*lip*lip;
   p.x+=amount*(.315+.17*vent)*lip;
   p.y-=.189*amount*lip;
   n.x+=amount*side*n.z*lip*17.;
 }
`;var oa=`
#if !defined(IS_FIN) && !defined(SCHOOL)
uniform vec3 silk[12];
float filteredLight(vec3 p){
 if(p.x<-.169||p.x>.331||abs(p.y)>.324||abs(p.z)<.006)return 1.;
 int root=p.z>0.?6:0;
 float shade=.0;
 float beam=.0;
 vec3 axis=normalize(cross(bodyX,bodyY))*sign(p.z);
 float north=sat(dot(axis,sun));
 vec2 towards=vec2(dot(bodyX,sun),dot(bodyY,sun));
 for(int i=0;i<6;i++){
   vec3 d=silk[root+i]-p;
   float height=max(.0,sign(p.z)*d.z);
   float spread=i==0?.021:i<3?.034:.037;
   float radius=spread+height*.274;
   float reach=spread/(spread+.562*height);
   vec2 dist=d.xy-vec2(.0,.39)*height;
   shade+=exp(-dot(dist,dist)/(radius*radius))*reach*reach;
   vec2 direct=d.xy-towards*(height/(.251+north));
   beam+=exp(-dot(direct,direct)/(radius*radius*.738))*reach;
 }
 float density=kind==2.?.783:kind==7.?.593:kind==9.?.681:kind==3.?.282:kind==1.?.174:.188;
 float lost=1.-exp(-density*(shade+.611*beam*north));
 return 1.-lost*smoothstep(.006,.047,abs(p.z));
}
#endif
`;var na=`
uniform vec3 socket;
varying vec2 stPlate;
vec3 studyAt(float part){
 vec3 pigment=texture2D(study,stPlate).rgb;
 if((kind==3.||kind==10.)&&(part<5.||part>10.)){
   // Sample an adjacent band of flank under the moving pectoral.
   // Keep the transparent membrane exclusively on its articulated rays.
   vec2 pix=stPlate*vec2(textureSize(study,0));
   vec2 g=kind==3.?(pix-vec2(1514.,468.))/vec2(176.,148.):(pix-vec2(927.,601.))/vec2(88.,84.);
   float zone=1.-smoothstep(.86,1.163,length(g+vec2(.19*g.y,.091*g.x)));
   if(kind==3.)zone=max(zone,smoothstep(1334.,1372.,pix.x)*(1.-smoothstep(1639.,1698.,pix.x))*smoothstep(418.,461.,pix.y));
   vec2 source=kind==3.?vec2(pix.x-456.,min(522.,pix.y-13.+.027*(1514.-pix.x))):vec2(pix.x-153.,pix.y+11.);
   pigment=mix(pigment,texture2D(study,source/vec2(textureSize(study,0))).rgb,zone);
 }
 if(kind==9.&&local.x>.447&&(part==3.||part==0.)){
   // Continue the cheek pigment around the thickness of the lips.
   float lip=smoothstep(.466,.494,local.x);
   vec2 uv=vec2(min(.975,stPlate.x),clamp(stPlate.y,.449,.523));
   pigment=mix(pigment,texture2D(study,uv).rgb,lip*.931);
 }
 if(part==0.||part==11.||part==3.){
   // A lateral colour study cannot see over the skull. Pull a strip
   // from the nape to bridge the sockets, and another under the chin.
   float middle=1.-smoothstep(.019,.065,abs(local.z));
   if(kind==3.){
     float cap=smoothstep(.027,.057,local.y);
     float distanceX=abs(local.x-.391);
     float tray=middle*cap*(1.-smoothstep(.03,.078,distanceX));
     if(tray>.001){
       vec2 field=vec2(1798.+(local.x-.392)*1192.,204.+775.*abs(local.z));
       vec3 crown=texture2D(study,field/vec2(textureSize(study,0))).rgb;
       pigment=mix(pigment,crown,tray);
     }
   }
   if(kind==8.){
     // Remove the reference organ from the cheek. The iris below
     // the eye has a separate lid and an independent light response.
     float organ=length((local.xy-vec2(.372,-.022))*vec2(18.7,33.6));
     float fit=1.-smoothstep(.85,1.29,organ);
     pigment=mix(pigment,texture2D(study,stPlate+vec2(-.106,.036)).rgb,fit);
   }
   if(kind==2.){
     float roof=smoothstep(.352,.447,local.x)*(1.-smoothstep(.456,.479,local.x))*middle;
     roof*=smoothstep(-.011,.022,local.y);
     if(roof>.001){
       vec3 cap=texture2D(study,stPlate+vec2(-.081,.12)).rgb;
       pigment=mix(pigment,cap,roof*.726);
     }
   }
 }
 return pigment;
}
vec3 decodeStudy(vec3 tint){
 // Leave room for scattered light from translucent scales. Compensate
 // for the warm spectral loss before the water path is integrated.
 vec3 c=tint*tint;
 if(kind==0.){
   c*=vec3(.947,.906,.873);
 }else if(kind==1.){
   c*=vec3(1.32,1.079,.944);
 }else if(kind==2.){
   c=mix(c,vec3(.28,.50,.91)*lum(c),.115*smoothstep(.0,.28,c.b-c.r));
   c.g+=.109*c.b;
   c*=vec3(1.29,1.021,.926);
 }else if(kind==3.){
   c*=vec3(1.038,.998,.967);
   c.g+=.049*max(0.,tint.b-tint.r);
 }else if(kind==10.){
   float pale=smoothstep(.31,.72,tint.g);
   c=mix(c*vec3(.772,.864,1.058)+vec3(.001,.001,.002),c,pale);
 }else if(kind==4.){
   float rose=smoothstep(.32,.99,variant);
   c*=mix(vec3(1.419,1.265,.78),vec3(1.331,.737,1.26),rose);
   c+=vec3(.098,.011,.12)*rose*c.r;
   c.g+=.038*c.r;
 }else if(kind==5.){
   float jade=sat(.38+variant*.512+smoothstep(-.039,.207,local.y)*.37);
   c*=mix(vec3(.71,.991,1.043),vec3(.963,.867,.439),jade);
   c.r+=c.g*jade*.104;
 }else if(kind==6.){
   c*=vec3(1.096,1.046,.958);
   c*=.864+.216*variant;
 }else if(kind==8.){
   c*=vec3(.901,1.214,1.478);
 }else if(kind==9.){
   float red=smoothstep(.086,.491,tint.r-tint.b);
   float ember=(1.-smoothstep(.074,.207,tint.g))*(1.-red);
   // The smaller animal retains more red at the margin of its saddle.
   c*=mix(vec3(1.272,1.136,1.018),vec3(1.41,1.247,.96),red);
   c.g+=red*c.r*(.023+.049*variant);
   c+=ember*vec3(.116,.019,.008)*variant*variant;
   c+=.081*tint*vec3(.633,.461,.452);
   c+=vec3(.006,.007,.012)*(.75+.25*variant);
 }else if(kind==7.){
   c*=vec3(1.412,1.216,.72);
   c.g+=.057*c.r;
 }
 return c;
}
vec3 pigmentAt(vec3 tint,float part,float u,float r){
 vec3 dyed=decodeStudy(tint);
 if(part==8.){
   if(kind==4.)return mix(vec3(1.14,.349,.054),vec3(.726,.316,.213),r);
   if(kind==5.)return mix(vec3(.309,.559,.457),vec3(.239,.475,.536),r);
   if(kind==6.)return mix(vec3(.434,.516,.574),vec3(.187,.207,.22),r);
   if(kind==9.)return mix(vec3(1.32,.214,.032),vec3(1.098,.359,.072),r);
   if(kind==8.)return mix(vec3(.069,.116,.134),vec3(.036,.071,.098),r);
   if(kind==0.)return mix(vec3(.45,.55,.528),vec3(.173,.201,.177),r);
   if(kind==3.){
     vec2 base=vec2(1654.+18.*(u-.5),408.-78.*(u-.5));
     vec2 outline=vec2(1349.+312.*pow(abs(u-.539)*1.78,2.),486.-158.*sin(3.41*(u-.488)));
     vec3 sampleWeb=texture2D(study,mix(base,outline,.963*r)/vec2(textureSize(study,0))).rgb;
     return sampleWeb*sampleWeb*vec3(1.07,1.,.912);
   }
   if(kind==10.)return mix(vec3(.029,.019,.029),vec3(.012,.018,.028),r);
   if(kind==7.)return mix(vec3(1.41,.638,.003),vec3(.918,.641,.086),r);
   if(kind==1.)return mix(vec3(.98,.55,.086),vec3(.466,.453,.359),smoothstep(.051,.46,r));
   return vec3(.019,.054,.194);
 }
 if(part==5.||part==6.||part==7.||part==9.){
   if(kind==4.){
     float edge=max(smoothstep(.823,.993,r),smoothstep(.329,.496,abs(u-.5)));
     float margin=part==5.?edge:.64*smoothstep(.541,.931,r);
     vec3 carotene=vec3(1.31,.439-.16*variant,.014+.031*variant);
     float membrane=1.-smoothstep(.053,.288,tint.r-tint.b);
     vec3 warm=mix(dyed*vec3(1.164,1.109,.757),carotene,(.213+.524*margin)*membrane+.163);
     if(part==5.)warm=mix(carotene,warm,smoothstep(.016,.63,r)*.883);
     return warm;
   }
   if(kind==5.){
     vec3 foil=vec3(.128,.382,.39);
     float ink=1.-smoothstep(.013,.29,tint.b-tint.r);
     return mix(dyed*vec3(.791,.959,1.041),foil,.228+.491*ink);
   }
   if(kind==6.){
     float edge=smoothstep(.16,.83,lum(tint));
     return mix(vec3(.008,.007,.009)+dyed*.529,dyed*1.47,edge);
   }
   if(kind==9.){
     if(part==7.||part==9.)return dyed*.39+vec3(.017,.012,.019);
     vec3 ochre=vec3(1.195,.211+.146*variant,.021);
     return mix(ochre,dyed,.734*smoothstep(.054,.371,tint.r-tint.b));
   }
   if(kind==8.&&part==9.)return vec3(.037,.058,.084);
   if(kind==0.)return vec3(.161,.21,.233)+dyed*.38;
   if(kind==2.&&part==9.)return vec3(.01,.034,.18);
   if(kind==3.){
     float stripe=hash(vec2(floor(u*15.),part+kind));
     return vec3(.043,.032,.026)+dyed*vec3(.947,.953,.983)+stripe*.028;
   }
   if(kind==1.){
     if(part==5.)return vec3(.12,.171,.172)+dyed*.611;
     if(part==9.)return mix(vec3(1.348,.586,.011),vec3(1.195,.831,.243),band(u,.266,.056,.108));
   }
   if(kind==7.){
     if(part==9.)return vec3(1.189,.742,.013);
     dyed=mix(vec3(1.163,.636,.009),dyed,smoothstep(.107,.381,tint.r-tint.b));
   }
 }
 return dyed;
}
float relief(vec3 pixel){
 return dot(pixel,vec3(.278,.434,.288));
}
void enamel(inout vec3 c,inout vec3 n,inout vec3 sheen,vec3 V,vec3 H,vec2 p,vec3 tint,vec3 grain,vec3 wash){
 vec2 stepSize=1./vec2(textureSize(study,0));
 vec2 spacing=fwidth(stPlate)/stepSize;
 float resolvable=1.-smoothstep(1.6,8.9,length(spacing));
 vec2 dx=vec2(stepSize.x,0.),dy=vec2(0.,stepSize.y);
 vec3 a=texture2D(study,stPlate+dx).rgb;
 vec3 b=texture2D(study,stPlate-dx).rgb;
 vec3 e=texture2D(study,stPlate-dy).rgb;
 vec3 d=texture2D(study,stPlate+dy).rgb;
 vec2 dH=clamp(vec2(relief(a-b),relief(e-d)),vec2(-.18),vec2(.18));
 float bump=kind==0.?.297:kind==1.?.42:kind==7.?.756:.694;
 float ridge=relief(tint-.25*(a+b+e+d));
 if(kind==3.||kind==10.){
   // Under the moving shoulder there are scales instead of stationary rays.
   vec2 area=kind==3.?(p-vec2(.154,-.046))/vec2(.09,.077):(p-vec2(.127,-.019))/vec2(.073,.061);
   float outside=smoothstep(.834,1.18,length(area));
   dH*=outside;ridge*=outside;
 }
 vec3 slant=dH.x*bodyX+dH.y*bodyY;
 float dull=1.-smoothstep(socket.x-.12,socket.x-.014,p.x);
 float pores=kind==2.?.087:.061;
 vec3 tilt=(grain.y*bodyX+grain.x*bodyY)*pores;
 float face=abs(dot(n,normalize(cross(bodyX,bodyY))));
 vec3 baseN=n;
 if(kind==1.||kind==2.||kind==7.||kind==10.){
   vec3 sideN=normalize(cross(bodyX,bodyY));
   if(dot(sideN,V)<0.)sideN*=-1.;
   float web=(1.-smoothstep(.002,.034,abs(local.z)))*smoothstep(-.336,-.253,p.x);
   web*=1.-smoothstep(.093,kind==1.?.26:.31,p.x);
   web*=smoothstep(.036,.124,abs(p.y));
   n=normalize(mix(n,sideN,web*.909));
 }
 n=normalize(n+tilt-bump*slant*resolvable*face);
 c*=max(.61,1.+ridge*resolvable*1.34);
 float f=sat(dot(n,V)),rim=sq(1.-f);
 vec3 R=reflect(-V,n);
 float rough=sat(.51+.86*grain.r+.91*dH.y+.43*wash.g);
 float halfway=sat(dot(n,H));
 float lamps=pow(halfway,21.);
 float polished=pow(halfway,114.-47.*rough);
 float blue=smoothstep(-.142,.83,R.y);
 float intensity=kind==10.?.039:kind==3.?.077:kind==5.?.236:kind==6.?.162:kind==0.?.417:kind==1.?.121:kind==2.?.098:.099;
 vec3 sky=mix(vec3(.078,.092,.052),vec3(.151,.391,.531),blue);
 vec3 bounced=textureCube(garden,normalize(P+R*3.1),3.56).rgb;
 sky+=min(vec3(.58),bounced)*.33;
 // The surface layers lie at slightly different angles across each
 // scale, giving an irregular roll-off on a sustained turn.
 float filmAng=dot(baseN,V)*17.4+7.41*p.y+.36*wash.x+1.64*dH.y+2.13*dH.x;
 vec3 layers=vec3(.69)+.31*cos(filmAng+vec3(.78,2.6,4.92));
 float chrome=kind==5.?.876:kind==6.?.61:kind==0.?.984:kind==1.?.581:.28;
 vec3 pearl=vec3(.944,1.,1.09)*mix(vec3(1.),layers,chrome*.67);
 vec3 outLight=(sky*(.099+rim*.31)+skylightTint()*(.54*lamps+1.83*polished));
 sheen=pearl*intensity*outLight*(.739+.91*rough);
 sheen+=sky*sq(rim)*.18;
 float ambient=sat(dot(n,bodyY)*.936+.53);
 c*=mix(.75,1.062,ambient);
 if(kind==9.){
   // Sample the lit and shadowed lips of the individual scales in
   // the study. A broad red saddle becomes warm umber at grazing light.
   float bark=(1.-smoothstep(.129,.329,tint.g))*(1.-smoothstep(.201,.366,p.x));
   float lip=smoothstep(.044,.427,tint.r-.46*tint.g);
   float ridgeR=clamp(dH.x*4.17+dH.y*3.9,-.71,.71);
   vec3 flick=mix(vec3(.039,.058,.079),vec3(.207,.086,.047),layers.r);
   float grainLight=sat(.081+.742*lip+ridgeR);
   c+=bark*vec3(.189,.062,.023)*lip*(.61+.694*variant);
   n=normalize(n-(dH.x*bodyX+dH.y*bodyY)*bark*resolvable*.532);
   sheen*=.463+.183*resolvable;
   sheen+=bark*(.072+.71*polished+.189*lamps+.277*rim)*grainLight*flick;
   sheen+=vec3(.041,.036,.031)*ridge*resolvable;
 }
 // The silverside has two quite different reflectors. A narrow ordered
 // band gives a directional return above a softer white peritoneum.
 if(kind==0.){
   float upper=smoothstep(.001,.057,p.y);
   float belly=1.-smoothstep(-.048,-.009,p.y);
   float reflectance=sat((tint.b-.34)*2.4);
   float window=peak((p.y-.014+.007*smoothstep(.166,.307,-p.x))/.0137)*dull;
   float sheet=reflectance*(.253+.728*window+.21*belly);
   vec3 slate=mix(vec3(.309,.359,.385),vec3(.944,1.126,1.164),blue);
   vec3 silver=slate*(.63+1.22*lamps)+bounced*.339;
   float flicker=.68+.32*cos((dH.x+dH.y)*3.+filmAng*.65);
   c*=mix(1.-.227*upper,.584+.298*blue,sheet);
   c*=mix(vec3(1.),vec3(.276,.471,.536),upper*dull*.968);
   sheen+=pearl*silver*flicker*sheet*1.04;
   sheen+=vec3(.18,.326,.451)*window*sq(rim);
 }
 if(kind==5.){
   float face=1.-smoothstep(.146,.381,p.x);
   vec3 nacre=vec3(.571,.873,.713)*pearl;
   sheen+=.163*nacre*sq(1.-abs(n.y))*face;
   c*=mix(vec3(1.),layers*1.116,.321*face);
 }
 if(kind==1.){
   float pearlTint=smoothstep(.24,.78,tint.b);
   sheen*=.49+.612*pearlTint;
   c*=mix(vec3(1.),pearl*(.98+.13*blue),pearlTint*.674);
 }
 // Tiny dome shadows around the gill and eye are fixed on the animal,
 // independent of the number of pixels between it and the observer.
 vec2 dr=(p-socket.xy)/socket.z;
 float orbit=length(dr+vec2(-.06,.086));
 c*=1.-.306*(1.-smoothstep(.93,1.74,orbit));
 float skin=texture2D(stone,(p+.49*abs(local.z))*3.94).a;
 c*=1.+(.14*(skin-.5)+.157*grain.b)*resolvable*(1.-dull);
}
`;var cl=Array.from({length:11},(l,t)=>{let{rows:e,eye:i}=Xe(t);return[e,i]}),un=new Map;function Ei(l,t){let e=bt(t,0,.999999)*(l.length-1),i=e|0,s=e-i,o=l[Math.max(0,i-1)],r=l[i],c=l[i+1],n=l[Math.min(i+2,l.length-1)];return r.map((a,h)=>a+s*.5*(c[h]-o[h]+s*(2*o[h]-5*a+4*c[h]-n[h]+s*(3*(a-c[h])+n[h]-o[h]))))}function ra(l,t){let e=t==="portrait",i=l+":"+t;if(un.has(i))return un.get(i);let[s,o]=cl[l],r=l===8,c=Xe(l),n=c?.unwrap(Ei),a=()=>({p:[],i:[],n:[],meta:[],st:[]}),h=a(),f=a();f.mount=[];function d(y,v,w,M,T){e&&(M===1&&(v=26,w=10),M===11&&(v=26,w=6),M===2&&(v=11,w=16),M===14&&(v=4,w=16),M===3&&(w=5),M===4&&(v=7,w=4),M===15&&(v=15,w=5),M===8&&(v=21,w=8),(M===6||M===7)&&(v=Math.max(24,Math.floor(v*.29)),w=8),M===9&&(v=14,w=6),M===5&&(v=10,w=26));let k=y.p.length/3;for(let S=0;S<=w;S++)for(let b=0;b<=v;b++){let z=b/v,F=S/w,[C,I,A=z,_=F,q=0,R,V]=T(z,F);if(y===f&&y.mount.push(V?.x||0,V?.y||0,V?.z||0),n&&y.st.push(...R||n(C,M)),M===0){let B=pn(C,s,l);if(B>.001&&l!==1){let D=c.bank(C.x,C.y);y.st[y.st.length-2]=K(y.st.at(-2),D[0],B),y.st[y.st.length-1]=K(y.st.at(-1),D[1],B)}}if(y.p.push(C.x,C.y,C.z),y.n.push(I.x,I.y,I.z),y.meta.push(M,A,_,q),b&&S){let B=k+S*(v+1)+b;y.i.push(B-v-2,B-v-1,B,B-v-2,B,B-1)}}}function p(y,v){let[w,M,T,k]=Ei(s,y),S=v*O,b=Math.cos(S),z=Math.sin(S),F=K(T,M,.5+.5*b),C=ss(l,w,F,M,T,k)*Math.sign(z);return P(w,F,C)}function m(y,v){let w=0,M=1;for(let z=0;z<16;z++){let F=(w+M)/2;Ei(s,F)[0]<y?w=F:M=F}let[,T,k,S]=Ei(s,(w+M)*.5),b=bt(2*(v-k)/(T-k)-1,-1,1);return c?ss(l,y,v,T,k,S):S*Math.sqrt(1-b*b)*(1+.12*b)}let u;if(!t||e?u=ia(l,s,o,Ei,d,h,e):(d(h,l===0?17:25,l===0?12:16,0,(v,w)=>{let M=p(v,w),T=p(v+3e-4,w).sub(p(v-3e-4,w)),k=p(v,w+3e-4).sub(p(v,w-3e-4));return[M,k.cross(T).normalize()]}),u=so(o,l,m,(v,w,M,T,k)=>d(v,l===0?10:13,T===1?5:3,T,k),h,(v,w)=>P(v,w,Math.max(1e-4,m(v,w)-.002)))),r){let[y]=o;for(let v of[-1,1])d(h,e?36:18,e?14:8,10,(w,M)=>{let T=w*2-1,k=M*2-1,S=y-.009+T*.057,b=-.031+.0093*T*T+.0018*T+.0191*k*Math.sqrt(Math.max(0,1-T*T)),z=m(S,b)+.0028+.0072*(1-T*T)*(1-k*k);return[P(S,b,v*z),P(.22+.68*T,-.14+.65*k,v).normalize(),T,k,v]})}Xr(l,s,t===!0,Ei,m,d,f,h);let x=y=>{let v={feature:[y.meta,4]};if(l===2||l===7||l===10){let w=new Float32Array(y.p.length);for(let M=0,T=0;M<w.length;M+=3,T+=2)w[M]=y.st[T],w[M+1]=y.st[T+1],w[M+2]=n.clearance(y.p[M],y.p[M+1]);v.skinST=[w,3]}else c&&(v.skinST=[y.st,2]);return Ii(y.p,y.i,y.n,null,v)},g={body:x(h),fin:x(f),optic:u};return g.fin.setAttribute("mount",new ne(f.mount,3)),un.set(i,g),g}var C3=Nt+Be+Wr+ea+`
attribute vec4 feature;
attribute vec3 skinST;
varying vec2 stPlate;
varying float webBase;
uniform float kind;
#ifndef SCHOOL
 uniform float variant,finPhase,speed,brake,bend,breed;
 uniform vec2 respiration;
 uniform vec4 nibble,scoop;
 `+dn+`
#else
 attribute vec3 schoolInfo;
 attribute vec4 swimStroke;
 vec2 directionAt(float d,float phase,float turn,float amplitude){
   float along=min(1.,d*1.64);
   float primary=sin(phase-d*9.04);
   float fan=smoothstep(.442,.699,d);
   float angle=turn*along-amplitude*along*(.35+.65*along)*(primary*(1.-.52*fan)+.193*fan*cos(phase-5.76));
   // Limit the tightest escape bends without shortening a section.
   float over=max(abs(angle)-1.04,0.);
   angle-=sign(angle)*over*(1.-1./(1.+over*4.7));
   return vec2(cos(angle),sin(angle));
 }
#endif
 uniform vec3 optic;
 varying vec3 eyeRay,bodyX,bodyY,skinN;
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
void main(){
 local=position;tag=feature;
 stPlate=skinST.xy;webBase=skinST.z;
 vec3 p=position,n=normal;
 #ifdef SCHOOL
  mat4 space=modelMatrix*instanceMatrix;
  schooling=schoolInfo;
  float variant=schoolInfo.x,t=swimStroke.x;
  float speed=swimStroke.y,brake=swimStroke.z,bend=swimStroke.w;
  // One consistent build per animal on both mesh levels, including fins.
  vec2 build=vec2(1.+.073*(variant-.5),1.+.059*(fract(7.19*variant)-.5));
  p.yz*=build;n.yz/=build;
 #else
  mat4 space=modelMatrix;
  float t=finPhase;
  schooling=vec3(0.);
 #endif
 float side=feature.w;
 `+sa+`
 `+Zr+jr+`
 #ifdef SCHOOL
  // Integrate the tangent along the back. The fixed nodes approximate
  // the same inextensible curve at both tessellation levels. Fish of
  // different sizes and species have different stroke and recovery.
  if(p.x<.211){
    float phase=t+.397*variant;
    float d=.211-p.x;
    float scale=kind==0.?1.08:kind==8.?.893:kind==6.?.717:.921;
    float amplitude=(.126+.836*speed)*scale;
    float turn=.557*clamp(bend,-1.,1.);
    vec2 axis=directionAt(d,phase,turn,amplitude);
    vec2 ends=directionAt(.0694318*d,phase,turn,amplitude)+directionAt(.9305682*d,phase,turn,amplitude);
    vec2 mid=directionAt(.3300095*d,phase,turn,amplitude)+directionAt(.6699905*d,phase,turn,amplitude);
    vec2 center=vec2(.211,0.)-d*(ends*.1739274+mid*.3260726);
    p.xz=center+p.z*vec2(-axis.y,axis.x);
    n.xz=mat2(axis.x,axis.y,-axis.y,axis.x)*n.xz;
  }
 #else
  // The shortening side of a stroke thickens before the caudal peduncle.
  if(kind==1.||kind==2.||kind==7.||kind==10.){
    float flank=smoothstep(-.46,-.26,p.x)*(1.-smoothstep(.055,.27,p.x));
    float tension=flank*speed*sin(t+7.4*p.x-.87);
    p.z+=.074*abs(p.z)*tension;
    n.x-=.51*abs(p.z)*flank*speed*cos(t+7.4*p.x-.87)*n.z;
  }
  vertebral(p,n);
  if(kind==3.){
    // Keep the trailing web clear of the sloping gravel. The lower
    // caudal rays fold together first as the fan comes to rest.
    float slope=0.;
    p.y+=seated(position.x,slope);
    n.x-=slope*n.y;
    if(feature.x==5.)p.y+=.035*smoothstep(.01,.109,-p.y)*feature.z;
  }
 #endif
 P=(space*vec4(p,1.)).xyz;
 #ifndef SCHOOL
 if(kind==3.&&feature.x>=5.&&feature.x<=9.){
    float over=dot(below(position.x),vec4(P,1.));
    float press=.00046-over;
    P.y+=.5*(press+sqrt(press*press+.0000011));
 }
 #endif
 N=normalize(mat3(space)*n);
  vec3 eyeV=(cameraPosition-P)*mat3(space);
  eyeV.z*=side;
  vec3 ex=normalize(vec3(optic.z,0.,-optic.x));
  eyeRay=vec3(dot(eyeV,ex),dot(eyeV,cross(optic,ex)),dot(eyeV,optic));
  bodyX=normalize(space[0].xyz);
  bodyY=normalize(space[1].xyz);
  skinN=n;
 gl_Position=projectWet(P);
}`,aa=Nt+`
#define SWIMMER
`+ze+`
uniform float finPhase,kind,visibility,stock;
varying float webBase;
#ifdef SCHOOL
#define variant (schooling.x)
#else
uniform float variant;
uniform vec4 nibble,scoop;
`+dn+`
#endif
uniform sampler2D study;
#ifdef CLIENT
uniform vec4 cleaning[24];
float cover(vec3 point,vec3 a,vec3 b,float radius){
 vec3 ax=b-a,d=point-a;
 d-=ax*sat(dot(d,ax)/max(.000001,dot(ax,ax)));
 return radius*radius/(.58*radius*radius+dot(d,d));
}
float clientShade(vec3 p){
 vec3 delta=p-cleaning[0].xyz;
 if(cleaning[0].w<.001||dot(delta,delta)>.0081)return 1.;
 // The broad body and raised abdomen remove some skylight. The narrow,
 // moving feet and pincers shade the last millimetres of the approach.
 float body=cover(p,cleaning[0].xyz,cleaning[1].xyz,.0148);
 body+=.49*cover(p,cleaning[1].xyz,cleaning[2].xyz,.00791);
 float dark=0.;
 for(int i=4;i<24;i+=2){
    vec4 a=cleaning[i],b=cleaning[i+1];
    dark+=cover(p,a.xyz,b.xyz,a.w);
 }
 float shadow=1.-exp(-1.419*body-1.239*dark);
 return 1.-cleaning[0].w*.91*shadow;
}
#endif
varying vec3 schooling;
varying vec3 P,N,local;
varying vec4 tag;
float band(float f,float x,float width,float s){
 return 1.-smoothstep(width-s,width+s,abs(f-x));
}
`+fn+hn+na+Jr+oa+`
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 vec2 p=local.xy;
 float part=floor(tag.x+.5),u=tag.y,r=tag.z;
 // Pigment follows the rows of scales. Low-frequency variation remains at distance.
 vec2 surfaceP=p+abs(local.z)*vec2(.617,-.143)*smoothstep(.263,.497,p.x);
 vec3 seedling=texture2D(stone,surfaceP*.86+vec2(variant,kind*.435)).rgb-.5;
 vec3 salt=texture2D(stone,surfaceP*4.5+vec2(variant,kind*.637)).rgb-.5;
 #ifndef IS_FIN
  seedling=detail(local,1.218);
  salt=detail(local,5.97);
 #endif
 vec3 tint=studyAt(part);
 vec3 c=pigmentAt(tint,part,u,r);
 c*=1.+.097*seedling.z+.049*salt.y+.108*salt.z;
 float alpha=1.;
 float f=dot(n,V);
 float rim=pow(1.-sat(f),2.);
 vec3 H=normalize(V+sun);
 vec3 sheen=vec3(.0);
 #ifndef IS_FIN
 if(part<.5||part==2.||part==3.){
   enamel(c,n,sheen,V,H,p,tint,salt,seedling);
   if(kind==2.||kind==7.)overlap(c,n,sheen,V,H,salt,seedling);
   #ifndef SCHOOL
   else if(kind!=3.&&part==0.){
     vec3 plate=c,glaze=vec3(0.),tilted=n;
     overlap(plate,tilted,glaze,V,H,salt,seedling);
     n=normalize(mix(n,tilted,.54));
     c=mix(c,plate,.52);
     vec3 pearlTint=.73+.27*cos(vec3(1.1,3.,5.6)+7.*sat(dot(n,V))+1.8*salt.r);
     sheen+=glaze*pearlTint*(kind==10.?.43:.89);
   }
   #endif
   f=sat(dot(n,V));rim=sq(1.-f);
   sheen+=vec3(.018,.035,.062)*sq(rim)*(.68+.21*sin(71.*p.x+14.*f));
   if(part==2.){
     float margin=sin(PI*r);
     float ridge=band(u,.047,.018,.031)*margin;
     float inner=band(u,.238+.168*r,.072,.129)*margin;
     c*=1.-(.724*band(u,.0,.013,.029)+.106*inner)*margin;
     c+=vec3(.014,.017,.022)*(ridge+.13*band(u,.173,.014,.026))*margin;
     c+=vec3(.034,.017,.001)*inner*sat(c.r);
     c*=1.+.031*margin*sin(68.*u-7.96*r+salt.b);
     sheen+=vec3(.047,.054,.061)*ridge*pow(sat(f),2.);
   }else{
     float power=part==3.?1.:u;
     float seam=power*(1.-smoothstep(.013,.174,r));
     if(kind==3.||kind==1.||kind==9.){
       float tone=.16+.176*salt.r;
       vec3 gum=kind==3.?vec3(.657,.37,.282):vec3(.782,.283,.071);
       c=mix(c,gum,power*(.38+tone)*(1.-smoothstep(.297,.889,r)));
     }
     if(kind==9.){
       float skin=power*(1.-smoothstep(.418,.821,r));
       c=mix(c,vec3(.947,.193,.074)*(.818+.223*salt.y),skin*.817);
       c+=vec3(.037,.061,.073)*band(r,.347,.08,.213)*skin;
     }
     if(kind==7.||kind==2.||kind==10.){
       vec3 lip=kind==10.?vec3(.127,.078,.082):kind==7.?vec3(1.03,.621,.217):vec3(.144,.11,.163);
       float flesh=power*(1.-smoothstep(.154,.571,r));
       c=mix(c,lip*(.831+.529*salt.r),.707*flesh);
       c+=vec3(.118,.066,.034)*band(r,.163,.091,.16)*power;
     }
     c=mix(c,vec3(.091,.039,.018),.731*seam);
     c+=vec3(.046,.051,.035)*band(r,.271,.055,.173)*power;
     sheen+=vec3(.24,.281,.306)*band(r,.42,.116,.142)*pow(sat(dot(n,H)),14.)*power;
   }
 }else if(part==1.){
    cornea(c,sheen,n,V);
 }else if(part==11.){
   vec3 cheek=c,gleam=vec3(.0),skull=n;
   if(kind==3.||kind==2.||kind==7.||kind==10.)enamel(cheek,skull,gleam,V,H,p,tint,salt,seedling);
   if(kind==2.||kind==7.)overlap(cheek,skull,gleam,V,H,salt,seedling);
   float brow=.5+.5*sin(6.2831853*r);
   float seam=band(u,.151+.047*salt.x,.062,.087);
   c*=.572+.428*smoothstep(.079,.523,u);
   c*=1.-.34*seam;
   float lip=band(u,.297,.044,.104)*(.16+.86*brow);
   c+=vec3(.039,.039,.029)*lip;
   c*=1.+.31*salt.z+.197*seedling.y;
   sheen=vec3(.223,.267,.279)*(.213+.369*lip)*pow(sat(dot(n,H)),47.);
   if(kind==3.||kind==2.||kind==7.||kind==10.){
     float blend=kind==3.?smoothstep(.113,.671,u):smoothstep(.026,.539,u);
     sheen=mix(sheen,gleam,blend);
     c=mix(c,cheek,blend);
     n=normalize(mix(n,skull,blend));
   }
 }else if(part==15.){
   vec3 muscle=c,backlight=vec3(.0),shoulder=n;
   float comb=.73+.26*cos(12.*sin(6.2831853*u)*r+.31);
   float border=band(r,.52,.115,.216);
   c*=.802-.173*border+.126*comb;
   if(kind==2.)c=mix(c,vec3(.025,.076,.184),border*.64);
   if(kind==9.){
     float pads=1.-smoothstep(.27,.937,r);
     c=mix(muscle,c,.184);
     c=mix(c,vec3(.758,.131,.036)*(.73+.38*comb),pads*.716);
   }
   if(kind==1.||kind==7.)c=mix(c,vec3(.875,.32,.026),border*.428);
   vec3 plane=normalize(cross(bodyX,bodyY));
   n=normalize(mix(n,dot(plane,n)>0.?plane:-plane,.54));
   sheen=vec3(.081,.088,.109)*pow(sat(dot(n,H)),31.);
   if(kind==2.||kind==7.){
     enamel(muscle,shoulder,backlight,V,H,p,tint,salt,seedling);
     overlap(muscle,shoulder,backlight,V,H,salt,seedling);
     float collar=1.-smoothstep(.16,.84,r);
     c=mix(muscle,c,collar*.39);
     n=normalize(mix(shoulder,n,collar*.53));
     sheen=mix(backlight,sheen,collar*.437);
   }
 }else if(part==12.){
   c=mix(vec3(.094,.021,.013),vec3(.002,.002,.001),smoothstep(.0,.39,r));
   if(kind==3.){
     float fold=(.5+.5*sin(221.*local.z+11.*tag.w+salt.z));
     float arch=smoothstep(.486,.499,p.x)*smoothstep(.27,.951,r);
     float seam=1.-smoothstep(.264,.931,r);
     float tongue=peak((tag.w+.486+.21*fold)*3.84)*smoothstep(.471,.493,p.x);
     vec3 lip=vec3(.311,.106,.067)*(.719+.421*fold+.34*salt.z);
     c=mix(vec3(.031,.006,.005),lip,seam*.81);
     c*=.864+.38*salt.r-.311*arch;
     c+=vec3(.086,.036,.018)*tongue;
     sheen=vec3(.056,.061,.069)*peak((r-.083-.041*fold)*29.)*fold;
   }else if(kind==1.||kind==7.||kind==2.||kind==9.){
     // The edge turns under the lip into a darker, moist oral fold.
     // The same rings form the back of both lips as the jaw opens.
     float folds=.5+.5*sin(971.*local.z+22.*tag.w+3.*salt.b);
     float margin=1.-smoothstep(.018,.691,r);
     float lit=smoothstep(.461,.498,p.x);
     float pad=peak((tag.w+.524-.084*folds)*3.712)*lit;
     vec3 rimCol=kind==2.?vec3(.191,.076,.085):vec3(.61,.221,.082);
     vec3 throat=vec3(.061,.009,.006)+.019*vec3(1.,.36,.21)*folds;
     c=mix(throat,rimCol*(.741+.623*salt.x+.18*folds),margin*(.34+.66*lit));
     c+=vec3(.135,.034,.019)*pad;
     float wet=peak((r-.113-.017*folds)*13.7);
     sheen=vec3(.094,.087,.067)*wet*(.538+.462*folds)*lit;
   }
 }else if(part==16.){
   float flute=2.*r-1.+.091-.126*u;
   float grain=.866+.271*seedling.b+.143*salt.r-.18*(1.-smoothstep(.0,.63,u));
   float stripe=peak((flute-.127)/.184);
   float slit=peak((flute+.13)/.102);
   vec3 sheath=kind==10.?vec3(1.07,1.02,.883):kind==7.?vec3(1.227,1.109,.823):vec3(1.332,.749,.017);
   c=mix(c,sheath*grain,(1.-smoothstep(.359,.96,abs(flute)))*.728);
   c*=1.-.476*slit+.119*stripe;
   sheen=vec3(.761,.809,.736)*stripe*(.084+.687*pow(sat(dot(n,H)),48.));
 }else if(part==14.){
   float lamella=pow(sat(sin(338.*r+.66*u+.246*salt.x)),3.);
   c=mix(vec3(.191,.036,.023),vec3(.012,.004,.005),smoothstep(.064,.495,u));
   c*=.71+.411*lamella+.41*seedling.b;
   sheen=vec3(.128,.133,.158)*band(u,.022,.01,.028);
 }else if(part==4.){
   c*=.159+.846*smoothstep(.194,.55,r);
   sheen=vec3(.22,.25,.27)*pow(sat(dot(n,H)),18.)*smoothstep(.21,.53,r);
 }else if(part==10.)c=vec3(.012,.031,.043);
 #else
 {
    filaments(part,u,r,V,H,salt,n,c,alpha,sheen);
    if(kind==1.&&part==6.){
      float badge=(1.-smoothstep(.071,.081,length(p-vec2(-.226,.213))))*(1.-smoothstep(.217,.481,lum(tint)));
      alpha=mix(alpha,1.,badge);sheen*=1.-.811*badge;
      c=mix(c,c*.161,badge);
    }
 }
 #endif
 vec3 E=illumination(P,n,1.,part==8.||part==5.?.66:part>4.&&part<10.?.391:.247);
  // The polished flank keeps its hue under a narrow moving caustic.
  float beam=lum(E);
  E/=1.+(kind==1.?.55:kind==7.?.47:.327)*max(0.,beam-.619);
 #ifdef SCHOOL
 float tone=variant-.5;
 c*=vec3(1.+.105*tone,1.+.049*tone,1.-.083*tone);
 #endif
 vec3 light=E*c+sheen*(.067+day);
 if(part==14.||part==12.)light*=.579;
 if(kind==0.&&part==0.)light+=vec3(.066,.088,.094)*sq(1.-abs(n.y))*(.013+day*.243);
 if(kind==9.){
   float gold=smoothstep(.031,.512,c.r-c.g);
   vec3 fill=mix(vec3(.162,.169,.155),vec3(.269,.167,.103),gold);
   light+=day*fill*c;
   light+=day*vec3(.014,.043,.051)*c*rim;
   if(part==1.)light+=day*vec3(.031,.016,.004)*pow(sat(r),.42);
 }
 if(kind==3.){
   // Gravel colours the shadow under the throat. The contact line
   // itself is measured against the bed after the fins have flexed.
   float bounce=.46+.54*sat(.5-.5*n.y);
   light+=c*vec3(.164,.141,.108)*day*bounce;
   if(part==0.||part==2.||part==3.){
     float gleam=pow(sat(dot(n,H)),22.);
     float roll=smoothstep(.21,.91,n.y);
     light+=day*(vec3(.042,.071,.087)*gleam+vec3(.015,.019,.027)*roll)*(.56+salt.y);
   }
 }
 if(kind==10.){
   // Prussian reflections at grazing angles, muted violet toward the
   // belly. Keep detail in the black on a tour through the blue water.
   float roll=sat(.534+.57*dot(n,bodyY));
   vec3 soft=mix(vec3(.0054,.004,.0065),vec3(.0023,.0074,.011),roll);
   light+=day*(.16*c+soft+.043*rim*vec3(.37,.683,.937));
 }
 if((kind==2.||kind==7.)&&(part==0.||part==6.||part==7.)){
   // Taper the thickness of the muscle into the median fins. Across
   // their junction both materials use the same irradiance and pigment.
   float front=mix(.129,kind==2.?.268:.221,step(.0,p.y));
   float reach=smoothstep(-.323,-.247,p.x)*(1.-smoothstep(front-.053,front+.057,p.x));
   float root=reach*(1.-smoothstep(.001,webBase<0.?.028:.044,abs(webBase)));
   if(root>.001){
     vec3 normal=normalize(cross(bodyX,bodyY));
     normal=dot(normal,V)>.0?normal:-normal;
     vec3 fall=normalize(normal+.108*bodyY*sign(p.y));
     vec3 web=illumination(P,fall,1.,.441);
     web/=1.+(kind==7.?.47:.327)*max(.0,lum(web)-.619);
     vec3 tissue=decodeStudy(tint);
     float fibre=.5+.5*cos(291.*p.x-179.*abs(p.y)+.473*salt.r);
     if(kind==7.){
       float rootGold=smoothstep(.041,.4,tint.r-tint.b);
       tissue=mix(vec3(1.281,.763,.008),tissue*vec3(1.164,1.043,.767),rootGold*.798);
       tissue+=vec3(.117,.064,.009)*sat(.51+.37*fibre+.219*seedling.z);
     }else{
       tissue+=vec3(.013,.032,.087)*smoothstep(.037,.54,c.b-c.r);
     }
     vec3 seam=web*tissue*(.959+.06*fibre+.154*salt.x);
     seam+=day*(kind==2.?vec3(.005,.009,.021):vec3(.089,.061,.008));
     light=mix(light,seam,root*.909);
     alpha=mix(alpha,.986,root);
   }
 }
 if(kind==0.&&part!=1.)light*=1.+day*vec3(.17,.21,.32);
 if(kind==2.&&part!=1.){
   float coral=sat(tint.b-tint.r);
   light+=day*c*vec3(.026,.104,.137)*(.249+coral*.751);
 }
 if(kind==0.)light*=1.+reveal*vec3(1.84,1.93,1.87);
 // The backs go dark before the sun catches a moving line of flanks.
 #ifdef SCHOOL
 if(kind==0.){
   float wave=smoothstep(342.2,345.27,film)*(1.-smoothstep(350.,354.2,film));
   light*=1.-.839*wave*(1.-schooling.y);
   light+=vec3(6.43,5.81,4.32)*schooling.y*(.29+.62*f+.88*pow(sat(dot(n,H)),4.));
 }
 #endif
 if(kind==0.&&schooling.z>.0){
   // A cool backlight from the glowing boundary rolls along the lateral line.
   float side=band(p.y,.026+.011*sin(17.*p.x),.009,.007);
   float coat=.031+rim*.41+.21*side+.31*pow(abs(n.y),5.);
   light+=vec3(.27,1.04,1.48)*schooling.z*coat*(part>=5.?.49:1.);
 }
 if(kind==8.){
   vec3 glowColor=vec3(.293,1.084,.971);
   float open=schooling.z;
   vec2 org=(p-vec2(.371,-.031))*vec2(12.1,25.4);
   float bounce=exp(-dot(org,org));
   float beam=coneLight(P);
   float key=.22+.78*beam+.68*day;
   if(part==0.||part==15.||part==11.){
     // Absorb most blue light in the dark skin. Individual scales pick
     // up narrow highlights at grazing angles across the shoulder.
     vec2 tile=p*vec2(56.,68.);
     tile.x+=.51*floor(tile.y);
     vec2 cell=fract(tile)-.5;
     float aa=1.-smoothstep(.2,.94,length(fwidth(tile)));
     float glint=peak((cell.x+.27-.76*cell.y*cell.y)*9.)*aa;
     float sheenLine=peak((p.y-.055-.041*sin(6.5*p.x)-.036*sin(time*2.19+schooling.x*6.+p.x*4.76))/.047);
     float shine=.5+.5*salt.r;
     light*=vec3(.59,.61,.65);
     light+=vec3(.036,.069,.083)*key*(.073+rim*.62+glint*shine*(.39+.94*sheenLine))*(.59+seedling.y);
     light+=open*glowColor*bounce*(.061+.044*rim);
   }
   if(part==10.){
     // A recessed aperture. During rotation a curved dark rim moves
     // over a stippled, milky reflector, leaving a narrow glint.
     float edge=max(abs(u),abs(r));
     float aperture=(1.-smoothstep(.76,.986,abs(r)))*(1.-smoothstep(.76,1.,abs(u)));
     float gate=1.-smoothstep(-.119,.136,r+1.22-2.47*open+.094*u*u);
     float lens=sqrt(sat((1.-u*u)*(1.-r*r)));
     float fibres=.91+.13*salt.g+.048*cos(84.*u+3.*r+salt.r);
     float depth=.54+.36*lens-.099*r;
     light=vec3(.004,.009,.011)*key*(.49+edge);
     light+=vec3(.046,.073,.096)*key*peak((edge-.87)*15.);
     light+=mix(glowColor,vec3(.69,1.11,.975),.67*lens)*depth*gate*aperture*fibres;
     light+=vec3(.061,.11,.12)*key*peak((r-.39+.35*u*u)*8.)*aperture;
   }
   if(part==1.){
     light*=.65;
     light+=glowColor*open*.124*peak(length(vec2(u,r+.706))/.225);
     light+=vec3(.17,.197,.228)*key*pow(sat(dot(n,normalize(V+vec3(.36,.81,.23)))),116.);
   }
   if(part>=5.&&part<=9.){
     float margin=smoothstep(.861,1.,r);
     light*=vec3(.51,.58,.67);
     light+=vec3(.023,.069,.117)*key*margin*(.45+.77*rim);
   }
 }
 if(kind>=4.&&(part==0.||part==5.)){
   float w=1.-smoothstep(.021,.067,abs(p.x-stock));
   vec3 coat=decodeStudy(tint);
   if(kind==4.)coat=mix(coat,vec3(1.23,.27-.112*variant,.041+.058*variant),.224);
   if(kind==5.)coat*=vec3(.866,.923,.948);
   vec3 flood=illumination(P,normalize(V+vec3(0.,.107,.0)),.987,.321);
   flood=.612*flood+.388*vec3(.876,.979,1.04)*day;
   light=mix(light,coat*flood,w*.987);
   if(part==5.)alpha=mix(alpha,.984,w);
 }
 if(kind<4.&&(part==0.||part==5.)){
   // One thin, pigmented sheath covers both the last ring of muscle
   // and the bases of the caudal rays. Carry it over the curved seam.
   float h=(p.y-(kind==0.?.0055:kind==1.?.002:-.002))/(kind==0.?.032:kind==1.?.05:.059);
   float dist=p.x-stock;
   float d=dist+.013*(1.-min(1.,h*h));
   float wave=sin(26.7*h/(1.+max(0.,-dist)*12.6)+d*2.9+.34*salt.g);
   float inlay=d+.0023*wave+.0014*salt.z;
   float base=1.-smoothstep(.008,.047,abs(inlay));
   float slit=smoothstep(-.041,-.006,inlay);
   vec3 coat=decodeStudy(tint);
   vec3 flatN=normalize(cross(bodyX,bodyY));
   if(dot(flatN,V)<0.)flatN*=-1.;
   vec3 flood=illumination(P,normalize(flatN+bodyY*(.31*h+.035*wave)),1.,.368);
   flood/=1.+.413*max(0.,lum(flood)-.619);
   float knuckle=sin(21.3*h+.94*sin(73.*d));
   float ray=(.5+.5*wave);
   float opacity=.987;
   if(kind==1.){
     float ink=1.-smoothstep(-.004,.003,-dist-.018-.008*h*h+.0019*wave);
     vec3 black=vec3(.007,.012,.016);
     vec3 warm=vec3(.44,.325,.133)*(.636+.424*ray);
     float fork=1.-smoothstep(.013,.029,dist+.006*h*h);
     coat=mix(coat,mix(warm,black,ink),fork);
     opacity=.247+.616*ink+.114*ray+.232*slit;
   }
   if(kind==2.){
     float yt=1.-smoothstep(.519,.592,abs(h-.057)+dist*7.71+.038*salt.x);
     vec3 yellow=vec3(1.282,.841,.011);
     coat=mix(coat,mix(vec3(.008,.013,.017),yellow,yt),.069+.109*base);
     coat*=1.024+.071*ray+.044*salt.r;
   }
   if(kind==0.){
     coat=mix(vec3(.113,.175,.198),coat,slit);
     coat*=vec3(.817,.952,1.09);
     opacity=.38+.45*slit+.149*ray;
     flood+=vec3(.067,.146,.226)*day;
   }
   if(kind==3.)opacity=.57+.357*slit+.091*ray;
   vec3 wrap=coat*flood*(.951+.051*knuckle+.041*wave+.11*salt.z);
   light=mix(light,wrap,base*.964);
   if(part==5.)alpha=mix(alpha,min(1.,opacity),base);
 }
 if(kind==6.)light+=c*vec3(.067,.137,.211)*(1.-day);
 if(kind==1.)light+=c*vec3(.154,.129,.114)*smoothstep(452.,466.,film)*(1.-smoothstep(506.,519.,film))*(1.-day);
 if(kind==0.){
   light+=vec3(.019,.136,.263)*stars*(.21+1.09*rim);
   light+=c*vec3(.091,.134,.177)*smoothstep(438.,443.,film)*(1.-smoothstep(451.,465.,film));
 }
 #ifndef SCHOOL
 if(kind==3.){
   vec4 plane=below(local.x);
   float lift=max(0.,dot(plane,vec4(P,1.)))/length(plane.xyz);
   float pool=smoothstep(.0003,.0147,lift),occlude=smoothstep(.0027,.033,lift);
   light*=mix(vec3(.253,.204,.163),vec3(1.),.68*pool+.32*occlude);
   #ifdef IS_FIN
   alpha*=.35+.65*smoothstep(-.00011,.0031,lift);
   if(part==8.){
      float web=smoothstep(.07,.363,r);
      light*=vec3(.827,.761,.707)*(1.-.091*web);
      alpha*=1.-.116*web;
   }
   #endif
 }
 #endif
 #ifdef IS_FIN
   alpha*=1.-.24*smoothstep(.76,1.,tag.y)*(1.-.45*rim);
 #endif
 light*=1.-.29*schooling.x;
 #if !defined(IS_FIN) && !defined(SCHOOL)
 if(part==0.||part==2.||part==15.)light*=filteredLight(local);
 #endif
 #ifdef CLIENT
 light*=clientShade(P);
 #endif
 vec4 finalColor=oceanColor(light,P);
 #ifdef IS_FIN
 finalColor.a=clamp(alpha*visibility,.0,1.);
 #endif
 gl_FragColor=finalColor;
}`,V3=Nt+`
#define SWIMMER
`+ze+`
 uniform float kind,visibility,variant;
 uniform vec4 nibble,scoop;
 uniform sampler2D study;
 varying vec3 P,N,local;
 varying vec4 tag;
 float band(float f,float x,float width,float s){return 1.-smoothstep(width-s,width+s,abs(f-x));}
`+fn+hn+ta+`
void main(){
 vec3 V=normalize(cameraPosition-P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 vec3 H=normalize(V+sun);
 vec3 grain=detail(local,5.82),mottle=detail(local,1.47);
 float part=floor(tag.x+.5);
 vec3 c=markings(part,grain,n,V);
 vec3 sheen=vec3(.034,.047,.066)*pow(sat(dot(n,H)),47.);
 float alpha=1.;
 if(part==1.)cornea(c,sheen,n,V);
 else if(part==0.||part==2.||part==11.){
   overlap(c,n,sheen,V,H,grain,mottle);
   c*=.921+.118*sat(n.y+.52)+.093*mottle.g;
   if(part==2.)c*=.61+.39*smoothstep(.0,.118,tag.y);
   sheen+=vec3(.031,.073,.086)*sq(1.-sat(dot(n,V)));
 }
 #ifdef IS_FIN
 alpha=(part==8.?.48:part==9.?.74:.958)-.26*smoothstep(.84,1.,tag.z);
 #endif
 vec3 E=illumination(P,n,.94,.21);
 vec3 lit=c*(E+.097*day)+sheen*(.079+day);
 vec4 res=oceanColor(lit,P);
 #ifdef IS_FIN
 res.a=alpha;
 #endif
 gl_FragColor=res;
}`,P3=aa.replace(/\bkind([!=]=)(\d+)\.(?!\d)/g,(l,t,e)=>String(t==="=="==(Number(e)===2))),B3=aa.replace(/\bkind([!=]=)(1|2|3|7|9|10)\.(?!\d)/g,(l,t)=>t==="=="?"false":"true");function oo(){let l=[],t=[],e=[],i=[],s=[];function o(n,a,h,f=!1){let d=l.length/3,p=n+1;for(let m=0;m<=a;m++){for(let u=0;u<=n;u++){let x=d+m*p+u,[g,y,v]=h(u/n,m/a);l.push(g.x,g.y,g.z),e.push(...y),i.push(...v||[0,0,0,0]),u&&m&&t.push(x-p-1,x-1,x,x-p-1,x,x-p)}f&&s.push([d+m*p,d+m*p+n])}}function r(n,a,h,f){let d=P(),p=P(),m=-1,u,x;o(n,a,(g,y)=>{if(y!==m){m=y,[u,x]=h(y);let M=h(Math.min(1,y+.001))[0].sub(h(Math.max(0,y-.001))[0]).normalize();y===0&&d.crossVectors(Math.abs(M.y)<.935?Mt:P(0,0,1),M).normalize(),p.crossVectors(d,M).normalize(),d.crossVectors(M,p).normalize()}let v=g*O;return[u.clone().addScaledVector(d,x*Math.cos(v)).addScaledVector(p,x*Math.sin(v)),...f(y,g)]},!0)}function c(){let n=Ii(l,t,null,null,{mark:[e,4],pivot:[i,4]}),a=n.attributes.normal,h=P(),f=P();for(let[d,p]of s)h.fromBufferAttribute(a,d).add(f.fromBufferAttribute(a,p)).normalize(),a.setXYZ(d,h.x,h.y,h.z),a.setXYZ(p,h.x,h.y,h.z);return n.computeBoundingSphere(),n.boundingSphere.radius+=.01,n}return{sheet:o,stem:r,build:c}}var ca=174.16,la=621.26,no=43.6;var{sin:Ht,cos:co,pow:ao,max:mn,sqrt:ha,abs:U3,exp:ll}=Math,ro=l=>ll(-l*l);function da(l,t){let e=mn(0,1-l*l),i=ao(e,.546),s=pt*(4.7*l-.218*l*l+.074*Ht(6.116*l))+.265+.118*Ht(13.22*l),o=Ht(s)+.146*Ht(2*s-.46)+.073*Ht(3*s+.76),r=.013+i*(.069+.0153*o+.006*l+.0026*t*co(4.48*l)),c=i*(.063-.0076*o+.0036*co(6.2*l+t)-.002*l);return{a:s,r:i,d:o,y:r,z:c}}function fa(l,t,e){let{a:i,r:s,d:o,y:r,z:c}=da(l,e),n=(l+.333)/.269,a=(l-.369)/.096,h=ha(mn(0,1-n*n)),f=ha(mn(0,1-a*a)),d=l*.146,p=1-U(.01,.142,t),m=U(.125,.961,t),u=Ht(5.086*i+1.724*t+.79*e)+.371*Ht(10.937*i+3.28*t),x=.0113*h+.0123*f,g=U(.091,.894,t),y=.0153+.0021*Ht(i*2.73+2.25*e)+.00116*u,v=K(x*(1-.21*p),c+s*y,g)+53e-5*s*Ht(5.151*i)*g+.00239*s*t,w=U(.895,1,t),M=.0124*s*Ht(t*2.91),T=r+.007,k=.019+s*(.081+.0048*o+.0032*l),S=(.0061*ro(n*.833)+.0253*ro(a*.706))*ro((t-.159)/.182),b=.056*p*U(0,.566,h+f),z=K(k,T,m)+M+S-b+s*(98e-5*u*g*g+.00167*Ht(2.026*i+e*2.3-5*t)*g-.0094*w);return P(d+s*(.00135*Ht(2.54*i+e*3.9-1.8*t)*g+.00374*ro(a*.746)*S/.029+.0045*l*m),z,e*(v-.00336*s*w)+.00213*s*Ht(4.1*l-.5))}function pa(l){let{sheet:t,stem:e,build:i}=oo(),s=yt(95107);for(let o of[-1,1])if(t(l?192:58,l?63:16,(r,c)=>{let n=r*2-1,{a,r:h,d:f,y:d,z:p}=da(n,o),m=Math.sin(1.477*c),u=(c*9.91+.2*f+.11*Ht(4.11*a))%1,x=ao(U(.03,.942,u),2.42)*U(1,.942,u)*(.34+.66*ao(.52+.456*co(a+1.41),2)),g=.0013*co(a*5.66+2.4*c)+7e-4*Ht(a*14.1-.8*c),y=d*c-.043*(1-c)+.0041*c*x*h,v=h*(.0212*Ht(pt*c)+.0165*x*c+c*g),w=p*ao(m,.78)+v;return[P(n*(.072+.074*m),y,o*w+.00213*h*Ht(4.1*n-.5)),[n,c,o,0],[f,x,g,0]]}),t(l?286:74,l?46:13,(r,c)=>{let n=2*r-1;return[fa(n,c,o),[n,c,o,1]]}),!!l)for(let r=0;r<36;r++){let c=-.333+.258*((r+s(.1,.9))/18-1),n=fa(c,.132,o),a=P(s(-.0012,.0012),s(.0017,.0057),o*s(-.0046,-.0017)),h=s(.56,1.23);e(5,4,f=>[n.clone().addScaledVector(a,f).add(P(0,.0013*Ht(f*pt),0)),57e-5*h*(1-.809*f)],f=>[[c,f,o,2]])}return i()}var G3=`
varying float closing;
void animate(inout vec3 p,inout vec3 n){
 float age=mod(time-${la}+.5*${no},${no})-.5*${no};
 float u=mark.x,t=mark.y,s=mark.z;
 float phase=age-.055*u;
 float pulse=.5+.5*cos(1.53*time+.32*u+.85*sin(time*.47));
 float react=smoothstep(-.138,.158,phase)*(1.-smoothstep(.874,6.729,phase));
 react*=1.-smoothstep(.001,.002,abs(film-${ca}));
 closing=react*(1.+.047*sin(21.*phase)*exp(-max(0.,phase)*4.1));
 float crossed=exp(-sq(8.7*(p.x-passingShade.x))-sq(13.*(p.z-passingShade.y)));
 closing=max(closing,passingShade.z*(.27+.47*crossed));
 float yaw=.013*pulse+.317*closing;
 float q=min(1.,abs(p.z)/max(.027,.674*p.y));
 float arc=yaw*q;
 mat2 R=mat2(cos(arc),-s*sin(arc),s*sin(arc),cos(arc));
 if(mark.w>.5){
   float breeze=.56*sin(3.16*time+u*6.+1.18*s)+.36*sin(1.513*time-13.*u+4.*t);
   float fringe=mark.w>1.5?.1:smoothstep(.24,1.,t);
   float wave=fringe*(1.-closing)*breeze;
   p.y+=.0037*wave+.0015*pulse-.0191*closing*(1.-.341*fringe);
   p.z+=s*(.0022*wave+.00086*pulse)*q;
   float siphon=exp(-sq((u-.369)*7.1)-sq((t-.12)*3.97));
   float exhale=smoothstep(.26,.91,sin(1.535*time+.67+.32*u));
   p.y+=.0029*siphon*exhale*(1.-closing);
   p.z*=1.-.22*closing-.12*siphon*(1.-exhale);
   p.y-=.0042*crossed*passingShade.z*fringe;
   n.z+=s*(.128*wave-.094*closing);
 }
 p.yz=R*p.yz;n.yz=R*n.yz;
}`;var{sin:De,cos:lo,pow:hl,abs:fl}=Math,ua=.031;function Ni(l,t){return P(lo(l)*lo(t),De(t),De(l)*lo(t))}function xn(l,t){let e=.0441+.00134*lo(l*5+.16)+6e-4*De(21*l+2.813*t),i=Ni(l,t).multiplyScalar(e);return i.y=ua+i.y*.863,i}function ma(l){let{sheet:t,stem:e,build:i}=oo(),s=yt(3703);t(l?120:42,l?43:17,(n,a)=>{let h=n*O,f=(a-.5)*pt,d=xn(h,f),p=79e-5*De(h*31+f*15)*De(f*34);return d.addScaledVector(Ni(h,f),p),[d,[h,f,0,0]]},!0);let o=P(.003,ua+.034,-.002);e(l?44:16,l?20:9,n=>{let a=1-U(.81,.979,n);return[o.clone().add(P(.0019*n,n*.012-.00419*U(.92,1,n),0)),(.0064-.00241*n+236e-6*De(38*n)+.0013*U(.54,.793,n))*a+.0022*(1-a)]},(n,a)=>[[a,n,1,0]]);let r=(n,a,h,f,d,p,m)=>{let u=xn(a,h),x=u.toArray().concat(p),g=Ni(a,h),y=Ni(a+pt/2,0),v=s(-.0017,.0017);!l&&m>0&&n%3||(e(l?m===0?7:5:4,l?m===0?7:5:2,w=>{let M=u.clone().addScaledVector(g,w*(f+.002)-.002).addScaledVector(y,v*w*w),T=hl(1-w*.99973,.791);return[M,d*T*(.916+.38*(1-U(0,.187,w)))]},(w,M)=>[[M,w,2+m,p],x]),!(!l||m>0)&&e(7,5,w=>[u.clone().addScaledVector(g,w*.0046-.0018),d*(1.09+.521*De(w*pt))],(w,M)=>[[M,w,5,p]]))};function c(n,a,h){let f=xn(n,a),d=f.toArray().concat(h),p=Ni(n,a),m=Ni(n+pt/2,0),u=s(-.012,.012),x=s(.011,.033);l&&e(5,10,g=>{let y=.46*g+.56*g*g,v=f.clone().addScaledVector(p,g*x).addScaledVector(m,u*y);v.y+=.0015*De(5.3*g+h*O)*g;let w=U(.81,.921,g)*(1-U(.963,1,g));return[v,23e-5+43e-5*w]},(g,y)=>[[y,g,4,h],d])}for(let n=0;n<5;n++){let a=n*O/5;for(let h=0;h<7;h++)for(let f=0;f<5;f++){let d=-.569+h*.224+s(-.091,.081),p=a+(f-2)*.216+.074*(h%2)+s(-.069,.069),m=s(.092,.158)*(1-.475*U(-.19,-.58,d));r(f,p,d,m,s(86e-5,.00153),s(),0)}for(let h=0;h<40;h++){let f=s(-.49,1.16),d=a+s(-.616,.616);f>.88&&fl(d-a)>.396&&(d=a+.362*De(h*1.674)),r(h,d,f,s(.018,.074),s(41e-5,93e-5),s(),1)}for(let h=0;h<33;h++){let f=s(-.281,1.271),d=a+s(-.166,.166)+.184*De(3*f);c(d,f,s())}}return i()}async function dl(l){let t=new AbortController,e=setTimeout(()=>t.abort(),2300);try{let h=function(d){if(typeof d=="number")return n[d];let[p,m,u,x]=d;if(n[p])return n[p];let g={Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Float32Array}[m];if(!g||u>c.length-a||x<1||u%x)throw Error("Invalid stock");let y=new Uint8Array(u);for(let v=0;v<x;v++){let w=0;for(let M=v;M<u;M+=x)y[M]=w+=c[a++]}return n[p]=new g(y.buffer)},f=function(d){for(let p of Object.values(d.attributes))p.array=h(p.array);d.index=h(d.index)},i=await fetch(l,{signal:t.signal,priority:"low"});if(!i.ok)return;clearTimeout(e),e=setTimeout(()=>t.abort(),4200);let s=await new Response(i.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(),o=new DataView(s).getUint32(0,!0),r=JSON.parse(new TextDecoder().decode(new Uint8Array(s,4,o))),c=new Uint8Array(s),n=[],a=4+o;f(r[0]),f(r[1]);for(let[,d,p]of r[2])f(d),f(p);if(a===c.length&&r[2].length===20)return[r[0],r[1],...r[2]]}catch{}finally{clearTimeout(e)}}async function pl(l,t,e){let i="residents";function s([d,p,...m],u){let x=new Set;for(let g of[d,p,...m.flatMap(y=>[y[1],y[2]])]){x.add(g.index.buffer);for(let y of Object.values(g.attributes))x.add(y.array.buffer)}self.postMessage(u?{models:[d,p,m],source:u}:[d,p,m],[...x])}let o=!l&&await xi(i);if(o?.revision===t&&o.rows?.length===22){s(o.rows,"cache"),self.close();return}if(e){let d=await dl(e);if(d){s(d,"binary"),self.close();return}}function r(d){let p={};for(let[m,u]of Object.entries(d.attributes))p[m]={array:u.array,size:u.itemSize};return{attributes:p,index:d.index.array,sphere:d.boundingSphere}}let c=[];function n(d,p){let{body:m,fin:u,optic:x}=ra(d,p);c.push([d+":"+p,r(m),r(u),x])}for(let d of[0,1,2,3,7,9,10])n(d,!1);for(let d of[0,4,5,6,8])n(d,!0);for(let d of[0,1,4,5,6,7,8,9])n(d,"portrait");let a=[r(pa(!0)),r(ma(!0)),...c],h=!1,f=()=>{h||(h=!0,s(a))};l||await oi(i,{revision:t,rows:a},f),f(),self.close()}self.onmessage=async({data:{mobile:l,stone:t,section:e,hits:i,layout:s,revision:o,skip:r,beachRevision:c,atlas:n,atlasKey:a}})=>{if(e==="tiles"){let k="6982fd96e915e14a9e";if(!r&&k){let C=await xi("patterns");if(C?.revision===k&&C.rows?.length===5){ns({...C,cached:!0}),self.close();return}}let b={rows:[Ko(),Os(),Os(!0),Ws(),Ys()].map(C=>C.image),revision:k},z=!1,F=()=>{z||(z=!0,ns(b))};!r&&k&&await oi("patterns",b,F),F(),self.close();return}if(e==="beach"){let{high:k,index:S,raw:b}=t,{geometry:z,...F}=gr(Js(b),t.bed),C=k?{nearIndex:{array:k.nearIndex},attributes:{position:new St(k.position,3),rounded:new St(k.rounded,3)}}:null;Object.assign(t,Js(b),F,{geo:{index:{array:S}},display:C,sand:{geometry:z,material:{uniforms:{}}}});let I;try{I=Tr({mobile:!1,hits:i},t,s)}catch(R){if(!i)throw R;self.postMessage(null),self.close();return}let A=Ar(t,I,c),_=!1,q=()=>{_||(_=!0,ns(A))};r||await oi("settlers",A,q),q(),self.close();return}if(e==="ledge")return pl(r,a||o,n);let h=(l?"phone":"desktop")+"-"+(e||"all"),f=r?null:await xi(h);if(f?.revision===o&&f.rows?.length){ns({...f,cached:!0}),self.close();return}let d=new ve,p=[],m=t.raw?Js(t.raw):{},{items:u,sites:x,list:g}=Ur({land:d,mobile:l,section:e,layout:s,plots:p,packing:!0},{...t,...m}),y=k=>d.children.indexOf(k),w={rows:d.children.map(k=>{if(k.userData.packed)return{fringe:k.userData.packed};let{name:S,visible:b,instanceMatrix:z,instanceColor:F,count:C,boundingSphere:I}=k,{attributes:A,index:_,nearIndex:q,midIndex:R,farIndex:V,ranges:B,boundingSphere:D}=k.geometry;return{name:S,visible:b,instanceMatrix:z,instanceColor:F,count:C,boundingSphere:I,attributes:A,index:_,nearIndex:q,midIndex:R,farIndex:V,ranges:B,bounds:D,props:{...k.userData,buds:y(k.userData.buds)}}}),items:u,sites:x,plots:p,order:g.map(y),revision:o},M=!1,T=()=>{M||(M=!0,ns(w))};r||await oi(h,w,T),T(),self.close()};function ns(l){let{rows:t}=l,e=new Set;function i(s){if(ArrayBuffer.isView(s))e.add(s.buffer);else if(s&&typeof s=="object")for(let o of Object.values(s))i(o)}i(t),self.postMessage(l,[...e])}})();
